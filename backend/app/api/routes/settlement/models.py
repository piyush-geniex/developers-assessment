import uuid
from datetime import date, datetime

from sqlmodel import Field, Relationship, SQLModel


class WorkLog(SQLModel, table=True):
    __tablename__ = "work_log"

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    user_id: uuid.UUID = Field(foreign_key="user.id", index=True)
    task_description: str = Field(max_length=500)
    hourly_rate: float
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    time_segments: list["TimeSegment"] = Relationship(back_populates="work_log")
    adjustments: list["Adjustment"] = Relationship(back_populates="work_log")
    remittance_line_items: list["RemittanceLineItem"] = Relationship(
        back_populates="work_log"
    )


class TimeSegment(SQLModel, table=True):
    __tablename__ = "time_segment"

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    work_log_id: uuid.UUID = Field(foreign_key="work_log.id", index=True)
    hours: float
    description: str | None = Field(default=None, max_length=500)
    is_active: bool = Field(default=True)
    recorded_at: datetime
    created_at: datetime = Field(default_factory=datetime.utcnow)

    work_log: WorkLog = Relationship(back_populates="time_segments")


class Adjustment(SQLModel, table=True):
    __tablename__ = "adjustment"

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    work_log_id: uuid.UUID = Field(foreign_key="work_log.id", index=True)
    amount: float
    reason: str = Field(max_length=500)
    created_at: datetime = Field(default_factory=datetime.utcnow)

    work_log: WorkLog = Relationship(back_populates="adjustments")


class Remittance(SQLModel, table=True):
    __tablename__ = "remittance"

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    user_id: uuid.UUID = Field(foreign_key="user.id", index=True)
    amount: float
    status: str = Field(default="PENDING", index=True)
    period_start: date
    period_end: date
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    line_items: list["RemittanceLineItem"] = Relationship(
        back_populates="remittance"
    )


class RemittanceLineItem(SQLModel, table=True):
    __tablename__ = "remittance_line_item"

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    remittance_id: uuid.UUID = Field(foreign_key="remittance.id", index=True)
    work_log_id: uuid.UUID = Field(foreign_key="work_log.id", index=True)
    amount: float
    previously_remitted: float

    remittance: Remittance = Relationship(back_populates="line_items")
    work_log: WorkLog = Relationship(back_populates="remittance_line_items")
