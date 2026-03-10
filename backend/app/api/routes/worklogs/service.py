import logging
import uuid
from datetime import date, datetime, timezone
from decimal import Decimal
from typing import Any

from fastapi import HTTPException
from sqlmodel import Session, select

from app.models import (
    Remittance,
    RemittanceWorkLog,
    User,
    WorkLog,
    WorkLogAdjustment,
    WorkLogSegment,
)

logger = logging.getLogger(__name__)

REMITTANCE_STATUS_SUCCESS = "SUCCESS"
REMITTANCE_STATUS_PENDING = "PENDING"
REMITTANCE_STATUS_FAILED = "FAILED"
REMITTANCE_STATUS_CANCELLED = "CANCELLED"


def _calc_worklog_amount(
    session: Session,
    wl: WorkLog,
) -> float:
    segs = session.exec(
        select(WorkLogSegment).where(
            WorkLogSegment.worklog_id == wl.id,
            WorkLogSegment.is_voided == False,
        )
    ).all()
    seg_amt = sum(s.hours * wl.hourly_rate for s in segs)
    adjs = session.exec(
        select(WorkLogAdjustment).where(WorkLogAdjustment.worklog_id == wl.id)
    ).all()
    adj_amt = sum(a.amount_delta for a in adjs)
    return float(Decimal(str(seg_amt)) + Decimal(str(adj_amt)))


def _get_settled_amount(
    session: Session, worklog_id: uuid.UUID, user_id: uuid.UUID
) -> float:
    stmt = (
        select(RemittanceWorkLog.amount_included)
        .join(Remittance, RemittanceWorkLog.remittance_id == Remittance.id)
        .where(
            RemittanceWorkLog.worklog_id == worklog_id,
            Remittance.user_id == user_id,
            Remittance.status == REMITTANCE_STATUS_SUCCESS,
        )
    )
    rows = session.exec(stmt).all()
    return sum(rows) if rows else 0.0


def _is_remitted(session: Session, worklog_id: uuid.UUID) -> bool:
    stmt = (
        select(RemittanceWorkLog.id)
        .join(Remittance, RemittanceWorkLog.remittance_id == Remittance.id)
        .where(
            RemittanceWorkLog.worklog_id == worklog_id,
            Remittance.status == REMITTANCE_STATUS_SUCCESS,
        )
        .limit(1)
    )
    return session.exec(stmt).first() is not None


class WorklogService:
    @staticmethod
    def list_all_worklogs(
        session: Session,
        remittance_status: str | None,
    ) -> list[dict[str, Any]]:
        stmt = select(WorkLog)
        worklogs = session.exec(stmt).all()
        out = []
        for wl in worklogs:
            is_rem = _is_remitted(session, wl.id)
            if remittance_status == "REMITTED" and not is_rem:
                continue
            if remittance_status == "UNREMITTED" and is_rem:
                continue
            amt = _calc_worklog_amount(session, wl)
            out.append(
                {
                    "id": str(wl.id),
                    "user_id": str(wl.user_id),
                    "task_name": wl.task_name,
                    "hourly_rate": wl.hourly_rate,
                    "amount": round(amt, 2),
                    "created_at": wl.created_at.isoformat(),
                }
            )
        return out

    @staticmethod
    def generate_remittances_for_all_users(
        session: Session,
        period_start: date,
        period_end: date,
    ) -> dict[str, Any]:
        users = session.exec(select(User).where(User.is_active == True)).all()
        created = 0
        total_amount = 0.0
        for u in users:
            try:
                wls = session.exec(
                    select(WorkLog).where(WorkLog.user_id == u.id)
                ).all()
                user_total = 0.0
                rw_pairs: list[tuple[WorkLog, float]] = []
                for wl in wls:
                    amt = _calc_worklog_amount(session, wl)
                    settled = _get_settled_amount(session, wl.id, u.id)
                    elig = float(Decimal(str(amt)) - Decimal(str(settled)))
                    if elig > 0:
                        user_total += elig
                        rw_pairs.append((wl, elig))
                if user_total <= 0:
                    continue
                rem = Remittance(
                    user_id=u.id,
                    period_start=period_start,
                    period_end=period_end,
                    total_amount=user_total,
                    status=REMITTANCE_STATUS_SUCCESS,
                )
                session.add(rem)
                session.commit()
                session.refresh(rem)
                for wl, inc in rw_pairs:
                    rwl = RemittanceWorkLog(
                        remittance_id=rem.id,
                        worklog_id=wl.id,
                        amount_included=inc,
                    )
                    session.add(rwl)
                session.commit()
                created += 1
                total_amount += user_total
            except Exception as e:
                logger.error(f"Failed to settle user {u.id}: {e}")
                continue
        return {
            "remittances_created": created,
            "total_amount": round(total_amount, 2),
            "period_start": period_start.isoformat(),
            "period_end": period_end.isoformat(),
        }
