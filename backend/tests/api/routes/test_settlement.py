from datetime import date

from fastapi.testclient import TestClient
from sqlmodel import Session

from app.core.config import settings
from app.models import Record


def _mk_record(
    db: Session,
    *,
    type: str,
    user_id,
    parent_id=None,
    data: dict | None = None,
) -> Record:
    r = Record(
        type=type,
        user_id=user_id,
        parent_id=parent_id,
        data=data or {},
    )
    db.add(r)
    db.commit()
    db.refresh(r)
    return r


def test_generate_remittances_for_all_users_empty(
    client: TestClient, db: Session
) -> None:
    url = f"{settings.API_V1_STR}/generate-remittances-for-all-users"
    resp = client.post(url)
    assert resp.status_code == 201
    body = resp.json()
    assert "data" in body
    assert "count" in body
    assert body["count"] == 0
    assert body["data"] == []


def test_generate_and_list_worklogs_simple_flow(
    client: TestClient, db: Session, superuser_token_headers: dict[str, str]
) -> None:
    # Use existing superuser as worker for simplicity
    worker_id = db.query(type("U", (), {}) ).first()  # type: ignore[call-arg]
    # Fallback: use FIRST_SUPERUSER record
    from app.models import User

    worker = db.exec(
        User.__table__.select().where(User.email == settings.FIRST_SUPERUSER)
    ).first()
    if worker is None:
        pytest.skip("No superuser user found in DB")

    wl = _mk_record(
        db,
        type="worklog",
        user_id=worker.id,
        data={"description": "Test worklog"},
    )

    _mk_record(
        db,
        type="segment",
        user_id=worker.id,
        parent_id=wl.id,
        data={
            "work_date": date(2026, 1, 10).isoformat(),
            "hours": 4,
            "hourly_rate": 50,
        },
    )

    url_gen = f"{settings.API_V1_STR}/generate-remittances-for-all-users"
    resp_gen = client.post(
        url_gen,
        params={
            "period_start": "2026-01-01",
            "period_end": "2026-01-31",
        },
    )
    assert resp_gen.status_code == 201
    body_gen = resp_gen.json()
    assert body_gen["count"] >= 1
    rm = body_gen["data"][0]
    assert "id" in rm
    assert "user_id" in rm
    assert rm["amount"] == 200.0

    url_list = f"{settings.API_V1_STR}/list-all-worklogs"
    resp_list = client.get(url_list, params={"remittanceStatus": "REMITTED"})
    assert resp_list.status_code == 200
    body_list = resp_list.json()
    assert "data" in body_list
    assert "count" in body_list
    assert body_list["count"] >= 1
    found = False
    for item in body_list["data"]:
        if item["id"] == str(wl.id):
            found = True
            assert item["amount"] == 200.0
            assert item["remitted_amount"] == 200.0
            assert item["outstanding_amount"] == 0.0
            assert item["remittance_status"] == "REMITTED"
    assert found

