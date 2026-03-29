import uuid
from datetime import date, datetime

from fastapi import HTTPException
from sqlmodel import Session, select

from app.api.routes.settlement.models import (
    RECOVERABLE_STATUSES,
    REMITTANCE_STATUS_PENDING,
    WORKLOG_STATUS_ACTIVE,
    Remittance,
    WorkLog,
)
from app.api.routes.settlement.schemas import (
    GenerateRemittancesResponse,
    RemittanceResponse,
    WorkLogListResponse,
    WorkLogResponse,
)


class SettlementService:
    @staticmethod
    def generate_remittances(session: Session) -> GenerateRemittancesResponse:
        # Step 1: Recover worklogs from failed/cancelled remittances so they
        #         become eligible again in this settlement run.
        _release_worklogs_from_failed_remittances(session)

        # Step 2: Gather all worklogs that have no remittance link and are active.
        eligible_worklogs = session.exec(
            select(WorkLog).where(
                WorkLog.remittance_id == None,  # noqa: E711
                WorkLog.status == WORKLOG_STATUS_ACTIVE,
            )
        ).all()

        if not eligible_worklogs:
            session.commit()
            return GenerateRemittancesResponse(
                remittances=[], processed=0, total=0
            )

        # Step 3: Group eligible worklogs by user.
        worklogs_by_user: dict[uuid.UUID, list[WorkLog]] = {}
        for worklog in eligible_worklogs:
            worklogs_by_user.setdefault(worklog.user_id, []).append(worklog)

        # Step 4: Create one remittance per user and link their worklogs.
        created_remittances: list[Remittance] = []
        today = date.today()
        period_start = today.replace(day=1)

        for user_id, user_worklogs in worklogs_by_user.items():
            total_amount = sum(wl.amount for wl in user_worklogs)

            remittance = Remittance(
                user_id=user_id,
                total_amount=round(total_amount, 2),
                status=REMITTANCE_STATUS_PENDING,
                period_start=period_start,
                period_end=today,
            )
            session.add(remittance)
            session.flush()  # get remittance.id without committing

            for worklog in user_worklogs:
                worklog.remittance_id = remittance.id
                worklog.updated_at = datetime.utcnow()

            created_remittances.append(remittance)

        # Single atomic commit — either the whole settlement run persists or nothing does.
        session.commit()

        return GenerateRemittancesResponse(
            remittances=[_to_remittance_response(r) for r in created_remittances],
            processed=len(created_remittances),
            total=len(worklogs_by_user),
        )

    @staticmethod
    def list_worklogs(
        session: Session, remittance_status: str | None
    ) -> WorkLogListResponse:
        if remittance_status and remittance_status not in ("REMITTED", "UNREMITTED"):
            raise HTTPException(
                status_code=400,
                detail="remittanceStatus must be REMITTED or UNREMITTED",
            )

        statement = select(WorkLog)

        if remittance_status == "REMITTED":
            statement = statement.where(WorkLog.remittance_id != None)  # noqa: E711
        elif remittance_status == "UNREMITTED":
            statement = statement.where(WorkLog.remittance_id == None)  # noqa: E711

        worklogs = session.exec(statement).all()

        data = [_to_worklog_response(wl) for wl in worklogs]
        return WorkLogListResponse(data=data, count=len(data))


def _release_worklogs_from_failed_remittances(session: Session) -> None:
    """Detach worklogs linked to FAILED or CANCELLED remittances."""
    failed_remittances = session.exec(
        select(Remittance).where(Remittance.status.in_(RECOVERABLE_STATUSES))
    ).all()

    for remittance in failed_remittances:
        linked_worklogs = session.exec(
            select(WorkLog).where(WorkLog.remittance_id == remittance.id)
        ).all()
        for worklog in linked_worklogs:
            worklog.remittance_id = None
            worklog.updated_at = datetime.utcnow()


def _to_worklog_response(worklog: WorkLog) -> WorkLogResponse:
    return WorkLogResponse(
        id=worklog.id,
        user_id=worklog.user_id,
        task=worklog.task,
        hours=worklog.hours,
        rate_per_hour=worklog.rate_per_hour,
        adjustment=worklog.adjustment,
        amount=worklog.amount,
        remittance_id=worklog.remittance_id,
        status=worklog.status,
        created_at=worklog.created_at,
    )


def _to_remittance_response(remittance: Remittance) -> RemittanceResponse:
    return RemittanceResponse(
        id=remittance.id,
        user_id=remittance.user_id,
        total_amount=remittance.total_amount,
        status=remittance.status,
        period_start=remittance.period_start,
        period_end=remittance.period_end,
        created_at=remittance.created_at,
    )
