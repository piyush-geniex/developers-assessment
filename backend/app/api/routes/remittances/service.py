from datetime import datetime, timezone

from fastapi import HTTPException
from sqlmodel import Session, select

from app.models import (
    Freelancer,
    PaymentBatch,
    PaymentBatchItem,
    RemittanceBatchPublic,
    RemittanceRunPublic,
    Task,
    Worklog,
    WorklogSettlementListPublic,
    WorklogSettlementPublic,
)


class RemittanceService:
    @staticmethod
    def _is_remitted(session: Session, worklog_id) -> bool:
        statement = select(PaymentBatchItem).where(
            PaymentBatchItem.worklog_id == worklog_id,
            PaymentBatchItem.excluded_reason == "NONE",
        )
        result = session.exec(statement).first()
        return result is not None

    @classmethod
    def list_all_worklogs(
        cls, session: Session, remittance_status: str | None
    ) -> WorklogSettlementListPublic:
        if remittance_status and remittance_status not in {"REMITTED", "UNREMITTED"}:
            raise HTTPException(
                status_code=400,
                detail="Invalid remittanceStatus. Use REMITTED or UNREMITTED.",
            )
        worklogs = session.exec(select(Worklog)).all()
        data = []
        for worklog in worklogs:
            task = session.get(Task, worklog.task_id)
            freelancer = session.get(Freelancer, worklog.freelancer_id)
            status = "REMITTED" if cls._is_remitted(session, worklog.id) else "UNREMITTED"
            if remittance_status and remittance_status != status:
                continue
            data.append(
                WorklogSettlementPublic(
                    worklog_id=str(worklog.id),
                    task_name=task.name if task else "",
                    freelancer_name=freelancer.name if freelancer else "",
                    period_start=worklog.period_start.isoformat().replace("+00:00", "Z"),
                    period_end=worklog.period_end.isoformat().replace("+00:00", "Z"),
                    amount=worklog.total_amount,
                    remittance_status=status,
                )
            )
        return WorklogSettlementListPublic(data=data, count=len(data))

    @classmethod
    def generate_remittances_for_all_users(cls, session: Session) -> RemittanceRunPublic:
        worklogs = session.exec(select(Worklog)).all()
        unremitted_by_freelancer = {}
        for worklog in worklogs:
            if cls._is_remitted(session, worklog.id):
                continue
            current = unremitted_by_freelancer.get(worklog.freelancer_id, [])
            current.append(worklog)
            unremitted_by_freelancer[worklog.freelancer_id] = current

        batches = []
        total_amount_remitted = 0.0
        total_worklogs_remitted = 0

        for freelancer_id, freelancer_worklogs in unremitted_by_freelancer.items():
            freelancer = session.get(Freelancer, freelancer_id)
            date_from = min([worklog.period_start for worklog in freelancer_worklogs])
            date_to = max([worklog.period_end for worklog in freelancer_worklogs])
            total_amount = sum([worklog.total_amount for worklog in freelancer_worklogs])

            batch = PaymentBatch(
                confirmed_by="system_settlement_run",
                date_from=date_from,
                date_to=date_to,
                status="CONFIRMED",
                total_paid_amount=total_amount,
                currency="USD",
                confirmed_at=datetime.now(timezone.utc),
            )
            session.add(batch)
            session.commit()
            session.refresh(batch)

            worklog_ids = []
            for worklog in freelancer_worklogs:
                worklog_ids.append(str(worklog.id))
                session.add(
                    PaymentBatchItem(
                        payment_batch_id=batch.id,
                        worklog_id=worklog.id,
                        amount=worklog.total_amount,
                        excluded_reason="NONE",
                    )
                )
            session.commit()

            batches.append(
                RemittanceBatchPublic(
                    remittance_id=str(batch.id),
                    freelancer_id=str(freelancer_id),
                    freelancer_name=freelancer.name if freelancer else "",
                    worklog_ids=worklog_ids,
                    total_amount=total_amount,
                    status=batch.status,
                    confirmed_at=batch.confirmed_at.isoformat().replace("+00:00", "Z"),
                )
            )
            total_amount_remitted += total_amount
            total_worklogs_remitted += len(freelancer_worklogs)

        return RemittanceRunPublic(
            total_batches=len(batches),
            total_worklogs_remitted=total_worklogs_remitted,
            total_amount_remitted=total_amount_remitted,
            batches=batches,
        )
