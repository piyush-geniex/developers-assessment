import uuid
from datetime import datetime

from pydantic import EmailStr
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


class Freelancer(SQLModel, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    name: str = Field(max_length=255)


class Task(SQLModel, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    name: str = Field(max_length=255)


class Worklog(SQLModel, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    task_id: uuid.UUID = Field(foreign_key="task.id", nullable=False)
    freelancer_id: uuid.UUID = Field(foreign_key="freelancer.id", nullable=False)
    period_start: datetime
    period_end: datetime
    currency: str = Field(default="USD", max_length=3)
    total_hours: float = 0
    total_amount: float = 0
    status: str = Field(default="READY", max_length=32)


class TimeEntry(SQLModel, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    worklog_id: uuid.UUID = Field(foreign_key="worklog.id", nullable=False)
    started_at: datetime
    ended_at: datetime
    hours: float
    rate_per_hour: float
    amount: float
    note: str = Field(max_length=255)


class PaymentBatch(SQLModel, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    confirmed_by: str = Field(max_length=255)
    date_from: datetime
    date_to: datetime
    status: str = Field(default="CONFIRMED", max_length=32)
    total_paid_amount: float = 0
    currency: str = Field(default="USD", max_length=3)
    confirmed_at: datetime = Field(default_factory=datetime.utcnow)


class PaymentBatchItem(SQLModel, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    payment_batch_id: uuid.UUID = Field(
        foreign_key="paymentbatch.id", nullable=False, index=True
    )
    worklog_id: uuid.UUID = Field(foreign_key="worklog.id", nullable=False, index=True)
    amount: float
    excluded_reason: str = Field(default="NONE", max_length=32)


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


class TimeEntryPublic(SQLModel):
    id: str
    started_at: str
    ended_at: str
    hours: float
    rate_per_hour: float
    amount: float
    note: str


class WorklogPublic(SQLModel):
    id: str
    task_id: str
    task_name: str
    freelancer_id: str
    freelancer_name: str
    period_start: str
    period_end: str
    currency: str
    total_hours: float
    total_amount: float
    status: str
    entries: list[TimeEntryPublic]


class WorklogFilter(SQLModel):
    date_from: str
    date_to: str


class WorklogsPublic(SQLModel):
    data: list[WorklogPublic]
    count: int


class WorklogDetailPublic(SQLModel):
    data: WorklogPublic


class PaymentReviewItemPublic(SQLModel):
    worklog_id: str
    task_name: str
    freelancer_id: str
    freelancer_name: str
    amount: float
    excluded_reason: str


class PaymentReviewDataPublic(SQLModel):
    currency: str
    payable_count: int
    excluded_count: int
    total_payable_amount: float
    items: list[PaymentReviewItemPublic]


class PaymentReviewPublic(SQLModel):
    data: PaymentReviewDataPublic


class PaymentReviewIn(SQLModel):
    date_from: str
    date_to: str
    selected_worklog_ids: list[str]
    excluded_worklog_ids: list[str]
    excluded_freelancer_ids: list[str]


class PaymentConfirmIn(PaymentReviewIn):
    confirmed_by: str


class PaymentConfirmDataPublic(SQLModel):
    batch_id: str
    status: str
    paid_worklog_ids: list[str]
    total_paid_amount: float
    currency: str
    confirmed_at: str


class PaymentConfirmPublic(SQLModel):
    data: PaymentConfirmDataPublic


class WorklogSettlementPublic(SQLModel):
    worklog_id: str
    task_name: str
    freelancer_name: str
    period_start: str
    period_end: str
    amount: float
    remittance_status: str


class WorklogSettlementListPublic(SQLModel):
    data: list[WorklogSettlementPublic]
    count: int


class RemittanceBatchPublic(SQLModel):
    remittance_id: str
    freelancer_id: str
    freelancer_name: str
    worklog_ids: list[str]
    total_amount: float
    status: str
    confirmed_at: str


class RemittanceRunPublic(SQLModel):
    total_batches: int
    total_worklogs_remitted: int
    total_amount_remitted: float
    batches: list[RemittanceBatchPublic]
