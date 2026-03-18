import uuid
from datetime import date
from typing import Any

from fastapi import APIRouter, HTTPException, Query
from sqlmodel import func, select

from app.api.deps import CurrentUser, SessionDep, get_current_active_superuser
from app.models import (
    TimeEntry,
    TimeEntryCreate,
    TimeEntryPublic,
    WorkLog,
    WorkLogCreate,
    WorkLogDetailResponse,
    WorkLogListItem,
    WorkLogPublic,
    WorkLogsPublic,
)

router = APIRouter(prefix="/worklogs", tags=["worklogs"])


@router.get("/", response_model=WorkLogsPublic)
def list_worklogs(
    session: SessionDep,
    current_user: CurrentUser,
    skip: int = 0,
    limit: int = 100,
    remittance_status: str | None = Query(None, description="REMITTED or UNREMITTED"),
    date_from: date | None = Query(None),
    date_to: date | None = Query(None),
) -> Any:
    """
    List worklogs with amount per worklog. Admin only. Filter by remittance status and/or entry date range.
    """
    get_current_active_superuser(current_user)
    stmt = select(WorkLog)
    if remittance_status == "REMITTED":
        stmt = stmt.where(WorkLog.remittance_id.isnot(None))
    elif remittance_status == "UNREMITTED":
        stmt = stmt.where(WorkLog.remittance_id.is_(None))
    if date_from is not None or date_to is not None:
        entry_stmt = select(TimeEntry.worklog_id)
        if date_from is not None:
            entry_stmt = entry_stmt.where(TimeEntry.entry_date >= date_from)
        if date_to is not None:
            entry_stmt = entry_stmt.where(TimeEntry.entry_date <= date_to)
        stmt = stmt.where(WorkLog.id.in_(entry_stmt))
    count_stmt = select(func.count()).select_from(stmt.subquery())
    total = session.exec(count_stmt).one()
    stmt = stmt.offset(skip).limit(limit)
    worklogs = session.exec(stmt).all()
    out = []
    for wl in worklogs:
        entries = session.exec(select(TimeEntry).where(TimeEntry.worklog_id == wl.id)).all()
        amt = sum(e.hours * e.rate for e in entries)
        status = "REMITTED" if wl.remittance_id else "UNREMITTED"
        out.append(
            WorkLogListItem(
                id=wl.id,
                task_name=wl.task_name,
                owner_id=wl.owner_id,
                amount=round(amt, 2),
                remittance_status=status,
                created_at=wl.created_at,
            )
        )
    return WorkLogsPublic(data=out, count=total)


@router.get("/{worklog_id}", response_model=WorkLogDetailResponse)
def get_worklog(
    session: SessionDep,
    current_user: CurrentUser,
    worklog_id: uuid.UUID,
) -> Any:
    """
    Get a worklog with its time entries. Admin only.
    """
    get_current_active_superuser(current_user)
    wl = session.get(WorkLog, worklog_id)
    if not wl:
        raise HTTPException(status_code=404, detail="Worklog not found")
    entries = session.exec(select(TimeEntry).where(TimeEntry.worklog_id == worklog_id)).all()
    return WorkLogDetailResponse(
        worklog=WorkLogPublic(
            id=wl.id,
            task_name=wl.task_name,
            owner_id=wl.owner_id,
            created_at=wl.created_at,
            updated_at=wl.updated_at,
            remittance_id=wl.remittance_id,
        ),
        entries=[
            TimeEntryPublic(
                id=e.id,
                worklog_id=e.worklog_id,
                hours=e.hours,
                rate=e.rate,
                entry_date=e.entry_date,
                created_at=e.created_at,
            )
            for e in entries
        ],
    )


@router.post("/", response_model=WorkLogPublic)
def create_worklog(
    *,
    session: SessionDep,
    current_user: CurrentUser,
    payload: WorkLogCreate,
) -> Any:
    """
    Create a new worklog. Admin only.
    """
    get_current_active_superuser(current_user)
    wl = WorkLog(
        task_name=payload.task_name,
        owner_id=payload.owner_id,
    )
    session.add(wl)
    session.commit()
    session.refresh(wl)
    return wl


@router.post("/{worklog_id}/entries/", response_model=TimeEntryPublic)
def create_time_entry(
    *,
    session: SessionDep,
    current_user: CurrentUser,
    worklog_id: uuid.UUID,
    payload: TimeEntryCreate,
) -> Any:
    """
    Add a time entry to a worklog. Admin only.
    """
    get_current_active_superuser(current_user)
    wl = session.get(WorkLog, worklog_id)
    if not wl:
        raise HTTPException(status_code=404, detail="Worklog not found")
    entry = TimeEntry(
        worklog_id=worklog_id,
        hours=payload.hours,
        rate=payload.rate,
        entry_date=payload.entry_date,
    )
    session.add(entry)
    session.commit()
    session.refresh(entry)
    return entry
