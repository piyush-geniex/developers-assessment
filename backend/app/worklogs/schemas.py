import uuid
from datetime import date, datetime

from sqlmodel import SQLModel
class CursorPaginationPublic(SQLModel):
    limit: int
    next_cursor: str | None = None  
    prev_cursor: str | None = None 
    has_more: bool

# Worklog row
class WorklogListItemPublic(SQLModel):
    id: uuid.UUID
    task_id: uuid.UUID
    task_title: str
    freelancer_id: uuid.UUID
    freelancer_name: str
    freelancer_email: str
    period_start: date
    period_end: date
    total_minutes: int
    total_amount_cents: int
    remittance_status: str
    hourly_rate_cents: int
    is_excluded: bool
    excluded_by_freelancer: bool = False
    exclusion_reason: str | None = None
    created_at: datetime
    updated_at: datetime


class TimeEntryPublic(SQLModel):
    id: uuid.UUID
    started_at: datetime
    ended_at: datetime
    duration_minutes: int
    description: str | None
    created_at: datetime


# Worklog detail modal
class WorklogDetailPublic(SQLModel):
    id: uuid.UUID
    task_id: uuid.UUID
    task_title: str
    task_description: str | None
    freelancer_id: uuid.UUID
    freelancer_name: str
    freelancer_email: str
    hourly_rate_cents: int
    total_minutes: int
    total_amount_cents: int
    remittance_status: str
    time_entries: list[TimeEntryPublic]

class TaskPublic(SQLModel):
    id: uuid.UUID
    title: str
    description: str | None


class WorklogsListPublic(SQLModel):
    data: list[WorklogListItemPublic]
    pagination: CursorPaginationPublic


class WorklogDetailResponse(SQLModel):
    data: WorklogDetailPublic
