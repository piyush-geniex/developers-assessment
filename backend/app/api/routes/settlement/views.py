"""
Settlement API Routes

Provides endpoints for:
- Generating remittances for all users
- Listing worklogs with filtering
- Seeding test data (local environment only)
"""

import uuid
from datetime import date
from decimal import Decimal
from typing import Any, Optional

from fastapi import APIRouter, HTTPException, Query

from app.api.deps import SessionDep
from app.api.routes.settlement.service import SettlementService
from app.api.routes.settlement.test_service import SettlementTestService
from app.core.config import settings
from app.models_settlement import (
    GenerateRemittancesResponse,
    Message,
    WorkLogsPublic,
)

router = APIRouter(prefix="/settlement", tags=["settlement"])


@router.post(
    "/seed-demo-data",
    response_model=Message,
    summary="Seed Demo Data",
    description="Seed the database with demo data for testing (local environment only)",
)
def seed_demo_data(session: SessionDep) -> Any:
    """
    Seed the database with demo data for testing.
    Only available in local environment.
    """
    if settings.ENVIRONMENT != "local":
        raise HTTPException(status_code=403, detail="Only available in local environment")
    
    SettlementTestService.seed_demo_data(session)
    return Message(message="Demo data seeded successfully")


@router.post(
    "/generate-remittances-for-all-users",
    response_model=GenerateRemittancesResponse,
    summary="Generate Remittances for All Users",
    description="""
    Generates remittances for all workers based on eligible work in the specified period.
    
    This endpoint:
    1. Identifies all active workers with unsettled work
    2. Creates settlements calculating hours and applicable adjustments
    3. Creates remittances (payout attempts) for each settlement
    4. Returns a summary of all generated remittances
    
    **Financial Correctness:**
    - Only unsettled worklogs are included
    - Adjustments are applied based on their scope (past/future/all)
    - Settlements are immutable once confirmed
    - Remittances can fail without affecting the underlying settlement
    """,
)
def generate_remittances_for_all_users(
    session: SessionDep,
    period_start: Optional[date] = Query(
        default=None,
        description="Start of the settlement period (defaults to first of current month)",
    ),
    period_end: Optional[date] = Query(
        default=None,
        description="End of the settlement period (defaults to today)",
    ),
) -> Any:
    """
    Generate remittances for all users with eligible work.
    """
    return SettlementService.generate_remittances_for_all_users(
        session=session,
        period_start=period_start,
        period_end=period_end,
    )


@router.get(
    "/list-all-worklogs",
    response_model=WorkLogsPublic,
    summary="List All WorkLogs",
    description="""
    Lists all worklogs with optional filtering by remittance status.
    
    **Query Parameters:**
    - `remittanceStatus`: Filter by remittance status
        - `REMITTED`: Only worklogs that have been paid out
        - `UNREMITTED`: Only worklogs that haven't been paid yet
    
    **Response includes:**
    - WorkLog details (id, task_id, period, etc.)
    - `total_hours`: Sum of all time segments
    - `calculated_amount`: Hours × worker's hourly rate
    - `remittance_status`: Current status of associated remittance (if any)
    """,
)
def list_all_worklogs(
    session: SessionDep,
    remittance_status: Optional[str] = Query(
        default=None,
        alias="remittanceStatus",
        description="Filter by remittance status: REMITTED or UNREMITTED",
    ),
    skip: int = Query(default=0, ge=0, description="Number of records to skip"),
    limit: int = Query(default=100, ge=1, le=1000, description="Maximum records to return"),
) -> Any:
    """
    List all worklogs with optional filtering by remittance status.
    """
    return SettlementService.get_all_worklogs(
        session=session,
        remittance_status=remittance_status,
        skip=skip,
        limit=limit,
    )
