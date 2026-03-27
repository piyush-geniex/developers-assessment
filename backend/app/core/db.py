import logging
from datetime import datetime, timedelta, timezone

from sqlmodel import Session, create_engine, select

from app import crud
from app.core.config import settings
from app.models import (
    Adjustment,
    Remittance,
    RemittanceLineItem,
    TimeSegment,
    User,
    UserCreate,
    WorkLog,
)

engine = create_engine(str(settings.SQLALCHEMY_DATABASE_URI))

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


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

    _seed_worklogs(session)


def _seed_worklogs(session: Session) -> None:
    """Seed sample worklogs, segments, adjustments, and remittances.

    Only runs once — checks if any worklogs already exist.
    """
    existing = session.exec(select(WorkLog)).first()
    if existing:
        return

    logger.info("Seeding worklog and remittance data")
    now = datetime.now(timezone.utc)

    # Create worker users
    alice = _get_or_create_usr(session, "alice@example.com", "Alice Worker")
    bob = _get_or_create_usr(session, "bob@example.com", "Bob Worker")
    charlie = _get_or_create_usr(session, "charlie@example.com", "Charlie Worker")

    # -----------------------------------------------------------------------
    # Alice: WL-1 — 3 segments, no adjustments, fully remitted
    # -----------------------------------------------------------------------
    wl1 = WorkLog(
        user_id=alice.id,
        task_name="Frontend redesign",
        hourly_rate=50.0,
        description="Redesign landing page",
        created_at=now - timedelta(days=45),
    )
    session.add(wl1)
    session.commit()
    session.refresh(wl1)

    for i in range(3):
        day = (now - timedelta(days=44 - i)).replace(
            hour=0, minute=0, second=0, microsecond=0
        )
        s = TimeSegment(
            work_log_id=wl1.id,
            start_time=day + timedelta(hours=9),
            end_time=day + timedelta(hours=11),
        )
        session.add(s)
    session.commit()
    # WL-1: 3 segments x 2 hrs x $50 = $300

    # -----------------------------------------------------------------------
    # Alice: WL-2 — 2 segments, 1 adjustment (deduction), unremitted
    # -----------------------------------------------------------------------
    wl2 = WorkLog(
        user_id=alice.id,
        task_name="API integration",
        hourly_rate=55.0,
        description="Integrate payment API",
        created_at=now - timedelta(days=10),
    )
    session.add(wl2)
    session.commit()
    session.refresh(wl2)

    for i in range(2):
        day = (now - timedelta(days=9 - i)).replace(
            hour=0, minute=0, second=0, microsecond=0
        )
        s = TimeSegment(
            work_log_id=wl2.id,
            start_time=day + timedelta(hours=10),
            end_time=day + timedelta(hours=13),
        )
        session.add(s)
    session.commit()
    # WL-2: 2 segments x 3 hrs x $55 = $330

    adj1 = Adjustment(
        work_log_id=wl2.id,
        amount=30.0,
        reason="Quality review: minor code issues",
        created_at=now - timedelta(days=5),
    )
    session.add(adj1)
    session.commit()
    # WL-2 effective: $330 - $30 = $300

    # -----------------------------------------------------------------------
    # Alice: WL-3 — 1 segment, added after settlement, unremitted
    # -----------------------------------------------------------------------
    wl3 = WorkLog(
        user_id=alice.id,
        task_name="Bug fixes",
        hourly_rate=50.0,
        description="Fix production bugs",
        created_at=now - timedelta(days=2),
    )
    session.add(wl3)
    session.commit()
    session.refresh(wl3)

    day3 = (now - timedelta(days=1)).replace(
        hour=0, minute=0, second=0, microsecond=0
    )
    s3 = TimeSegment(
        work_log_id=wl3.id,
        start_time=day3 + timedelta(hours=14),
        end_time=day3 + timedelta(hours=18),
    )
    session.add(s3)
    session.commit()
    # WL-3: 1 segment x 4 hrs x $50 = $200

    # -----------------------------------------------------------------------
    # Create a COMPLETED remittance for Alice's WL-1
    # -----------------------------------------------------------------------
    rmtnc1 = Remittance(
        user_id=alice.id,
        total_amount=300.0,
        status="COMPLETED",
        period_start=now - timedelta(days=60),
        period_end=now - timedelta(days=30),
        created_at=now - timedelta(days=30),
    )
    session.add(rmtnc1)
    session.commit()
    session.refresh(rmtnc1)

    li1 = RemittanceLineItem(
        remittance_id=rmtnc1.id,
        work_log_id=wl1.id,
        amount=300.0,
    )
    session.add(li1)
    session.commit()

    # -----------------------------------------------------------------------
    # Bob: WL-4 — 2 segments, fully remitted, then retroactive adjustment
    # -----------------------------------------------------------------------
    wl4 = WorkLog(
        user_id=bob.id,
        task_name="Database migration",
        hourly_rate=60.0,
        description="Migrate legacy database schema",
        created_at=now - timedelta(days=40),
    )
    session.add(wl4)
    session.commit()
    session.refresh(wl4)

    for i in range(2):
        day = (now - timedelta(days=39 - i)).replace(
            hour=0, minute=0, second=0, microsecond=0
        )
        s = TimeSegment(
            work_log_id=wl4.id,
            start_time=day + timedelta(hours=8),
            end_time=day + timedelta(hours=13),
        )
        session.add(s)
    session.commit()
    # WL-4: 2 segments x 5 hrs x $60 = $600

    rmtnc2 = Remittance(
        user_id=bob.id,
        total_amount=600.0,
        status="COMPLETED",
        period_start=now - timedelta(days=60),
        period_end=now - timedelta(days=30),
        created_at=now - timedelta(days=28),
    )
    session.add(rmtnc2)
    session.commit()
    session.refresh(rmtnc2)

    li2 = RemittanceLineItem(
        remittance_id=rmtnc2.id,
        work_log_id=wl4.id,
        amount=600.0,
    )
    session.add(li2)
    session.commit()

    # Retroactive adjustment on already-settled work
    adj2 = Adjustment(
        work_log_id=wl4.id,
        amount=100.0,
        reason="Retroactive quality dispute: data integrity issues",
        created_at=now - timedelta(days=5),
    )
    session.add(adj2)
    session.commit()
    # WL-4 effective: $600 - $100 = $500, but $600 already remitted
    # Delta = $500 - $600 = -$100 (negative, skipped in next run)

    # -----------------------------------------------------------------------
    # Bob: WL-5 — 1 segment, linked to FAILED remittance
    # -----------------------------------------------------------------------
    wl5 = WorkLog(
        user_id=bob.id,
        task_name="API documentation",
        hourly_rate=45.0,
        description="Write API endpoint docs",
        created_at=now - timedelta(days=15),
    )
    session.add(wl5)
    session.commit()
    session.refresh(wl5)

    day5 = (now - timedelta(days=14)).replace(
        hour=0, minute=0, second=0, microsecond=0
    )
    s5 = TimeSegment(
        work_log_id=wl5.id,
        start_time=day5 + timedelta(hours=9),
        end_time=day5 + timedelta(hours=15),
    )
    session.add(s5)
    session.commit()
    # WL-5: 1 segment x 6 hrs x $45 = $270

    rmtnc3 = Remittance(
        user_id=bob.id,
        total_amount=270.0,
        status="FAILED",
        period_start=now - timedelta(days=30),
        period_end=now - timedelta(days=10),
        created_at=now - timedelta(days=10),
    )
    session.add(rmtnc3)
    session.commit()
    session.refresh(rmtnc3)

    li3 = RemittanceLineItem(
        remittance_id=rmtnc3.id,
        work_log_id=wl5.id,
        amount=270.0,
    )
    session.add(li3)
    session.commit()
    # FAILED remittance — WL-5 is still UNREMITTED

    # -----------------------------------------------------------------------
    # Charlie: WL-6 — 2 segments, never remitted
    # -----------------------------------------------------------------------
    wl6 = WorkLog(
        user_id=charlie.id,
        task_name="Mobile app testing",
        hourly_rate=40.0,
        description="QA testing for mobile release",
        created_at=now - timedelta(days=7),
    )
    session.add(wl6)
    session.commit()
    session.refresh(wl6)

    for i in range(2):
        day = (now - timedelta(days=6 - i)).replace(
            hour=0, minute=0, second=0, microsecond=0
        )
        s = TimeSegment(
            work_log_id=wl6.id,
            start_time=day + timedelta(hours=10),
            end_time=day + timedelta(hours=14),
        )
        session.add(s)
    session.commit()
    # WL-6: 2 segments x 4 hrs x $40 = $320

    logger.info("Seed data created successfully")


def _get_or_create_usr(session: Session, email: str, name: str) -> User:
    """Get existing user or create a new worker user.

    email: user email
    name: full name
    """
    usr = session.exec(select(User).where(User.email == email)).first()
    if usr:
        return usr
    usr_in = UserCreate(
        email=email,
        password="workerpass123",
        is_superuser=False,
        full_name=name,
    )
    usr = crud.create_user(session=session, user_create=usr_in)
    return usr
