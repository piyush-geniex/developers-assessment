import uuid
from typing import Any

from sqlmodel import Session, select

from app.core.security import get_password_hash, verify_password
from app.models import Item, ItemCreate, User, UserCreate, UserUpdate
from datetime import datetime
from typing import List

from app.models import (
    TimeSegment,
    WorkLog,
    Remittance,
    RemittanceLine,
    RemittanceStatus,
)


def create_user(*, session: Session, user_create: UserCreate) -> User:
    db_obj = User.model_validate(
        user_create, update={"hashed_password": get_password_hash(user_create.password)}
    )
    session.add(db_obj)
    session.commit()
    session.refresh(db_obj)
    return db_obj


def update_user(*, session: Session, db_user: User, user_in: UserUpdate) -> Any:
    user_data = user_in.model_dump(exclude_unset=True)
    extra_data = {}
    if "password" in user_data:
        password = user_data["password"]
        hashed_password = get_password_hash(password)
        extra_data["hashed_password"] = hashed_password
    db_user.sqlmodel_update(user_data, update=extra_data)
    session.add(db_user)
    session.commit()
    session.refresh(db_user)
    return db_user


def get_user_by_email(*, session: Session, email: str) -> User | None:
    statement = select(User).where(User.email == email)
    session_user = session.exec(statement).first()
    return session_user


def authenticate(*, session: Session, email: str, password: str) -> User | None:
    db_user = get_user_by_email(session=session, email=email)
    if not db_user:
        return None
    if not verify_password(password, db_user.hashed_password):
        return None
    return db_user


def create_item(*, session: Session, item_in: ItemCreate, owner_id: uuid.UUID) -> Item:
    db_item = Item.model_validate(item_in, update={"owner_id": owner_id})
    session.add(db_item)
    session.commit()
    session.refresh(db_item)
    return db_item


def get_unremitted_segments_for_period(*, session: Session, start: datetime, end: datetime) -> List[TimeSegment]:
    # find timesegments in period that are not included in any remittance line
    remitted = {r[0] for r in session.exec(select(RemittanceLine.timesegment_id)).all()}
    statement = select(TimeSegment).where(TimeSegment.created_at >= start, TimeSegment.created_at < end)
    segments = session.exec(statement).all()
    return [s for s in segments if s.id not in remitted]


def create_remittance_for_user(*, session: Session, user_id: uuid.UUID, period_start: datetime, period_end: datetime, segments: List[TimeSegment]) -> Remittance:
    amount = sum(s.amount_cents for s in segments)
    rem = Remittance(user_id=user_id, period_start=period_start, period_end=period_end, amount_cents=amount, status=RemittanceStatus.REMITTED)
    session.add(rem)
    session.commit()
    session.refresh(rem)

    # create remittance lines snapshotting the amount at time of remittance
    for s in segments:
        line = RemittanceLine(remittance_id=rem.id, timesegment_id=s.id, amount_cents=s.amount_cents)
        session.add(line)

    session.commit()
    session.refresh(rem)
    return rem


def list_worklogs_with_status(*, session: Session, remittance_status: str | None = None) -> list:
    # Build a response list with amount per worklog and a derived remittance status
    worklogs = session.exec(select(WorkLog)).all()
    remitted_segment_ids = {r[0] for r in session.exec(select(RemittanceLine.timesegment_id)).all()}
    out = []
    for w in worklogs:
        total = sum(s.amount_cents for s in (w.segments or []))
        is_remitted = any(s.id in remitted_segment_ids for s in (w.segments or []))
        status = "REMITTED" if is_remitted else "UNREMITTED"
        if remittance_status and status != remittance_status:
            continue
        out.append({"id": w.id, "title": w.title, "amount_cents": total, "remittanceStatus": status})
    return out
