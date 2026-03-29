from datetime import datetime, timedelta

from sqlmodel import Session, select

from app.api.routes.settlement.models import (
    REMITTANCE_STATUS_FAILED,
    REMITTANCE_STATUS_PAID,
    WORKLOG_STATUS_ACTIVE,
    WORKLOG_STATUS_REMOVED,
    Remittance,
    WorkLog,
)
from app.models import User


def seed_settlement_data(session: Session) -> None:
    """Populate demo worklogs and remittances for every existing user.

    Idempotent — skips if worklogs already exist.
    """
    if session.exec(select(WorkLog)).first():
        return

    users = session.exec(select(User)).all()
    if not users:
        return

    now = datetime.utcnow()

    for user in users:
        # -- Active, unremitted worklogs (eligible for settlement) --
        session.add(
            WorkLog(
                user_id=user.id,
                task="Backend API Development",
                hours=8.0,
                rate_per_hour=50.0,
                adjustment=0.0,
                status=WORKLOG_STATUS_ACTIVE,
                created_at=now - timedelta(days=5),
                updated_at=now - timedelta(days=5),
            )
        )
        session.add(
            WorkLog(
                user_id=user.id,
                task="Code Review",
                hours=3.5,
                rate_per_hour=45.0,
                adjustment=0.0,
                status=WORKLOG_STATUS_ACTIVE,
                created_at=now - timedelta(days=3),
                updated_at=now - timedelta(days=3),
            )
        )
        session.add(
            WorkLog(
                user_id=user.id,
                task="Database Migration",
                hours=5.0,
                rate_per_hour=55.0,
                adjustment=-25.0,
                status=WORKLOG_STATUS_ACTIVE,
                created_at=now - timedelta(days=2),
                updated_at=now - timedelta(days=2),
            )
        )

        # -- Removed worklog (should never be settled) --
        session.add(
            WorkLog(
                user_id=user.id,
                task="Disputed Work",
                hours=2.0,
                rate_per_hour=50.0,
                adjustment=0.0,
                status=WORKLOG_STATUS_REMOVED,
                created_at=now - timedelta(days=10),
                updated_at=now - timedelta(days=8),
            )
        )

        # -- Previously settled (PAID) worklog --
        paid_remittance = Remittance(
            user_id=user.id,
            total_amount=200.0,
            status=REMITTANCE_STATUS_PAID,
            period_start=(now - timedelta(days=60)).date(),
            period_end=(now - timedelta(days=31)).date(),
            created_at=now - timedelta(days=30),
        )
        session.add(paid_remittance)
        session.flush()

        session.add(
            WorkLog(
                user_id=user.id,
                task="Previous Month Work",
                hours=4.0,
                rate_per_hour=50.0,
                adjustment=0.0,
                remittance_id=paid_remittance.id,
                status=WORKLOG_STATUS_ACTIVE,
                created_at=now - timedelta(days=35),
                updated_at=now - timedelta(days=30),
            )
        )

        # -- Worklog linked to a FAILED remittance (should become eligible after recovery) --
        failed_remittance = Remittance(
            user_id=user.id,
            total_amount=150.0,
            status=REMITTANCE_STATUS_FAILED,
            period_start=(now - timedelta(days=30)).date(),
            period_end=(now - timedelta(days=16)).date(),
            created_at=now - timedelta(days=15),
        )
        session.add(failed_remittance)
        session.flush()

        session.add(
            WorkLog(
                user_id=user.id,
                task="Failed Settlement Work",
                hours=3.0,
                rate_per_hour=50.0,
                adjustment=0.0,
                remittance_id=failed_remittance.id,
                status=WORKLOG_STATUS_ACTIVE,
                created_at=now - timedelta(days=20),
                updated_at=now - timedelta(days=15),
            )
        )

    session.commit()
