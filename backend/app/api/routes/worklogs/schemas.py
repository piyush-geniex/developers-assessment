"""Pydantic schemas for worklog payment domain."""

import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, field_validator


class TimeEntryPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    worklog_id: uuid.UUID
    hours: float
    rate: float
    description: str | None
    logged_at: datetime

    @field_validator("hours")
    @classmethod
    def validate_hours(cls, v: float) -> float:
        if v is None:
            raise ValueError("hours is required")
        if not isinstance(v, (int, float)):
            raise ValueError("hours must be a number")
        if v < 0:
            raise ValueError("hours cannot be negative")
        return float(v)

    @field_validator("rate")
    @classmethod
    def validate_rate(cls, v: float) -> float:
        if v is None:
            raise ValueError("rate is required")
        if not isinstance(v, (int, float)):
            raise ValueError("rate must be a number")
        if v < 0:
            raise ValueError("rate cannot be negative")
        return float(v)


class WorkLogListItem(BaseModel):
    id: uuid.UUID
    task_id: uuid.UUID
    task_name: str
    user_id: uuid.UUID
    freelancer_email: str
    earned: float
    status: str
    created_at: datetime


class WorkLogListResponse(BaseModel):
    data: list[WorkLogListItem]
    count: int


class WorkLogDetailResponse(BaseModel):
    id: uuid.UUID
    task_id: uuid.UUID
    task_name: str
    user_id: uuid.UUID
    freelancer_email: str
    status: str
    created_at: datetime
    earned: float
    time_entries: list[TimeEntryPublic]


class PaymentBatchCreate(BaseModel):
    date_from: datetime
    date_to: datetime
    worklog_ids: list[uuid.UUID]

    @field_validator("worklog_ids")
    @classmethod
    def validate_worklog_ids(cls, v: list) -> list:
        if v is None:
            raise ValueError("worklog_ids is required")
        if not isinstance(v, list):
            raise ValueError("worklog_ids must be a list")
        return v


class PaymentBatchWorklogItem(BaseModel):
    worklog_id: uuid.UUID
    task_name: str
    freelancer_email: str
    earned: float


class PaymentBatchReviewResponse(BaseModel):
    id: uuid.UUID
    total_amount: float
    status: str
    created_at: datetime
    worklogs: list[PaymentBatchWorklogItem]


class PaymentBatchConfirmResponse(BaseModel):
    id: uuid.UUID
    status: str
    message: str
