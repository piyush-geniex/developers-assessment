"""
Settlement Service Layer

Handles business logic for:
- WorkLog management and queries
- Settlement calculations
- Remittance generation
"""

import uuid
from datetime import date, datetime
from decimal import Decimal
from typing import Any

from fastapi import HTTPException
from sqlmodel import Session, func, select

from app.models_settlement import (
    Adjustment,
    AdjustmentScope,
    GenerateRemittancesResponse,
    Remittance,
    RemittanceCreate,
    RemittanceGenerationResult,
    RemittanceStatus,
    Settlement,
    SettlementAdjustment,
    SettlementCreate,
    SettlementStatus,
    SettlementWorkLog,
    TimeSegment,
    TimeSegmentCreate,
    WorkLog,
    WorkLogCreate,
    WorkLogPublic,
    WorkLogsPublic,
    Worker,
)


class SettlementService:
    """Service class for settlement system operations."""

    # ========== WorkLog Operations ==========

    @staticmethod
    def get_all_worklogs(
        session: Session,
        remittance_status: str | None = None,
        skip: int = 0,
        limit: int = 100,
    ) -> WorkLogsPublic:
        """
        Retrieve all worklogs with optional filtering by remittance status.

        Args:
            session: Database session
            remittance_status: Filter by 'REMITTED' or 'UNREMITTED'
            skip: Number of records to skip
            limit: Maximum number of records to return

        Returns:
            WorkLogsPublic with data and count
        """
        # Build base query
        query = select(WorkLog)

        # Apply remittance status filter
        if remittance_status:
            if remittance_status.upper() == "REMITTED":
                # WorkLogs that have a settlement with a COMPLETED remittance
                query = (
                    query.join(SettlementWorkLog)
                    .join(Settlement)
                    .join(Remittance)
                    .where(Remittance.status == RemittanceStatus.COMPLETED)
                )
            elif remittance_status.upper() == "UNREMITTED":
                # WorkLogs without any settlement OR with unsettled/failed remittance
                subquery = (
                    select(SettlementWorkLog.settlement_id)
                    .where(SettlementWorkLog.worklog_id == WorkLog.id)
                )
                query = (
                    query.outerjoin(SettlementWorkLog)
                    .outerjoin(Settlement)
                    .outerjoin(Remittance)
                    .where(
                        (SettlementWorkLog.settlement_id.is_(None))
                        | (Remittance.status.not_in([RemittanceStatus.COMPLETED]))
                    )
                )

        # Get total count
        count_query = select(func.count()).select_from(WorkLog)
        if remittance_status:
            # Rebuild count query with same filters
            count_query = select(func.count(WorkLog.id))
            if remittance_status.upper() == "REMITTED":
                count_query = (
                    count_query.join(SettlementWorkLog)
                    .join(Settlement)
                    .join(Remittance)
                    .where(Remittance.status == RemittanceStatus.COMPLETED)
                )
            elif remittance_status.upper() == "UNREMITTED":
                count_query = (
                    count_query.outerjoin(SettlementWorkLog)
                    .outerjoin(Settlement)
                    .outerjoin(Remittance)
                    .where(
                        (SettlementWorkLog.settlement_id.is_(None))
                        | (Remittance.status.not_in([RemittanceStatus.COMPLETED]))
                    )
                )

        count = session.exec(count_query.distinct()).one()

        # Apply pagination
        query = query.offset(skip).limit(limit).order_by(WorkLog.created_at.desc())
        worklogs = session.exec(query.distinct()).all()

        # Build response with calculated amounts
        worklog_public_list = []
        for worklog in worklogs:
            public_data = SettlementService._worklog_to_public(session, worklog)
            worklog_public_list.append(public_data)

        return WorkLogsPublic(data=worklog_public_list, count=count)

    @staticmethod
    def _worklog_to_public(session: Session, worklog: WorkLog) -> WorkLogPublic:
        """Convert WorkLog to public response with calculated amounts."""
        # Calculate total hours from time segments
        total_hours_query = (
            select(func.sum(TimeSegment.hours_worked))
            .where(TimeSegment.worklog_id == worklog.id)
        )
        total_hours = session.exec(total_hours_query).one() or Decimal("0.00")

        # Get worker's hourly rate
        worker = session.get(Worker, worklog.worker_id)
        hourly_rate = worker.hourly_rate if worker else Decimal("0.00")

        # Calculate amount
        calculated_amount = total_hours * hourly_rate

        # Determine remittance status
        remittance_status = SettlementService._get_worklog_remittance_status(
            session, worklog.id
        )

        return WorkLogPublic(
            id=worklog.id,
            worker_id=worklog.worker_id,
            task_id=worklog.task_id,
            task_description=worklog.task_description,
            period_start=worklog.period_start,
            period_end=worklog.period_end,
            total_hours=total_hours,
            calculated_amount=calculated_amount,
            remittance_status=remittance_status,
            created_at=worklog.created_at,
        )

    @staticmethod
    def _get_worklog_remittance_status(
        session: Session, worklog_id: uuid.UUID
    ) -> RemittanceStatus | None:
        """Get the remittance status for a worklog."""
        # Find settlement(s) for this worklog
        settlement_query = (
            select(Settlement)
            .join(SettlementWorkLog)
            .where(SettlementWorkLog.worklog_id == worklog_id)
        )
        settlement = session.exec(settlement_query).first()

        if not settlement:
            return None

        # Check if settlement has a remittance
        if settlement.remittance:
            return settlement.remittance.status

        return None

    @staticmethod
    def create_worklog(
        session: Session, worker_id: uuid.UUID, worklog_in: WorkLogCreate
    ) -> WorkLog:
        """Create a new worklog."""
        worklog = WorkLog.model_validate(worklog_in, update={"worker_id": worker_id})
        session.add(worklog)
        session.commit()
        session.refresh(worklog)
        return worklog

    @staticmethod
    def add_time_segment(
        session: Session, worklog_id: uuid.UUID, segment_data: dict[str, Any]
    ) -> TimeSegment:
        """Add a time segment to a worklog."""
        # Verify worklog exists
        worklog = session.get(WorkLog, worklog_id)
        if not worklog:
            raise HTTPException(status_code=404, detail="WorkLog not found")

        segment = TimeSegment.model_validate(
            TimeSegmentCreate(**segment_data, worklog_id=worklog_id)
        )
        session.add(segment)
        session.commit()
        session.refresh(segment)
        return segment

    # ========== Settlement Calculation ==========

    @staticmethod
    def calculate_settlement_for_worker(
        session: Session,
        worker_id: uuid.UUID,
        period_start: date,
        period_end: date,
    ) -> dict[str, Any]:
        """
        Calculate settlement for a worker for a given period.

        This is the core calculation logic that:
        1. Finds all worklogs in the period
        2. Sums up time segments
        3. Applies eligible adjustments
        4. Returns calculation breakdown

        Returns dict with:
        - total_hours
        - gross_amount
        - adjustments_total
        - net_amount
        - worklog_ids (list of included worklog IDs)
        - adjustment_ids (list of applied adjustment IDs)
        """
        worker = session.get(Worker, worker_id)
        if not worker:
            raise HTTPException(status_code=404, detail="Worker not found")

        # 1. Find all worklogs in period
        worklogs_query = select(WorkLog).where(
            WorkLog.worker_id == worker_id,
            WorkLog.period_start >= period_start,
            WorkLog.period_end <= period_end,
        )
        worklogs = session.exec(worklogs_query).all()

        # 2. Sum time segments
        total_hours = Decimal("0.00")
        worklog_ids = []

        for worklog in worklogs:
            # Check if worklog is already settled
            existing_settlement_query = (
                select(SettlementWorkLog.settlement_id)
                .join(Settlement)
                .where(
                    SettlementWorkLog.worklog_id == worklog.id,
                    Settlement.status == SettlementStatus.REMITTED,
                )
            )
            already_settled = session.exec(existing_settlement_query).first()

            if already_settled:
                continue  # Skip already settled worklogs

            # Sum hours for this worklog
            hours_query = (
                select(func.sum(TimeSegment.hours_worked))
                .where(TimeSegment.worklog_id == worklog.id)
            )
            worklog_hours = session.exec(hours_query).one() or Decimal("0.00")
            total_hours += worklog_hours
            worklog_ids.append(worklog.id)

        # Calculate gross amount
        gross_amount = total_hours * worker.hourly_rate

        # 3. Find applicable adjustments
        adjustments_total = Decimal("0.00")
        adjustment_ids = []

        adjustments_query = select(Adjustment).where(
            Adjustment.worker_id == worker_id,
            Adjustment.applied == False,
        )
        adjustments = session.exec(adjustments_query).all()

        for adjustment in adjustments:
            # Check if adjustment scope applies to this period
            if adjustment.scope == AdjustmentScope.FUTURE_ONLY:
                # Only apply to future periods (after adjustment's reference period)
                if period_start < adjustment.reference_period_end:
                    continue
            elif adjustment.scope == AdjustmentScope.PAST_ONLY:
                # Only apply to past periods (before adjustment created)
                # For simplicity, we apply if reference period overlaps
                pass

            # Apply adjustment (negative for deduction, positive for bonus)
            if adjustment.adjustment_type == AdjustmentType.DEDUCTION:
                adjustments_total -= adjustment.amount
            else:
                adjustments_total += adjustment.amount

            adjustment_ids.append(adjustment.id)

        # 4. Calculate net amount
        net_amount = gross_amount + adjustments_total

        return {
            "worker_id": worker_id,
            "period_start": period_start,
            "period_end": period_end,
            "total_hours": total_hours,
            "gross_amount": gross_amount,
            "adjustments_total": adjustments_total,
            "net_amount": net_amount,
            "worklog_ids": worklog_ids,
            "adjustment_ids": adjustment_ids,
            "hourly_rate": worker.hourly_rate,
        }

    # ========== Remittance Generation ==========

    @staticmethod
    def generate_remittances_for_all_users(
        session: Session,
        period_start: date | None = None,
        period_end: date | None = None,
    ) -> GenerateRemittancesResponse:
        """
        Generate remittances for all workers with eligible work.

        This endpoint:
        1. Finds all active workers with unsettled work
        2. Creates settlements for each worker
        3. Creates remittances for each settlement
        4. Returns summary of all generated remittances

        Args:
            session: Database session
            period_start: Optional start date (defaults to first of current month)
            period_end: Optional end date (defaults to today)

        Returns:
            GenerateRemittancesResponse with results summary
        """
        from datetime import timedelta

        # Default to current month if not specified
        if period_start is None:
            period_start = date.today().replace(day=1)
        if period_end is None:
            period_end = date.today()

        results = []
        total_generated = 0
        total_amount = Decimal("0.00")

        # Get all active workers
        workers_query = select(Worker).where(Worker.is_active == True)
        workers = session.exec(workers_query).all()

        for worker in workers:
            try:
                # Calculate settlement
                calculation = SettlementService.calculate_settlement_for_worker(
                    session=session,
                    worker_id=worker.id,
                    period_start=period_start,
                    period_end=period_end,
                )

                # Skip if no eligible work
                if calculation["net_amount"] <= 0:
                    results.append(
                        RemittanceGenerationResult(
                            worker_id=worker.id,
                            worker_name=worker.full_name,
                            status="No eligible work in period",
                            amount=Decimal("0.00"),
                        )
                    )
                    continue

                # Create settlement
                settlement = Settlement(
                    worker_id=worker.id,
                    period_start=period_start,
                    period_end=period_end,
                    total_hours=calculation["total_hours"],
                    gross_amount=calculation["gross_amount"],
                    total_adjustments=calculation["adjustments_total"],
                    net_amount=calculation["net_amount"],
                    status=SettlementStatus.CONFIRMED,
                    confirmed_at=datetime.utcnow(),
                )
                session.add(settlement)
                session.flush()  # Get settlement ID

                # Link worklogs to settlement
                for worklog_id in calculation["worklog_ids"]:
                    # Get hours from this worklog
                    hours_query = (
                        select(func.sum(TimeSegment.hours_worked))
                        .where(TimeSegment.worklog_id == worklog_id)
                    )
                    hours = session.exec(hours_query).one() or Decimal("0.00")

                    settlement_worklog = SettlementWorkLog(
                        settlement_id=settlement.id,
                        worklog_id=worklog_id,
                        hours_included=hours,
                    )
                    session.add(settlement_worklog)

                # Link adjustments to settlement
                for adjustment_id in calculation["adjustment_ids"]:
                    adjustment = session.get(Adjustment, adjustment_id)
                    if adjustment:
                        amount_applied = (
                            -adjustment.amount
                            if adjustment.adjustment_type == AdjustmentType.DEDUCTION
                            else adjustment.amount
                        )
                        settlement_adjustment = SettlementAdjustment(
                            settlement_id=settlement.id,
                            adjustment_id=adjustment_id,
                            amount_applied=amount_applied,
                        )
                        session.add(settlement_adjustment)
                        # Mark adjustment as applied
                        adjustment.applied = True

                session.flush()

                # Create remittance
                remittance = Remittance(
                    worker_id=worker.id,
                    settlement_id=settlement.id,
                    amount=calculation["net_amount"],
                    status=RemittanceStatus.PENDING,
                )
                session.add(remittance)
                session.flush()

                # Update settlement status
                settlement.status = SettlementStatus.REMITTED
                session.add(settlement)

                session.commit()

                # Refresh to get IDs
                session.refresh(settlement)
                session.refresh(remittance)

                results.append(
                    RemittanceGenerationResult(
                        worker_id=worker.id,
                        worker_name=worker.full_name,
                        settlement_id=settlement.id,
                        remittance_id=remittance.id,
                        status="Remittance generated successfully",
                        amount=calculation["net_amount"],
                    )
                )
                total_generated += 1
                total_amount += calculation["net_amount"]

            except Exception as e:
                session.rollback()
                results.append(
                    RemittanceGenerationResult(
                        worker_id=worker.id,
                        worker_name=worker.full_name,
                        status=f"Error: {str(e)}",
                        amount=Decimal("0.00"),
                    )
                )

        return GenerateRemittancesResponse(
            results=results,
            total_generated=total_generated,
            total_amount=total_amount,
            message=f"Generated {total_generated} remittances totaling ${total_amount}",
        )

    @staticmethod
    def update_remittance_status(
        session: Session,
        remittance_id: uuid.UUID,
        status: RemittanceStatus,
        failure_reason: str | None = None,
    ) -> Remittance:
        """Update the status of a remittance (e.g., mark as completed or failed)."""
        remittance = session.get(Remittance, remittance_id)
        if not remittance:
            raise HTTPException(status_code=404, detail="Remittance not found")

        remittance.status = status
        if failure_reason:
            remittance.failure_reason = failure_reason
        if status in [RemittanceStatus.COMPLETED, RemittanceStatus.FAILED]:
            remittance.processed_at = datetime.utcnow()

        # If failed or cancelled, update settlement status
        if status in [RemittanceStatus.FAILED, RemittanceStatus.CANCELLED]:
            settlement = session.get(Settlement, remittance.settlement_id)
            if settlement:
                settlement.status = SettlementStatus.CONFIRMED
                session.add(settlement)

        session.add(remittance)
        session.commit()
        session.refresh(remittance)
        return remittance
