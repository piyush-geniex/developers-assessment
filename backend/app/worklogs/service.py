from __future__ import annotations

from fastapi import HTTPException
from sqlmodel import Session, select, and_, or_, func
from sqlalchemy.sql import Select
import base64
import json 
import uuid 
from datetime import date

from app.models import User
from app.worklogs.models import RemittanceStatus, Task, TimeEntry, Worklog
from app.worklogs.schemas import (
    CursorPaginationPublic,
    WorklogDetailPublic,
    WorklogDetailResponse,
    WorklogListItemPublic,
    WorklogsListPublic,
    TimeEntryPublic,
)

class WorklogService:
    @staticmethod
    def _parse_cursor(cursor: str | None) -> tuple[date, uuid.UUID] | None:
        if cursor is None:
            return None 
        try:
            payload_json = base64.urlsafe_b64decode(cursor.encode()).decode()
            payload = json.loads(payload_json)

            period_end = date.fromisoformat(payload["period_end"])
            row_id = uuid.UUID(payload["id"])

            return period_end, row_id
        except Exception as exc:
            raise HTTPException(status_code=400, detail="Invalid cursor") from exc
    
    @staticmethod
    def _encode_cursor(period_end: date, row_id: uuid.UUID) -> str:
        payload = {"period_end": period_end.isoformat(), "id": str(row_id)}
        raw = json.dumps(payload, separators=(",", ":")).encode()
        return base64.urlsafe_b64encode(raw).decode()

    @staticmethod 
    def _validate_remittance_status(remittance_status: str | None) -> None:
        # reject invalid remittance status value early
        if remittance_status not in {None, "REMITTED", "UNREMITTED"}:
            raise HTTPException(
                status_code=400,
                detail="Invalid remittanceStatus. Use REMITTED or UNREMITTED.",
            )
    
    @staticmethod 
    def _base_authorized_query(current_user: User) -> Select:
        stmt = select(Worklog)
        if not current_user.is_superuser:
            stmt = stmt.where(Worklog.freelancer_id == current_user.id)
        return stmt 
    
    @staticmethod 
    def _apply_remittance_filter(stmt: Select, remittance_status: RemittanceStatus | None) -> Select:
        if remittance_status is not None: 
            stmt = stmt.where(Worklog.remittance_status == remittance_status)
        return stmt 

    @staticmethod
    def _apply_date_range_filter(
        stmt: Select,
        start_date: date | None,
        end_date: date | None,
    ) -> Select:
        if start_date is not None:
            stmt = stmt.where(Worklog.period_start >= start_date)
        if end_date is not None:
            stmt = stmt.where(Worklog.period_end <= end_date)
        return stmt

    @staticmethod
    def _to_remittance_status(remittance_status: str | None) -> RemittanceStatus | None:
        if remittance_status is None:
            return None
        return RemittanceStatus(remittance_status)

    @staticmethod
    def _validate_date_range(
        start_date: date | None,
        end_date: date | None,
    ) -> None:
        if start_date is not None and end_date is not None and start_date > end_date:
            raise HTTPException(
                status_code=400,
                detail="Invalid date range. startDate must be on or before endDate.",
            )
    
    @staticmethod 
    def _apply_keyset(stmt: Select, cursor: tuple[date, uuid.UUID] | None) -> Select:
        # keyset pagination comparison operator 
        if cursor is None: 
            return stmt 
        
        c_period_end, c_row_id = cursor

        return stmt.where(
            or_(
                Worklog.period_end < c_period_end,
                and_(
                    Worklog.period_end == c_period_end,
                    Worklog.id < c_row_id,
                )
            ) 
        )
        
    @staticmethod 
    def _apply_sort(stmt: Select): 
        return stmt.order_by(Worklog.period_end.desc(), Worklog.id.desc())
    
    @staticmethod 
    def _fetch_page(session: Session, stmt: Select, limit: int) -> tuple[list[Worklog], bool]: 
        rows = session.exec(stmt.limit(limit+1)).all()
        has_more = len(rows) > limit
        return rows[:limit], has_more
    
    # bulk load helpers (N+1 reduction)
    @staticmethod 
    def _build_id_sets(
        page_rows: list[Worklog]
    ) -> tuple[list[uuid.UUID], list[uuid.UUID], list[uuid.UUID]]:
        worklog_ids = [wl.id for wl in page_rows]
        task_ids = {wl.task_id for wl in page_rows}
        freelancer_ids = {wl.freelancer_id for wl in page_rows}
        return worklog_ids, task_ids, freelancer_ids
    
    @staticmethod 
    def _load_task_map(session: Session, task_ids: set[uuid.UUID]) -> dict[uuid.UUID, Task]:
        if not task_ids:
            return {}
        tasks = list(session.exec(select(Task).where(Task.id.in_(task_ids))).all())
        return { t.id: t for t in tasks}

    @staticmethod
    def _load_freelancer_map(
        session: Session, freelancer_ids: set[uuid.UUID]
    ) -> dict[uuid.UUID, User]: 
        if not freelancer_ids: 
            return {} 
        users = list(session.exec(select(User).where(User.id.in_(freelancer_ids))).all())
        return { u.id: u for u in users }

    @staticmethod 
    def _load_minutes_map(
        session: Session, worklog_ids: list[uuid.UUID]
    ) -> dict[uuid.UUID, int]:
        if not worklog_ids:
            return {} 
        stmt = (
            select(
                TimeEntry.worklog_id,
                func.coalesce(func.sum(TimeEntry.duration_minutes), 0),
            )
            .where(TimeEntry.worklog_id.in_(worklog_ids))
            .group_by(TimeEntry.worklog_id)
        )
        rows = list(session.exec(stmt).all())
        return { worklog_id: int(total_minutes) for worklog_id, total_minutes in rows }    
    
    @staticmethod
    def _load_related_maps(session: Session, page_rows: list[Worklog]) -> tuple[dict[uuid.UUID, Task], dict[uuid.UUID, User], dict[uuid.UUID, int]]:
        worklog_ids, task_ids, freelancer_ids = WorklogService._build_id_sets(page_rows)

        task_map = WorklogService._load_task_map(session, task_ids)
        freelancer_map = WorklogService._load_freelancer_map(session, freelancer_ids)
        minutes_map = WorklogService._load_minutes_map(session, worklog_ids)
        return task_map, freelancer_map, minutes_map
    
    @staticmethod
    def _map_status(wl: Worklog) -> str:
        if wl.is_excluded:
            return "excluded"
        if wl.remittance_status == RemittanceStatus.REMITTED:
            return "paid"
        return "pending"

    @staticmethod
    def _calc_total_amount_cents(total_minutes: int, hourly_rate_cents: int) -> int:
        return int(round((total_minutes / 60.0) * hourly_rate_cents))

    @staticmethod
    def _freelancer_name(freelancer: User) -> str:
        return freelancer.full_name or str(freelancer.email)

    @staticmethod
    def _to_list_item(
        wl: Worklog,
        task_map: dict[uuid.UUID, Task],
        freelancer_map: dict[uuid.UUID, User],
        minutes_map: dict[uuid.UUID, int],
    ) -> WorklogListItemPublic | None:
        # transforms DB rows into public schema

        task = task_map.get(wl.task_id)
        freelancer = freelancer_map.get(wl.freelancer_id)
        if task is None or freelancer is None:
            return None
        total_minutes = minutes_map.get(wl.id, 0)
        total_amount_cents = WorklogService._calc_total_amount_cents(
            total_minutes, wl.hourly_rate_cents
        )
        return WorklogListItemPublic(
            id=wl.id,
            task_id=wl.task_id,
            task_title=task.title,
            freelancer_id=wl.freelancer_id,
            freelancer_name=WorklogService._freelancer_name(freelancer),
            freelancer_email=str(freelancer.email),
            period_start=wl.period_start,
            period_end=wl.period_end,
            total_minutes=total_minutes,
            total_amount_cents=total_amount_cents,
            remittance_status=WorklogService._map_status(wl),
            hourly_rate_cents=wl.hourly_rate_cents,
            is_excluded=wl.is_excluded,
            excluded_by_freelancer=False,
            exclusion_reason=None,
            created_at=wl.created_at,
            updated_at=wl.updated_at,
        )  
    
    @staticmethod 
    def _build_list_data(
        page_rows: list[Worklog],
        task_map: dict[uuid.UUID, Task],
        freelancer_map: dict[uuid.UUID, User],
        minutes_map: dict[uuid.UUID, int],
    ) -> list[WorklogListItemPublic]:
        # transforms DB rows into public schema
        
        data: list[WorklogListItemPublic] = []
        for wl in page_rows:
            item = WorklogService._to_list_item(
                wl=wl,
                task_map=task_map,
                freelancer_map=freelancer_map,
                minutes_map=minutes_map,
            )
            if item is not None:
                data.append(item)
        return data 

    @staticmethod 
    def _build_next_cursor(
        page_rows: list[Worklog],
        has_more: bool,
    ) -> str | None:
        if not has_more or not page_rows: 
            return None 
        last = page_rows[-1]
        return WorklogService._encode_cursor(last.period_end, last.id) 

    @staticmethod 
    def get_worklog_detail(
        session: Session, 
        current_user: User, 
        worklog_id: uuid.UUID,
    ) -> WorklogDetailResponse:
        wl = WorklogService._load_authorized_worklog(
            session=session,
            current_user=current_user,
            worklog_id=worklog_id,
        )
        task = session.get(Task, wl.task_id)
        freelancer = session.get(User, wl.freelancer_id)
        if task is None:
            raise HTTPException(status_code=404, detail="Task not found")
        if freelancer is None:
            raise HTTPException(status_code=404, detail="Freelancer not found")
        time_entries = WorklogService._load_time_entries_for_worklog(session, wl.id)
        total_minutes = sum(entry.duration_minutes for entry in time_entries)
        return WorklogDetailResponse(
            data=WorklogService._to_worklog_detail(
                wl=wl,
                task=task,
                freelancer=freelancer,
                time_entries=time_entries,
                total_minutes=total_minutes,
            )
        )

    @staticmethod
    def _load_authorized_worklog(
        session: Session,
        current_user: User,
        worklog_id: uuid.UUID,
    ) -> Worklog:
        stmt = select(Worklog).where(Worklog.id == worklog_id)
        if not current_user.is_superuser:
            stmt = stmt.where(Worklog.freelancer_id == current_user.id)
        wl = session.exec(stmt).first()
        if wl is None: 
            raise HTTPException(status_code=404, detail="Worklog not found")
        return wl

    @staticmethod
    def _load_time_entries_for_worklog(
        session: Session,
        worklog_id: uuid.UUID,
    ) -> list[TimeEntry]:
        stmt = (
            select(TimeEntry)
            .where(TimeEntry.worklog_id == worklog_id)
            .order_by(TimeEntry.started_at.asc())
        )
        return list(session.exec(stmt).all())

    @staticmethod
    def _to_time_entry_public(entry: TimeEntry) -> TimeEntryPublic:
        return TimeEntryPublic(
            id=entry.id,
            started_at=entry.started_at,
            ended_at=entry.ended_at,
            duration_minutes=entry.duration_minutes,
            description=entry.description,
            created_at=entry.created_at,
        )

    @staticmethod
    def _to_worklog_detail(
        wl: Worklog,
        task: Task,
        freelancer: User,
        time_entries: list[TimeEntry],
        total_minutes: int,
    ) -> WorklogDetailPublic:
        return WorklogDetailPublic(
            id=wl.id,
            task_id=task.id,
            task_title=task.title,
            task_description=task.description,
            freelancer_id=freelancer.id,
            freelancer_name=WorklogService._freelancer_name(freelancer),
            freelancer_email=str(freelancer.email),
            hourly_rate_cents=wl.hourly_rate_cents,
            total_minutes=total_minutes,
            total_amount_cents=WorklogService._calc_total_amount_cents(
                total_minutes, wl.hourly_rate_cents
            ),
            remittance_status=WorklogService._map_status(wl),
            time_entries=[
                WorklogService._to_time_entry_public(entry)
                for entry in time_entries
            ],
        )
    
    @staticmethod
    def list_worklogs(
        session: Session,
        current_user: User,
        remittance_status: str | None,
        cursor: str | None,
        start_date: date | None,
        end_date: date | None,
        limit: int,
    ) -> WorklogsListPublic:
        WorklogService._validate_remittance_status(remittance_status)
        WorklogService._validate_date_range(start_date, end_date)
        remittance_status_enum = WorklogService._to_remittance_status(remittance_status)
        stmt = WorklogService._base_authorized_query(current_user)
        stmt = WorklogService._apply_remittance_filter(stmt, remittance_status_enum)
        stmt = WorklogService._apply_date_range_filter(stmt, start_date, end_date)
        stmt = WorklogService._apply_keyset(stmt, WorklogService._parse_cursor(cursor))
        stmt = WorklogService._apply_sort(stmt)
        page_rows, has_more = WorklogService._fetch_page(session, stmt, limit)
        task_map, freelancer_map, minutes_map = WorklogService._load_related_maps(
            session, page_rows
        )
        data = WorklogService._build_list_data(
            page_rows, task_map, freelancer_map, minutes_map
        )
        next_cursor = WorklogService._build_next_cursor(page_rows, has_more)
        return WorklogsListPublic(
            data=data,
            pagination=CursorPaginationPublic(
                limit=limit,
                next_cursor=next_cursor,
                prev_cursor=None,
                has_more=has_more,
            ),
        )