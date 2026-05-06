import uuid 
from sqlmodel import SQLModel, Field, Relationship
from enum import Enum
from datetime import datetime, timezone, date

class PaymentBatchStatus(str, Enum): 
    DRAFT = "DRAFT"
    CONFIRMED = "CONFIRMED"
    FAILED = "FAILED"
    CANCELLED = "CANCELLED"

class PaymentBatchInclusionStatus(str, Enum):
    INCLUDED = "INCLUDED"
    EXCLUDED_WORKLOG = "EXCLUDED_WORKLOG"
    EXCLUDED_FREELANCER = "EXCLUDED_FREELANCER"

class ExclusionReason(str, Enum):
    MANUALLY_BY_WORKLOG = "MANUALLY_BY_WORKLOG"
    MANUALLY_BY_FREELANCER = "MANUALLY_BY_FREELANCER"

class PaymentBatch(SQLModel, table=True): 
    __tablename__ = "payment_batch"

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    period_start: date = Field(index=True)  
    period_end: date = Field(index=True)
    status: PaymentBatchStatus = Field(default=PaymentBatchStatus.DRAFT)
    error_message: str | None = Field(default=None, max_length=255)
    currency: str = Field(default="USD", max_length=3)

    confirmed_id: uuid.UUID | None = Field(foreign_key="user.id", default=None)
    confirmed_at: datetime | None = Field(default=None)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    gross_total_cents: int = Field(default=0) 
    net_total_cents: int = Field(default=0) 

    payment_worklogs: list["PaymentBatchWorklog"] = Relationship(back_populates="payment_batch")
    
class PaymentBatchWorklog(SQLModel, table=True):
    __tablename__ = "payment_batch_worklog"

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key = True)
    payment_batch_id: uuid.UUID = Field(foreign_key="payment_batch.id", nullable=False, ondelete="CASCADE")
    worklog_id: uuid.UUID = Field(foreign_key="worklog.id", nullable=False)
    freelancer_id: uuid.UUID = Field(foreign_key="user.id", nullable=False)

    inclusion_status: PaymentBatchInclusionStatus = Field(
        default=PaymentBatchInclusionStatus.INCLUDED, index=True
    )
    excluded_reason: ExclusionReason | None = Field(default=None)

    payment_batch: PaymentBatch = Relationship(back_populates="payment_worklogs")