"""WorkLog payment domain — shared helper logic."""

import logging
import uuid
from datetime import date
from decimal import Decimal

from sqlmodel import Session, select

from app.models import (
    Freelancer,
    FreelancerPublic,
    Task,
    TimeEntry,
    WorkLog,
    WorkLogPublic,
)


class WorkLogService:
    """
    Shared helpers reused across multiple route handlers.
    Only logic that is called from more than one endpoint lives here.
    """

    @staticmethod
    def _build_wl_public(session: Session, wl: WorkLog) -> WorkLogPublic:
        """
        Compute total_hrs, earned_amt, task_title and freelancer_name for a WorkLog row.
        wl: worklog record
        """
        try:
            fl = session.get(Freelancer, wl.freelancer_id)
            task = session.get(Task, wl.task_id)
            tes = session.exec(
                select(TimeEntry).where(TimeEntry.worklog_id == wl.id)
            ).all()
            t_hrs = sum((te.hours for te in tes), Decimal("0"))
            e_amt = t_hrs * fl.hourly_rate  # type: ignore[union-attr]
            e_dates = sorted(te.entry_date for te in tes)
            return WorkLogPublic(
                id=wl.id,
                task_id=wl.task_id,
                freelancer_id=wl.freelancer_id,
                status=wl.status,
                payment_id=wl.payment_id,
                created_at=wl.created_at,
                total_hrs=t_hrs,
                earned_amt=e_amt,
                task_title=task.title if task else "",  # type: ignore[union-attr]
                freelancer_name=fl.name if fl else "",  # type: ignore[union-attr]
                entry_date_from=e_dates[0] if e_dates else None,
                entry_date_to=e_dates[-1] if e_dates else None,
            )
        except Exception as e:
            logging.error(f"Failed to build worklog public {wl.id}: {e}")
            return WorkLogPublic(
                id=wl.id,
                task_id=wl.task_id,
                freelancer_id=wl.freelancer_id,
                status=wl.status,
                payment_id=wl.payment_id,
                created_at=wl.created_at,
            )

    @staticmethod
    def _eligible_wls(
        session: Session,
        dt_from: date,
        dt_to: date,
        excl: list[uuid.UUID],
    ) -> list[WorkLog]:
        """
        Return pending worklogs that have entries in [dt_from, dt_to], minus excluded IDs.
        dt_from: start date
        dt_to: end date
        excl: worklog IDs to exclude
        """
        tes = session.exec(
            select(TimeEntry).where(
                TimeEntry.entry_date >= dt_from,
                TimeEntry.entry_date <= dt_to,
            )
        ).all()
        wl_ids = {te.worklog_id for te in tes}
        if not wl_ids:
            return []
        wls = session.exec(
            select(WorkLog).where(
                WorkLog.id.in_(wl_ids),
                WorkLog.status == "pending",
            )
        ).all()
        excl_set = set(excl)
        return [wl for wl in wls if wl.id not in excl_set]
