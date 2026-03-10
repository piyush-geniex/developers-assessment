from datetime import date

from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel, Field

from app.api.deps import CurrentUser, SessionDep, get_current_active_superuser
from app.api.routes.worklogs.service import WorklogService

router = APIRouter(prefix="", tags=["worklogs"])


class GenerateRemittancesRequest(BaseModel):
    period_start: date = Field(description="Start of settlement period")
    period_end: date = Field(description="End of settlement period")


@router.get(
    "/list-all-worklogs",
    dependencies=[Depends(get_current_active_superuser)],
)
def list_all_worklogs(
    session: SessionDep,
    current_user: CurrentUser,
    remittance_status: str | None = Query(
        default=None,
        description="Filter by REMITTED or UNREMITTED",
    ),
) -> list[dict]:
    if remittance_status is not None and remittance_status not in (
        "REMITTED",
        "UNREMITTED",
    ):
        remittance_status = None
    return WorklogService.list_all_worklogs(session, remittance_status)


@router.post(
    "/generate-remittances-for-all-users",
    status_code=201,
    dependencies=[Depends(get_current_active_superuser)],
)
def generate_remittances_for_all_users(
    session: SessionDep,
    current_user: CurrentUser,
    body: GenerateRemittancesRequest,
) -> dict:
    return WorklogService.generate_remittances_for_all_users(
        session, body.period_start, body.period_end
    )
