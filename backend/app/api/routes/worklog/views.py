"""WorkLog payment domain — API endpoints."""

import logging
import uuid
from datetime import date
from decimal import Decimal
from typing import Any

from fastapi import APIRouter, HTTPException
from sqlmodel import select

from app.api.deps import CurrentUser, SessionDep
from app.api.routes.worklog.service import WorkLogService
from app.models import (
    DashboardStats,
    Freelancer,
    FreelancerPublic,
    Payment,
    PaymentCreate,
    PaymentDetail,
    PaymentPreview,
    PaymentPublic,
    PaymentsPublic,
    Task,
    TaskPublic,
    TimeEntry,
    TimeEntryPublic,
    WorkLog,
    WorkLogDetail,
    WorkLogPublic,
    WorkLogsPublic,
)

router = APIRouter(prefix="/worklog", tags=["worklog"])


@router.get("/stats", response_model=DashboardStats)
def dashboard_stats(session: SessionDep, current_user: CurrentUser) -> Any:
    """Aggregate stats for the dashboard."""
    try:
        fls = session.exec(select(Freelancer)).all()
        wls = session.exec(select(WorkLog)).all()
        pays = session.exec(select(Payment)).all()
        tes = session.exec(select(TimeEntry)).all()

        pending_wls = [w for w in wls if w.status == "pending"]
        paid_wls = [w for w in wls if w.status == "paid"]

        total_paid_amt = sum((p.total_amt for p in pays), Decimal("0"))
        total_hrs = sum((t.hours for t in tes), Decimal("0"))

        # Pending amount: sum earned for pending worklogs
        pending_amt = Decimal("0")
        fl_map = {f.id: f for f in fls}
        fl_earnings: dict[uuid.UUID, Decimal] = {}
        for wl in wls:
            wl_tes = [t for t in tes if t.worklog_id == wl.id]
            wl_hrs = sum((t.hours for t in wl_tes), Decimal("0"))
            fl = fl_map.get(wl.freelancer_id)
            earned = wl_hrs * fl.hourly_rate if fl else Decimal("0")
            if wl.status == "pending":
                pending_amt += earned
            # Accumulate per-freelancer earnings
            fl_earnings[wl.freelancer_id] = fl_earnings.get(wl.freelancer_id, Decimal("0")) + earned

        # Top freelancers by total earnings
        top_fls = sorted(fl_earnings.items(), key=lambda x: x[1], reverse=True)[:5]
        top_freelancers = [
            {"name": fl_map[fid].name if fid in fl_map else "Unknown", "total_earned": float(amt)}
            for fid, amt in top_fls
        ]

        # Recent worklogs (last 5 by created_at)
        sorted_wls = sorted(wls, key=lambda w: w.created_at, reverse=True)[:5]
        recent = [WorkLogService._build_wl_public(session, w) for w in sorted_wls]

        return DashboardStats(
            total_freelancers=len(fls),
            total_worklogs=len(wls),
            pending_worklogs=len(pending_wls),
            paid_worklogs=len(paid_wls),
            total_paid_amt=total_paid_amt,
            pending_amt=pending_amt,
            total_payments=len(pays),
            total_hours=total_hrs,
            recent_worklogs=recent,
            top_freelancers=top_freelancers,
        )
    except Exception as e:
        logging.error(f"Failed to compute dashboard stats: {e}")
        return DashboardStats()


@router.get("/freelancers", response_model=list[FreelancerPublic])
def list_freelancers(session: SessionDep, current_user: CurrentUser) -> Any:
    """Return all freelancers (used to populate filter dropdowns)."""
    try:
        fls = session.exec(select(Freelancer)).all()
        return [FreelancerPublic.model_validate(f, from_attributes=True) for f in fls]
    except Exception as e:
        logging.error(f"Failed to fetch freelancers: {e}")
        return []


@router.get("/payments", response_model=PaymentsPublic)
def list_payments(session: SessionDep, current_user: CurrentUser) -> Any:
    """Return all payment records."""
    try:
        pays = session.exec(select(Payment)).all()
        return PaymentsPublic(
            data=[PaymentPublic.model_validate(p, from_attributes=True) for p in pays],
            count=len(pays),
        )
    except Exception as e:
        logging.error(f"Failed to fetch payments: {e}")
        return PaymentsPublic(data=[], count=0)


@router.get("/payments/{pay_id}", response_model=PaymentDetail)
def get_payment(session: SessionDep, current_user: CurrentUser, pay_id: uuid.UUID) -> Any:
    """Return a single payment with its worklogs."""
    pay = session.get(Payment, pay_id)
    if not pay:
        raise HTTPException(status_code=404, detail="Payment not found")
    try:
        wls = session.exec(
            select(WorkLog).where(WorkLog.payment_id == pay.id)
        ).all()
        wl_publics = [WorkLogService._build_wl_public(session, wl) for wl in wls]
        return PaymentDetail(
            id=pay.id,
            date_from=pay.date_from,
            date_to=pay.date_to,
            total_amt=pay.total_amt,
            status=pay.status,
            created_at=pay.created_at,
            worklogs=wl_publics,
        )
    except Exception as e:
        logging.error(f"Failed to build payment detail {pay_id}: {e}")
        return PaymentDetail(
            id=pay.id,
            date_from=pay.date_from,
            date_to=pay.date_to,
            total_amt=pay.total_amt,
            status=pay.status,
            created_at=pay.created_at,
            worklogs=[],
        )


