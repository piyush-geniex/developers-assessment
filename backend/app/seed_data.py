import json
import logging

from sqlmodel import Session, select

from app.api.routes.settlement import constants as c
from app.api.routes.settlement.models import Record
from app.core.db import engine
from app.core.security import get_password_hash
from app.models import User

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def seed() -> None:
    with Session(engine) as session:
        # skip if already seeded
        existing = session.exec(
            select(Record).where(Record.type == c.RECORD_TYPE_WORKLOG)
        ).first()
        if existing:
            logger.info("Seed data already exists, skipping")
            return

        # grab superuser
        su = session.exec(select(User).where(User.email == "admin@example.com")).first()
        if not su:
            logger.warning("Superuser not found, skipping seed")
            return

        # create a second test worker
        w2 = User(
            email="worker@example.com",
            hashed_password=get_password_hash("changethis"),
            full_name="Jane Worker",
            is_active=True,
            is_superuser=False,
        )
        session.add(w2)
        session.commit()
        session.refresh(w2)

        # --- worklogs for superuser (admin) ---

        wl1 = Record(
            type=c.RECORD_TYPE_WORKLOG,
            user_id=su.id,
            data=json.dumps({"task_name": "API Integration"}),
        )
        session.add(wl1)
        session.commit()
        session.refresh(wl1)

        # segments for wl1
        for hrs, rt in [(10, 20.0), (5, 25.0), (8, 30.0)]:
            session.add(
                Record(
                    type=c.RECORD_TYPE_SEGMENT,
                    parent_id=wl1.id,
                    user_id=su.id,
                    data=json.dumps({"hours": hrs, "rate": rt}),
                )
            )
        session.commit()

        wl2 = Record(
            type=c.RECORD_TYPE_WORKLOG,
            user_id=su.id,
            data=json.dumps({"task_name": "Bug Fixes Sprint 12"}),
        )
        session.add(wl2)
        session.commit()
        session.refresh(wl2)

        for hrs, rt in [(6, 15.0), (4, 20.0)]:
            session.add(
                Record(
                    type=c.RECORD_TYPE_SEGMENT,
                    parent_id=wl2.id,
                    user_id=su.id,
                    data=json.dumps({"hours": hrs, "rate": rt}),
                )
            )
        # adjustment on wl2 — quality deduction
        session.add(
            Record(
                type=c.RECORD_TYPE_ADJUSTMENT,
                parent_id=wl2.id,
                user_id=su.id,
                data=json.dumps({"amount": -30.0, "reason": "QA rework"}),
            )
        )
        session.commit()

        # wl3 — already settled
        wl3 = Record(
            type=c.RECORD_TYPE_WORKLOG,
            user_id=su.id,
            data=json.dumps({"task_name": "Database Migration"}),
        )
        session.add(wl3)
        session.commit()
        session.refresh(wl3)

        session.add(
            Record(
                type=c.RECORD_TYPE_SEGMENT,
                parent_id=wl3.id,
                user_id=su.id,
                data=json.dumps({"hours": 12, "rate": 35.0}),
            )
        )
        session.commit()

        # remittance covering wl3
        rmtnc1 = Record(
            type=c.RECORD_TYPE_REMITTANCE,
            user_id=su.id,
            data=json.dumps(
                {
                    "total_amount": 420.0,
                    "status": c.REMITTANCE_SUCCESS,
                    "worklog_amounts": {str(wl3.id): 420.0},
                }
            ),
        )
        session.add(rmtnc1)
        session.commit()

        # --- worklogs for worker ---

        wl4 = Record(
            type=c.RECORD_TYPE_WORKLOG,
            user_id=w2.id,
            data=json.dumps({"task_name": "Frontend Components"}),
        )
        session.add(wl4)
        session.commit()
        session.refresh(wl4)

        for hrs, rt in [(8, 22.0), (3, 28.0)]:
            session.add(
                Record(
                    type=c.RECORD_TYPE_SEGMENT,
                    parent_id=wl4.id,
                    user_id=w2.id,
                    data=json.dumps({"hours": hrs, "rate": rt}),
                )
            )
        session.commit()

        wl5 = Record(
            type=c.RECORD_TYPE_WORKLOG,
            user_id=w2.id,
            data=json.dumps({"task_name": "Unit Test Coverage"}),
        )
        session.add(wl5)
        session.commit()
        session.refresh(wl5)

        session.add(
            Record(
                type=c.RECORD_TYPE_SEGMENT,
                parent_id=wl5.id,
                user_id=w2.id,
                data=json.dumps({"hours": 5, "rate": 18.0}),
            )
        )
        session.add(
            Record(
                type=c.RECORD_TYPE_ADJUSTMENT,
                parent_id=wl5.id,
                user_id=w2.id,
                data=json.dumps({"amount": -20.0, "reason": "Incomplete coverage"}),
            )
        )
        session.commit()

        # remittance covering wl5
        rmtnc2 = Record(
            type=c.RECORD_TYPE_REMITTANCE,
            user_id=w2.id,
            data=json.dumps(
                {
                    "total_amount": 70.0,
                    "status": c.REMITTANCE_SUCCESS,
                    "worklog_amounts": {str(wl5.id): 70.0},
                }
            ),
        )
        session.add(rmtnc2)
        session.commit()

        logger.info("Seed data created successfully")


def main() -> None:
    logger.info("Seeding settlement test data")
    seed()


if __name__ == "__main__":
    main()
