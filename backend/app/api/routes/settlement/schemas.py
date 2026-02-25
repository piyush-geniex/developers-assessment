import re
import uuid
from datetime import datetime

from pydantic import BaseModel, field_validator


class WorkLogResponse(BaseModel):
    id: int
    user_id: uuid.UUID
    task_name: str
    amount: float
    remittance_status: str
    created_at: datetime

    @field_validator("id")
    @classmethod
    def validate_id(cls, value: int) -> int:
        if value is None:
            raise ValueError("id is required")

        if not isinstance(value, int):
            raise ValueError("id must be an integer")

        if value < 0:
            raise ValueError("id must be non-negative")

        return value

    @field_validator("user_id")
    @classmethod
    def validate_user_id(cls, value: uuid.UUID) -> uuid.UUID:
        if value is None:
            raise ValueError("user_id is required")

        return value

    @field_validator("task_name")
    @classmethod
    def validate_task_name(cls, value: str) -> str:
        if value is None:
            raise ValueError("task_name is required")

        if not isinstance(value, str):
            raise ValueError("task_name must be a string")

        value = value.strip()

        if len(value) == 0:
            raise ValueError("task_name cannot be empty")

        if len(value) > 512:
            raise ValueError("task_name too long")

        return value

    @field_validator("amount")
    @classmethod
    def validate_amount(cls, value: float) -> float:
        if value is None:
            raise ValueError("amount is required")

        if not isinstance(value, (int, float)):
            raise ValueError("amount must be a number")

        return round(float(value), 2)

    @field_validator("remittance_status")
    @classmethod
    def validate_remittance_status(cls, value: str) -> str:
        if value is None:
            raise ValueError("remittance_status is required")

        if not isinstance(value, str):
            raise ValueError("remittance_status must be a string")

        value = value.strip().upper()

        if value not in ("REMITTED", "UNREMITTED"):
            raise ValueError("remittance_status must be REMITTED or UNREMITTED")

        return value

    @field_validator("created_at")
    @classmethod
    def validate_created_at(cls, value: datetime) -> datetime:
        if value is None:
            raise ValueError("created_at is required")

        if not isinstance(value, datetime):
            raise ValueError("created_at must be a datetime")

        return value


class WorkLogListResponse(BaseModel):
    data: list[WorkLogResponse]
    count: int

    @field_validator("data")
    @classmethod
    def validate_data(cls, value: list[WorkLogResponse]) -> list[WorkLogResponse]:
        if value is None:
            raise ValueError("data is required")

        if not isinstance(value, list):
            raise ValueError("data must be a list")

        return value

    @field_validator("count")
    @classmethod
    def validate_count(cls, value: int) -> int:
        if value is None:
            raise ValueError("count is required")

        if not isinstance(value, int):
            raise ValueError("count must be an integer")

        if value < 0:
            raise ValueError("count must be non-negative")

        return value


class RemittanceResponse(BaseModel):
    id: int
    user_id: uuid.UUID
    total_amount: float
    status: str
    worklog_ids: list[int]
    created_at: datetime

    @field_validator("id")
    @classmethod
    def validate_id(cls, value: int) -> int:
        if value is None:
            raise ValueError("id is required")

        if not isinstance(value, int):
            raise ValueError("id must be an integer")

        if value < 0:
            raise ValueError("id must be non-negative")

        return value

    @field_validator("user_id")
    @classmethod
    def validate_user_id(cls, value: uuid.UUID) -> uuid.UUID:
        if value is None:
            raise ValueError("user_id is required")

        return value

    @field_validator("total_amount")
    @classmethod
    def validate_total_amount(cls, value: float) -> float:
        if value is None:
            raise ValueError("total_amount is required")

        if not isinstance(value, (int, float)):
            raise ValueError("total_amount must be a number")

        return round(float(value), 2)

    @field_validator("status")
    @classmethod
    def validate_status(cls, value: str) -> str:
        if value is None:
            raise ValueError("status is required")

        if not isinstance(value, str):
            raise ValueError("status must be a string")

        value = value.strip().upper()
        allowed = ("PENDING", "SUCCESS", "FAILED", "CANCELLED")

        if value not in allowed:
            raise ValueError(f"status must be one of {allowed}")

        return value

    @field_validator("worklog_ids")
    @classmethod
    def validate_worklog_ids(cls, value: list[int]) -> list[int]:
        if value is None:
            raise ValueError("worklog_ids is required")

        if not isinstance(value, list):
            raise ValueError("worklog_ids must be a list")

        return value

    @field_validator("created_at")
    @classmethod
    def validate_created_at(cls, value: datetime) -> datetime:
        if value is None:
            raise ValueError("created_at is required")

        if not isinstance(value, datetime):
            raise ValueError("created_at must be a datetime")

        return value


class GenerateRemittancesResponse(BaseModel):
    data: list[RemittanceResponse]
    count: int

    @field_validator("data")
    @classmethod
    def validate_data(cls, value: list[RemittanceResponse]) -> list[RemittanceResponse]:
        if value is None:
            raise ValueError("data is required")

        if not isinstance(value, list):
            raise ValueError("data must be a list")

        return value

    @field_validator("count")
    @classmethod
    def validate_count(cls, value: int) -> int:
        if value is None:
            raise ValueError("count is required")

        if not isinstance(value, int):
            raise ValueError("count must be an integer")

        if value < 0:
            raise ValueError("count must be non-negative")

        return value