@router.post("/payment/preview", response_model=PaymentPreview)
def preview_payment(session: SessionDep, current_user: CurrentUser, body: PaymentCreate) -> Any:
    """Preview eligible worklogs for a payment batch (no DB write)."""
    if body.date_to < body.date_from:
        raise HTTPException(status_code=400, detail="date_to must be >= date_from")
    try:
        wls = WorkLogService._eligible_wls(session, body.date_from, body.date_to, body.excluded_worklog_ids)
        wl_publics = [WorkLogService._build_wl_public(session, wl) for wl in wls]
        total_amt = sum((w.earned_amt for w in wl_publics), Decimal("0"))
        return PaymentPreview(
            date_from=body.date_from,
            date_to=body.date_to,
            total_amt=total_amt,
            worklogs=wl_publics,
        )
    except Exception as e:
        logging.error(f"Failed to preview payment: {e}")
        return PaymentPreview(
            date_from=body.date_from,
            date_to=body.date_to,
            total_amt=Decimal("0"),
            worklogs=[],
        )


@router.post("/payment/confirm", response_model=PaymentPublic, status_code=201)
def confirm_payment(session: SessionDep, current_user: CurrentUser, body: PaymentCreate) -> Any:
    """Create a payment and mark included worklogs as paid."""
    if body.date_to < body.date_from:
        raise HTTPException(status_code=400, detail="date_to must be >= date_from")
    wls = WorkLogService._eligible_wls(session, body.date_from, body.date_to, body.excluded_worklog_ids)
    if not wls:
        raise HTTPException(status_code=400, detail="No eligible worklogs for this date range")
    wl_publics = [WorkLogService._build_wl_public(session, wl) for wl in wls]
    total_amt = sum((w.earned_amt for w in wl_publics), Decimal("0"))

    pay = Payment(
        date_from=body.date_from,
        date_to=body.date_to,
        total_amt=total_amt,
    )
    session.add(pay)
    session.commit()
    session.refresh(pay)

    for wl in wls:
        wl.status = "paid"
        wl.payment_id = pay.id
        session.add(wl)
        session.commit()

    return PaymentPublic.model_validate(pay, from_attributes=True)


@router.get("/", response_model=WorkLogsPublic)
def list_worklogs(
    session: SessionDep,
    current_user: CurrentUser,
    date_from: date | None = None,
    date_to: date | None = None,
) -> Any:
    """Return all worklogs, optionally filtered by date range."""
    if date_from and date_to:
        if date_to < date_from:
            raise HTTPException(status_code=400, detail="date_to must be >= date_from")
        tes = session.exec(
            select(TimeEntry).where(
                TimeEntry.entry_date >= date_from,
                TimeEntry.entry_date <= date_to,
            )
        ).all()
        wl_ids = list({te.worklog_id for te in tes})
        if not wl_ids:
            return WorkLogsPublic(data=[], count=0)
        wls = session.exec(
            select(WorkLog).where(WorkLog.id.in_(wl_ids))
        ).all()
    else:
        wls = session.exec(select(WorkLog)).all()

    try:
        data = [WorkLogService._build_wl_public(session, wl) for wl in wls]
        return WorkLogsPublic(data=data, count=len(data))
    except Exception as e:
        logging.error(f"Failed to build worklogs list: {e}")
        return WorkLogsPublic(data=[], count=0)


@router.get("/{wl_id}", response_model=WorkLogDetail)
def get_worklog(session: SessionDep, current_user: CurrentUser, wl_id: uuid.UUID) -> Any:
    """Return a single worklog with time entries and computed totals."""
    wl = session.get(WorkLog, wl_id)
    if not wl:
        raise HTTPException(status_code=404, detail="WorkLog not found")
    fl = session.get(Freelancer, wl.freelancer_id)
    task = session.get(Task, wl.task_id)
    tes = session.exec(
        select(TimeEntry).where(TimeEntry.worklog_id == wl.id)
    ).all()
    total_hrs = sum((te.hours for te in tes), Decimal("0"))
    earned_amt = total_hrs * fl.hourly_rate  # type: ignore[union-attr]
    return WorkLogDetail(
        id=wl.id,
        task_id=wl.task_id,
        freelancer_id=wl.freelancer_id,
        status=wl.status,
        payment_id=wl.payment_id,
        created_at=wl.created_at,
        total_hrs=total_hrs,
        earned_amt=earned_amt,
        task_title=task.title if task else "",  # type: ignore[union-attr]
        freelancer_name=fl.name if fl else "",  # type: ignore[union-attr]
        task=TaskPublic.model_validate(task, from_attributes=True),
        freelancer=FreelancerPublic.model_validate(fl, from_attributes=True),
        entries=[TimeEntryPublic.model_validate(te, from_attributes=True) for te in tes],
    )
