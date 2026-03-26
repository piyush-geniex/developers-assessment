"""
Settlement System Models for WorkLog Settlement System.
"""

import uuid
from datetime import date, datetime
from decimal import Decimal
from enum import Enum

from pydantic import Field
from sqlmodel import Field, Relationship, SQLModel


# ============== ENUMS ==============

class RemittanceStatus(str, Enum):
    PENDING = "PENDING"
    PROCESSING = "PROCESSING"
    COMPLETED = "COMPLETED"
    FAILED = "FAILED"
    CANCELLED = "CANCELLED"


class SettlementStatus(str, Enum):
    DRAFT = "DRAFT"
    CONFIRMED = "CONFIRMED"
    REMITTED = "REMITTED"
    PARTIALLY_REMITTED = "PARTIALLY_REMITTED"
    CANCELLED = "CANCELLED"


class AdjustmentType(str, Enum):
    DEDUCTION = "DEDUCTION"
    BONUS = "BONUS"


class AdjustmentScope(str, Enum):
    PAST_ONLY = "PAST_ONLY"
    FUTURE_ONLY = "FUTURE_ONLY"
    ALL = "ALL"


# ============== Worker Model ==============

class WorkerBase(SQLModel):
    full_name: str = Field(max_length=255)
    email: str = Field(max_length=255, unique=True, index=True)
    is_active: bool = True
    hourly_rate: Decimal = Field(default=Decimal("0.00"), max_digits=10, decimal_places=2)


class WorkerCreate(WorkerBase):
    pass


class WorkerUpdate(SQLModel):
    full_name: str | None = Field(default=None, max_length=255)
    email: str | None = Field(default=None, max_length=255)
    is_active: bool | None = None
    hourly_rate: Decimal | None = Field(default=None, max_digits=10, decimal_places=2)


class Worker(WorkerBase, table=True):
    __tablename__ = "workers"
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    created_at: datetime = Field(default_factory=datetime.utcnow, index=True)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    worklogs: list["WorkLog"] = Relationship(
        back_populates="worker",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"}
    )
    adjustments: list["Adjustment"] = Relationship(
        back_populates="worker",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"}
    )
    remittances: list["Remittance"] = Relationship(
        back_populates="worker",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"}
    )
    settlements: list["Settlement"] = Relationship(
        back_populates="worker",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"}
    )


# ============== WorkLog Model ==============

class WorkLogBase(SQLModel):
    task_id: str = Field(max_length=255, index=True)
    task_description: str | None = Field(default=None, max_length=1000)
    period_start: date = Field(index=True)
    period_end: date = Field(index=True)


class WorkLogCreate(WorkLogBase):
    worker_id: uuid.UUID


class WorkLogUpdate(SQLModel):
    task_description: str | None = Field(default=None, max_length=1000)
    period_end: date | None = None


class WorkLog(WorkLogBase, table=True):
    __tablename__ = "worklogs"
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    worker_id: uuid.UUID = Field(
        foreign_key="workers.id", nullable=False, index=True, ondelete="CASCADE"
    )
    created_at: datetime = Field(default_factory=datetime.utcnow, index=True)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    worker: Worker | None = Relationship(back_populates="worklogs")
    time_segments: list["TimeSegment"] = Relationship(
        back_populates="worklog",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"}
    )


# ============== TimeSegment Model ==============

class TimeSegmentBase(SQLModel):
    hours_worked: Decimal = Field(max_digits=8, decimal_places=2)
    description: str | None = Field(default=None, max_length=500)
    work_date: date = Field(index=True)


class TimeSegmentCreate(TimeSegmentBase):
    worklog_id: uuid.UUID


class TimeSegmentUpdate(SQLModel):
    hours_worked: Decimal | None = Field(default=None, max_digits=8, decimal_places=2)
    description: str | None = Field(default=None, max_length=500)


class TimeSegment(TimeSegmentBase, table=True):
    __tablename__ = "time_segments"
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    worklog_id: uuid.UUID = Field(
        foreign_key="worklogs.id", nullable=False, index=True, ondelete="CASCADE"
    )
    created_at: datetime = Field(default_factory=datetime.utcnow, index=True)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    worklog: WorkLog | None = Relationship(back_populates="time_segments")


# ============== Adjustment Model ==============

class AdjustmentBase(SQLModel):
    amount: Decimal = Field(max_digits=10, decimal_places=2)
    adjustment_type: AdjustmentType = Field(default=AdjustmentType.DEDUCTION)
    scope: AdjustmentScope = Field(default=AdjustmentScope.ALL)
    reason: str = Field(max_length=1000)
    reference_period_start: date = Field(index=True)
    reference_period_end: date = Field(index=True)


class AdjustmentCreate(AdjustmentBase):
    worker_id: uuid.UUID


class AdjustmentUpdate(SQLModel):
    reason: str | None = Field(default=None, max_length=1000)


class Adjustment(AdjustmentBase, table=True):
    __tablename__ = "adjustments"
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    worker_id: uuid.UUID = Field(
        foreign_key="workers.id", nullable=False, index=True, ondelete="CASCADE"
    )
    created_at: datetime = Field(default_factory=datetime.utcnow, index=True)
    applied: bool = Field(default=False, index=True)
    worker: Worker | None = Relationship(back_populates="adjustments")


