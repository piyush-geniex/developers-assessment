import uuid
from datetime import date, datetime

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
    worklogs: list["WorkLog"] = Relationship(back_populates="owner")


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


# --- WorkLog Payment Dashboard models ---

class Remittance(SQLModel, table=True):
    __tablename__ = "remittance"
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    user_id: uuid.UUID = Field(foreign_key="user.id", index=True)
    amount: float = Field(ge=0)
    status: str = Field(max_length=32, index=True)  # PENDING, COMPLETED, FAILED, CANCELLED
    period_from: date = Field(index=True)
    period_to: date = Field(index=True)
    created_at: datetime = Field(default_factory=datetime.utcnow, index=True)
    worklog_links: list["RemittanceWorkLog"] = Relationship(back_populates="remittance")


class WorkLog(SQLModel, table=True):
    __tablename__ = "worklog"
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    task_name: str = Field(max_length=255, index=True)
    owner_id: uuid.UUID = Field(foreign_key="user.id", index=True)
    created_at: datetime = Field(default_factory=datetime.utcnow, index=True)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    remittance_id: uuid.UUID | None = Field(default=None, foreign_key="remittance.id", index=True)
    owner: User | None = Relationship(back_populates="worklogs")
    time_entries: list["TimeEntry"] = Relationship(back_populates="worklog")
    remittance: Remittance | None = Relationship()


class TimeEntry(SQLModel, table=True):
    __tablename__ = "time_entry"
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    worklog_id: uuid.UUID = Field(foreign_key="worklog.id", index=True)
    hours: float = Field(ge=0)
    rate: float = Field(ge=0)
    entry_date: date = Field(index=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    worklog: WorkLog | None = Relationship(back_populates="time_entries")


class RemittanceWorkLog(SQLModel, table=True):
    __tablename__ = "remittance_worklog"
    remittance_id: uuid.UUID = Field(foreign_key="remittance.id", primary_key=True)
    worklog_id: uuid.UUID = Field(foreign_key="worklog.id", primary_key=True)
    remittance: Remittance | None = Relationship(back_populates="worklog_links")
    worklog: WorkLog | None = Relationship()


# --- WorkLog / TimeEntry API schemas ---

class WorkLogCreate(SQLModel):
    task_name: str
    owner_id: uuid.UUID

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

    @field_validator("owner_id")
    @classmethod
    def validate_owner_id(cls, v: uuid.UUID) -> uuid.UUID:
        if v is None:
            raise ValueError("owner_id is required")
        return v


class WorkLogPublic(SQLModel):
    id: uuid.UUID
    task_name: str
    owner_id: uuid.UUID
    created_at: datetime
    updated_at: datetime
    remittance_id: uuid.UUID | None


class TimeEntryCreate(SQLModel):
    hours: float
    rate: float
    entry_date: date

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

    @field_validator("entry_date")
    @classmethod
    def validate_entry_date(cls, v: date) -> date:
        if v is None:
            raise ValueError("entry_date is required")
        if not isinstance(v, date):
            raise ValueError("entry_date must be a date")
        return v


class TimeEntryPublic(SQLModel):
    id: uuid.UUID
    worklog_id: uuid.UUID
    hours: float
    rate: float
    entry_date: date
    created_at: datetime


class WorkLogListItem(SQLModel):
    id: uuid.UUID
    task_name: str
    owner_id: uuid.UUID
    amount: float
    remittance_status: str  # REMITTED | UNREMITTED
    created_at: datetime


class WorkLogsPublic(SQLModel):
    data: list[WorkLogListItem]
    count: int


class WorkLogDetailResponse(SQLModel):
    worklog: WorkLogPublic
    entries: list[TimeEntryPublic]


class PaymentConfirmRequest(SQLModel):
    worklog_ids: list[uuid.UUID]


class PaymentConfirmResponse(SQLModel):
    remittance_ids: list[uuid.UUID]
    message: str
