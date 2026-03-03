import uuid
from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, field_validator


class WorkLogResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    task: str
    hours: float
    rate_per_hour: float
    adjustment: float
    amount: float
    remittance_id: uuid.UUID | None
    status: Literal["ACTIVE", "REMOVED"]
    created_at: datetime

    @field_validator("hours")
    @classmethod
    def hours_must_not_be_negative(cls, value: float) -> float:
        if value < 0:
            raise ValueError("hours cannot be negative")
        return value

    @field_validator("rate_per_hour")
    @classmethod
    def rate_must_not_be_negative(cls, value: float) -> float:
        if value < 0:
            raise ValueError("rate_per_hour cannot be negative")
        return value


class WorkLogListResponse(BaseModel):
    data: list[WorkLogResponse]
    count: int


class RemittanceResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    total_amount: float
    status: Literal["PENDING", "PAID", "FAILED", "CANCELLED"]
    period_start: date
    period_end: date
    created_at: datetime

    @field_validator("period_end")
    @classmethod
    def period_end_not_before_start(cls, value: date, info) -> date:
        if "period_start" in info.data and value < info.data["period_start"]:
            raise ValueError("period_end cannot be before period_start")
        return value


class GenerateRemittancesResponse(BaseModel):
    remittances: list[RemittanceResponse]
    processed: int
    total: int
