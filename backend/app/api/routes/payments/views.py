import uuid
from collections import defaultdict
from datetime import date

from fastapi import APIRouter, HTTPException
from sqlmodel import Session, select

from app.api.deps import CurrentUser, SessionDep, get_current_active_superuser
from app.models import (
    PaymentConfirmRequest,
    PaymentConfirmResponse,
    Remittance,
    RemittanceWorkLog,
    TimeEntry,
    WorkLog,
)

router = APIRouter(prefix="/payments", tags=["payments"])


def _amount_for_worklog(session: Session, wl_id: uuid.UUID) -> float:
    entries = session.exec(select(TimeEntry).where(TimeEntry.worklog_id == wl_id)).all()
    return sum(e.hours * e.rate for e in entries)


@router.post("/confirm", response_model=PaymentConfirmResponse)
def confirm_payment(
    session: SessionDep,
    current_user: CurrentUser,
    payload: PaymentConfirmRequest,
) -> PaymentConfirmResponse:
    """
    Create remittances for the given worklog IDs. Groups by owner (user). Admin only.
    """
    get_current_active_superuser(current_user)
    if not payload.worklog_ids:
        raise HTTPException(status_code=400, detail="worklog_ids cannot be empty")
    # Load worklogs and ensure they are unremitted
    worklogs = []
    for wl_id in payload.worklog_ids:
        wl = session.get(WorkLog, wl_id)
        if not wl:
            raise HTTPException(status_code=404, detail=f"Worklog {wl_id} not found")
        if wl.remittance_id:
            raise HTTPException(
                status_code=400,
                detail=f"Worklog {wl_id} already remitted",
            )
        worklogs.append(wl)
    # Group by user_id and compute amount per user; track period from entries
    user_amounts: dict[uuid.UUID, float] = defaultdict(float)
    user_period: dict[uuid.UUID, tuple[date, date]] = {}
    for wl in worklogs:
        amt = _amount_for_worklog(session, wl.id)
        if amt <= 0:
            continue
        user_amounts[wl.owner_id] += amt
        entries = session.exec(select(TimeEntry).where(TimeEntry.worklog_id == wl.id)).all()
        if entries:
            dates = [e.entry_date for e in entries]
            p_from = min(dates)
            p_to = max(dates)
            if wl.owner_id not in user_period:
                user_period[wl.owner_id] = (p_from, p_to)
            else:
                a, b = user_period[wl.owner_id]
                user_period[wl.owner_id] = (min(a, p_from), max(b, p_to))
    remittance_ids: list[uuid.UUID] = []
    for u_id, amount in user_amounts.items():
        if amount <= 0:
            continue
        p_from, p_to = user_period.get(u_id, (date.today(), date.today()))
        rem = Remittance(
            user_id=u_id,
            amount=round(amount, 2),
            status="COMPLETED",
            period_from=p_from,
            period_to=p_to,
        )
        session.add(rem)
        session.flush()
        session.refresh(rem)
        remittance_ids.append(rem.id)
        for wl in worklogs:
            if wl.owner_id == u_id:
                session.add(RemittanceWorkLog(remittance_id=rem.id, worklog_id=wl.id))
                wl.remittance_id = rem.id
                session.add(wl)
        session.commit()
    return PaymentConfirmResponse(
        remittance_ids=remittance_ids,
        message=f"Created {len(remittance_ids)} remittance(s)",
    )
