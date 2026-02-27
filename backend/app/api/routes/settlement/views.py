from datetime import date

from fastapi import APIRouter, Depends

from app.api.deps import SessionDep, get_current_active_superuser
from app.api.routes.settlement.schemas import (
    GenerateRemittancesPublic,
    RemittanceStatus,
    WorkLogAmountPublic,
    WorkLogsPublic,
)
from app.api.routes.settlement.service import SettlementService

router = APIRouter(tags=["settlement"])


@router.post(
    "/generate-remittances-for-all-users",
    dependencies=[Depends(get_current_active_superuser)],
    response_model=GenerateRemittancesPublic,
    status_code=201,
)
def generate_remittances_for_all_users(
    session: SessionDep, period_start: date | None = None, period_end: date | None = None
) -> GenerateRemittancesPublic:
    d = SettlementService.generate_remittances_for_all_users(session, period_start, period_end)
    return GenerateRemittancesPublic(
        data=d,
        count=len(d),
    )


@router.get(
    "/list-all-worklogs",
    dependencies=[Depends(get_current_active_superuser)],
    response_model=WorkLogsPublic,
)
def list_all_worklogs(
    session: SessionDep, remittanceStatus: RemittanceStatus | None = None
) -> WorkLogsPublic:
    st = remittanceStatus.value if remittanceStatus is not None else None
    d = SettlementService.list_all_worklogs(session, st)
    return WorkLogsPublic(
        data=[WorkLogAmountPublic(**i) for i in d],
        count=len(d),
    )

