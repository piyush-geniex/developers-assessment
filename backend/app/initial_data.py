import logging

from sqlmodel import Session, select

from app.core.config import settings
from app.core.db import engine, init_db
from app.models import User, WorkLog, WorkLogSegment

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def _seed_worklogs(session: Session) -> None:
    user = session.exec(
        select(User).where(User.email == settings.FIRST_SUPERUSER)
    ).first()
    if not user:
        return
    existing = session.exec(select(WorkLog).limit(1)).first()
    if existing:
        return
    wl1 = WorkLog(
        user_id=user.id,
        task_name="Sample Task A",
        hourly_rate=50.0,
    )
    session.add(wl1)
    session.commit()
    session.refresh(wl1)
    session.add(
        WorkLogSegment(worklog_id=wl1.id, hours=3.5, is_voided=False)
    )
    session.add(
        WorkLogSegment(worklog_id=wl1.id, hours=2.0, is_voided=False)
    )
    wl2 = WorkLog(
        user_id=user.id,
        task_name="Sample Task B",
        hourly_rate=45.0,
    )
    session.add(wl2)
    session.commit()
    session.refresh(wl2)
    session.add(
        WorkLogSegment(worklog_id=wl2.id, hours=4.0, is_voided=False)
    )
    session.commit()


def init() -> None:
    with Session(engine) as session:
        init_db(session)
        _seed_worklogs(session)


def main() -> None:
    logger.info("Creating initial data")
    init()
    logger.info("Initial data created")


if __name__ == "__main__":
    main()
