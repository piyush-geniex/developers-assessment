"""Business logic for worklog payment domain."""

import uuid
from datetime import datetime
from typing import Any

from fastapi import HTTPException
from sqlmodel import Session, select

from app.models import (
    PaymentBatch,
    PaymentBatchWorklog,
    Task,
    TimeEntry,
    User,
    WorkLog,
)
from app.api.routes.worklogs.schemas import (
    PaymentBatchConfirmResponse,
    PaymentBatchReviewResponse,
    PaymentBatchWorklogItem,
    TimeEntryPublic,
    WorkLogDetailResponse,
    WorkLogListItem,
    WorkLogListResponse,
)


def _earned_for_worklog(session: Session, wl_id: uuid.UUID) -> float:
    entries = session.exec(
        select(TimeEntry).where(TimeEntry.worklog_id == wl_id)
    ).all()
    return sum(e.hours * e.rate for e in entries)


def get_worklogs_list(
    session: Session,
    current_user: Any,
    date_from: datetime | None = None,
    date_to: datetime | None = None,
    skip: int = 0,
    limit: int = 500,
) -> WorkLogListResponse:
    """List worklogs with earned amount per task. Optional date filter."""
    stmt = select(WorkLog)
    if date_from is not None:
        stmt = stmt.where(WorkLog.created_at >= date_from)
    if date_to is not None:
        stmt = stmt.where(WorkLog.created_at <= date_to)
    if not current_user.is_superuser:
        stmt = stmt.where(WorkLog.user_id == current_user.id)
    worklogs_all = session.exec(stmt).all()
    total = len(worklogs_all)
    worklogs = worklogs_all[skip : skip + limit]
    out = []
    for wl in worklogs:
        task = session.get(Task, wl.task_id)
        user = session.get(User, wl.user_id)
        earned = _earned_for_worklog(session, wl.id)
        out.append(
            WorkLogListItem(
                id=wl.id,
                task_id=wl.task_id,
                task_name=task.name if task else "",
                user_id=wl.user_id,
                freelancer_email=user.email if user else "",
                earned=round(earned, 2),
                status=wl.status,
                created_at=wl.created_at,
            )
        )
    return WorkLogListResponse(data=out, count=total)


def get_worklog_detail(
    session: Session, current_user: Any, wl_id: uuid.UUID
) -> WorkLogDetailResponse:
    """Single worklog with time entries."""
    wl = session.get(WorkLog, wl_id)
    if not wl:
        raise HTTPException(status_code=404, detail="Worklog not found")
    if not current_user.is_superuser and wl.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Worklog not found")
    task = session.get(Task, wl.task_id)
    user = session.get(User, wl.user_id)
    entries = session.exec(
        select(TimeEntry).where(TimeEntry.worklog_id == wl_id)
    ).all()
    earned = sum(e.hours * e.rate for e in entries)
    return WorkLogDetailResponse(
        id=wl.id,
        task_id=wl.task_id,
        task_name=task.name if task else "",
        user_id=wl.user_id,
        freelancer_email=user.email if user else "",
        status=wl.status,
        created_at=wl.created_at,
        earned=round(earned, 2),
        time_entries=[TimeEntryPublic.model_validate(e) for e in entries],
    )


def get_eligible_worklogs(
    session: Session,
    current_user: Any,
    date_from: datetime,
    date_to: datetime,
) -> WorkLogListResponse:
    """Worklogs in date range with status pending (eligible for payment)."""
    stmt = (
        select(WorkLog)
        .where(WorkLog.created_at >= date_from)
        .where(WorkLog.created_at <= date_to)
        .where(WorkLog.status == "pending")
    )
    if not current_user.is_superuser:
        stmt = stmt.where(WorkLog.user_id == current_user.id)
    worklogs = session.exec(stmt).all()
    out = []
    for wl in worklogs:
        task = session.get(Task, wl.task_id)
        user = session.get(User, wl.user_id)
        earned = _earned_for_worklog(session, wl.id)
        out.append(
            WorkLogListItem(
                id=wl.id,
                task_id=wl.task_id,
                task_name=task.name if task else "",
                user_id=wl.user_id,
                freelancer_email=user.email if user else "",
                earned=round(earned, 2),
                status=wl.status,
                created_at=wl.created_at,
            )
        )
    return WorkLogListResponse(data=out, count=len(out))


