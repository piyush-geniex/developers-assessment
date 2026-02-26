import logging
import uuid
from typing import Any

from sqlmodel import Session, select

from app.models import (
    Adjustment,
    Remittance,
    RemittanceLineItem,
    TimeSegment,
    WorkLog,
    WorkLogPublic,
    WorkLogsPublic,
)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class WorkLogService:
    @staticmethod
    def calc_wl_amt(session: Session, wl: WorkLog) -> float:
        """Calculate effective amount for a worklog.

        wl: worklog record
        Returns gross minus adjustments.
        """
        try:
            segs = session.exec(
                select(TimeSegment).where(TimeSegment.work_log_id == wl.id)
            ).all()
            ttl_hrs = 0.0
            for s in segs:
                dur = (s.end_time - s.start_time).total_seconds() / 3600.0
                ttl_hrs += dur

            gross = ttl_hrs * wl.hourly_rate

            adjs = session.exec(
                select(Adjustment).where(Adjustment.work_log_id == wl.id)
            ).all()
            ttl_adj = 0.0
            for a in adjs:
                ttl_adj += a.amount

            return gross - ttl_adj
        except Exception as e:
            logger.error(f"Failed to calc amount for worklog {wl.id}: {e}")
            return 0.0

    @staticmethod
    def calc_remitted_amt(session: Session, wl_id: uuid.UUID) -> float:
        """Calculate total already-remitted amount for a worklog.

        wl_id: worklog id
        Counts line items from COMPLETED and PENDING remittances.
        FAILED/CANCELLED remittances are excluded so work can be re-settled.
        """
        try:
            lis = session.exec(
                select(RemittanceLineItem).where(
                    RemittanceLineItem.work_log_id == wl_id
                )
            ).all()
            ttl = 0.0
            for li in lis:
                rmtnc = session.get(Remittance, li.remittance_id)
                if rmtnc and rmtnc.status in ("COMPLETED", "PENDING"):
                    ttl += li.amount
            return ttl
        except Exception as e:
            logger.error(f"Failed to calc remitted amt for worklog {wl_id}: {e}")
            return 0.0

    @staticmethod
    def get_rmtnc_status(session: Session, wl: WorkLog, amt: float) -> str:
        """Determine remittance status for a worklog.

        wl: worklog record
        amt: current effective amount
        Returns 'REMITTED' or 'UNREMITTED'.
        """
        remitted = WorkLogService.calc_remitted_amt(session, wl.id)
        if amt > 0 and remitted >= amt:
            return "REMITTED"
        return "UNREMITTED"

    @staticmethod
    def list_worklogs(
        session: Session,
        cur_usr: Any,
        rmtnc_status: str | None = None,
        skip: int = 0,
        limit: int = 100,
    ) -> WorkLogsPublic:
        """List all worklogs with filtering and amount info.

        cur_usr: current authenticated user
        rmtnc_status: filter by REMITTED or UNREMITTED
        skip: pagination offset
        limit: pagination limit
        """
        try:
            if cur_usr.is_superuser:
                wls = session.exec(select(WorkLog)).all()
            else:
                wls = session.exec(
                    select(WorkLog).where(WorkLog.user_id == cur_usr.id)
                ).all()

            results: list[WorkLogPublic] = []
            for wl in wls:
                amt = WorkLogService.calc_wl_amt(session, wl)
                status = WorkLogService.get_rmtnc_status(session, wl, amt)

                if rmtnc_status and status != rmtnc_status:
                    continue

                results.append(
                    WorkLogPublic(
                        id=wl.id,
                        user_id=wl.user_id,
                        task_name=wl.task_name,
                        hourly_rate=wl.hourly_rate,
                        description=wl.description,
                        created_at=wl.created_at,
                        amount=round(amt, 2),
                        remittance_status=status,
                    )
                )

            cnt = len(results)
            paged = results[skip : skip + limit]
            return WorkLogsPublic(data=paged, count=cnt)
        except Exception as e:
            logger.error(f"Failed to list worklogs: {e}")
            return WorkLogsPublic(data=[], count=0)
