import uuid
from datetime import date
from enum import Enum

from sqlmodel import SQLModel


class RemittanceStatus(str, Enum):
    REMITTED = "REMITTED"
    UNREMITTED = "UNREMITTED"


class WorkLogAmountPublic(SQLModel):
    id: uuid.UUID
    user_id: uuid.UUID | None
    amount: float
    remitted_amount: float
    outstanding_amount: float
    remittance_status: RemittanceStatus


class WorkLogsPublic(SQLModel):
    data: list[WorkLogAmountPublic]
    count: int


class RemittancePublic(SQLModel):
    id: uuid.UUID
    user_id: uuid.UUID
    period_start: date
    period_end: date
    amount: float
    status: str


class GenerateRemittancesPublic(SQLModel):
    data: list[RemittancePublic]
    count: int

