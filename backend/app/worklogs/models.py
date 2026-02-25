from __future__ import annotations

import uuid
from datetime import date, datetime, timezone
from typing import Any

from pydantic import field_validator
from sqlalchemy import Column
from sqlalchemy.dialects.postgresql import JSON
from sqlmodel import Field, SQLModel

from app.worklogs import constants
from app.worklogs.utils import to_float, to_str


class WorklogRecord(SQLModel, table=True):
    __tablename__ = "worklog_record"

    id: int | None = Field(default=None, primary_key=True)
    user_id: uuid.UUID | None = Field(default=None, index=True)
    type: str = Field(max_length=32, index=True)
    parent_id: int | None = Field(default=None, index=True)
    status: str | None = Field(default=None, max_length=32, index=True)
    amount: float | None = Field(default=None)
    occurred_on: date | None = Field(default=None, index=True)
    data: dict[str, Any] | None = Field(default=None, sa_column=Column(JSON))
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc), index=True
    )

    @field_validator("id")
    @classmethod
    def validate_id(cls, value: int | None) -> int | None:
        if value is None:
            return value
        if not isinstance(value, int):
            raise ValueError("id must be an integer")
        if value <= 0:
            raise ValueError("id must be positive")
        return value

    @field_validator("user_id")
    @classmethod
    def validate_user_id(cls, value: uuid.UUID | None) -> uuid.UUID | None:
        if value is None:
            return value
        if not isinstance(value, uuid.UUID):
            raise ValueError("user_id must be a UUID")
        return value

    @field_validator("type")
    @classmethod
    def validate_type(cls, value: str) -> str:
        value = to_str(value, "type")
        if value not in {
            constants.TYPE_WORKLOG,
            constants.TYPE_SEGMENT,
            constants.TYPE_ADJUSTMENT,
            constants.TYPE_REMITTANCE,
            constants.TYPE_REMITTANCE_ITEM,
        }:
            raise ValueError("type is invalid")
        return value

    @field_validator("parent_id")
    @classmethod
    def validate_parent_id(cls, value: int | None) -> int | None:
        if value is None:
            return value
        if not isinstance(value, int):
            raise ValueError("parent_id must be an integer")
        if value <= 0:
            raise ValueError("parent_id must be positive")
        return value

    @field_validator("status")
    @classmethod
    def validate_status(cls, value: str | None) -> str | None:
        if value is None:
            return value
        value = to_str(value, "status")
        if value not in constants.REMITTANCE_STATUSES:
            raise ValueError("status is invalid")
        return value

    @field_validator("amount")
    @classmethod
    def validate_amount(cls, value: float | None) -> float | None:
        if value is None:
            return value
        return to_float(value)

    @field_validator("occurred_on")
    @classmethod
    def validate_occurred_on(cls, value: date | datetime | None) -> date | None:
        if value is None:
            return value
        if isinstance(value, datetime):
            return value.date()
        if not isinstance(value, date):
            raise ValueError("occurred_on must be a date")
        return value

    @field_validator("data")
    @classmethod
    def validate_data(cls, value: dict[str, Any] | None) -> dict[str, Any] | None:
        if value is None:
            return value
        if not isinstance(value, dict):
            raise ValueError("data must be an object")
        return value

    @field_validator("created_at")
    @classmethod
    def validate_created_at(cls, value: datetime) -> datetime:
        if value is None:
            raise ValueError("created_at is required")
        if not isinstance(value, datetime):
            raise ValueError("created_at must be a datetime")
        return value
