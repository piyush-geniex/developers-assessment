import logging
from datetime import datetime, timedelta

from sqlmodel import Session, select

from app.core.db import engine, init_db
from app.models import Task, TimeEntry, User, WorkLog

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def seed_worklogs(session: Session) -> None:
    """Create sample tasks, worklogs and time entries if none exist."""
    existing = session.exec(select(WorkLog)).first()
    if existing:
        return
    users = session.exec(select(User)).all()
    if not users:
        return
    freelancer = users[0]
    t1 = Task(name="Frontend dashboard")
    t2 = Task(name="API integration")
    session.add(t1)
    session.add(t2)
    session.commit()
    session.refresh(t1)
    session.refresh(t2)
    base = datetime.utcnow() - timedelta(days=14)
    wl1 = WorkLog(task_id=t1.id, user_id=freelancer.id, status="pending", created_at=base + timedelta(days=1))
    wl2 = WorkLog(task_id=t2.id, user_id=freelancer.id, status="pending", created_at=base + timedelta(days=3))
    wl3 = WorkLog(task_id=t1.id, user_id=freelancer.id, status="paid", created_at=base + timedelta(days=5))
    session.add(wl1)
    session.add(wl2)
    session.add(wl3)
    session.commit()
    for wl in (wl1, wl2, wl3):
        session.refresh(wl)
    session.add(TimeEntry(worklog_id=wl1.id, hours=2.5, rate=50.0, description="Layout", logged_at=wl1.created_at))
    session.add(TimeEntry(worklog_id=wl1.id, hours=1.0, rate=50.0, description="Review", logged_at=wl1.created_at))
    session.add(TimeEntry(worklog_id=wl2.id, hours=3.0, rate=60.0, description="Endpoints", logged_at=wl2.created_at))
    session.add(TimeEntry(worklog_id=wl3.id, hours=4.0, rate=50.0, description="Polish", logged_at=wl3.created_at))
    session.commit()
    logger.info("Worklog seed data created")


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
