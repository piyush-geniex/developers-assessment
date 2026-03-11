from typing import Literal

from fastapi import APIRouter, Depends

from app.api.deps import SessionDep, get_current_active_superuser
from app.api.routes.settlement.service import (
    generate_remittances_for_all_users,
    list_all_worklogs,
)
from app.models import GenerateRemittancesResponse, WorkLogListResponse

router = APIRouter(tags=["settlement"])


@router.post(
    "/generate-remittances-for-all-users",
    response_model=GenerateRemittancesResponse,
    dependencies=[Depends(get_current_active_superuser)],
)
def post_generate_remittances_for_all_users(session: SessionDep) -> GenerateRemittancesResponse:
    """
    Generate remittances for all users based on eligible (unremitted) work.
    Creates one remittance per user with eligible worklogs and links those worklogs to it.
    """
    return generate_remittances_for_all_users(session)


@router.get(
    "/list-all-worklogs",
    response_model=WorkLogListResponse,
    dependencies=[Depends(get_current_active_superuser)],
)
def get_list_all_worklogs(
    session: SessionDep,
    remittanceStatus: Literal["REMITTED", "UNREMITTED"] | None = None,
) -> WorkLogListResponse:
    """
    List all worklogs with amount per worklog.
    Filter by remittanceStatus: REMITTED or UNREMITTED.
    """
    return list_all_worklogs(session, remittance_status=remittanceStatus)
