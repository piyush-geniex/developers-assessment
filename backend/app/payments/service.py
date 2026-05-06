from fastapi import HTTPException
from sqlmodel import Session, select, func
import uuid
from datetime import date, datetime, timezone

from app.models import User
from app.payments.models import (
    ExclusionReason,
    PaymentBatch,
    PaymentBatchInclusionStatus,
    PaymentBatchStatus,
    PaymentBatchWorklog,
)
from app.payments.schemas import PaymentPreviewPublic, PaymentPreviewRequest, WorklogPreviewItemPublic, PaymentConfirmRequest, PaymentConfirmationPublic
from app.worklogs.models import RemittanceStatus, Worklog, TimeEntry, Task

class PaymentService:
    @staticmethod 
    def _validate_admin(current_user: User) -> None:
        if not current_user.is_superuser:
            raise HTTPException(status_code=403, detail="Admin only")
    
    @staticmethod
    def _validate_date_range(
        start_date: date | None,
        end_date: date | None,
    ) -> None:
        if start_date is None or end_date is None: 
            raise HTTPException(status_code=400, detail="Start date and end date are required.")

        if start_date > end_date: 
            raise HTTPException(status_code=400, detail="Invalid date range. startDate must be on or before endDate.")

    @staticmethod 
    def _load_selected_worklogs(
        session: Session,
        worklog_ids: list[uuid.UUID],
    ) -> list[Worklog]:
        if not worklog_ids: 
            raise HTTPException(status_code=400, detail="No worklog IDs provided.")
        
        rows = list(
            session.exec(
                select(Worklog).where(Worklog.id.in_(worklog_ids))
            ).all()
        )

        found_ids = { wl.id for wl in rows }
        requested_ids = set(worklog_ids)
        missing = requested_ids - found_ids

        if missing: 
            missing_ids = ", ".join(str(x) for x in sorted(missing, key=str))
            raise HTTPException(status_code=400, detail=f"Missing worklog ids: {missing_ids}")
        
        return rows

    @staticmethod 
    def _load_minutes_map(
        session: Session,
        worklog_ids: list[uuid.UUID],
    ) -> dict[uuid.UUID, int]:
        if not worklog_ids: 
            return {} 
        
        stmt = (
            select(
                TimeEntry.worklog_id, 
                func.coalesce(func.sum(TimeEntry.duration_minutes), 0),
            )
            .where(TimeEntry.worklog_id.in_(worklog_ids))
            .group_by(TimeEntry.worklog_id)
        )

        rows = session.exec(stmt).all()

        return { worklog_id: int(total_minutes) for worklog_id, total_minutes in rows}
    
    @staticmethod 
    def _load_freelancer_map(
        session: Session, 
        freelancer_ids: list[uuid.UUID],
    ) -> dict[uuid.UUID, User]:
        if not freelancer_ids: 
            return {} 
        
        users = (session.exec(
            select(User).where(User.id.in_(freelancer_ids))
        ).all())

        return { user.id: user for user in users }

    @staticmethod 
    def _load_task_map(
        session: Session, 
        task_ids: list[uuid.UUID],
    ) -> dict[uuid.UUID, Task]:
        if not task_ids:
            return {}
        tasks = session.exec(select(Task).where(Task.id.in_(task_ids))).all()
        return {task.id: task for task in tasks}

    @staticmethod
    def _freelancer_name(freelancer: User) -> str:
        return freelancer.full_name or str(freelancer.email)
    
    @staticmethod
    def _to_preview_item(
        wl: Worklog,
        total_minutes: int,
        total_amount_cents: int,
        is_excluded: bool,
        excluded_reason: ExclusionReason | None,
        task_map: dict[uuid.UUID, Task],
        freelancer_map: dict[uuid.UUID, User],
    ) -> WorklogPreviewItemPublic: 
        task = task_map.get(wl.task_id)
        freelancer = freelancer_map.get(wl.freelancer_id)
        if task is None or freelancer is None:
            raise HTTPException(status_code=404, detail="Task or freelancer not found")
        freelancer_name = PaymentService._freelancer_name(freelancer)

        return WorklogPreviewItemPublic(
            id=wl.id,
            task_title=task.title,
            freelancer_id=wl.freelancer_id,
            freelancer_name=freelancer_name,
            total_minutes=total_minutes,
            total_amount_cents=total_amount_cents,
            is_excluded=is_excluded,
            exclusion_reason=excluded_reason,
        )
    
    @staticmethod 
    def _calc_total_amount_cents(
        total_minutes: int,
        hourly_rate_cents: int,
    ) -> int:
        return int(round((total_minutes / 60.0) * hourly_rate_cents))

    @staticmethod 
    def _classify_exclusions(
        worklogs: list[Worklog],
        minutes_map: dict[uuid.UUID, int],
        excluded_worklog_ids: list[uuid.UUID],
        excluded_freelancer_ids: list[uuid.UUID],
        task_map: dict[uuid.UUID, Task],
        freelancer_map: dict[uuid.UUID, User],
    ) -> tuple[list[WorklogPreviewItemPublic], list[WorklogPreviewItemPublic], int, int]:
        included: list[WorklogPreviewItemPublic] = [] 
        excluded: list[WorklogPreviewItemPublic] = [] 
        gross_total_cents = 0
        net_total_cents = 0
        is_excluded = False 

        excluded_wl = set(excluded_worklog_ids)
        excluded_fr = set(excluded_freelancer_ids)

        for wl in worklogs: 
            total_minutes = minutes_map.get(wl.id, 0)
            total_amount_cents = PaymentService._calc_total_amount_cents(total_minutes, wl.hourly_rate_cents)

            gross_total_cents += total_amount_cents

            if wl.id in excluded_wl:
                excluded_reason = ExclusionReason.MANUALLY_BY_WORKLOG
                is_excluded = True 

                excluded.append(
                    PaymentService._to_preview_item(
                        wl=wl,
                        total_minutes=total_minutes,
                        total_amount_cents=total_amount_cents,
                        is_excluded=is_excluded,
                        excluded_reason=excluded_reason,
                        task_map=task_map,
                        freelancer_map=freelancer_map,
                    )
                )
                
            elif wl.freelancer_id in excluded_fr: 
                excluded_reason = ExclusionReason.MANUALLY_BY_FREELANCER
                is_excluded = True 

                excluded.append(
                    PaymentService._to_preview_item(
                        wl=wl,
                        total_minutes=total_minutes,
                        total_amount_cents=total_amount_cents,
                        is_excluded=is_excluded,
                        excluded_reason=excluded_reason,
                        task_map=task_map,
                        freelancer_map=freelancer_map,
                    )
                )
            else: 
                excluded_reason = None 
                is_excluded = False 

                included.append(
                    PaymentService._to_preview_item(
                        wl=wl,
                        total_minutes=total_minutes,
                        total_amount_cents=total_amount_cents,
                        is_excluded=is_excluded,
                        excluded_reason=excluded_reason,
                        task_map=task_map,
                        freelancer_map=freelancer_map,
                    )
                )
                net_total_cents += total_amount_cents
        return included, excluded, gross_total_cents, net_total_cents

    @staticmethod 
    def _build_preview(
        worklogs: list[Worklog], 
        minutes_map: dict[uuid.UUID, int], 
        excluded_worklog_ids: list[uuid.UUID], 
        excluded_freelancer_ids: list[uuid.UUID], 
        session: Session,
    ) -> PaymentPreviewPublic:
        task_ids = { wl.task_id for wl in worklogs}
        freelancer_ids = { wl.freelancer_id for wl in worklogs }

        task_map = PaymentService._load_task_map(session, task_ids)
        freelancer_map = PaymentService._load_freelancer_map(session, freelancer_ids)

        included, excluded, gross_total_cents, net_total_cents = PaymentService._classify_exclusions(worklogs, minutes_map, excluded_worklog_ids, excluded_freelancer_ids, task_map, freelancer_map)

        return PaymentPreviewPublic(
            included=included,
            excluded=excluded,
            gross_total_cents=gross_total_cents, 
            net_total_cents=net_total_cents,
            included_count=len(included),
            excluded_count=len(excluded),
        )
    
    @staticmethod
    def _create_confirmed_batch(
        session: Session,
        current_user: User,
        request: PaymentConfirmRequest,
        preview: PaymentPreviewPublic,
        confirmed_at: datetime,
    ) -> PaymentBatch:
        batch = PaymentBatch(
            period_start=request.start_date,
            period_end=request.end_date,
            status=PaymentBatchStatus.CONFIRMED,
            confirmed_id=current_user.id,
            confirmed_at=confirmed_at,
            gross_total_cents=preview.gross_total_cents,
            net_total_cents=preview.net_total_cents,
        )
        session.add(batch)
        session.flush()
        return batch

    @staticmethod
    def _persist_batch_worklogs_and_remittance(
        session: Session,
        batch_id: uuid.UUID,
        worklogs: list[Worklog],
        preview: PaymentPreviewPublic,
    ) -> None:
        included_ids = {item.id for item in preview.included}
        excluded_reason_by_id = {
            item.id: item.exclusion_reason for item in preview.excluded
        }
        for wl in worklogs:
            if wl.id in included_ids:
                wl.remittance_status = RemittanceStatus.REMITTED
                session.add(wl)
                inclusion_status = PaymentBatchInclusionStatus.INCLUDED
                excluded_reason = None
            else:
                reason = excluded_reason_by_id.get(wl.id)
                if reason == ExclusionReason.MANUALLY_BY_WORKLOG:
                    inclusion_status = PaymentBatchInclusionStatus.EXCLUDED_WORKLOG
                else:
                    inclusion_status = PaymentBatchInclusionStatus.EXCLUDED_FREELANCER
                excluded_reason = reason

            session.add(
                PaymentBatchWorklog(
                    payment_batch_id=batch_id,
                    worklog_id=wl.id,
                    freelancer_id=wl.freelancer_id,
                    inclusion_status=inclusion_status,
                    excluded_reason=excluded_reason,
                )
            )

    @staticmethod 
    def preview_payment(
        session: Session, 
        current_user: User, 
        request: PaymentPreviewRequest,
    ) -> PaymentPreviewPublic:
        PaymentService._validate_admin(current_user)

        worklogs = PaymentService._load_selected_worklogs(session, request.worklog_ids)

        minutes_map = PaymentService._load_minutes_map(session,request.worklog_ids)

        return PaymentService._build_preview(worklogs, minutes_map, request.excluded_worklog_ids, request.excluded_freelancer_ids, session)

    @staticmethod 
    def confirm_payment(
        session: Session, 
        current_user: User,
        request: PaymentConfirmRequest,
    ) -> PaymentConfirmationPublic:
        PaymentService._validate_admin(current_user)
        PaymentService._validate_date_range(request.start_date, request.end_date)

        worklogs = PaymentService._load_selected_worklogs(session, request.worklog_ids)
        minutes_map = PaymentService._load_minutes_map(session, request.worklog_ids)
        preview = PaymentService._build_preview(
            worklogs=worklogs,
            minutes_map=minutes_map,
            excluded_worklog_ids=request.excluded_worklog_ids,
            excluded_freelancer_ids=request.excluded_freelancer_ids,
            session=session,
        )

        confirmed_at = datetime.now(timezone.utc)
        batch = PaymentService._create_confirmed_batch(
            session=session,
            current_user=current_user,
            request=request,
            preview=preview,
            confirmed_at=confirmed_at,
        )
        PaymentService._persist_batch_worklogs_and_remittance(
            session=session,
            batch_id=batch.id,
            worklogs=worklogs,
            preview=preview,
        )

        session.commit()

        return PaymentConfirmationPublic(
            batch_id=batch.id,
            batch_reference=f"BATCH-{str(batch.id).split('-')[0].upper()}",
            total_amount_cents=preview.net_total_cents,
            included_count=preview.included_count,
            excluded_count=preview.excluded_count,
            status=PaymentBatchStatus.CONFIRMED.value,
            confirmed_at=confirmed_at,
        )
