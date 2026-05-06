from fastapi import APIRouter

from app.api.deps import CurrentUser, SessionDep
from app.payments.schemas import (
    PaymentConfirmRequest,
    PaymentConfirmationPublic,
    PaymentPreviewPublic,
    PaymentPreviewRequest,
)

from .service import PaymentService

router = APIRouter(prefix="/payments", tags=["payments"])

@router.post(
    "/preview",
    response_model=PaymentPreviewPublic,
)
def preview_payment(
    session: SessionDep,
    current_user: CurrentUser,
    request: PaymentPreviewRequest,
) -> PaymentPreviewPublic:

    return PaymentService.preview_payment(session, current_user, request)

@router.post(
    "/confirm",
    response_model=PaymentConfirmationPublic,
)
def confirm_payment(
    session: SessionDep,
    current_user: CurrentUser,
    request: PaymentConfirmRequest,
) -> PaymentConfirmationPublic:
    return PaymentService.confirm_payment(session, current_user, request)