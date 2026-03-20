from datetime import datetime
from enum import Enum

from pydantic import BaseModel


class WorkLogRemittanceStatus(str, Enum):
    REMITTED = "REMITTED"
    UNREMITTED = "UNREMITTED"


class WorkLogResponse(BaseModel):
    id: int
    usr_id: str
    ttl_hrs: float
    amt: float
    rmt_sts: WorkLogRemittanceStatus
    created_at: datetime
    updated_at: datetime


class WorkLogsResponse(BaseModel):
    data: list[WorkLogResponse]
    count: int


class RemittanceResponse(BaseModel):
    id: int
    usr_id: str
    ttl_amt: float
    sts: str
    prd_start: datetime
    prd_end: datetime
    wl_cnt: int
    created_at: datetime


class RemittancesResponse(BaseModel):
    data: list[RemittanceResponse]
    count: int
    ttl_amt: float
