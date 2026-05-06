import uuid
from datetime import date, datetime

from sqlmodel import Field, SQLModel

from app.payments.models import ExclusionReason, PaymentBatchStatus

class PaymentPreviewRequest(SQLModel):
    worklog_ids: list[uuid.UUID] = Field(default_factory=list)
    excluded_worklog_ids: list[uuid.UUID] = Field(default_factory=list)
    excluded_freelancer_ids: list[uuid.UUID] = Field(default_factory=list)

class WorklogPreviewItemPublic(SQLModel):
    id: uuid.UUID
    task_title: str
    freelancer_id: uuid.UUID
    freelancer_name: str
    total_minutes: int
    total_amount_cents: int
    is_excluded: bool
    exclusion_reason: ExclusionReason | None = None

class PaymentPreviewPublic(SQLModel):
    included: list[WorklogPreviewItemPublic]
    excluded: list[WorklogPreviewItemPublic]
    gross_total_cents: int
    net_total_cents: int
    included_count: int
    excluded_count: int

class PaymentConfirmRequest(SQLModel):
    worklog_ids: list[uuid.UUID] = Field(default_factory=list)
    excluded_worklog_ids: list[uuid.UUID] = Field(default_factory=list)
    excluded_freelancer_ids: list[uuid.UUID] = Field(default_factory=list)
    start_date: date
    end_date: date

class PaymentConfirmationPublic(SQLModel):
    batch_id: uuid.UUID
    batch_reference: str
    total_amount_cents: int
    included_count: int
    excluded_count: int
    status: PaymentBatchStatus
    confirmed_at: datetime

class PaymentBatchPublic(SQLModel):
    id: uuid.UUID
    gross_total_cents: int
    net_total_cents: int