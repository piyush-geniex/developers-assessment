from sqlmodel import Session, create_engine, select

from app import crud
from app.core.config import settings
from app.models import (
    Item,
    SEGMENT_STATUS_APPROVED,
    TimeSegment,
    User,
    UserCreate,
    WorkLog,
)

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

    # Seed sample worklog data for assessment testing (if no worklogs exist)
    existing = session.exec(select(WorkLog)).first()
    if not existing and user:
        item = Item(
            title="Sample task",
            description="Task for worklog demo",
            owner_id=user.id,
        )
        session.add(item)
        session.commit()
        session.refresh(item)
        wl = WorkLog(user_id=user.id, item_id=item.id)
        session.add(wl)
        session.commit()
        session.refresh(wl)
        for mins, rate in [(60.0, 25.0), (90.0, 25.0)]:
            seg = TimeSegment(
                worklog_id=wl.id,
                duration_minutes=mins,
                rate_per_hour=rate,
                status=SEGMENT_STATUS_APPROVED,
            )
            session.add(seg)
        session.commit()
