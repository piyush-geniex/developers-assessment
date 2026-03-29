from typing import Any

from fastapi import APIRouter, Query

from app.api.deps import SessionDep
from app.api.routes.settlement.schemas import (
    GenerateRemittancesResponse,
    WorkLogListResponse,
)
from app.api.routes.settlement.service import SettlementService

router = APIRouter(tags=["settlement"])


@router.post(
    "/generate-remittances-for-all-users",
    response_model=GenerateRemittancesResponse,
    status_code=201,
)
def generate_remittances(session: SessionDep) -> Any:
    """
    Generate remittances for all users based on eligible work.

    Recovers worklogs from failed/cancelled payout attempts, then groups all
    active unremitted worklogs by user, creates a PENDING remittance per user,
    and links each worklog to its remittance in a single atomic transaction.
    """
    return SettlementService.generate_remittances(session)


@router.get("/list-all-worklogs", response_model=WorkLogListResponse)
def list_all_worklogs(
    session: SessionDep,
    remittanceStatus: str | None = Query(
        default=None, description="Filter by REMITTED or UNREMITTED"
    ),
) -> Any:
    """
    List all worklogs with computed amount and optional remittance status filter.
    """
    return SettlementService.list_worklogs(session, remittanceStatus)
