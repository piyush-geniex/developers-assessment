import uuid
from datetime import datetime

from sqlmodel import Session, create_engine, select

from app import crud
from app.core.config import settings
from app.models import Freelancer, Task, TimeEntry, User, UserCreate, Worklog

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

    freelancer = session.exec(select(Freelancer)).first()
    if freelancer:
        return

    freelancer_1 = Freelancer(name="Avery Brooks")
    freelancer_2 = Freelancer(name="Noah Kim")
    freelancer_3 = Freelancer(name="Riley Patel")
    task_1 = Task(name="Landing page redesign")
    task_2 = Task(name="Checkout flow upgrade")
    task_3 = Task(name="API performance tuning")
    task_4 = Task(name="Content upload pipeline")
    session.add(freelancer_1)
    session.add(freelancer_2)
    session.add(freelancer_3)
    session.add(task_1)
    session.add(task_2)
    session.add(task_3)
    session.add(task_4)
    session.commit()

    worklog_1 = Worklog(
        task_id=task_1.id,
        freelancer_id=freelancer_1.id,
        period_start=datetime.fromisoformat("2026-02-01T00:00:00+00:00"),
        period_end=datetime.fromisoformat("2026-02-07T23:59:59+00:00"),
        currency="USD",
        total_hours=18,
        total_amount=1260,
        status="READY",
    )
    worklog_2 = Worklog(
        task_id=task_2.id,
        freelancer_id=freelancer_2.id,
        period_start=datetime.fromisoformat("2026-02-08T00:00:00+00:00"),
        period_end=datetime.fromisoformat("2026-02-14T23:59:59+00:00"),
        currency="USD",
        total_hours=22,
        total_amount=1980,
        status="READY",
    )
    worklog_3 = Worklog(
        task_id=task_3.id,
        freelancer_id=freelancer_3.id,
        period_start=datetime.fromisoformat("2026-02-10T00:00:00+00:00"),
        period_end=datetime.fromisoformat("2026-02-18T23:59:59+00:00"),
        currency="USD",
        total_hours=15,
        total_amount=1650,
        status="IN_REVIEW",
    )
    worklog_4 = Worklog(
        task_id=task_4.id,
        freelancer_id=freelancer_1.id,
        period_start=datetime.fromisoformat("2026-02-20T00:00:00+00:00"),
        period_end=datetime.fromisoformat("2026-02-25T23:59:59+00:00"),
        currency="USD",
        total_hours=10,
        total_amount=700,
        status="READY",
    )
    session.add(worklog_1)
    session.add(worklog_2)
    session.add(worklog_3)
    session.add(worklog_4)
    session.commit()

    entries = [
        TimeEntry(
            id=uuid.uuid4(),
            worklog_id=worklog_1.id,
            started_at=datetime.fromisoformat("2026-02-02T09:00:00+00:00"),
            ended_at=datetime.fromisoformat("2026-02-02T14:00:00+00:00"),
            hours=5,
            rate_per_hour=70,
            amount=350,
            note="Hero section iterations",
        ),
        TimeEntry(
            id=uuid.uuid4(),
            worklog_id=worklog_1.id,
            started_at=datetime.fromisoformat("2026-02-04T10:00:00+00:00"),
            ended_at=datetime.fromisoformat("2026-02-04T16:00:00+00:00"),
            hours=6,
            rate_per_hour=70,
            amount=420,
            note="Responsive polish",
        ),
        TimeEntry(
            id=uuid.uuid4(),
            worklog_id=worklog_1.id,
            started_at=datetime.fromisoformat("2026-02-06T12:00:00+00:00"),
            ended_at=datetime.fromisoformat("2026-02-06T19:00:00+00:00"),
            hours=7,
            rate_per_hour=70,
            amount=490,
            note="Final QA fixes",
        ),
        TimeEntry(
            id=uuid.uuid4(),
            worklog_id=worklog_2.id,
            started_at=datetime.fromisoformat("2026-02-09T08:00:00+00:00"),
            ended_at=datetime.fromisoformat("2026-02-09T14:00:00+00:00"),
            hours=6,
            rate_per_hour=90,
            amount=540,
            note="Promo code validation",
        ),
        TimeEntry(
            id=uuid.uuid4(),
            worklog_id=worklog_2.id,
            started_at=datetime.fromisoformat("2026-02-11T09:00:00+00:00"),
            ended_at=datetime.fromisoformat("2026-02-11T17:00:00+00:00"),
            hours=8,
            rate_per_hour=90,
            amount=720,
            note="Address form revamp",
        ),
        TimeEntry(
            id=uuid.uuid4(),
            worklog_id=worklog_2.id,
            started_at=datetime.fromisoformat("2026-02-13T10:00:00+00:00"),
            ended_at=datetime.fromisoformat("2026-02-13T18:00:00+00:00"),
            hours=8,
            rate_per_hour=90,
            amount=720,
            note="Payment retries",
        ),
        TimeEntry(
            id=uuid.uuid4(),
            worklog_id=worklog_3.id,
            started_at=datetime.fromisoformat("2026-02-10T11:00:00+00:00"),
            ended_at=datetime.fromisoformat("2026-02-10T16:00:00+00:00"),
            hours=5,
            rate_per_hour=110,
            amount=550,
            note="Query profiling",
        ),
        TimeEntry(
            id=uuid.uuid4(),
            worklog_id=worklog_3.id,
            started_at=datetime.fromisoformat("2026-02-15T09:00:00+00:00"),
            ended_at=datetime.fromisoformat("2026-02-15T14:00:00+00:00"),
            hours=5,
            rate_per_hour=110,
            amount=550,
            note="Caching layer",
        ),
        TimeEntry(
            id=uuid.uuid4(),
            worklog_id=worklog_3.id,
            started_at=datetime.fromisoformat("2026-02-17T10:00:00+00:00"),
            ended_at=datetime.fromisoformat("2026-02-17T15:00:00+00:00"),
            hours=5,
            rate_per_hour=110,
            amount=550,
            note="Index tuning",
        ),
        TimeEntry(
            id=uuid.uuid4(),
            worklog_id=worklog_4.id,
            started_at=datetime.fromisoformat("2026-02-21T09:00:00+00:00"),
            ended_at=datetime.fromisoformat("2026-02-21T14:00:00+00:00"),
            hours=5,
            rate_per_hour=70,
            amount=350,
            note="Parser setup",
        ),
        TimeEntry(
            id=uuid.uuid4(),
            worklog_id=worklog_4.id,
            started_at=datetime.fromisoformat("2026-02-24T11:00:00+00:00"),
            ended_at=datetime.fromisoformat("2026-02-24T16:00:00+00:00"),
            hours=5,
            rate_per_hour=70,
            amount=350,
            note="Error retry support",
        ),
    ]
    for entry in entries:
        session.add(entry)
    session.commit()
