"""
Settlement Service - Additional helper functions for testing and seeding
"""

from datetime import date, timedelta
from decimal import Decimal

from sqlmodel import Session, select

from app.models_settlement import (
    Adjustment,
    AdjustmentCreate,
    AdjustmentScope,
    AdjustmentType,
    Remittance,
    RemittanceStatus,
    Settlement,
    SettlementStatus,
    TimeSegment,
    TimeSegmentCreate,
    WorkLog,
    WorkLogCreate,
    Worker,
    WorkerCreate,
)


class SettlementTestService:
    """Service class for creating test data for the settlement system."""

    @staticmethod
    def create_worker(
        session: Session,
        email: str,
        full_name: str,
        hourly_rate: Decimal = Decimal("50.00"),
    ) -> Worker:
        """Create a test worker."""
        worker = Worker(
            email=email,
            full_name=full_name,
            hourly_rate=hourly_rate,
            is_active=True,
        )
        session.add(worker)
        session.commit()
        session.refresh(worker)
        return worker

    @staticmethod
    def create_worklog(
        session: Session,
        worker_id: str,
        task_id: str,
        task_description: str,
        period_start: date,
        period_end: date,
    ) -> WorkLog:
        """Create a test worklog."""
        worklog = WorkLog(
            worker_id=worker_id,
            task_id=task_id,
            task_description=task_description,
            period_start=period_start,
            period_end=period_end,
        )
        session.add(worklog)
        session.commit()
        session.refresh(worklog)
        return worklog

    @staticmethod
    def add_time_segment(
        session: Session,
        worklog_id: str,
        hours: Decimal,
        work_date: date,
        description: str | None = None,
    ) -> TimeSegment:
        """Add a time segment to a worklog."""
        segment = TimeSegment(
            worklog_id=worklog_id,
            hours_worked=hours,
            work_date=work_date,
            description=description or "Work performed",
        )
        session.add(segment)
        session.commit()
        session.refresh(segment)
        return segment

    @staticmethod
    def create_adjustment(
        session: Session,
        worker_id: str,
        amount: Decimal,
        adjustment_type: AdjustmentType,
        scope: AdjustmentScope,
        reason: str,
        reference_period_start: date,
        reference_period_end: date,
    ) -> Adjustment:
        """Create an adjustment for a worker."""
        adjustment = Adjustment(
            worker_id=worker_id,
            amount=amount,
            adjustment_type=adjustment_type,
            scope=scope,
            reason=reason,
            reference_period_start=reference_period_start,
            reference_period_end=reference_period_end,
            applied=False,
        )
        session.add(adjustment)
        session.commit()
        session.refresh(adjustment)
        return adjustment

    @staticmethod
    def seed_demo_data(session: Session) -> dict:
        """
        Seed the database with demo data for testing.
        
        Returns a dict with created IDs for reference.
        """
        today = date.today()
        first_of_month = today.replace(day=1)
        last_month_start = (first_of_month - timedelta(days=1)).replace(day=1)
        last_month_end = first_of_month - timedelta(days=1)

        # Create workers
        worker1 = SettlementTestService.create_worker(
            session=session,
            email="john.doe@example.com",
            full_name="John Doe",
            hourly_rate=Decimal("50.00"),
        )

        worker2 = SettlementTestService.create_worker(
            session=session,
            email="jane.smith@example.com",
            full_name="Jane Smith",
            hourly_rate=Decimal("45.00"),
        )

        worker3 = SettlementTestService.create_worker(
            session=session,
            email="bob.wilson@example.com",
            full_name="Bob Wilson",
            hourly_rate=Decimal("40.00"),
        )

        # Create worklogs for worker1 (current month - unsettled)
        worklog1 = SettlementTestService.create_worklog(
            session=session,
            worker_id=worker1.id,
            task_id="TASK-2026-001",
            task_description="Implement user authentication system",
            period_start=first_of_month,
            period_end=today,
        )
        SettlementTestService.add_time_segment(
            session=session,
            worklog_id=worklog1.id,
            hours=Decimal("8.00"),
            work_date=first_of_month,
            description="Initial setup and planning",
        )
        SettlementTestService.add_time_segment(
            session=session,
            worklog_id=worklog1.id,
            hours=Decimal("8.00"),
            work_date=first_of_month + timedelta(days=1),
            description="Database schema design",
        )
        SettlementTestService.add_time_segment(
            session=session,
            worklog_id=worklog1.id,
            hours=Decimal("6.00"),
            work_date=first_of_month + timedelta(days=2),
            description="API endpoint implementation",
        )

        worklog2 = SettlementTestService.create_worklog(
            session=session,
            worker_id=worker1.id,
            task_id="TASK-2026-002",
            task_description="Database optimization",
            period_start=first_of_month,
            period_end=today,
        )
        SettlementTestService.add_time_segment(
            session=session,
            worklog_id=worklog2.id,
            hours=Decimal("5.00"),
            work_date=first_of_month + timedelta(days=3),
            description="Query optimization",
        )

        # Create worklogs for worker2 (current month - unsettled)
        worklog3 = SettlementTestService.create_worklog(
            session=session,
            worker_id=worker2.id,
            task_id="TASK-2026-003",
            task_description="Frontend component development",
            period_start=first_of_month,
            period_end=today,
        )
        SettlementTestService.add_time_segment(
            session=session,
            worklog_id=worklog3.id,
            hours=Decimal("7.50"),
            work_date=first_of_month,
            description="React component creation",
        )

        # Create worklogs for worker2 (last month - already settled)
        worklog4 = SettlementTestService.create_worklog(
            session=session,
            worker_id=worker2.id,
            task_id="TASK-2026-004",
            task_description="Previous month work",
            period_start=last_month_start,
            period_end=last_month_end,
        )
        SettlementTestService.add_time_segment(
            session=session,
            worklog_id=worklog4.id,
            hours=Decimal("40.00"),
            work_date=last_month_start,
            description="Full week of work",
        )

        # Create settlement for last month's work
        settlement = Settlement(
            worker_id=worker2.id,
            period_start=last_month_start,
            period_end=last_month_end,
            total_hours=Decimal("40.00"),
            gross_amount=Decimal("1800.00"),
            total_adjustments=Decimal("0.00"),
            net_amount=Decimal("1800.00"),
            status=SettlementStatus.REMITTED,
            confirmed_at=None,
        )
        session.add(settlement)
        session.flush()

        # Create remittance for the settlement
        remittance = Remittance(
            worker_id=worker2.id,
            settlement_id=settlement.id,
            amount=Decimal("1800.00"),
            status=RemittanceStatus.COMPLETED,
            payment_reference="PAY-2026-001",
        )
        session.add(remittance)

        # Create worklog for worker3 (with failed remittance)
        worklog5 = SettlementTestService.create_worklog(
            session=session,
            worker_id=worker3.id,
            task_id="TASK-2026-005",
            task_description="Code review and documentation",
            period_start=last_month_start,
            period_end=last_month_end,
        )
        SettlementTestService.add_time_segment(
            session=session,
            worklog_id=worklog5.id,
            hours=Decimal("15.00"),
            work_date=last_month_start,
            description="Documentation review",
        )

        # Create adjustment for worker1
        SettlementTestService.create_adjustment(
            session=session,
            worker_id=worker1.id,
            amount=Decimal("100.00"),
            adjustment_type=AdjustmentType.BONUS,
            scope=AdjustmentScope.ALL,
            reason="Excellent performance bonus",
            reference_period_start=first_of_month,
            reference_period_end=first_of_month,
        )

        session.commit()

        return {
            "workers": {
                "worker1": str(worker1.id),
                "worker2": str(worker2.id),
                "worker3": str(worker3.id),
            },
            "worklogs": {
                "worklog1": str(worklog1.id),
                "worklog2": str(worklog2.id),
                "worklog3": str(worklog3.id),
                "worklog4": str(worklog4.id),
                "worklog5": str(worklog5.id),
            },
        }
