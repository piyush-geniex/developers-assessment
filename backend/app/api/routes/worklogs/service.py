import uuid
from datetime import datetime

from fastapi import HTTPException
from sqlmodel import Session, select

from app.models import (
    Freelancer,
    Task,
    TimeEntry,
    TimeEntryPublic,
    Worklog,
    WorklogDetailPublic,
    WorklogFilter,
    WorklogPublic,
    WorklogsPublic,
)


class WorklogService:
    @staticmethod
    def _parse_iso(value: str) -> datetime:
        return datetime.fromisoformat(value.replace("Z", "+00:00"))

    @staticmethod
    def _to_public(
        worklog: Worklog,
        task_name: str,
        freelancer_name: str,
        entries: list[TimeEntry],
    ) -> WorklogPublic:
        return WorklogPublic(
            id=str(worklog.id),
            task_id=str(worklog.task_id),
            task_name=task_name,
            freelancer_id=str(worklog.freelancer_id),
            freelancer_name=freelancer_name,
            period_start=worklog.period_start.isoformat().replace("+00:00", "Z"),
            period_end=worklog.period_end.isoformat().replace("+00:00", "Z"),
            currency=worklog.currency,
            total_hours=worklog.total_hours,
            total_amount=worklog.total_amount,
            status=worklog.status,
            entries=[
                TimeEntryPublic(
                    id=str(entry.id),
                    started_at=entry.started_at.isoformat().replace("+00:00", "Z"),
                    ended_at=entry.ended_at.isoformat().replace("+00:00", "Z"),
                    hours=entry.hours,
                    rate_per_hour=entry.rate_per_hour,
                    amount=entry.amount,
                    note=entry.note,
                )
                for entry in entries
            ],
        )

    @classmethod
    def list_worklogs(cls, session: Session, payload: WorklogFilter) -> WorklogsPublic:
        from_date = cls._parse_iso(payload.date_from)
        to_date = cls._parse_iso(payload.date_to)
        statement = select(Worklog).where(
            Worklog.period_start <= to_date, Worklog.period_end >= from_date
        )
        worklogs = session.exec(statement).all()
        data = []
        for worklog in worklogs:
            task = session.get(Task, worklog.task_id)
            freelancer = session.get(Freelancer, worklog.freelancer_id)
            entries = session.exec(
                select(TimeEntry).where(TimeEntry.worklog_id == worklog.id)
            ).all()
            data.append(
                cls._to_public(
                    worklog=worklog,
                    task_name=task.name if task else "",
                    freelancer_name=freelancer.name if freelancer else "",
                    entries=entries,
                )
            )
        return WorklogsPublic(data=data, count=len(data))

    @classmethod
    def get_worklog(cls, session: Session, worklog_id: str) -> WorklogDetailPublic:
        try:
            worklog_uuid = uuid.UUID(worklog_id)
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid worklog id")
        worklog = session.get(Worklog, worklog_uuid)
        if not worklog:
            raise HTTPException(status_code=404, detail="Worklog not found")
        task = session.get(Task, worklog.task_id)
        freelancer = session.get(Freelancer, worklog.freelancer_id)
        entries = session.exec(
            select(TimeEntry).where(TimeEntry.worklog_id == worklog.id)
        ).all()
        return WorklogDetailPublic(
            data=cls._to_public(
                worklog=worklog,
                task_name=task.name if task else "",
                freelancer_name=freelancer.name if freelancer else "",
                entries=entries,
            )
        )
