from fastapi import APIRouter, HTTPException
from pydantic import ValidationError

from app.api.deps import SessionDep
from app.worklogs import constants
from app.worklogs.schemas import (
    GenerateRemittancesResponse,
    RemittanceGenerationParams,
    WorklogListParams,
    WorklogListResponse,
)
from app.worklogs.service import WorklogService

router = APIRouter(tags=["worklogs"])


@router.post(
    "/generate-remittances-for-all-users",
    response_model=GenerateRemittancesResponse,
    status_code=201,
)
def generate_remittances_for_all_users(
    session: SessionDep,
    status: str = constants.REMITTANCE_STATUS_REMITTED,
) -> GenerateRemittancesResponse:
    try:
        params = RemittanceGenerationParams(status=status)
    except ValidationError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return WorklogService.generate_remittances_for_all_users(session, params.status)


@router.get("/list-all-worklogs", response_model=WorklogListResponse)
def list_all_worklogs(
    session: SessionDep, remittanceStatus: str | None = None
) -> WorklogListResponse:
    try:
        params = WorklogListParams(remittance_status=remittanceStatus)
    except ValidationError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return WorklogService.list_worklogs(session, params.remittance_status)
