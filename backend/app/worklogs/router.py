from datetime import date

from fastapi import APIRouter, Query
import uuid

from app.api.deps import CurrentUser, SessionDep
from app.worklogs.schemas import WorklogsListPublic, WorklogDetailResponse

from .service import WorklogService

router = APIRouter(prefix="/worklogs", tags=["worklogs"])

@router.get("/list-all-worklogs", response_model=WorklogsListPublic)
def list_worklogs(
    session: SessionDep,
    current_user: CurrentUser,
    remittance_status: str | None = Query(
        None,
        description="Filter by remittance status: REMITTED or UNREMITTED",
    ),
    cursor: str | None = Query(
        None, description="Offset cursor for infinite pagination"
    ),
    start_date: date | None = Query(
        None, description="Filter worklogs with period_start on/after this date (YYYY-MM-DD)"
    ),
    end_date: date | None = Query(
        None, description="Filter worklogs with period_end on/before this date (YYYY-MM-DD)"
    ),
    limit: int = Query(20, ge=1, le=200),
) -> WorklogsListPublic:
    return WorklogService.list_worklogs(
        session,
        current_user,
        remittance_status=remittance_status,
        cursor=cursor,
        start_date=start_date,
        end_date=end_date,
        limit=limit,
    )

@router.get("/{worklog_id}",
response_model=WorklogDetailResponse)
def get_worklog(
    session: SessionDep,
    current_user: CurrentUser,
    worklog_id: uuid.UUID 
) -> WorklogDetailResponse:
    return WorklogService.get_worklog_detail(session, current_user, worklog_id)