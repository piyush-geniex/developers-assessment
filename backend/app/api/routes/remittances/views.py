from typing import Any

from fastapi import APIRouter, Query

from app.api.deps import SessionDep
from app.api.routes.remittances.service import RemittanceService
from app.models import RemittanceRunPublic, WorklogSettlementListPublic

router = APIRouter(tags=["remittances"])


@router.post(
    "/generate-remittances-for-all-users", response_model=RemittanceRunPublic
)
def generate_remittances_for_all_users(session: SessionDep) -> Any:
    """
    Generate remittance batches for all users with unremitted worklogs.
    """
    return RemittanceService.generate_remittances_for_all_users(session)


@router.get("/list-all-worklogs", response_model=WorklogSettlementListPublic)
def list_all_worklogs(
    session: SessionDep,
    remittanceStatus: str | None = Query(default=None),
) -> Any:
    """
    List all worklogs with amount and remittance status.
    """
    return RemittanceService.list_all_worklogs(session, remittanceStatus)
