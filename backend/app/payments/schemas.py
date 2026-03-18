import uuid
import re
from datetime import datetime
from typing import Optional, List, Any
from pydantic import BaseModel, Field, field_validator

class PaymentProcessRequest(BaseModel):
    worklog_ids: List[uuid.UUID]
    freelancer_ids: List[uuid.UUID]

    @field_validator("worklog_ids")
    @classmethod
    def v_worklog_ids(cls, v: List[uuid.UUID]) -> List[uuid.UUID]:
        if v is None:
            raise ValueError("worklog_ids is required")
        return v

    @field_validator("freelancer_ids")
    @classmethod
    def v_freelancer_ids(cls, v: List[uuid.UUID]) -> List[uuid.UUID]:
        if v is None:
            raise ValueError("freelancer_ids is required")
        return v

class WorklogPublic(BaseModel):
    id: uuid.UUID
    task_id: str
    task_title: str
    freelancer_id: str
    freelancer_name: str
    status: str
    earnings: float
    entries_count: int
    created_at: datetime

    @field_validator("id", "task_id", "task_title", "freelancer_id", "freelancer_name", "status", "earnings", "entries_count", "created_at")
    @classmethod
    def v_fields(cls, v: Any) -> Any:
        if v is None:
            raise ValueError("field is required")
        return v

class TimeEntryPublic(BaseModel):
    id: uuid.UUID
    hours: float
    rate: float
    description: str
    date: str
    created_at: datetime

    @field_validator("id", "hours", "rate", "description", "date", "created_at")
    @classmethod
    def v_fields(cls, v: Any) -> Any:
        if v is None:
            raise ValueError("field is required")
        return v
