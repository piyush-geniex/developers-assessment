from typing import Any

from fastapi import APIRouter

from app.api.deps import CurrentUser, SessionDep
from app.api.routes.remittances.service import RemittanceService
from app.models import RemittancesPublic

router = APIRouter(prefix="/remittances", tags=["remittances"])


@router.post("/generate", response_model=RemittancesPublic, status_code=201)
def generate_remittances_for_all_users(
    session: SessionDep,
    current_user: CurrentUser,
) -> Any:
    """Generate remittances for all users based on eligible work.

    Performs a settlement run that calculates how much each worker
    should receive for all eligible work and creates a remittance.
    Only accessible by superusers.
    """
    return RemittanceService.generate_remittances(session, current_user)
