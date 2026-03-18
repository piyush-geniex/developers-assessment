import uuid
from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, HTTPException
from sqlmodel import select

from app.api.deps import SessionDep, CurrentUser
from app.payments.models import Record
from app.payments.schemas import WorklogPublic, TimeEntryPublic, PaymentProcessRequest

router = APIRouter(prefix="/payments", tags=["payments"])

@router.get("/worklogs", response_model=List[WorklogPublic])
def read_worklogs(
    session: SessionDep,
    _user: CurrentUser,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
):
    """
    List all worklogs with calculated earnings and entry counts.
    Optional date range filter for time entries.
    """
    # Isolated query for worklogs
    wls = session.exec(select(Record).where(Record.type == "worklog")).all()
    
    res = []
    for wl in wls:
        # Isolated query for time entries per worklog
        tes = session.exec(
            select(Record).where(
                Record.type == "time_entry",
                Record.parent_id == wl.id
            )
        ).all()
        
        ttl_e = 0.0
        cnt = 0
        
        for te in tes:
            h = float(te.data.get("hours", 0.0))
            r = float(te.data.get("rate", 0.0))
            d_s = te.data.get("date", "")
            
            # Simple date range check if provided
            if start_date and d_s < start_date.isoformat():
                continue
            if end_date and d_s > end_date.isoformat():
                continue
                
            ttl_e += h * r
            cnt += 1
            
        # Only include worklogs that have matching entries for the period
        # or all if no period is specified
        if (not start_date and not end_date) or cnt > 0:
            res.append(WorklogPublic(
                id=wl.id,
                task_id=str(wl.data.get("task_id", "")),
                task_title=str(wl.data.get("task_title", "")),
                freelancer_id=str(wl.data.get("freelancer_id", "")),
                freelancer_name=str(wl.data.get("freelancer_name", "")),
                status=str(wl.data.get("status", "pending")),
                earnings=ttl_e,
                entries_count=cnt,
                created_at=wl.created_at
            ))
            
    return res

@router.get("/worklogs/{wl_id}/entries", response_model=List[TimeEntryPublic])
def read_worklog_entries(
    wl_id: uuid.UUID,
    session: SessionDep,
    _user: CurrentUser
):
    """
    Get all time entries for a specific worklog.
    """
    tes = session.exec(
        select(Record).where(
            Record.type == "time_entry",
            Record.parent_id == wl_id
        )
    ).all()
    
    res = []
    for te in tes:
        res.append(TimeEntryPublic(
            id=te.id,
            hours=float(te.data.get("hours", 0.0)),
            rate=float(te.data.get("rate", 0.0)),
            description=str(te.data.get("description", "")),
            date=str(te.data.get("date", "")),
            created_at=te.created_at
        ))
    return res

@router.post("/process")
def process_payments(
    req: PaymentProcessRequest,
    session: SessionDep,
    _user: CurrentUser
):
    """
    Process payments for selected worklogs and freelancers.
    """
    # Create a payment record
    p = Record(
        type="payment",
        data={
            "worklog_ids": [str(wid) for wid in req.worklog_ids],
            "freelancer_ids": [str(fid) for fid in req.freelancer_ids],
            "processed_at": datetime.utcnow().isoformat(),
            "status": "completed"
        }
    )
    session.add(p)
    session.commit()
    session.refresh(p)
    
    # Update worklog statuses
    for wid in req.worklog_ids:
        wl = session.get(Record, wid)
        if wl and wl.type == "worklog":
            # Update data dict
            new_data = dict(wl.data)
            new_data["status"] = "paid"
            wl.data = new_data
            session.add(wl)
            session.commit()
            
    return {"message": "Payments processed successfully", "payment_id": p.id}
