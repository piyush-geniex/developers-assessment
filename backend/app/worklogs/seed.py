import logging
from datetime import date, datetime, timezone

from sqlmodel import Session, select

from app.core.db import engine 
from app.core.security import get_password_hash
from app.models import User
from app.worklogs.models import RemittanceStatus, Task, TimeEntry, Worklog

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


SEED_USERS = [
    {
        "email": "freelancer.alex@example.com",
        "password": "changethis",
        "full_name": "Alex Rivera",
    },
    {
        "email": "freelancer.maya@example.com",
        "password": "changethis",
        "full_name": "Maya Patel",
    },
    {
        "email": "freelancer.liam@example.com",
        "password": "changethis",
        "full_name": "Liam Johnson",
    },
]


SEED_WORKLOGS = {
    "freelancer.alex@example.com": [
        {
            "task_name": "API integration sprint",
            "period_start": date(2024, 2, 1),
            "period_end": date(2024, 2, 14),
            "remittance_status": "UNREMITTED",
            "entries": [
                {"hours": 4.0, "hourly_rate": 70.0, "is_excluded": False},
                {"hours": 2.0, "hourly_rate": 70.0, "is_excluded": False},
                {"hours": 1.0, "hourly_rate": 70.0, "is_excluded": True},
            ],
        },
        {
            "task_name": "Auth system refactor",
            "period_start": date(2024, 3, 1),
            "period_end": date(2024, 3, 14),
            "remittance_status": "UNREMITTED",
            "entries": [
                {"hours": 6.0, "hourly_rate": 75.0, "is_excluded": False},
                {"hours": 2.5, "hourly_rate": 75.0, "is_excluded": False},
                {"hours": 1.0, "hourly_rate": 75.0, "is_excluded": True},
            ],
        },
        {
            "task_name": "Database migration",
            "period_start": date(2024, 4, 1),
            "period_end": date(2024, 4, 14),
            "remittance_status": "REMITTED",
            "entries": [
                {"hours": 7.0, "hourly_rate": 80.0, "is_excluded": False},
                {"hours": 3.5, "hourly_rate": 80.0, "is_excluded": False},
                {"hours": 1.5, "hourly_rate": 80.0, "is_excluded": True},
            ],
        },
    ],
    "freelancer.maya@example.com": [
        {
            "task_name": "Dashboard polish",
            "period_start": date(2024, 2, 1),
            "period_end": date(2024, 2, 14),
            "remittance_status": "REMITTED",
            "entries": [
                {"hours": 3.5, "hourly_rate": 80.0, "is_excluded": False},
                {"hours": 2.0, "hourly_rate": 80.0, "is_excluded": False},
            ],
        },
        {
            "task_name": "Mobile UI redesign",
            "period_start": date(2024, 3, 1),
            "period_end": date(2024, 3, 15),
            "remittance_status": "REMITTED",
            "entries": [
                {"hours": 4.0, "hourly_rate": 85.0, "is_excluded": False},
                {"hours": 3.0, "hourly_rate": 85.0, "is_excluded": False},
                {"hours": 2.0, "hourly_rate": 85.0, "is_excluded": False},
            ],
        },
    ],
    "freelancer.liam@example.com": [
        {
            "task_name": "Test automation",
            "period_start": date(2024, 2, 15),
            "period_end": date(2024, 2, 29),
            "remittance_status": "UNREMITTED",
            "entries": [
                {"hours": 5.0, "hourly_rate": 65.0, "is_excluded": False},
                {"hours": 1.5, "hourly_rate": 65.0, "is_excluded": False},
            ],
        },
        {
            "task_name": "CI/CD pipeline setup",
            "period_start": date(2024, 3, 16),
            "period_end": date(2024, 3, 31),
            "remittance_status": "UNREMITTED",
            "entries": [
                {"hours": 5.5, "hourly_rate": 70.0, "is_excluded": False},
                {"hours": 2.0, "hourly_rate": 70.0, "is_excluded": False},
            ],
        },
    ],
}


def _get_or_create_user(
    session: Session, email: str, password: str, full_name: str
) -> User:
    user = session.exec(select(User).where(User.email == email)).first()
    if user:
        return user
    user = User(
        email=email,
        hashed_password=get_password_hash(password),
        full_name=full_name,
        is_active=True,
        is_superuser=False,
    )
    session.add(user)
    session.flush()
    logger.info("Created seed user: %s", email)
    return user


def _get_or_create_task(session: Session, task_name: str) -> Task:
    task = session.exec(select(Task).where(Task.title == task_name)).first()
    if task:
        return task
    task = Task(title=task_name, description="Seeded worklog task")
    session.add(task)
    session.flush()
    return task


def seed_worklogs_data(session: Session) -> None:
    users = {
        u["email"]: _get_or_create_user(
            session,
            email=u["email"],
            password=u["password"],
            full_name=u["full_name"],
        )
        for u in SEED_USERS
    }

    created = 0
    for email, worklogs in SEED_WORKLOGS.items():
        user = users.get(email)
        if not user:
            continue
        for item in worklogs:
            task = _get_or_create_task(session, item["task_name"])
            exists = session.exec(
                select(Worklog).where(
                    Worklog.task_id == task.id,
                    Worklog.freelancer_id == user.id,
                    Worklog.period_start == item["period_start"],
                    Worklog.period_end == item["period_end"],
                )
            ).first()
            if exists:
                continue

            entries = item["entries"]
            avg_rate = int(
                round(
                    sum(e["hourly_rate"] for e in entries) / max(len(entries), 1) * 100
                )
            )
            wl = Worklog(
                task_id=task.id,
                freelancer_id=user.id,
                period_start=item["period_start"],
                period_end=item["period_end"],
                remittance_status=RemittanceStatus(item["remittance_status"]),
                hourly_rate_cents=avg_rate,
                is_excluded=all(e.get("is_excluded", False) for e in entries),
                created_at=datetime.now(timezone.utc),
                updated_at=datetime.now(timezone.utc),
            )
            session.add(wl)
            session.flush()
            for idx, e in enumerate(entries, start=1):
                mins = int(round(float(e["hours"]) * 60))
                now = datetime.now(timezone.utc)
                session.add(
                    TimeEntry(
                        worklog_id=wl.id,
                        started_at=now,
                        ended_at=now,
                        duration_minutes=mins,
                        description=f"Seed entry {idx}",
                        created_at=now,
                    )
                )
            created += 1

    session.commit()
    logger.info("Seed completed. Created %s worklogs.", created)


def run_seed() -> None: 
    with Session(engine) as session: 
        seed_worklogs_data(session)

def main() -> None: 
    run_seed()

if __name__ == "__main__":
    main()