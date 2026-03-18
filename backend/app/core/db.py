from datetime import date, datetime

from sqlmodel import Session, create_engine, select

from app import crud
from app.api.routes.settlement.models import (
    Adjustment,
    Remittance,
    RemittanceLineItem,
    TimeSegment,
    WorkLog,
)
from app.core.config import settings
from app.models import User, UserCreate

engine = create_engine(str(settings.SQLALCHEMY_DATABASE_URI))


# make sure all SQLModel models are imported (app.models) before initializing DB
# otherwise, SQLModel might fail to initialize relationships properly
# for more details: https://github.com/fastapi/full-stack-fastapi-template/issues/28


def init_db(session: Session) -> None:
    # Tables should be created with Alembic migrations
    # But if you don't want to use migrations, create
    # the tables un-commenting the next lines
    # from sqlmodel import SQLModel

    # This works because the models are already imported and registered from app.models
    # SQLModel.metadata.create_all(engine)

    user = session.exec(
        select(User).where(User.email == settings.FIRST_SUPERUSER)
    ).first()
    if not user:
        user_in = UserCreate(
            email=settings.FIRST_SUPERUSER,
            password=settings.FIRST_SUPERUSER_PASSWORD,
            is_superuser=True,
        )
        user = crud.create_user(session=session, user_create=user_in)

    # Seed settlement data (only if not already seeded)
    existing_worklog = session.exec(select(WorkLog)).first()
    if not existing_worklog:
        # Create worker users
        worker_a = session.exec(
            select(User).where(User.email == "worker.a@example.com")
        ).first()
        if not worker_a:
            worker_a = crud.create_user(
                session=session,
                user_create=UserCreate(
                    email="worker.a@example.com",
                    full_name="Worker Alpha",
                    password="workerpass123",
                ),
            )

        worker_b = session.exec(
            select(User).where(User.email == "worker.b@example.com")
        ).first()
        if not worker_b:
            worker_b = crud.create_user(
                session=session,
                user_create=UserCreate(
                    email="worker.b@example.com",
                    full_name="Worker Beta",
                    password="workerpass123",
                ),
            )

        # Worker A - WorkLog 1: API Integration
        wl1 = WorkLog(
            user_id=worker_a.id,
            task_description="API Integration",
            hourly_rate=50.0,
        )
        wl1.time_segments = [
            TimeSegment(
                hours=8.0,
                description="Initial implementation",
                recorded_at=datetime(2026, 2, 10, 9, 0, 0),
            ),
            TimeSegment(
                hours=2.0,
                description="Bug fixes",
                recorded_at=datetime(2026, 2, 12, 9, 0, 0),
            ),
        ]

        # Worker A - WorkLog 2: Database Optimization
        wl2 = WorkLog(
            user_id=worker_a.id,
            task_description="Database Optimization",
            hourly_rate=60.0,
        )
        wl2.time_segments = [
            TimeSegment(
                hours=5.0,
                description="Query tuning",
                recorded_at=datetime(2026, 2, 15, 9, 0, 0),
            ),
            TimeSegment(
                hours=3.0,
                description="Index creation",
                recorded_at=datetime(2026, 2, 16, 9, 0, 0),
            ),
        ]
        wl2.adjustments = [
            Adjustment(amount=-50.0, reason="Quality issue on query module"),
        ]

        # Worker A - WorkLog 3: Documentation
        wl3 = WorkLog(
            user_id=worker_a.id,
            task_description="Documentation",
            hourly_rate=40.0,
        )
        wl3.time_segments = [
            TimeSegment(
                hours=4.0,
                description="API docs",
                recorded_at=datetime(2026, 3, 1, 9, 0, 0),
            ),
        ]

        # Worker B - WorkLog 4: Frontend Redesign
        wl4 = WorkLog(
            user_id=worker_b.id,
            task_description="Frontend Redesign",
            hourly_rate=55.0,
        )
        wl4.time_segments = [
            TimeSegment(
                hours=6.0,
                description="Component refactor",
                recorded_at=datetime(2026, 2, 10, 9, 0, 0),
            ),
            TimeSegment(
                hours=4.0,
                description="Responsive layout",
                recorded_at=datetime(2026, 2, 12, 9, 0, 0),
            ),
        ]

        # Worker B - WorkLog 5: Testing Suite
        wl5 = WorkLog(
            user_id=worker_b.id,
            task_description="Testing Suite",
            hourly_rate=45.0,
        )
        wl5.time_segments = [
            TimeSegment(
                hours=3.0,
                description="Unit tests",
                recorded_at=datetime(2026, 2, 18, 9, 0, 0),
            ),
            TimeSegment(
                hours=2.0,
                description="Integration tests",
                recorded_at=datetime(2026, 2, 19, 9, 0, 0),
            ),
            TimeSegment(
                hours=1.0,
                description="E2E tests",
                is_active=False,
                recorded_at=datetime(2026, 2, 20, 9, 0, 0),
            ),
        ]

        session.add_all([wl1, wl2, wl3, wl4, wl5])
        session.commit()
        session.refresh(wl1)
        session.refresh(wl2)
        session.refresh(wl3)
        session.refresh(wl4)
        session.refresh(wl5)

        # Remittance 1 - COMPLETED for Worker A (wl1 paid $500)
        rem1 = Remittance(
            user_id=worker_a.id,
            amount=500.0,
            status="COMPLETED",
            period_start=date(2026, 2, 1),
            period_end=date(2026, 2, 28),
        )
        rem1.line_items = [
            RemittanceLineItem(
                work_log_id=wl1.id,
                amount=500.0,
                previously_remitted=0.0,
            ),
        ]

        # Remittance 2 - FAILED for Worker B (wl4 - should NOT count as paid)
        rem2 = Remittance(
            user_id=worker_b.id,
            amount=550.0,
            status="FAILED",
            period_start=date(2026, 2, 1),
            period_end=date(2026, 2, 28),
        )
        rem2.line_items = [
            RemittanceLineItem(
                work_log_id=wl4.id,
                amount=550.0,
                previously_remitted=0.0,
            ),
        ]

        session.add_all([rem1, rem2])
        session.commit()

        # Additional time segment for wl1 (work evolves after payment)
        extra_segment = TimeSegment(
            work_log_id=wl1.id,
            hours=2.0,
            description="Additional API endpoints",
            recorded_at=datetime(2026, 3, 5, 9, 0, 0),
        )
        session.add(extra_segment)
        session.commit()
