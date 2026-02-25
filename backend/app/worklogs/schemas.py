from __future__ import annotations

import uuid
from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, field_validator

from app.worklogs import constants
from app.worklogs.utils import datetime_to_gmt_str, to_float, to_int, to_str


class CustomModel(BaseModel):
    model_config = ConfigDict(
        json_encoders={datetime: datetime_to_gmt_str},
        populate_by_name=True,
    )


class WorklogAmountSummary(CustomModel):
    worklog_id: int
    user_id: uuid.UUID
    total_amount: float
    remitted_amount: float
    unremitted_amount: float
    remittance_status: str

    @field_validator("worklog_id")
    @classmethod
    def validate_worklog_id(cls, value: int) -> int:
        value = to_int(value)
        if value <= 0:
            raise ValueError("worklog_id must be positive")
        return value

    @field_validator("user_id")
    @classmethod
    def validate_user_id(cls, value: uuid.UUID) -> uuid.UUID:
        if value is None:
            raise ValueError("user_id is required")
        if not isinstance(value, uuid.UUID):
            raise ValueError("user_id must be a UUID")
        return value

    @field_validator("total_amount")
    @classmethod
    def validate_total_amount(cls, value: float) -> float:
        return to_float(value)

    @field_validator("remitted_amount")
    @classmethod
    def validate_remitted_amount(cls, value: float) -> float:
        return to_float(value)

    @field_validator("unremitted_amount")
    @classmethod
    def validate_unremitted_amount(cls, value: float) -> float:
        return to_float(value)

    @field_validator("remittance_status")
    @classmethod
    def validate_remittance_status(cls, value: str) -> str:
        value = to_str(value, "remittance_status")
        if value not in constants.WORKLOG_REMITTANCE_STATUSES:
            raise ValueError("remittance_status is invalid")
        return value


class WorklogListResponse(CustomModel):
    data: list[WorklogAmountSummary]
    count: int

    @field_validator("data")
    @classmethod
    def validate_data(
        cls, value: list[WorklogAmountSummary]
    ) -> list[WorklogAmountSummary]:
        if value is None:
            raise ValueError("data is required")
        if not isinstance(value, list):
            raise ValueError("data must be a list")
        return value

    @field_validator("count")
    @classmethod
    def validate_count(cls, value: int) -> int:
        value = to_int(value)
        if value < 0:
            raise ValueError("count must be zero or positive")
        return value


class RemittanceItemResponse(CustomModel):
    worklog_id: int
    amount: float

    @field_validator("worklog_id")
    @classmethod
    def validate_worklog_id(cls, value: int) -> int:
        value = to_int(value)
        if value <= 0:
            raise ValueError("worklog_id must be positive")
        return value

    @field_validator("amount")
    @classmethod
    def validate_amount(cls, value: float) -> float:
        return to_float(value)


class RemittanceResponse(CustomModel):
    remittance_id: int
    user_id: uuid.UUID
    status: str
    total_amount: float
    created_at: datetime
    items: list[RemittanceItemResponse]

    @field_validator("remittance_id")
    @classmethod
    def validate_remittance_id(cls, value: int) -> int:
        value = to_int(value)
        if value <= 0:
            raise ValueError("remittance_id must be positive")
        return value

    @field_validator("user_id")
    @classmethod
    def validate_user_id(cls, value: uuid.UUID) -> uuid.UUID:
        if value is None:
            raise ValueError("user_id is required")
        if not isinstance(value, uuid.UUID):
            raise ValueError("user_id must be a UUID")
        return value

    @field_validator("status")
    @classmethod
    def validate_status(cls, value: str) -> str:
        value = to_str(value, "status")
        if value not in constants.REMITTANCE_STATUSES:
            raise ValueError("status is invalid")
        return value

    @field_validator("total_amount")
    @classmethod
    def validate_total_amount(cls, value: float) -> float:
        return to_float(value)

    @field_validator("created_at")
    @classmethod
    def validate_created_at(cls, value: datetime) -> datetime:
        if value is None:
            raise ValueError("created_at is required")
        if not isinstance(value, datetime):
            raise ValueError("created_at must be a datetime")
        return value

    @field_validator("items")
    @classmethod
    def validate_items(
        cls, value: list[RemittanceItemResponse]
    ) -> list[RemittanceItemResponse]:
        if value is None:
            raise ValueError("items is required")
        if not isinstance(value, list):
            raise ValueError("items must be a list")
        return value


class GenerateRemittancesResponse(CustomModel):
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
        value = to_int(value)
        if value < 0:
            raise ValueError("count must be zero or positive")
        return value


class RemittanceGenerationParams(CustomModel):
    status: str

    @field_validator("status")
    @classmethod
    def validate_status(cls, value: str) -> str:
        value = to_str(value, "status")
        if value not in constants.REMITTANCE_STATUSES:
            raise ValueError("status is invalid")
        return value


class WorklogListParams(CustomModel):
    remittance_status: str | None

    @field_validator("remittance_status")
    @classmethod
    def validate_remittance_status(cls, value: str | None) -> str | None:
        if value is None:
            return value
        value = to_str(value, "remittance_status")
        if value not in constants.WORKLOG_REMITTANCE_STATUSES:
            raise ValueError("remittance_status is invalid")
        return value


def validate_params(model: BaseModel) -> dict[str, Any]:
    return model.model_dump()
