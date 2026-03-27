import json
import logging

from fastapi import APIRouter, HTTPException, Query
from sqlmodel import select

from app.api.deps import SessionDep
from app.api.routes.settlement import constants as c
from app.api.routes.settlement.models import Record
from app.api.routes.settlement.schemas import (
    GenerateRemittancesResponse,
    RemittanceResponse,
    WorkLogListResponse,
    WorkLogResponse,
)

logger = logging.getLogger(__name__)

router = APIRouter(tags=["settlement"])


def _calc_wl_amt(wl_id: int, session: SessionDep) -> float:
    """
    wl_id: worklog record id
    Returns the current total amount for a worklog (segments + adjustments).
    """
    t = 0.0

    segs = session.exec(
        select(Record).where(
            Record.type == c.RECORD_TYPE_SEGMENT,
            Record.parent_id == wl_id,
        )
    ).all()

    for s in segs:
        try:
            d = json.loads(s.data)
            t += d.get("hours", 0) * d.get("rate", 0)
        except Exception:
            continue

    adjs = session.exec(
        select(Record).where(
            Record.type == c.RECORD_TYPE_ADJUSTMENT,
            Record.parent_id == wl_id,
        )
    ).all()

    for a in adjs:
        try:
            d = json.loads(a.data)
            t += d.get("amount", 0)
        except Exception:
            continue

    return round(t, 2)


def _calc_settled_amt(wl_id: int, rmtncs: list[Record]) -> float:
    """
    wl_id: worklog record id
    rmtncs: all remittance records (pre-fetched)
    Returns the total amount already settled for this worklog.
    """
    t = 0.0

    for r in rmtncs:
        try:
            d = json.loads(r.data)
            if d.get("status") != c.REMITTANCE_SUCCESS:
                continue
            wl_amts = d.get("worklog_amounts", {})
            if str(wl_id) in wl_amts:
                t += wl_amts[str(wl_id)]
        except Exception:
            continue

    return round(t, 2)


@router.get("/list-all-worklogs", response_model=WorkLogListResponse)
def list_all_worklogs(
    session: SessionDep,
    remittanceStatus: str | None = Query(default=None),
):
    """List all worklogs with calculated amounts and remittance status."""
    if remittanceStatus and remittanceStatus.upper() not in ("REMITTED", "UNREMITTED"):
        raise HTTPException(
            status_code=400,
            detail="remittanceStatus must be REMITTED or UNREMITTED",
        )

    wls = session.exec(select(Record).where(Record.type == c.RECORD_TYPE_WORKLOG)).all()

    rmtncs = session.exec(
        select(Record).where(Record.type == c.RECORD_TYPE_REMITTANCE)
    ).all()

    results = []
    for wl in wls:
        try:
            d = json.loads(wl.data)
            amt = _calc_wl_amt(wl.id, session)
            settled = _calc_settled_amt(wl.id, rmtncs)
            status = (
                "REMITTED" if abs(amt - settled) < 0.01 and amt > 0 else "UNREMITTED"
            )

            if remittanceStatus and status != remittanceStatus.upper():
                continue

            results.append(
                WorkLogResponse(
                    id=wl.id,
                    user_id=wl.user_id,
                    task_name=d.get("task_name", ""),
                    amount=amt,
                    remittance_status=status,
                    created_at=wl.created_at,
                )
            )
        except Exception as e:
            logger.error(f"Failed to process worklog {wl.id}: {e}")
            continue

    return WorkLogListResponse(data=results, count=len(results))


@router.post(
    "/generate-remittances-for-all-users",
    response_model=GenerateRemittancesResponse,
    status_code=201,
)
def generate_remittances_for_all_users(session: SessionDep):
    """Generate remittances for all users based on unsettled worklog amounts."""
    wls = session.exec(select(Record).where(Record.type == c.RECORD_TYPE_WORKLOG)).all()

    rmtncs = session.exec(
        select(Record).where(Record.type == c.RECORD_TYPE_REMITTANCE)
    ).all()

    # group worklogs by user
    usr_wls: dict = {}
    for wl in wls:
        uid = str(wl.user_id)
        if uid not in usr_wls:
            usr_wls[uid] = []
        usr_wls[uid].append(wl)

    generated = []

    for uid, user_wls in usr_wls.items():
        try:
            wl_amts: dict = {}
            ttl = 0.0

            for wl in user_wls:
                amt = _calc_wl_amt(wl.id, session)
                settled = _calc_settled_amt(wl.id, rmtncs)
                delta = round(amt - settled, 2)

                if abs(delta) >= 0.01:
                    wl_amts[str(wl.id)] = delta
                    ttl += delta

            ttl = round(ttl, 2)

            if abs(ttl) < 0.01:
                continue

            rmtnc = Record(
                type=c.RECORD_TYPE_REMITTANCE,
                user_id=user_wls[0].user_id,
                data=json.dumps(
                    {
                        "total_amount": ttl,
                        "status": c.REMITTANCE_SUCCESS,
                        "worklog_amounts": wl_amts,
                    }
                ),
            )
            session.add(rmtnc)
            session.commit()
            session.refresh(rmtnc)

            generated.append(
                RemittanceResponse(
                    id=rmtnc.id,
                    user_id=rmtnc.user_id,
                    total_amount=ttl,
                    status=c.REMITTANCE_SUCCESS,
                    worklog_ids=[int(k) for k in wl_amts.keys()],
                    created_at=rmtnc.created_at,
                )
            )

        except Exception as e:
            logger.error(f"Failed to generate remittance for user {uid}: {e}")
            continue

    return GenerateRemittancesResponse(data=generated, count=len(generated))
