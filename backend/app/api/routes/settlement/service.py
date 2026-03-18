from datetime import date

from sqlmodel import Session, select

from app.api.routes.settlement.models import (
    Remittance,
    RemittanceLineItem,
    WorkLog,
)
from app.api.routes.settlement.schemas import (
    AdjustmentResponse,
    RemittanceLineItemResponse,
    RemittanceResponse,
    TimeSegmentResponse,
    WorkLogDetailResponse,
)
from app.models import User


class SettlementService:
    @staticmethod
    def generate_remittances_for_all_users(
        session: Session,
    ) -> list[RemittanceResponse]:
        users = session.exec(select(User).where(User.is_active == True)).all()  # noqa: E712

        remittances_to_create: list[Remittance] = []

        for user in users:
            worklogs = session.exec(
                select(WorkLog).where(WorkLog.user_id == user.id)
            ).all()

            worklog_deltas: list[tuple[WorkLog, float, float, float]] = []

            for worklog in worklogs:
                # Calculate current amount from active time segments
                current_amount = sum(
                    seg.hours * worklog.hourly_rate
                    for seg in worklog.time_segments
                    if seg.is_active
                )

                # Calculate adjustments total
                adjustments_total = sum(
                    adj.amount for adj in worklog.adjustments
                )

                # Net amount
                net_amount = current_amount + adjustments_total

                # Calculate already remitted from COMPLETED remittances
                completed_line_items = session.exec(
                    select(RemittanceLineItem)
                    .join(Remittance)
                    .where(
                        RemittanceLineItem.work_log_id == worklog.id,
                        Remittance.status == "COMPLETED",
                    )
                ).all()
                already_remitted = sum(
                    rli.amount - rli.previously_remitted
                    for rli in completed_line_items
                )

                delta = net_amount - already_remitted
                worklog_deltas.append(
                    (worklog, net_amount, already_remitted, delta)
                )

            total_delta = sum(d[3] for d in worklog_deltas)

            if total_delta > 0:
                remittance = Remittance(
                    user_id=user.id,
                    amount=total_delta,
                    status="PENDING",
                    period_start=date.today().replace(day=1),
                    period_end=date.today(),
                )

                for worklog, net_amount, already_remitted, delta in worklog_deltas:
                    if delta != 0:
                        line_item = RemittanceLineItem(
                            remittance=remittance,
                            work_log_id=worklog.id,
                            amount=net_amount,
                            previously_remitted=already_remitted,
                        )
                        session.add(line_item)

                session.add(remittance)
                remittances_to_create.append(remittance)

        session.commit()

        results: list[RemittanceResponse] = []
        for remittance in remittances_to_create:
            session.refresh(remittance)
            # Access line_items to force relationship loading
            line_items = remittance.line_items
            results.append(
                RemittanceResponse(
                    id=remittance.id,
                    user_id=remittance.user_id,
                    amount=remittance.amount,
                    status=remittance.status,
                    period_start=remittance.period_start,
                    period_end=remittance.period_end,
                    created_at=remittance.created_at,
                    line_items=[
                        RemittanceLineItemResponse(
                            id=li.id,
                            work_log_id=li.work_log_id,
                            amount=li.amount,
                            previously_remitted=li.previously_remitted,
                        )
                        for li in line_items
                    ],
                )
            )

        return results

    @staticmethod
    def list_all_worklogs(
        session: Session, remittance_status: str | None = None
    ) -> list[WorkLogDetailResponse]:
        worklogs = session.exec(select(WorkLog)).all()

        results: list[WorkLogDetailResponse] = []

        for worklog in worklogs:
            total_hours = sum(
                seg.hours for seg in worklog.time_segments if seg.is_active
            )
            gross_amount = total_hours * worklog.hourly_rate
            adjustments_total = sum(
                adj.amount for adj in worklog.adjustments
            )
            net_amount = gross_amount + adjustments_total

            completed_line_items = session.exec(
                select(RemittanceLineItem)
                .join(Remittance)
                .where(
                    RemittanceLineItem.work_log_id == worklog.id,
                    Remittance.status == "COMPLETED",
                )
            ).all()
            remitted_amount = sum(
                rli.amount - rli.previously_remitted
                for rli in completed_line_items
            )
            unremitted_amount = net_amount - remitted_amount

            if remittance_status == "REMITTED" and remitted_amount <= 0:
                continue
            if remittance_status == "UNREMITTED" and unremitted_amount <= 0:
                continue

            results.append(
                WorkLogDetailResponse(
                    id=worklog.id,
                    user_id=worklog.user_id,
                    task_description=worklog.task_description,
                    hourly_rate=worklog.hourly_rate,
                    total_hours=total_hours,
                    gross_amount=gross_amount,
                    adjustments_total=adjustments_total,
                    net_amount=net_amount,
                    remitted_amount=remitted_amount,
                    unremitted_amount=unremitted_amount,
                    time_segments=[
                        TimeSegmentResponse(
                            id=seg.id,
                            hours=seg.hours,
                            description=seg.description,
                            is_active=seg.is_active,
                            recorded_at=seg.recorded_at,
                        )
                        for seg in worklog.time_segments
                    ],
                    adjustments=[
                        AdjustmentResponse(
                            id=adj.id,
                            amount=adj.amount,
                            reason=adj.reason,
                            created_at=adj.created_at,
                        )
                        for adj in worklog.adjustments
                    ],
                )
            )

        return results