# ============== Junction Tables ==============

class SettlementWorkLog(SQLModel, table=True):
    __tablename__ = "settlement_worklogs"
    settlement_id: uuid.UUID = Field(
        foreign_key="settlements.id", primary_key=True, index=True
    )
    worklog_id: uuid.UUID = Field(
        foreign_key="worklogs.id", primary_key=True, index=True
    )
    hours_included: Decimal = Field(default=Decimal("0.00"), max_digits=8, decimal_places=2)


class SettlementAdjustment(SQLModel, table=True):
    __tablename__ = "settlement_adjustments"
    settlement_id: uuid.UUID = Field(
        foreign_key="settlements.id", primary_key=True, index=True
    )
    adjustment_id: uuid.UUID = Field(
        foreign_key="adjustments.id", primary_key=True, index=True
    )
    amount_applied: Decimal = Field(default=Decimal("0.00"), max_digits=10, decimal_places=2)


# ============== Settlement Model ==============

class SettlementBase(SQLModel):
    period_start: date = Field(index=True)
    period_end: date = Field(index=True)
    total_hours: Decimal = Field(default=Decimal("0.00"), max_digits=10, decimal_places=2)
    gross_amount: Decimal = Field(default=Decimal("0.00"), max_digits=12, decimal_places=2)
    total_adjustments: Decimal = Field(default=Decimal("0.00"), max_digits=12, decimal_places=2)
    net_amount: Decimal = Field(default=Decimal("0.00"), max_digits=12, decimal_places=2)
    status: SettlementStatus = Field(default=SettlementStatus.DRAFT)


class SettlementCreate(SettlementBase):
    worker_id: uuid.UUID


class SettlementUpdate(SQLModel):
    status: SettlementStatus | None = None


class Settlement(SettlementBase, table=True):
    __tablename__ = "settlements"
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    worker_id: uuid.UUID = Field(
        foreign_key="workers.id", nullable=False, index=True, ondelete="CASCADE"
    )
    created_at: datetime = Field(default_factory=datetime.utcnow, index=True)
    confirmed_at: datetime | None = Field(default=None, index=True)
    notes: str | None = Field(default=None, max_length=2000)
    worker: Worker | None = Relationship(back_populates="settlements")
    remittance: "Remittance | None" = Relationship(
        back_populates="settlement",
        sa_relationship_kwargs={"uselist": False}
    )


# ============== Remittance Model ==============

class RemittanceBase(SQLModel):
    amount: Decimal = Field(max_digits=12, decimal_places=2)
    status: RemittanceStatus = Field(default=RemittanceStatus.PENDING)
    payment_reference: str | None = Field(default=None, max_length=255)
    failure_reason: str | None = Field(default=None, max_length=1000)


class RemittanceCreate(RemittanceBase):
    worker_id: uuid.UUID
    settlement_id: uuid.UUID


class RemittanceUpdate(SQLModel):
    status: RemittanceStatus | None = None
    payment_reference: str | None = Field(default=None, max_length=255)
    failure_reason: str | None = Field(default=None, max_length=1000)


class Remittance(RemittanceBase, table=True):
    __tablename__ = "remittances"
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    worker_id: uuid.UUID = Field(
        foreign_key="workers.id", nullable=False, index=True, ondelete="CASCADE"
    )
    settlement_id: uuid.UUID = Field(
        foreign_key="settlements.id", nullable=False, index=True, unique=True, ondelete="RESTRICT"
    )
    created_at: datetime = Field(default_factory=datetime.utcnow, index=True)
    processed_at: datetime | None = Field(default=None)
    worker: Worker | None = Relationship(back_populates="remittances")
    settlement: Settlement | None = Relationship(back_populates="remittance")


# ============== Response Models ==============

class TimeSegmentPublic(TimeSegmentBase):
    id: uuid.UUID
    worklog_id: uuid.UUID
    created_at: datetime


class WorkLogPublic(WorkLogBase):
    id: uuid.UUID
    worker_id: uuid.UUID
    total_hours: Decimal = Field(default=Decimal("0.00"))
    calculated_amount: Decimal = Field(default=Decimal("0.00"))
    remittance_status: RemittanceStatus | None = Field(default=None)
    created_at: datetime


class WorkLogsPublic(SQLModel):
    data: list[WorkLogPublic]
    count: int


class RemittancePublic(RemittanceBase):
    id: uuid.UUID
    worker_id: uuid.UUID
    settlement_id: uuid.UUID
    created_at: datetime
    processed_at: datetime | None


class RemittanceGenerationResult(SQLModel):
    worker_id: uuid.UUID
    worker_name: str
    settlement_id: uuid.UUID | None = Field(default=None)
    remittance_id: uuid.UUID | None = Field(default=None)
    status: str
    amount: Decimal = Field(default=Decimal("0.00"))


class GenerateRemittancesResponse(SQLModel):
    results: list[RemittanceGenerationResult]
    total_generated: int
    total_amount: Decimal
    message: str


class Message(SQLModel):
    message: str
