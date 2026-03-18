import logging
from datetime import date, timedelta

from sqlmodel import Session, select

from app.core.db import engine, init_db
from app.core.security import get_password_hash
from app.crud import get_user_by_email
from app.models import User, WorkLog, TimeEntry

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

FREELANCER_EMAIL = "freelancer@example.com"
FREELANCER_PASSWORD = "freelancer123"


def seed_worklogs(session: Session) -> None:
    user = get_user_by_email(session=session, email=FREELANCER_EMAIL)
    if not user:
        user = User(
            email=FREELANCER_EMAIL,
            hashed_password=get_password_hash(FREELANCER_PASSWORD),
            is_active=True,
            is_superuser=False,
            full_name="Sample Freelancer",
        )
        session.add(user)
        session.commit()
        session.refresh(user)
    existing = session.exec(select(WorkLog).where(WorkLog.owner_id == user.id)).first()
    if existing:
        return
    wl1 = WorkLog(task_name="Task Alpha", owner_id=user.id)
    session.add(wl1)
    session.commit()
    session.refresh(wl1)
    for i in range(2):
        session.add(
            TimeEntry(
                worklog_id=wl1.id,
                hours=2.5 + i,
                rate=50.0,
                entry_date=date.today() - timedelta(days=10 + i),
            )
        )
    wl2 = WorkLog(task_name="Task Beta", owner_id=user.id)
    session.add(wl2)
    session.commit()
    session.refresh(wl2)
    session.add(
        TimeEntry(
            worklog_id=wl2.id,
            hours=3.0,
            rate=60.0,
            entry_date=date.today() - timedelta(days=5),
        )
    )
    session.commit()
    logger.info("Seeded worklogs and time entries")


def init() -> None:
    with Session(engine) as session:
        init_db(session)
        seed_worklogs(session)


def main() -> None:
    logger.info("Creating initial data")
    init()
    logger.info("Initial data created")


if __name__ == "__main__":
    main()
