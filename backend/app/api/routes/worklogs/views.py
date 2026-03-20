from datetime import datetime
from math import isclose

from fastapi import APIRouter, Depends, Query
from sqlmodel import Session, select

from app.api.deps import get_db
from app.api.routes.worklogs.schemas import (
    RemittanceResponse,
    RemittancesResponse,
    WorkLogRemittanceStatus,
    WorkLogResponse,
    WorkLogsResponse,
)
from app.models import (
    Adjustment,
    Remittance,
    RemittanceStatus,
    RemittanceWorkLog,
    TimeSegment,
    WorkLog,
)

router = APIRouter(tags=["worklogs"])


def _calculate_worklog_amount(session: Session, worklog_id: int) -> float:
    segments = session.exec(
        select(TimeSegment)
        .where(TimeSegment.wl_id == worklog_id)
        .where(TimeSegment.rmvd.is_(False))
    ).all()
    worklog_amount = 0.0
    for segment in segments:
        worklog_amount += segment.hrs * segment.rt

    adjustments = session.exec(
        select(Adjustment).where(Adjustment.wl_id == worklog_id)
    ).all()
    for adjustment in adjustments:
        worklog_amount -= adjustment.amt

    return worklog_amount


def _sum_remitted_amount(
    session: Session, worklog_id: int, remittance_statuses: list[str]
) -> float:
    remitted_amount = 0.0
    remittance_worklogs = session.exec(
        select(RemittanceWorkLog).where(RemittanceWorkLog.wl_id == worklog_id)
    ).all()

    for remittance_worklog in remittance_worklogs:
        remittance = session.get(Remittance, remittance_worklog.rmt_id)
        if remittance and remittance.sts in remittance_statuses:
            remitted_amount += remittance_worklog.amt

    return remitted_amount


@router.post("/generate-remittances-for-all-users", response_model=RemittancesResponse)
def generate_remittances_for_all_users(session: Session = Depends(get_db)):
    period_end = datetime.utcnow()
    period_start = datetime(period_end.year, period_end.month, 1)

    all_worklogs = session.exec(select(WorkLog)).all()
    worklogs_by_user: dict[str, list[WorkLog]] = {}
    for worklog in all_worklogs:
        user_key = str(worklog.usr_id)
        if user_key not in worklogs_by_user:
            worklogs_by_user[user_key] = []
        worklogs_by_user[user_key].append(worklog)

    remittance_responses: list[RemittanceResponse] = []
    total_amount = 0.0

    for user_worklogs in worklogs_by_user.values():
        remittance_amount = 0.0
        worklog_deltas: list[tuple[int, float]] = []

        for worklog in user_worklogs:
            current_amount = _calculate_worklog_amount(session, worklog.id)
            paid_amount = _sum_remitted_amount(
                session,
                worklog.id,
                [RemittanceStatus.PAID.value],
            )
            pending_amount = _sum_remitted_amount(
                session,
                worklog.id,
                [RemittanceStatus.PENDING.value],
            )
            outstanding_delta = current_amount - paid_amount - pending_amount

            if not isclose(outstanding_delta, 0.0, abs_tol=0.0001):
                worklog_deltas.append((worklog.id, outstanding_delta))
                remittance_amount += outstanding_delta

        if isclose(remittance_amount, 0.0, abs_tol=0.0001):
            continue

        remittance = Remittance(
            usr_id=user_worklogs[0].usr_id,
            ttl_amt=remittance_amount,
            sts=RemittanceStatus.PENDING.value,
            prd_start=period_start,
            prd_end=period_end,
        )
        session.add(remittance)
        session.commit()
        session.refresh(remittance)

        for worklog_id, worklog_delta in worklog_deltas:
            remittance_worklog = RemittanceWorkLog(
                rmt_id=remittance.id,
                wl_id=worklog_id,
                amt=worklog_delta,
            )
            session.add(remittance_worklog)
            session.commit()

        remittance_response = RemittanceResponse(
            id=remittance.id,
            usr_id=str(remittance.usr_id),
            ttl_amt=remittance.ttl_amt,
            sts=remittance.sts,
            prd_start=remittance.prd_start,
            prd_end=remittance.prd_end,
            wl_cnt=len(worklog_deltas),
            created_at=remittance.created_at,
        )
        remittance_responses.append(remittance_response)
        total_amount += remittance.ttl_amt

    return RemittancesResponse(
        data=remittance_responses,
        count=len(remittance_responses),
        ttl_amt=total_amount,
    )


@router.get("/list-all-worklogs", response_model=WorkLogsResponse)
def list_all_worklogs(
    session: Session = Depends(get_db),
    remittanceStatus: WorkLogRemittanceStatus | None = Query(
        None, description="Filter by remittance status: REMITTED or UNREMITTED"
    ),
):
    worklogs = session.exec(select(WorkLog)).all()
    worklog_responses: list[WorkLogResponse] = []

    for worklog in worklogs:
        current_amount = _calculate_worklog_amount(session, worklog.id)
        paid_amount = _sum_remitted_amount(
            session,
            worklog.id,
            [RemittanceStatus.PAID.value],
        )
        pending_amount = _sum_remitted_amount(
            session,
            worklog.id,
            [RemittanceStatus.PENDING.value],
        )
        outstanding_delta = current_amount - paid_amount - pending_amount

        if isclose(outstanding_delta, 0.0, abs_tol=0.0001):
            computed_status = WorkLogRemittanceStatus.REMITTED
        else:
            computed_status = WorkLogRemittanceStatus.UNREMITTED

        if remittanceStatus and computed_status != remittanceStatus:
            continue

        worklog_response = WorkLogResponse(
            id=worklog.id,
            usr_id=str(worklog.usr_id),
            ttl_hrs=worklog.ttl_hrs,
            amt=current_amount,
            rmt_sts=computed_status,
            created_at=worklog.created_at,
            updated_at=worklog.updated_at,
        )
        worklog_responses.append(worklog_response)

    return WorkLogsResponse(data=worklog_responses, count=len(worklog_responses))