def create_payment_batch(
    session: Session, current_user: Any, date_from: datetime, date_to: datetime, worklog_ids: list[uuid.UUID]
) -> PaymentBatchReviewResponse:
    """Create a payment batch for given worklog IDs (admin only)."""
    if not worklog_ids:
        raise HTTPException(status_code=400, detail="worklog_ids cannot be empty")
    total = 0.0
    items = []
    for wl_id in worklog_ids:
        wl = session.get(WorkLog, wl_id)
        if not wl:
            raise HTTPException(status_code=404, detail=f"Worklog {wl_id} not found")
        if wl.status != "pending":
            raise HTTPException(
                status_code=400,
                detail=f"Worklog {wl_id} is not pending",
            )
        earned = _earned_for_worklog(session, wl_id)
        task = session.get(Task, wl.task_id)
        user = session.get(User, wl.user_id)
        total += earned
        items.append(
            PaymentBatchWorklogItem(
                worklog_id=wl.id,
                task_name=task.name if task else "",
                freelancer_email=user.email if user else "",
                earned=round(earned, 2),
            )
        )
    batch = PaymentBatch(total_amount=round(total, 2), status="pending")
    session.add(batch)
    session.commit()
    session.refresh(batch)
    for wl_id in worklog_ids:
        pbw = PaymentBatchWorklog(payment_batch_id=batch.id, worklog_id=wl_id)
        session.add(pbw)
    session.commit()
    return PaymentBatchReviewResponse(
        id=batch.id,
        total_amount=batch.total_amount,
        status=batch.status,
        created_at=batch.created_at,
        worklogs=items,
    )


def get_payment_batch_review(
    session: Session, current_user: Any, batch_id: uuid.UUID
) -> PaymentBatchReviewResponse:
    """Review a payment batch."""
    batch = session.get(PaymentBatch, batch_id)
    if not batch:
        raise HTTPException(status_code=404, detail="Payment batch not found")
    pbws = session.exec(
        select(PaymentBatchWorklog).where(
            PaymentBatchWorklog.payment_batch_id == batch_id
        )
    ).all()
    items = []
    for pbw in pbws:
        wl = session.get(WorkLog, pbw.worklog_id)
        if not wl:
            continue
        task = session.get(Task, wl.task_id)
        user = session.get(User, wl.user_id)
        earned = _earned_for_worklog(session, wl.id)
        items.append(
            PaymentBatchWorklogItem(
                worklog_id=wl.id,
                task_name=task.name if task else "",
                freelancer_email=user.email if user else "",
                earned=round(earned, 2),
            )
        )
    return PaymentBatchReviewResponse(
        id=batch.id,
        total_amount=batch.total_amount,
        status=batch.status,
        created_at=batch.created_at,
        worklogs=items,
    )


def confirm_payment_batch(
    session: Session, current_user: Any, batch_id: uuid.UUID
) -> PaymentBatchConfirmResponse:
    """Mark batch as completed and mark all worklogs as paid."""
    batch = session.get(PaymentBatch, batch_id)
    if not batch:
        raise HTTPException(status_code=404, detail="Payment batch not found")
    if batch.status != "pending":
        raise HTTPException(
            status_code=400,
            detail="Batch already completed",
        )
    pbws = session.exec(
        select(PaymentBatchWorklog).where(
            PaymentBatchWorklog.payment_batch_id == batch_id
        )
    ).all()
    for pbw in pbws:
        wl = session.get(WorkLog, pbw.worklog_id)
        if wl:
            wl.status = "paid"
            session.add(wl)
    batch.status = "completed"
    session.add(batch)
    session.commit()
    return PaymentBatchConfirmResponse(
        id=batch_id, status="completed", message="Payment batch confirmed"
    )
