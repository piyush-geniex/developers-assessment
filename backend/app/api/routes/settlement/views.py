from fastapi import APIRouter, Query

from app.api.deps import SessionDep
from app.api.routes.settlement.schemas import (
    GenerateRemittancesResponse,
    ListWorkLogsResponse,
)
from app.api.routes.settlement.service import SettlementService

router = APIRouter(prefix="/settlement", tags=["settlement"])


@router.post(
    "/generate-remittances-for-all-users",
    response_model=GenerateRemittancesResponse,
)
def generate_remittances(session: SessionDep) -> GenerateRemittancesResponse:
    remittances = SettlementService.generate_remittances_for_all_users(session)
    return GenerateRemittancesResponse(remittances=remittances)


@router.get("/list-all-worklogs", response_model=ListWorkLogsResponse)
def list_worklogs(
    session: SessionDep,
    remittanceStatus: str | None = Query(
        default=None, description="Filter: REMITTED or UNREMITTED"
    ),
) -> ListWorkLogsResponse:
    worklogs = SettlementService.list_all_worklogs(
        session, remittance_status=remittanceStatus
    )
    return ListWorkLogsResponse(worklogs=worklogs)
