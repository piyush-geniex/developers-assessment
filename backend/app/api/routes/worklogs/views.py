"""API endpoints for worklog payment domain. Use Request + in-route session to avoid threadpool."""

import uuid
from datetime import datetime
from typing import Any

from fastapi import APIRouter, Query, Request

from app.api.deps import get_current_active_superuser, get_token_from_request, get_user_from_token
from app.api.routes.worklogs import service as worklog_service
from app.api.routes.worklogs.schemas import (
    PaymentBatchCreate,
    PaymentBatchReviewResponse,
    PaymentBatchConfirmResponse,
    WorkLogDetailResponse,
    WorkLogListResponse,
)
from app.core.db import engine
from sqlmodel import Session

router = APIRouter(prefix="/worklogs", tags=["worklogs"])


@router.get("/", response_model=WorkLogListResponse)
async def list_worklogs(
    request: Request,
    date_from: datetime | None = Query(default=None),
    date_to: datetime | None = Query(default=None),
    skip: int = 0,
    limit: int = 500,
) -> Any:
    """List all worklogs with earned amount per task. Optional date filter."""
    token = get_token_from_request(request)
    with Session(engine) as session:
        user = get_user_from_token(session, token)
        return worklog_service.get_worklogs_list(
            session, user, date_from=date_from, date_to=date_to, skip=skip, limit=limit
        )


@router.get("/eligible", response_model=WorkLogListResponse)
async def list_eligible_worklogs(
    request: Request,
    date_from: datetime = Query(...),
    date_to: datetime = Query(...),
) -> Any:
    """List worklogs eligible for payment (pending, in date range)."""
    token = get_token_from_request(request)
    with Session(engine) as session:
        user = get_user_from_token(session, token)
        return worklog_service.get_eligible_worklogs(session, user, date_from, date_to)


@router.post("/payment-batches", response_model=PaymentBatchReviewResponse)
async def create_payment_batch(request: Request) -> Any:
    """Create a payment batch for selected worklogs (admin only)."""
    body = await request.json()
    payload = PaymentBatchCreate.model_validate(body)
    token = get_token_from_request(request)
    with Session(engine) as session:
        user = get_user_from_token(session, token)
        get_current_active_superuser(user)
        return worklog_service.create_payment_batch(
            session,
            user,
            payload.date_from,
            payload.date_to,
            payload.worklog_ids,
        )


@router.get(
    "/payment-batches/{batch_id}",
    response_model=PaymentBatchReviewResponse,
)
async def get_payment_batch(
    request: Request,
    batch_id: uuid.UUID,
) -> Any:
    """Review a payment batch before confirming."""
    token = get_token_from_request(request)
    with Session(engine) as session:
        user = get_user_from_token(session, token)
        get_current_active_superuser(user)
        return worklog_service.get_payment_batch_review(session, user, batch_id)


@router.post(
    "/payment-batches/{batch_id}/confirm",
    response_model=PaymentBatchConfirmResponse,
)
async def confirm_payment_batch(
    request: Request,
    batch_id: uuid.UUID,
) -> Any:
    """Confirm payment: mark batch and its worklogs as paid."""
    token = get_token_from_request(request)
    with Session(engine) as session:
        user = get_user_from_token(session, token)
        get_current_active_superuser(user)
        return worklog_service.confirm_payment_batch(session, user, batch_id)


@router.get("/{worklog_id}", response_model=WorkLogDetailResponse)
async def get_worklog(
    request: Request,
    worklog_id: uuid.UUID,
) -> Any:
    """Get a single worklog with its time entries."""
    token = get_token_from_request(request)
    with Session(engine) as session:
        user = get_user_from_token(session, token)
        return worklog_service.get_worklog_detail(session, user, worklog_id)
