from typing import List, Optional
import uuid
from datetime import date, datetime, timezone
from enum import Enum

from sqlmodel import Field, Relationship, SQLModel

class RemittanceStatus(str, Enum):
    UNREMITTED = "UNREMITTED"
    REMITTED = "REMITTED"

class Worklog(SQLModel, table=True): 
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    task_id: uuid.UUID = Field(foreign_key="task.id", nullable=False, ondelete="CASCADE", index=True)
    freelancer_id: uuid.UUID = Field(foreign_key="user.id", nullable=False, index=True) 
    period_start: date = Field(index=True)
    period_end: date = Field(index=True)
    remittance_status: RemittanceStatus = Field(
        default=RemittanceStatus.UNREMITTED, index=True
    )
    hourly_rate_cents: int = Field(default=0)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    is_excluded: bool = Field(default=False, index=True)

    time_entries: List["TimeEntry"] = Relationship(back_populates="worklog", cascade_delete=True)
    task: Optional["Task"] = Relationship(back_populates="worklogs")
    freelancer: "User" = Relationship(back_populates="worklogs")

class TimeEntry(SQLModel, table=True):
    __tablename__ = "time_entry"

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    worklog_id: uuid.UUID = Field(foreign_key="worklog.id", nullable=False, ondelete="CASCADE", index=True)
    started_at: datetime 
    ended_at: datetime 
    duration_minutes: int = Field(default=0)
    description: str | None = Field(nullable=True, default=None)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    worklog: Worklog = Relationship(back_populates="time_entries")

class Task(SQLModel, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True, index=True)
    title: str = Field(nullable=False, min_length=1, max_length=255)
    description: str | None = Field(nullable=True, max_length=1024, default=None)

    worklogs: list[Worklog] = Relationship(back_populates="task")