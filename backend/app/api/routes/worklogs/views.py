from typing import Any

from fastapi import APIRouter

from app.api.deps import SessionDep
from app.api.routes.worklogs.service import WorklogService
from app.models import WorklogDetailPublic, WorklogFilter, WorklogsPublic

router = APIRouter(prefix="/worklogs", tags=["worklogs"])


@router.post("/search", response_model=WorklogsPublic)
def search_worklogs(session: SessionDep, payload: WorklogFilter) -> Any:
    """
    Retrieve worklogs filtered by date range.
    """
    return WorklogService.list_worklogs(session, payload)


@router.get("/{worklog_id}", response_model=WorklogDetailPublic)
def read_worklog(session: SessionDep, worklog_id: str) -> Any:
    """
    Retrieve a worklog with all time entries.
    """
    return WorklogService.get_worklog(session, worklog_id)
