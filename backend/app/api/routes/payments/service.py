import uuid
from datetime import datetime, timezone

from sqlmodel import Session

from app.api.routes.worklogs.service import WorklogService
from app.models import (
    PaymentBatch,
    PaymentBatchItem,
    PaymentConfirmDataPublic,
    PaymentConfirmIn,
    PaymentConfirmPublic,
    PaymentReviewDataPublic,
    PaymentReviewIn,
    PaymentReviewItemPublic,
    PaymentReviewPublic,
    WorklogFilter,
)


class PaymentService:
    @staticmethod
    def review(session: Session, payload: PaymentReviewIn) -> PaymentReviewPublic:
        worklogs = WorklogService.list_worklogs(
            session,
            WorklogFilter(date_from=payload.date_from, date_to=payload.date_to),
        ).data
        selected = [wl for wl in worklogs if wl.id in payload.selected_worklog_ids]
        items = []
        total_payable_amount = 0.0
        for worklog in selected:
            excluded_reason = "NONE"
            if worklog.id in payload.excluded_worklog_ids:
                excluded_reason = "WORKLOG"
            if worklog.freelancer_id in payload.excluded_freelancer_ids:
                excluded_reason = "FREELANCER"
            if excluded_reason == "NONE":
                total_payable_amount += worklog.total_amount
            items.append(
                PaymentReviewItemPublic(
                    worklog_id=worklog.id,
                    task_name=worklog.task_name,
                    freelancer_id=worklog.freelancer_id,
                    freelancer_name=worklog.freelancer_name,
                    amount=worklog.total_amount,
                    excluded_reason=excluded_reason,
                )
            )
        data = PaymentReviewDataPublic(
            currency="USD",
            payable_count=len([item for item in items if item.excluded_reason == "NONE"]),
            excluded_count=len([item for item in items if item.excluded_reason != "NONE"]),
            total_payable_amount=total_payable_amount,
            items=items,
        )
        return PaymentReviewPublic(data=data)

    @classmethod
    def confirm(cls, session: Session, payload: PaymentConfirmIn) -> PaymentConfirmPublic:
        review_data = cls.review(session, payload).data
        batch = PaymentBatch(
            confirmed_by=payload.confirmed_by,
            date_from=datetime.fromisoformat(payload.date_from.replace("Z", "+00:00")),
            date_to=datetime.fromisoformat(payload.date_to.replace("Z", "+00:00")),
            status="CONFIRMED",
            total_paid_amount=review_data.total_payable_amount,
            currency=review_data.currency,
            confirmed_at=datetime.now(timezone.utc),
        )
        session.add(batch)
        session.commit()
        session.refresh(batch)

        for item in review_data.items:
            batch_item = PaymentBatchItem(
                payment_batch_id=batch.id,
                worklog_id=uuid.UUID(item.worklog_id),
                amount=item.amount,
                excluded_reason=item.excluded_reason,
            )
            session.add(batch_item)
        session.commit()

        paid_worklog_ids = [
            item.worklog_id
            for item in review_data.items
            if item.excluded_reason == "NONE"
        ]
        data = PaymentConfirmDataPublic(
            batch_id=str(batch.id),
            status=batch.status,
            paid_worklog_ids=paid_worklog_ids,
            total_paid_amount=batch.total_paid_amount,
            currency=batch.currency,
            confirmed_at=batch.confirmed_at.isoformat().replace("+00:00", "Z"),
        )
        return PaymentConfirmPublic(data=data)
