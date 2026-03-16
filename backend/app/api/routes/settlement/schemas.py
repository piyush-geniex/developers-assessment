import uuid
from datetime import date, datetime

from pydantic import BaseModel


class RemittanceLineItemResponse(BaseModel):
    id: uuid.UUID
    work_log_id: uuid.UUID
    amount: float
    previously_remitted: float


class RemittanceResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    amount: float
    status: str
    period_start: date
    period_end: date
    created_at: datetime
    line_items: list[RemittanceLineItemResponse]


class GenerateRemittancesResponse(BaseModel):
    remittances: list[RemittanceResponse]


class TimeSegmentResponse(BaseModel):
    id: uuid.UUID
    hours: float
    description: str | None
    is_active: bool
    recorded_at: datetime


class AdjustmentResponse(BaseModel):
    id: uuid.UUID
    amount: float
    reason: str
    created_at: datetime


class WorkLogDetailResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    task_description: str
    hourly_rate: float
    total_hours: float
    gross_amount: float
    adjustments_total: float
    net_amount: float
    remitted_amount: float
    unremitted_amount: float
    time_segments: list[TimeSegmentResponse]
    adjustments: list[AdjustmentResponse]


class ListWorkLogsResponse(BaseModel):
    worklogs: list[WorkLogDetailResponse]
