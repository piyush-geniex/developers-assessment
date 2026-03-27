import logging
from datetime import datetime, timezone
from typing import Any

from fastapi import HTTPException
from sqlmodel import Session, select

from app.api.routes.worklogs.service import WorkLogService
from app.models import (
    Remittance,
    RemittanceLineItem,
    RemittanceLineItemPublic,
    RemittancePublic,
    RemittancesPublic,
    User,
    WorkLog,
)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class RemittanceService:
    @staticmethod
    def generate_remittances(
        session: Session, cur_usr: Any
    ) -> RemittancesPublic:
        """Generate remittances for all users based on eligible work.

        cur_usr: current authenticated user (must be superuser)
        Calculates delta-based settlement per user per worklog.
        """
        if not cur_usr.is_superuser:
            raise HTTPException(
                status_code=400, detail="Not enough permissions"
            )

        usrs = session.exec(select(User)).all()
        generated: list[RemittancePublic] = []

        for usr in usrs:
            try:
                wls = session.exec(
                    select(WorkLog).where(WorkLog.user_id == usr.id)
                ).all()

                li_data: list[dict[str, Any]] = []
                ttl_amt = 0.0

                for wl in wls:
                    cur_amt = WorkLogService.calc_wl_amt(session, wl)
                    remitted = WorkLogService.calc_remitted_amt(session, wl.id)
                    delta = cur_amt - remitted

                    if delta > 0:
                        li_data.append({"wl_id": wl.id, "amt": round(delta, 2)})
                        ttl_amt += delta

                if ttl_amt <= 0:
                    continue

                ttl_amt = round(ttl_amt, 2)
                now = datetime.now(timezone.utc)

                rmtnc = Remittance(
                    user_id=usr.id,
                    total_amount=ttl_amt,
                    status="PENDING",
                    period_start=None,
                    period_end=now,
                    created_at=now,
                )
                session.add(rmtnc)
                session.commit()
                session.refresh(rmtnc)

                li_publics: list[RemittanceLineItemPublic] = []
                for lid in li_data:
                    li = RemittanceLineItem(
                        remittance_id=rmtnc.id,
                        work_log_id=lid["wl_id"],
                        amount=lid["amt"],
                    )
                    session.add(li)
                    session.commit()
                    session.refresh(li)

                    li_publics.append(
                        RemittanceLineItemPublic(
                            id=li.id,
                            work_log_id=li.work_log_id,
                            amount=li.amount,
                        )
                    )

                generated.append(
                    RemittancePublic(
                        id=rmtnc.id,
                        user_id=rmtnc.user_id,
                        total_amount=rmtnc.total_amount,
                        status=rmtnc.status,
                        period_start=rmtnc.period_start,
                        period_end=rmtnc.period_end,
                        created_at=rmtnc.created_at,
                        line_items=li_publics,
                    )
                )

            except Exception as e:
                logger.error(f"Failed to settle for user {usr.id}: {e}")
                continue

        return RemittancesPublic(data=generated, count=len(generated))
