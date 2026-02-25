from __future__ import annotations

import logging
from datetime import date, datetime, timezone

from sqlmodel import Session, select

from app.models import User
from app.worklogs import constants
from app.worklogs.models import WorklogRecord
from app.worklogs.schemas import (
    GenerateRemittancesResponse,
    RemittanceItemResponse,
    RemittanceResponse,
    WorklogAmountSummary,
    WorklogListResponse,
)

logger = logging.getLogger(__name__)


def _group_amounts_by_parent(records: list[WorklogRecord]) -> dict[int, float]:
    totals: dict[int, float] = {}
    for record in records:
        if record.parent_id is None:
            continue
        totals.setdefault(record.parent_id, 0.0)
        totals[record.parent_id] += record.amount or 0.0
    return totals


def _group_remitted_items_by_worklog(
    records: list[WorklogRecord],
) -> dict[int, float]:
    totals: dict[int, float] = {}
    for record in records:
        data = record.data or {}
        worklog_id = data.get("worklog_id")
        if not isinstance(worklog_id, int):
            continue
        totals.setdefault(worklog_id, 0.0)
        totals[worklog_id] += record.amount or 0.0
    return totals


def _get_current_month_window() -> tuple[date, date, datetime, datetime]:
    now = datetime.now(timezone.utc)
    start_date = date(now.year, now.month, 1)
    if now.month == 12:
        end_date = date(now.year + 1, 1, 1)
    else:
        end_date = date(now.year, now.month + 1, 1)
    start_dt = datetime(
        start_date.year, start_date.month, start_date.day, tzinfo=timezone.utc
    )
    end_dt = datetime(end_date.year, end_date.month, end_date.day, tzinfo=timezone.utc)
    return start_date, end_date, start_dt, end_dt


def _get_remitted_item_amounts(
    session: Session,
    worklog_ids: list[int],
    start_dt: datetime | None = None,
    end_dt: datetime | None = None,
) -> dict[int, float]:
    if not worklog_ids:
        return {}

    remittance_filters = [
        WorklogRecord.type == constants.TYPE_REMITTANCE,
        WorklogRecord.status == constants.REMITTANCE_STATUS_REMITTED,
    ]
    if start_dt and end_dt:
        remittance_filters.append(WorklogRecord.created_at >= start_dt)
        remittance_filters.append(WorklogRecord.created_at < end_dt)

    remittances = session.exec(select(WorklogRecord).where(*remittance_filters)).all()
    remittance_ids = [record.id for record in remittances if record.id is not None]
    if not remittance_ids:
        return {}

    remittance_items = session.exec(
        select(WorklogRecord).where(
            WorklogRecord.type == constants.TYPE_REMITTANCE_ITEM,
            WorklogRecord.parent_id.in_(remittance_ids),
        )
    ).all()
    return _group_remitted_items_by_worklog(remittance_items)


def _build_worklog_summaries(
    worklogs: list[WorklogRecord],
    segment_amounts: dict[int, float],
    adjustment_amounts: dict[int, float],
    remitted_amounts: dict[int, float],
) -> list[WorklogAmountSummary]:
    summaries: list[WorklogAmountSummary] = []
    for worklog in worklogs:
        if worklog.id is None or worklog.user_id is None:
            continue
        total_amount = segment_amounts.get(worklog.id, 0.0) + adjustment_amounts.get(
            worklog.id, 0.0
        )
        remitted_amount = remitted_amounts.get(worklog.id, 0.0)
        unremitted_amount = total_amount - remitted_amount
        if abs(unremitted_amount) < 0.0001:
            remittance_status = constants.WORKLOG_REMITTANCE_STATUS_REMITTED
            unremitted_amount = 0.0
        else:
            remittance_status = constants.WORKLOG_REMITTANCE_STATUS_UNREMITTED
        summaries.append(
            WorklogAmountSummary(
                worklog_id=worklog.id,
                user_id=worklog.user_id,
                total_amount=total_amount,
                remitted_amount=remitted_amount,
                unremitted_amount=unremitted_amount,
                remittance_status=remittance_status,
            )
        )
    return summaries


