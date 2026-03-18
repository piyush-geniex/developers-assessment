import uuid
from datetime import datetime
from typing import Optional
from sqlmodel import Field, SQLModel, JSON
from pydantic import field_validator

class Record(SQLModel, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    type: str = Field(index=True)  # "worklog", "time_entry", "payment"
    parent_id: Optional[uuid.UUID] = Field(default=None, foreign_key="record.id", index=True)
    data: dict = Field(default_factory=dict, sa_type=JSON)
    created_at: datetime = Field(default_factory=datetime.utcnow, index=True)

    @field_validator("id")
    @classmethod
    def v_id(cls, v: uuid.UUID) -> uuid.UUID:
        if v is None:
            raise ValueError("id is required")
        return v

    @field_validator("type")
    @classmethod
    def v_type(cls, v: str) -> str:
        if v is None:
            raise ValueError("type is required")
        v = v.strip()
        if v not in ["worklog", "time_entry", "payment"]:
            raise ValueError("invalid type")
        return v

    @field_validator("parent_id")
    @classmethod
    def v_parent_id(cls, v: Optional[uuid.UUID]) -> Optional[uuid.UUID]:
        return v

    @field_validator("data")
    @classmethod
    def v_data(cls, v: dict) -> dict:
        if v is None:
            raise ValueError("data is required")
        if not isinstance(v, dict):
            raise ValueError("data must be a dict")
        return v

    @field_validator("created_at")
    @classmethod
    def v_created_at(cls, v: datetime) -> datetime:
        if v is None:
            raise ValueError("created_at is required")
        return v
