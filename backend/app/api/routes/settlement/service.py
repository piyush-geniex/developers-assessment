"""
Settlement business logic: eligible work, amount per worklog, generate remittances.
"""
import logging
import uuid
from datetime import date, datetime, timedelta
from typing import Literal

from sqlmodel import Session, select

from app.models import (
    REMITTANCE_STATUS_SUCCEEDED,
    Adjustment,
    GenerateRemittancesResponse,
    Remittance,
    RemittanceSummaryItem,
    TimeSegment,
    WorkLog,
    WorkLogListItem,
    WorkLogListResponse,
)
from app.models import SEGMENT_STATUS_APPROVED as APPROVED

logger = logging.getLogger(__name__)


def _calc_worklog_amount(session: Session, wl_id: uuid.UUID) -> float:
    """
    wl_id: worklog id
    Returns sum of (approved segment amounts) + sum(adjustments).
    """
    segs = session.exec(
        select(TimeSegment).where(
            TimeSegment.worklog_id == wl_id, TimeSegment.status == APPROVED
        )
    ).all()
    seg_amt = sum((s.duration_minutes / 60.0) * s.rate_per_hour for s in segs)
    adjs = session.exec(
        select(Adjustment).where(Adjustment.worklog_id == wl_id)
    ).all()
    adj_amt = sum(a.amount for a in adjs)
    return round(seg_amt + adj_amt, 2)


def _is_remitted(session: Session, wl: WorkLog) -> bool:
    """True if worklog is linked to a SUCCEEDED remittance."""
    if wl.remittance_id is None:
        return False
    r = session.get(Remittance, wl.remittance_id)
    return r is not None and r.status == REMITTANCE_STATUS_SUCCEEDED


def _first_and_last_day_of_month(d: date) -> tuple[date, date]:
    start = d.replace(day=1)
    if d.month == 12:
        end = d.replace(day=31)
    else:
        end = (d.replace(month=d.month + 1, day=1) - timedelta(days=1))
    return start, end


def generate_remittances_for_all_users(
    session: Session,
    period_start: date | None = None,
    period_end: date | None = None,
) -> GenerateRemittancesResponse:
    """
    Find eligible worklogs (not yet remitted), group by user, create one Remittance
    per user with total amount, link worklogs to remittance. Uses current month
    if period not provided.
    """
    if period_start is None or period_end is None:
        today = date.today()
        period_start, period_end = _first_and_last_day_of_month(today)

    all_wls = session.exec(select(WorkLog)).all()
    eligible = [wl for wl in all_wls if not _is_remitted(session, wl)]

    # Group by user_id
    by_user: dict[str, list[WorkLog]] = {}
    for wl in eligible:
        uid = str(wl.user_id)
        if uid not in by_user:
            by_user[uid] = []
        by_user[uid].append(wl)

    result: list[RemittanceSummaryItem] = []
    for uid, wls in by_user.items():
        try:
            total = 0.0
            for wl in wls:
                total += _calc_worklog_amount(session, wl.id)
            if total <= 0:
                continue
            first_wl = wls[0]
            r = Remittance(
                user_id=first_wl.user_id,
                amount=round(total, 2),
                period_start=period_start,
                period_end=period_end,
                status=REMITTANCE_STATUS_SUCCEEDED,
            )
            session.add(r)
            session.commit()
            session.refresh(r)
            for wl in wls:
                wl.remittance_id = r.id
                session.add(wl)
            session.commit()
            result.append(
                RemittanceSummaryItem(
                    id=r.id,
                    user_id=r.user_id,
                    amount=r.amount,
                    period_start=r.period_start,
                    period_end=r.period_end,
                    status=r.status,
                    created_at=r.created_at,
                )
            )
        except Exception as e:
            logger.error("Failed to create remittance for user %s: %s", uid, e)
            continue

    return GenerateRemittancesResponse(remittances=result, count=len(result))


def list_all_worklogs(
    session: Session,
    remittance_status: Literal["REMITTED", "UNREMITTED"] | None = None,
) -> WorkLogListResponse:
    """
    List worklogs with computed amount. Filter by remittance_status:
    REMITTED = linked to a SUCCEEDED remittance; UNREMITTED = not.
    """
    stmt = select(WorkLog)
    worklogs = list(session.exec(stmt).all())

    if remittance_status == "REMITTED":
        worklogs = [wl for wl in worklogs if _is_remitted(session, wl)]
    elif remittance_status == "UNREMITTED":
        worklogs = [wl for wl in worklogs if not _is_remitted(session, wl)]

    items: list[WorkLogListItem] = []
    for wl in worklogs:
        amt = _calc_worklog_amount(session, wl.id)
        items.append(
            WorkLogListItem(
                id=wl.id,
                user_id=wl.user_id,
                item_id=wl.item_id,
                remittance_id=wl.remittance_id,
                amount=amt,
                created_at=wl.created_at,
            )
        )

    return WorkLogListResponse(data=items, count=len(items))
