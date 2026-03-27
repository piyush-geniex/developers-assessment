import uuid
from datetime import datetime, timezone

from pydantic import EmailStr, field_validator
from sqlmodel import Field, Relationship, SQLModel


# Shared properties
class UserBase(SQLModel):
    email: EmailStr = Field(unique=True, index=True, max_length=255)
    is_active: bool = True
    is_superuser: bool = False
    full_name: str | None = Field(default=None, max_length=255)


# Properties to receive via API on creation
class UserCreate(UserBase):
    password: str = Field(min_length=8, max_length=128)


class UserRegister(SQLModel):
    email: EmailStr = Field(max_length=255)
    password: str = Field(min_length=8, max_length=128)
    full_name: str | None = Field(default=None, max_length=255)


# Properties to receive via API on update, all are optional
class UserUpdate(UserBase):
    email: EmailStr | None = Field(default=None, max_length=255)  # type: ignore
    password: str | None = Field(default=None, min_length=8, max_length=128)


class UserUpdateMe(SQLModel):
    full_name: str | None = Field(default=None, max_length=255)
    email: EmailStr | None = Field(default=None, max_length=255)


class UpdatePassword(SQLModel):
    current_password: str = Field(min_length=8, max_length=128)
    new_password: str = Field(min_length=8, max_length=128)


# Database model, database table inferred from class name
class User(UserBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    hashed_password: str
    items: list["Item"] = Relationship(back_populates="owner", cascade_delete=True)
    work_logs: list["WorkLog"] = Relationship(
        back_populates="user", cascade_delete=True
    )
    remittances: list["Remittance"] = Relationship(
        back_populates="user", cascade_delete=True
    )


# Properties to return via API, id is always required
class UserPublic(UserBase):
    id: uuid.UUID


class UsersPublic(SQLModel):
    data: list[UserPublic]
    count: int


# Shared properties
class ItemBase(SQLModel):
    title: str = Field(min_length=1, max_length=255)
    description: str | None = Field(default=None, max_length=255)


# Properties to receive on item creation
class ItemCreate(ItemBase):
    pass


# Properties to receive on item update
class ItemUpdate(ItemBase):
    title: str | None = Field(default=None, min_length=1, max_length=255)  # type: ignore


# Database model, database table inferred from class name
class Item(ItemBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    owner_id: uuid.UUID = Field(
        foreign_key="user.id", nullable=False, ondelete="CASCADE"
    )
    owner: User | None = Relationship(back_populates="items")


# Properties to return via API, id is always required
class ItemPublic(ItemBase):
    id: uuid.UUID
    owner_id: uuid.UUID


class ItemsPublic(SQLModel):
    data: list[ItemPublic]
    count: int


# Generic message
class Message(SQLModel):
    message: str


# JSON payload containing access token
class Token(SQLModel):
    access_token: str
    token_type: str = "bearer"


# Contents of JWT token
class TokenPayload(SQLModel):
    sub: str | None = None


class NewPassword(SQLModel):
    token: str
    new_password: str = Field(min_length=8, max_length=128)


# ---------------------------------------------------------------------------
# WorkLog domain models
# ---------------------------------------------------------------------------


class WorkLogBase(SQLModel):
    task_name: str = Field(max_length=255)
    hourly_rate: float = Field(gt=0)
    description: str | None = Field(default=None, max_length=500)

    @field_validator("task_name")
    @classmethod
    def validate_task_name(cls, v: str) -> str:
        if v is None:
            raise ValueError("task_name is required")
        if not isinstance(v, str):
            raise ValueError("task_name must be a string")
        v = v.strip()
        if len(v) == 0:
            raise ValueError("task_name cannot be empty")
        if len(v) > 255:
            raise ValueError("task_name too long")
        return v

    @field_validator("hourly_rate")
    @classmethod
    def validate_hourly_rate(cls, v: float) -> float:
        if v is None:
            raise ValueError("hourly_rate is required")
        if not isinstance(v, (int, float)):
            raise ValueError("hourly_rate must be a number")
        if v <= 0:
            raise ValueError("hourly_rate must be greater than 0")
        return float(v)

    @field_validator("description")
    @classmethod
    def validate_description(cls, v: str | None) -> str | None:
        if v is None:
            return v
        if not isinstance(v, str):
            raise ValueError("description must be a string")
        v = v.strip()
        if len(v) > 500:
            raise ValueError("description too long")
        return v


class WorkLog(WorkLogBase, table=True):
    __tablename__ = "work_log"
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    user_id: uuid.UUID = Field(
        foreign_key="user.id", nullable=False, ondelete="CASCADE", index=True
    )
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc), index=True
    )
    user: User | None = Relationship(back_populates="work_logs")
    time_segments: list["TimeSegment"] = Relationship(
        back_populates="work_log", cascade_delete=True
    )
    adjustments: list["Adjustment"] = Relationship(
        back_populates="work_log", cascade_delete=True
    )
    remittance_line_items: list["RemittanceLineItem"] = Relationship(
        back_populates="work_log"
    )