class WorklogService:
    @staticmethod
    def list_worklogs(
        session: Session, remittance_status: str | None
    ) -> WorklogListResponse:
        try:
            worklogs = session.exec(
                select(WorklogRecord).where(
                    WorklogRecord.type == constants.TYPE_WORKLOG
                )
            ).all()
            worklog_ids = [record.id for record in worklogs if record.id is not None]

            segments = []
            adjustments = []
            if worklog_ids:
                start_date, end_date, start_dt, end_dt = _get_current_month_window()
                segments = session.exec(
                    select(WorklogRecord).where(
                        WorklogRecord.type == constants.TYPE_SEGMENT,
                        WorklogRecord.parent_id.in_(worklog_ids),
                        WorklogRecord.occurred_on >= start_date,
                        WorklogRecord.occurred_on < end_date,
                    )
                ).all()
                adjustments = session.exec(
                    select(WorklogRecord).where(
                        WorklogRecord.type == constants.TYPE_ADJUSTMENT,
                        WorklogRecord.parent_id.in_(worklog_ids),
                        WorklogRecord.occurred_on >= start_date,
                        WorklogRecord.occurred_on < end_date,
                    )
                ).all()

            segment_amounts = _group_amounts_by_parent(segments)
            adjustment_amounts = _group_amounts_by_parent(adjustments)
            remitted_amounts = _get_remitted_item_amounts(session, worklog_ids)

            summaries = _build_worklog_summaries(
                worklogs, segment_amounts, adjustment_amounts, remitted_amounts
            )

            if remittance_status:
                summaries = [
                    summary
                    for summary in summaries
                    if summary.remittance_status == remittance_status
                ]

            return WorklogListResponse(data=summaries, count=len(summaries))
        except Exception as exc:  # noqa: BLE001
            logger.error("Failed to list worklogs: %s", exc)
            return WorklogListResponse(data=[], count=0)

    @staticmethod
    def generate_remittances_for_all_users(
        session: Session, status: str
    ) -> GenerateRemittancesResponse:
        responses: list[RemittanceResponse] = []
        users = session.exec(select(User)).all()

        for user in users:
            try:
                worklogs = session.exec(
                    select(WorklogRecord).where(
                        WorklogRecord.type == constants.TYPE_WORKLOG,
                        WorklogRecord.user_id == user.id,
                    )
                ).all()
                if not worklogs:
                    continue
                worklog_ids = [
                    record.id for record in worklogs if record.id is not None
                ]
                if not worklog_ids:
                    continue

                start_date, end_date, start_dt, end_dt = _get_current_month_window()
                segments = session.exec(
                    select(WorklogRecord).where(
                        WorklogRecord.type == constants.TYPE_SEGMENT,
                        WorklogRecord.parent_id.in_(worklog_ids),
                        WorklogRecord.occurred_on >= start_date,
                        WorklogRecord.occurred_on < end_date,
                    )
                ).all()
                adjustments = session.exec(
                    select(WorklogRecord).where(
                        WorklogRecord.type == constants.TYPE_ADJUSTMENT,
                        WorklogRecord.parent_id.in_(worklog_ids),
                        WorklogRecord.occurred_on >= start_date,
                        WorklogRecord.occurred_on < end_date,
                    )
                ).all()

                segment_amounts = _group_amounts_by_parent(segments)
                adjustment_amounts = _group_amounts_by_parent(adjustments)
                remitted_amounts = _get_remitted_item_amounts(
                    session, worklog_ids, start_dt=start_dt, end_dt=end_dt
                )

                summaries = _build_worklog_summaries(
                    worklogs, segment_amounts, adjustment_amounts, remitted_amounts
                )
                items_to_remit = [
                    summary
                    for summary in summaries
                    if abs(summary.unremitted_amount) >= 0.0001
                ]
                if not items_to_remit:
                    continue

                total_amount = sum(item.unremitted_amount for item in items_to_remit)
                remittance = WorklogRecord(
                    type=constants.TYPE_REMITTANCE,
                    user_id=user.id,
                    status=status,
                    amount=total_amount,
                    data={"generated_at": datetime.now(timezone.utc).isoformat()},
                )
                session.add(remittance)
                session.commit()
                session.refresh(remittance)

                item_responses: list[RemittanceItemResponse] = []
                for item in items_to_remit:
                    record = WorklogRecord(
                        type=constants.TYPE_REMITTANCE_ITEM,
                        user_id=user.id,
                        parent_id=remittance.id,
                        amount=item.unremitted_amount,
                        data={"worklog_id": item.worklog_id},
                    )
                    session.add(record)
                    session.commit()
                    item_responses.append(
                        RemittanceItemResponse(
                            worklog_id=item.worklog_id, amount=item.unremitted_amount
                        )
                    )

                responses.append(
                    RemittanceResponse(
                        remittance_id=remittance.id or 0,
                        user_id=user.id,
                        status=status,
                        total_amount=total_amount,
                        created_at=remittance.created_at,
                        items=item_responses,
                    )
                )
            except Exception as exc:  # noqa: BLE001
                logger.error(
                    "Failed to generate remittance for user %s: %s", user.id, exc
                )
                continue

        return GenerateRemittancesResponse(data=responses, count=len(responses))
