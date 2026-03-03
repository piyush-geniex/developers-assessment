import uuid
from datetime import date, datetime

from sqlmodel import Field, SQLModel

REMITTANCE_STATUS_PENDING = "PENDING"
REMITTANCE_STATUS_PAID = "PAID"
REMITTANCE_STATUS_FAILED = "FAILED"
REMITTANCE_STATUS_CANCELLED = "CANCELLED"
RECOVERABLE_STATUSES = [REMITTANCE_STATUS_FAILED, REMITTANCE_STATUS_CANCELLED]

WORKLOG_STATUS_ACTIVE = "ACTIVE"
WORKLOG_STATUS_REMOVED = "REMOVED"


class Remittance(SQLModel, table=True):
    __tablename__ = "remittance"

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    user_id: uuid.UUID = Field(foreign_key="user.id", index=True)
    total_amount: float = Field(default=0.0)
    status: str = Field(default=REMITTANCE_STATUS_PENDING, index=True)
    period_start: date = Field()
    period_end: date = Field()
    created_at: datetime = Field(default_factory=datetime.utcnow, index=True)


class WorkLog(SQLModel, table=True):
    __tablename__ = "worklog"

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    user_id: uuid.UUID = Field(foreign_key="user.id", index=True)
    task: str = Field(max_length=255)
    hours: float = Field(default=0.0)
    rate_per_hour: float = Field(default=0.0)
    adjustment: float = Field(default=0.0)
    remittance_id: uuid.UUID | None = Field(
        default=None, foreign_key="remittance.id", index=True
    )
    status: str = Field(default=WORKLOG_STATUS_ACTIVE, index=True)
    created_at: datetime = Field(default_factory=datetime.utcnow, index=True)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    @property
    def amount(self) -> float:
        return round(self.hours * self.rate_per_hour + self.adjustment, 2)