class WorkLogPublic(SQLModel):
    """Response model for a single worklog with computed fields."""

    id: uuid.UUID
    user_id: uuid.UUID
    task_name: str
    hourly_rate: float
    description: str | None
    created_at: datetime
    amount: float
    remittance_status: str


class WorkLogsPublic(SQLModel):
    data: list[WorkLogPublic]
    count: int


# ---------------------------------------------------------------------------
# TimeSegment domain models
# ---------------------------------------------------------------------------


class TimeSegmentBase(SQLModel):
    start_time: datetime
    end_time: datetime

    @field_validator("start_time")
    @classmethod
    def validate_start_time(cls, v: datetime) -> datetime:
        if v is None:
            raise ValueError("start_time is required")
        return v

    @field_validator("end_time")
    @classmethod
    def validate_end_time(cls, v: datetime) -> datetime:
        if v is None:
            raise ValueError("end_time is required")
        return v


class TimeSegment(TimeSegmentBase, table=True):
    __tablename__ = "time_segment"
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    work_log_id: uuid.UUID = Field(
        foreign_key="work_log.id", nullable=False, ondelete="CASCADE", index=True
    )
    work_log: WorkLog | None = Relationship(back_populates="time_segments")


class TimeSegmentPublic(TimeSegmentBase):
    id: uuid.UUID
    work_log_id: uuid.UUID


# ---------------------------------------------------------------------------
# Adjustment domain models
# ---------------------------------------------------------------------------


class AdjustmentBase(SQLModel):
    amount: float
    reason: str = Field(max_length=500)

    @field_validator("amount")
    @classmethod
    def validate_amount(cls, v: float) -> float:
        if v is None:
            raise ValueError("amount is required")
        if not isinstance(v, (int, float)):
            raise ValueError("amount must be a number")
        return float(v)

    @field_validator("reason")
    @classmethod
    def validate_reason(cls, v: str) -> str:
        if v is None:
            raise ValueError("reason is required")
        if not isinstance(v, str):
            raise ValueError("reason must be a string")
        v = v.strip()
        if len(v) == 0:
            raise ValueError("reason cannot be empty")
        if len(v) > 500:
            raise ValueError("reason too long")
        return v


class Adjustment(AdjustmentBase, table=True):
    __tablename__ = "adjustment"
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    work_log_id: uuid.UUID = Field(
        foreign_key="work_log.id", nullable=False, ondelete="CASCADE", index=True
    )
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc), index=True
    )
    work_log: WorkLog | None = Relationship(back_populates="adjustments")


class AdjustmentPublic(AdjustmentBase):
    id: uuid.UUID
    work_log_id: uuid.UUID
    created_at: datetime


# ---------------------------------------------------------------------------
# Remittance domain models
# ---------------------------------------------------------------------------


class Remittance(SQLModel, table=True):
    __tablename__ = "remittance"
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    user_id: uuid.UUID = Field(
        foreign_key="user.id", nullable=False, ondelete="CASCADE", index=True
    )
    total_amount: float = Field(default=0.0)
    status: str = Field(default="PENDING", max_length=20, index=True)
    period_start: datetime | None = Field(default=None)
    period_end: datetime | None = Field(default=None)
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc), index=True
    )
    user: User | None = Relationship(back_populates="remittances")
    line_items: list["RemittanceLineItem"] = Relationship(
        back_populates="remittance", cascade_delete=True
    )


class RemittanceLineItemPublic(SQLModel):
    id: uuid.UUID
    work_log_id: uuid.UUID
    amount: float


class RemittancePublic(SQLModel):
    """Response model for a single remittance."""

    id: uuid.UUID
    user_id: uuid.UUID
    total_amount: float
    status: str
    period_start: datetime | None
    period_end: datetime | None
    created_at: datetime
    line_items: list[RemittanceLineItemPublic]


class RemittancesPublic(SQLModel):
    data: list[RemittancePublic]
    count: int


# ---------------------------------------------------------------------------
# RemittanceLineItem domain models
# ---------------------------------------------------------------------------


class RemittanceLineItem(SQLModel, table=True):
    __tablename__ = "remittance_line_item"
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    remittance_id: uuid.UUID = Field(
        foreign_key="remittance.id", nullable=False, ondelete="CASCADE", index=True
    )
    work_log_id: uuid.UUID = Field(
        foreign_key="work_log.id", nullable=False, index=True
    )
    amount: float = Field()
    remittance: Remittance | None = Relationship(back_populates="line_items")
    work_log: WorkLog | None = Relationship(back_populates="remittance_line_items")
