from typing import Any

from fastapi import APIRouter

from app.api.deps import SessionDep
from app.api.routes.payments.service import PaymentService
from app.models import (
    PaymentConfirmIn,
    PaymentConfirmPublic,
    PaymentReviewIn,
    PaymentReviewPublic,
)

router = APIRouter(prefix="/payments", tags=["payments"])


@router.post("/review", response_model=PaymentReviewPublic)
def review_payment_batch(session: SessionDep, payload: PaymentReviewIn) -> Any:
    """
    Review selected worklogs before payment confirmation.
    """
    return PaymentService.review(session, payload)


@router.post("/confirm", response_model=PaymentConfirmPublic)
def confirm_payment_batch(session: SessionDep, payload: PaymentConfirmIn) -> Any:
    """
    Confirm payment batch and return payout metadata.
    """
    return PaymentService.confirm(session, payload)
