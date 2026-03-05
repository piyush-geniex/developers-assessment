from collections import defaultdict
from datetime import datetime, timedelta, timezone
from typing import Any, List
import uuid

from fastapi import APIRouter

from app.api.deps import SessionDep
from app import crud
from app.models import RemittanceStatus
from pydantic import BaseModel

router = APIRouter(prefix="/remittances", tags=["remittances"])


# ---------- helper types for responses ----------

class _RemittanceCreated(BaseModel):
    remittance_id: uuid.UUID
    user_id: uuid.UUID
    amount_cents: int
    status: RemittanceStatus


class GenerateRemittancesResponse(BaseModel):
    period_start: datetime
    period_end: datetime
    created: List[_RemittanceCreated]


class WorklogStatus(BaseModel):
    id: uuid.UUID
    title: str
    amount_cents: int
    remittanceStatus: RemittanceStatus


class WorklogsResponse(BaseModel):
    data: List[WorklogStatus]
    count: int


# ---------- existing helper function ----------

def previous_month_range(now: datetime | None = None) -> tuple[datetime, datetime]:
    if now is None:
        now = datetime.now(timezone.utc)
    first_of_this_month = datetime(now.year, now.month, 1)
    last_month_end = first_of_this_month - timedelta(seconds=1)
    first_of_last_month = datetime(last_month_end.year, last_month_end.month, 1)
    # period_end is exclusive in our CRUD helpers
    period_start = first_of_last_month
    period_end = datetime(last_month_end.year, last_month_end.month, last_month_end.day, 23, 59, 59) + timedelta(seconds=1)
    return period_start, period_end


@router.post(
    "/generate-remittances-for-all-users",
    response_model=GenerateRemittancesResponse,
)
def generate_remittances_for_all_users(session: SessionDep) -> Any:
    """Generate remittances for all users for the previous month.

    For each user, this will collect all time segments in the period that are not
    yet included in a remittance, create a single Remittance for the user and
    snapshot remittance lines.
    """
    period_start, period_end = previous_month_range()
    segments = crud.get_unremitted_segments_for_period(session=session, start=period_start, end=period_end)

    by_user = defaultdict(list)
    for s in segments:
        # some segments may not have worklog or user assigned; skip those
        if not s.worklog or not s.worklog.user_id:
            continue
        by_user[s.worklog.user_id].append(s)

    created: List[_RemittanceCreated] = []
    for user_id, segs in by_user.items():
        rem = crud.create_remittance_for_user(session=session, user_id=user_id, period_start=period_start, period_end=period_end, segments=segs)
        created.append(_RemittanceCreated(
            remittance_id=rem.id,
            user_id=rem.user_id,
            amount_cents=rem.amount_cents,
            status=rem.status,
        ))

    return GenerateRemittancesResponse(
        period_start=period_start,
        period_end=period_end,
        created=created,
    )


@router.get(
    "/list-all-worklogs",
    response_model=WorklogsResponse,
)
def list_all_worklogs(session: SessionDep, remittanceStatus: str | None = None) -> Any:
    """List all worklogs and include an amount and remittanceStatus per worklog.

    Query param `remittanceStatus` accepts `REMITTED` or `UNREMITTED` to filter.
    """
    data = crud.list_worklogs_with_status(session=session, remittance_status=remittanceStatus)
    # convert raw dicts to WorklogStatus models for validation
    wrapped: List[WorklogStatus] = [WorklogStatus(**d) for d in data]
    return WorklogsResponse(data=wrapped, count=len(wrapped))
