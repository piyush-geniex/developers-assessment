from __future__ import annotations

from datetime import datetime, timezone
from typing import Any


def datetime_to_gmt_str(value: datetime) -> str:
    if value is None:
        return ""
    if value.tzinfo is None:
        value = value.replace(tzinfo=timezone.utc)
    return value.astimezone(timezone.utc).isoformat()


def to_float(value: Any) -> float:
    if value is None:
        return 0.0
    if isinstance(value, bool):
        raise ValueError("amount must be a number")
    if isinstance(value, (int, float)):
        return float(value)
    raise ValueError("amount must be a number")


def to_int(value: Any) -> int:
    if value is None:
        raise ValueError("value is required")
    if isinstance(value, bool):
        raise ValueError("value must be an integer")
    if isinstance(value, int):
        return value
    raise ValueError("value must be an integer")


def to_str(value: Any, field_name: str) -> str:
    if value is None:
        raise ValueError(f"{field_name} is required")
    if not isinstance(value, str):
        raise ValueError(f"{field_name} must be a string")
    value = value.strip()
    if len(value) == 0:
        raise ValueError(f"{field_name} cannot be empty")
    return value
