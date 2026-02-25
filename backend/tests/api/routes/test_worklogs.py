import uuid
from datetime import date, datetime, timedelta, timezone

import pytest
from httpx import ASGITransport, AsyncClient
from sqlmodel import Session, delete, select

from app.core.config import settings
from app.core.db import engine
from app.main import app
from app.models import User
from app.worklogs import constants
from app.worklogs.models import WorklogRecord


@pytest.fixture
async def async_client() -> AsyncClient:
    async with AsyncClient(
        transport=ASGITransport(app=app), base_url="http://test"
    ) as client:
        yield client


def _get_user_id(session: Session) -> uuid.UUID:
    u = session.exec(select(User).where(User.email == settings.FIRST_SUPERUSER)).first()
    if not u:
        raise ValueError("user not found")
    return u.id


def _reset_worklogs(session: Session, u_id: uuid.UUID) -> None:
    session.exec(delete(WorklogRecord).where(WorklogRecord.user_id == u_id))
    session.commit()


def _seed_worklogs(session: Session, u_id: uuid.UUID) -> None:
    today = datetime.now(timezone.utc).date()
    start_date = date(today.year, today.month, 1)
    day_1 = start_date
    day_2 = start_date + timedelta(days=1)
    day_3 = start_date + timedelta(days=2)
    day_5 = start_date + timedelta(days=4)
    wl1 = WorklogRecord(
        type=constants.TYPE_WORKLOG,
        user_id=u_id,
        occurred_on=day_1,
        data={"task": "initial"},
    )
    session.add(wl1)
    session.commit()
    session.refresh(wl1)

    wl2 = WorklogRecord(
        type=constants.TYPE_WORKLOG,
        user_id=u_id,
        occurred_on=day_5,
        data={"task": "follow-up"},
    )
    session.add(wl2)
    session.commit()
    session.refresh(wl2)

    seg1 = WorklogRecord(
        type=constants.TYPE_SEGMENT,
        user_id=u_id,
        parent_id=wl1.id,
        amount=120.0,
        occurred_on=day_1,
        data={"note": "segment-1"},
    )
    session.add(seg1)
    session.commit()

    seg2 = WorklogRecord(
        type=constants.TYPE_SEGMENT,
        user_id=u_id,
        parent_id=wl1.id,
        amount=80.0,
        occurred_on=day_2,
        data={"note": "segment-2"},
    )
    session.add(seg2)
    session.commit()

    adj1 = WorklogRecord(
        type=constants.TYPE_ADJUSTMENT,
        user_id=u_id,
        parent_id=wl1.id,
        amount=-15.0,
        occurred_on=day_3,
        data={"reason": "quality"},
    )
    session.add(adj1)
    session.commit()

    seg3 = WorklogRecord(
        type=constants.TYPE_SEGMENT,
        user_id=u_id,
        parent_id=wl2.id,
        amount=60.0,
        occurred_on=day_5,
        data={"note": "segment-3"},
    )
    session.add(seg3)
    session.commit()


@pytest.mark.anyio
async def test_list_all_worklogs(async_client: AsyncClient) -> None:
    with Session(engine) as session:
        u_id = _get_user_id(session)
        _reset_worklogs(session, u_id)
        _seed_worklogs(session, u_id)

    response = await async_client.get(f"{settings.API_V1_STR}/list-all-worklogs")
    assert response.status_code == 200
    content = response.json()
    assert "data" in content
    assert "count" in content
    if content["data"]:
        item = content["data"][0]
        assert "worklog_id" in item
        assert "user_id" in item
        assert "total_amount" in item
        assert "remitted_amount" in item
        assert "unremitted_amount" in item
        assert "remittance_status" in item


@pytest.mark.anyio
async def test_generate_remittances_for_all_users(async_client: AsyncClient) -> None:
    with Session(engine) as session:
        u_id = _get_user_id(session)
        _reset_worklogs(session, u_id)
        _seed_worklogs(session, u_id)

    response = await async_client.post(
        f"{settings.API_V1_STR}/generate-remittances-for-all-users"
    )
    assert response.status_code == 201
    content = response.json()
    assert "data" in content
    assert "count" in content
    if content["data"]:
        rem = content["data"][0]
        assert "remittance_id" in rem
        assert "user_id" in rem
        assert "status" in rem
        assert rem["status"] in constants.REMITTANCE_STATUSES
        assert "total_amount" in rem
        assert "created_at" in rem
        assert "items" in rem


@pytest.mark.anyio
async def test_list_all_worklogs_filtered(async_client: AsyncClient) -> None:
    with Session(engine) as session:
        u_id = _get_user_id(session)
        _reset_worklogs(session, u_id)
        _seed_worklogs(session, u_id)

    await async_client.post(f"{settings.API_V1_STR}/generate-remittances-for-all-users")
    response = await async_client.get(
        f"{settings.API_V1_STR}/list-all-worklogs",
        params={"remittanceStatus": constants.WORKLOG_REMITTANCE_STATUS_REMITTED},
    )
    assert response.status_code == 200
    content = response.json()
    for item in content.get("data", []):
        assert (
            item.get("remittance_status")
            == constants.WORKLOG_REMITTANCE_STATUS_REMITTED
        )
