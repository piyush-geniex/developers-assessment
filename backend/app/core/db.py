from sqlmodel import Session, create_engine, select

from app import crud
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
    from sqlmodel import SQLModel
    SQLModel.metadata.create_all(engine)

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

    from app.payments.models import Record
    from app.models import Item

    # Seed sample data if none exist
    existing_records = session.exec(select(Record)).first()
    if not existing_records:
        # Create a sample task
        item = session.exec(select(Item)).first()
        if not item:
            item = Item(title="Sample Task", owner_id=user.id)
            session.add(item)
            session.commit()
            session.refresh(item)

        # Create a worklog for this task
        wl = Record(
            type="worklog",
            data={
                "task_id": str(item.id),
                "task_title": item.title,
                "freelancer_id": str(user.id),
                "freelancer_name": user.full_name or user.email,
                "status": "pending"
            }
        )
        session.add(wl)
        session.commit()
        session.refresh(wl)

        # Create some time entries
        te1 = Record(
            type="time_entry",
            parent_id=wl.id,
            data={
                "hours": 4.5,
                "rate": 50.0,
                "description": "Implemented login page",
                "date": "2024-01-15T14:32:00.000Z"
            }
        )
        te2 = Record(
            type="time_entry",
            parent_id=wl.id,
            data={
                "hours": 3.0,
                "rate": 50.0,
                "description": "Fixed bug in user registration",
                "date": "2024-01-16T10:00:00.000Z"
            }
        )
        session.add(te1)
        session.add(te2)
        session.commit()
