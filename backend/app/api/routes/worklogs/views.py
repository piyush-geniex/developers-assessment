from typing import Any

from fastapi import APIRouter

from app.api.deps import CurrentUser, SessionDep
from app.api.routes.worklogs.service import WorkLogService
from app.models import WorkLogsPublic

router = APIRouter(prefix="/worklogs", tags=["worklogs"])


@router.get("/", response_model=WorkLogsPublic)
def list_all_worklogs(
    session: SessionDep,
    current_user: CurrentUser,
    remittanceStatus: str | None = None,
    skip: int = 0,
    limit: int = 100,
) -> Any:
    """List all worklogs with filtering and amount information.

    Query Parameters:
        remittanceStatus: Filter by remittance status. Accepts REMITTED or UNREMITTED.
    Response includes the amount per worklog.
    """
    return WorkLogService.list_worklogs(
        session, current_user, remittanceStatus, skip, limit
    )
