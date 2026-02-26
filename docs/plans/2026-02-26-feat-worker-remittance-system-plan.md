---
title: "feat: Worker Remittance Settlement System"
type: feat
status: active
date: 2026-02-26
origin: docs/brainstorms/2026-02-26-worker-remittance-system-brainstorm.md
---

# feat: Worker Remittance Settlement System

## Overview

Build a backend feature that compensates independent workers based on time reported against tasks. The system tracks work via WorkLogs (containers of time segments), supports retroactive adjustments, and performs settlement runs that calculate net amounts owed and issue Remittances (payouts). Failed or cancelled payouts are handled gracefully, and financial correctness is preserved as data continues to change.

(see brainstorm: docs/brainstorms/2026-02-26-worker-remittance-system-brainstorm.md)

## Problem Statement / Motivation

Workers report time as multiple segments against tasks. At month's end, the system must calculate a single payout per worker. However:
- New time can be added to previously settled work
- Retroactive deductions can apply to already-paid work
- Payout attempts can fail or be cancelled

The system must maintain financial correctness over time despite these mutations.

## Proposed Solution

### Domain Model (5 new entities)

| Entity | Table Name | Purpose |
|--------|-----------|---------|
| **WorkLog** | `work_log` | Container for work on a task by a user. Has `hourly_rate`. |
| **TimeSegment** | `time_segment` | Individual time entry within a WorkLog (`start_time`, `end_time`). |
| **Adjustment** | `adjustment` | Deduction/credit applied to a specific WorkLog with a `reason`. |
| **Remittance** | `remittance` | Single payout attempt for a user. Status: PENDING/COMPLETED/FAILED/CANCELLED. |
| **RemittanceLineItem** | `remittance_line_item` | Links a Remittance to a WorkLog, recording the `amount` settled at that point. |

### Settlement Algorithm (Delta-Based)

Per user, for each WorkLog:
1. Compute `current_total = sum(segment_hours) * hourly_rate - sum(adjustment_amounts)`
2. Compute `already_remitted = sum(line_item.amount)` from COMPLETED remittances only
3. `delta = current_total - already_remitted`
4. If user's total delta > 0, create a Remittance with line items recording each WorkLog's delta

(see brainstorm: key decisions #3, #4)

### Two Required Endpoints

1. **`POST /api/v1/remittances/generate`** — Generate remittances for all users
2. **`GET /api/v1/worklogs/`** — List worklogs with `remittanceStatus` filter and amount info

## Technical Approach

### Architecture

Follow existing codebase patterns:
- **Models**: Add all 5 entities to `backend/app/models.py` (centralized, matching existing pattern)
- **Routes**: Create two domain folders under `backend/app/api/routes/`:
  - `worklogs/` — views.py, service.py
  - `remittances/` — views.py, service.py
- **Sync routes only** — No async (per AGENTS.md)
- **Service layer** — Static methods in service classes
- **Dependencies** — Reuse `SessionDep`, `CurrentUser` from `api/deps.py`

### File Changes Map

```
backend/app/
├── models.py                              # MODIFY - Add 5 new entities + schemas
├── api/
│   ├── main.py                            # MODIFY - Register 2 new routers
│   └── routes/
│       ├── worklogs/                      # CREATE
│       │   ├── __init__.py
│       │   ├── views.py                   # GET /worklogs/ endpoint
│       │   └── service.py                 # WorkLog query + amount calc logic
│       └── remittances/                   # CREATE
│           ├── __init__.py
│           ├── views.py                   # POST /remittances/generate endpoint
│           └── service.py                 # Settlement algorithm
├── alembic/versions/
│   └── XXXX_add_remittance_models.py      # CREATE - Auto-generated migration
├── initial_data.py                        # MODIFY - Add seed data
│
schema.dbml                                # CREATE - Root directory
sample-responses.json                      # CREATE - Root directory
```

### Implementation Phases

#### Phase 1: Models & Migration

Add all models to `backend/app/models.py`. Follow existing patterns (UUID PKs, Base/Create/Public hierarchy, Field constraints).

**WorkLog models:**

```python
# backend/app/models.py

class WorkLogBase(SQLModel):
    task_name: str = Field(max_length=255)
    hourly_rate: float = Field(gt=0)
    description: str | None = Field(default=None, max_length=500)

class WorkLog(WorkLogBase, table=True):
    __tablename__ = "work_log"
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    user_id: uuid.UUID = Field(foreign_key="user.id", nullable=False, ondelete="CASCADE", index=True)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    user: User | None = Relationship(back_populates="work_logs")
    time_segments: list["TimeSegment"] = Relationship(back_populates="work_log", cascade_delete=True)
    adjustments: list["Adjustment"] = Relationship(back_populates="work_log", cascade_delete=True)
    remittance_line_items: list["RemittanceLineItem"] = Relationship(back_populates="work_log")

class WorkLogPublic(WorkLogBase):
    id: uuid.UUID
    user_id: uuid.UUID
    created_at: datetime
    amount: float  # Computed: sum(segments) * rate - sum(adjustments)
    remittance_status: str  # "REMITTED" or "UNREMITTED"

class WorkLogsPublic(SQLModel):
    data: list[WorkLogPublic]
    count: int
```

**TimeSegment models:**

```python
class TimeSegmentBase(SQLModel):
    start_time: datetime
    end_time: datetime

class TimeSegment(TimeSegmentBase, table=True):
    __tablename__ = "time_segment"
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    work_log_id: uuid.UUID = Field(foreign_key="work_log.id", nullable=False, ondelete="CASCADE", index=True)
    work_log: WorkLog | None = Relationship(back_populates="time_segments")
```

**Adjustment models:**

```python
class AdjustmentBase(SQLModel):
    amount: float = Field()  # Positive = deduction, negative = credit
    reason: str = Field(max_length=500)

class Adjustment(AdjustmentBase, table=True):
    __tablename__ = "adjustment"
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    work_log_id: uuid.UUID = Field(foreign_key="work_log.id", nullable=False, ondelete="CASCADE", index=True)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    work_log: WorkLog | None = Relationship(back_populates="adjustments")
```

**Remittance models:**

```python
class RemittanceBase(SQLModel):
    status: str = Field(default="PENDING", max_length=20)  # PENDING, COMPLETED, FAILED, CANCELLED
    period_start: datetime | None = Field(default=None)
    period_end: datetime | None = Field(default=None)

class Remittance(RemittanceBase, table=True):
    __tablename__ = "remittance"
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    user_id: uuid.UUID = Field(foreign_key="user.id", nullable=False, ondelete="CASCADE", index=True)
    total_amount: float = Field(default=0.0)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    user: User | None = Relationship(back_populates="remittances")
    line_items: list["RemittanceLineItem"] = Relationship(back_populates="remittance", cascade_delete=True)

class RemittancePublic(RemittanceBase):
    id: uuid.UUID
    user_id: uuid.UUID
    total_amount: float
    created_at: datetime
    line_items: list["RemittanceLineItemPublic"]

class RemittancesPublic(SQLModel):
    data: list[RemittancePublic]
    count: int
```

**RemittanceLineItem models:**

```python
class RemittanceLineItem(SQLModel, table=True):
    __tablename__ = "remittance_line_item"
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    remittance_id: uuid.UUID = Field(foreign_key="remittance.id", nullable=False, ondelete="CASCADE", index=True)
    work_log_id: uuid.UUID = Field(foreign_key="work_log.id", nullable=False, index=True)
    amount: float = Field()  # Amount settled for this WorkLog in this Remittance
    remittance: Remittance | None = Relationship(back_populates="line_items")
    work_log: WorkLog | None = Relationship(back_populates="remittance_line_items")

class RemittanceLineItemPublic(SQLModel):
    id: uuid.UUID
    work_log_id: uuid.UUID
    amount: float
```

**Update User model** to add relationships:
```python
class User(UserBase, table=True):
    # ... existing fields ...
    work_logs: list["WorkLog"] = Relationship(back_populates="user", cascade_delete=True)
    remittances: list["Remittance"] = Relationship(back_populates="user", cascade_delete=True)
```

**Migration:** Run `alembic revision --autogenerate -m "add_worklog_remittance_models"` inside Docker container.

- [ ] Add all model classes to `backend/app/models.py`
- [ ] Add `work_logs` and `remittances` relationships to `User` model
- [ ] Generate and review Alembic migration
- [ ] Verify migration applies cleanly with `alembic upgrade head`

#### Phase 2: WorkLog Endpoints

**`GET /api/v1/worklogs/`** — List all worklogs with amount and remittance status.

**File: `backend/app/api/routes/worklogs/views.py`**

```python
router = APIRouter(prefix="/worklogs", tags=["worklogs"])

@router.get("/", response_model=WorkLogsPublic)
def list_worklogs(
    session: SessionDep,
    current_user: CurrentUser,
    remittanceStatus: str | None = None,  # "REMITTED" or "UNREMITTED"
    skip: int = 0,
    limit: int = 100,
) -> Any:
    """List all worklogs with filtering and amount info."""
    return WorkLogService.list_worklogs(session, current_user, remittanceStatus, skip, limit)
```

**File: `backend/app/api/routes/worklogs/service.py`**

WorkLogService.list_worklogs logic:
1. Query all WorkLogs (superuser sees all, regular user sees own)
2. For each WorkLog, compute:
   - `total_hours` = sum of `(end_time - start_time)` for all TimeSegments
   - `gross_amount` = `total_hours * hourly_rate`
   - `total_adjustments` = sum of Adjustment amounts
   - `amount` = `gross_amount - total_adjustments`
3. For each WorkLog, determine remittance status:
   - Query RemittanceLineItems linked to COMPLETED Remittances
   - If `sum(line_item.amount) >= amount` → "REMITTED"
   - Otherwise → "UNREMITTED"
4. Filter by `remittanceStatus` if provided
5. Return `WorkLogsPublic(data=[...], count=N)`

Per AGENTS.md: use separate queries per entity (no JOINs), compute in Python.

- [ ] Create `backend/app/api/routes/worklogs/__init__.py`
- [ ] Create `backend/app/api/routes/worklogs/views.py`
- [ ] Create `backend/app/api/routes/worklogs/service.py`

#### Phase 3: Remittance Endpoints

**`POST /api/v1/remittances/generate`** — Generate remittances for all users.

**File: `backend/app/api/routes/remittances/views.py`**

```python
router = APIRouter(prefix="/remittances", tags=["remittances"])

@router.post("/generate", response_model=RemittancesPublic, status_code=201)
def generate_remittances(
    session: SessionDep,
    current_user: CurrentUser,  # Must be superuser
) -> Any:
    """Generate remittances for all users based on eligible work."""
    return RemittanceService.generate_remittances(session, current_user)
```

**File: `backend/app/api/routes/remittances/service.py`**

RemittanceService.generate_remittances logic:
1. Verify `current_user.is_superuser` (only admins can trigger settlement)
2. Query all Users who have WorkLogs
3. For each user:
   a. Get all their WorkLogs
   b. For each WorkLog, compute `current_total` (segments * rate - adjustments)
   c. Compute `already_remitted` = sum of RemittanceLineItem amounts from COMPLETED Remittances
   d. `delta = current_total - already_remitted`
   e. Collect WorkLogs with delta > 0
4. If user has total positive delta:
   a. Create Remittance with `status="PENDING"`, `total_amount=sum(deltas)`
   b. Create RemittanceLineItem for each WorkLog with its delta
   c. Commit
5. Return all generated Remittances

- [ ] Create `backend/app/api/routes/remittances/__init__.py`
- [ ] Create `backend/app/api/routes/remittances/views.py`
- [ ] Create `backend/app/api/routes/remittances/service.py`

#### Phase 4: Router Registration

**File: `backend/app/api/main.py`** — Add:

```python
from app.api.routes.worklogs import views as worklogs_views
from app.api.routes.remittances import views as remittances_views

api_router.include_router(worklogs_views.router)
api_router.include_router(remittances_views.router)
```

- [ ] Register both routers in `backend/app/api/main.py`

#### Phase 5: Seed Data

**File: `backend/app/initial_data.py`** — Add comprehensive seed data.

Seed scenario covering all edge cases:

| User | WorkLogs | Scenario |
|------|----------|----------|
| **alice@example.com** | WL-1: 3 segments, no adjustments, fully remitted | Normal settled work |
| **alice@example.com** | WL-2: 2 segments, 1 adjustment (deduction) | Adjustment on unremitted work |
| **alice@example.com** | WL-3: 1 segment added after settlement | New work post-settlement |
| **bob@example.com** | WL-4: 2 segments, fully remitted, then adjustment added | Retroactive adjustment on settled work |
| **bob@example.com** | WL-5: 1 segment, linked to FAILED remittance | Failed payout scenario |
| **charlie@example.com** | WL-6: 2 segments, never remitted | Completely new/unremitted |

This creates:
- 3 worker users (alice, bob, charlie)
- 6 WorkLogs with varying states
- Multiple TimeSegments per WorkLog
- Adjustments (both on settled and unsettled work)
- 1 COMPLETED Remittance (alice's WL-1)
- 1 FAILED Remittance (bob's WL-5)

- [ ] Create seed data function in `backend/app/initial_data.py`
- [ ] Ensure seed data runs during `prestart.sh` (already wired via `init_db`)

#### Phase 6: Deliverables

**schema.dbml** (root directory):

```dbml
Table user {
  id uuid [pk]
  email varchar(255) [unique, not null]
  hashed_password varchar [not null]
  full_name varchar(255)
  is_active boolean [default: true]
  is_superuser boolean [default: false]
}

Table work_log {
  id uuid [pk]
  user_id uuid [ref: > user.id, not null]
  task_name varchar(255) [not null]
  hourly_rate float [not null]
  description varchar(500)
  created_at timestamp [not null]
}

Table time_segment {
  id uuid [pk]
  work_log_id uuid [ref: > work_log.id, not null]
  start_time timestamp [not null]
  end_time timestamp [not null]
}

Table adjustment {
  id uuid [pk]
  work_log_id uuid [ref: > work_log.id, not null]
  amount float [not null]
  reason varchar(500) [not null]
  created_at timestamp [not null]
}

Table remittance {
  id uuid [pk]
  user_id uuid [ref: > user.id, not null]
  total_amount float [not null]
  status varchar(20) [not null, default: 'PENDING']
  period_start timestamp
  period_end timestamp
  created_at timestamp [not null]
}

Table remittance_line_item {
  id uuid [pk]
  remittance_id uuid [ref: > remittance.id, not null]
  work_log_id uuid [ref: > work_log.id, not null]
  amount float [not null]
}
```

**sample-responses.json** — Capture from `/docs` after implementation. Will include:
- Response from `GET /api/v1/worklogs/`
- Response from `GET /api/v1/worklogs/?remittanceStatus=REMITTED`
- Response from `GET /api/v1/worklogs/?remittanceStatus=UNREMITTED`
- Response from `POST /api/v1/remittances/generate`

- [ ] Create `schema.dbml` in root directory
- [ ] Create `sample-responses.json` after testing endpoints via `/docs`

## System-Wide Impact

### Interaction Graph

- `POST /remittances/generate` → queries User, WorkLog, TimeSegment, Adjustment, RemittanceLineItem → creates Remittance + RemittanceLineItems → commits
- `GET /worklogs/` → queries WorkLog, TimeSegment, Adjustment, RemittanceLineItem → computes amounts in Python → returns

### Error Propagation

- Settlement errors are caught per-user in the service layer (per AGENTS.md: "catch at service layer, return safe defaults")
- If one user's settlement fails, others still proceed (batch resilience)
- Database commit happens per-user, not as a single transaction for all users

### State Lifecycle Risks

- **Partial settlement failure**: Each user's remittance is committed independently, so a crash mid-batch leaves some users settled and others not. This is acceptable — the next run picks up remaining users.
- **Concurrent runs**: Not handled (out of scope). In production, a distributed lock would prevent this.

### API Surface Parity

- No existing endpoints expose similar functionality. These are entirely new routes.
- The `User` model gains two new relationships but no existing endpoints are affected.

## Acceptance Criteria

### Functional Requirements

- [ ] `POST /api/v1/remittances/generate` creates remittances for all users with eligible (delta > 0) work
- [ ] `GET /api/v1/worklogs/` returns all worklogs with computed `amount` and `remittance_status`
- [ ] `GET /api/v1/worklogs/?remittanceStatus=REMITTED` filters to only fully-remitted worklogs
- [ ] `GET /api/v1/worklogs/?remittanceStatus=UNREMITTED` filters to worklogs with outstanding amounts
- [ ] Retroactive adjustments on settled work create a delta picked up by the next settlement run
- [ ] Failed/cancelled remittances do not count as settled — their WorkLogs remain eligible
- [ ] Settlement correctly computes: `sum(segment_hours) * hourly_rate - sum(adjustments) - sum(already_remitted)`

### Non-Functional Requirements

- [ ] All routes are sync (no async) per AGENTS.md
- [ ] Type hints on all function parameters and return values
- [ ] Custom Pydantic field validators per AGENTS.md
- [ ] Singular table names (`work_log`, `remittance`, not plural)
- [ ] Concise variable names documented in docstrings
- [ ] No JOINs — use separate queries per entity, compute in Python
- [ ] Commit after each database operation

### Deliverables

- [ ] `schema.dbml` in root directory with complete table schema
- [ ] `sample-responses.json` in root directory with responses from both endpoints
- [ ] Working endpoints accessible at `http://localhost:8000/docs`
- [ ] Seed data demonstrating all edge cases

## ERD Diagram

```mermaid
erDiagram
    USER ||--o{ WORK_LOG : "has"
    USER ||--o{ REMITTANCE : "receives"
    WORK_LOG ||--o{ TIME_SEGMENT : "contains"
    WORK_LOG ||--o{ ADJUSTMENT : "has"
    WORK_LOG ||--o{ REMITTANCE_LINE_ITEM : "settled_in"
    REMITTANCE ||--o{ REMITTANCE_LINE_ITEM : "includes"

    USER {
        uuid id PK
        string email UK
        string hashed_password
        string full_name
        bool is_active
        bool is_superuser
    }

    WORK_LOG {
        uuid id PK
        uuid user_id FK
        string task_name
        float hourly_rate
        string description
        datetime created_at
    }

    TIME_SEGMENT {
        uuid id PK
        uuid work_log_id FK
        datetime start_time
        datetime end_time
    }

    ADJUSTMENT {
        uuid id PK
        uuid work_log_id FK
        float amount
        string reason
        datetime created_at
    }

    REMITTANCE {
        uuid id PK
        uuid user_id FK
        float total_amount
        string status
        datetime period_start
        datetime period_end
        datetime created_at
    }

    REMITTANCE_LINE_ITEM {
        uuid id PK
        uuid remittance_id FK
        uuid work_log_id FK
        float amount
    }
```

## Edge Cases & SpecFlow Analysis

| Scenario | Expected Behavior |
|----------|------------------|
| User has no WorkLogs | Skipped during settlement, no Remittance created |
| WorkLog has no TimeSegments | Amount = 0, skipped (delta not > 0) |
| Adjustment exceeds gross amount | Negative delta, skipped (only positive deltas create remittances) |
| Already PENDING remittance exists | New remittance still created (previous PENDING doesn't block; it hasn't been completed) |
| All work already fully remitted | Delta = 0, user skipped |
| FAILED remittance exists | Its line items don't count as "remitted", so those amounts are re-eligible |
| New time segment added after settlement | Increases WorkLog's current_total, creating a positive delta |
| Retroactive adjustment after settlement | Decreases current_total; if `current_total - already_remitted < 0`, that WorkLog is skipped (negative delta) |

## Sources & References

### Origin

- **Brainstorm document:** [docs/brainstorms/2026-02-26-worker-remittance-system-brainstorm.md](docs/brainstorms/2026-02-26-worker-remittance-system-brainstorm.md) — Key decisions carried forward: adjustment model (tied to WorkLogs), simple remittance statuses, delta-based settlement at WorkLog level, comprehensive seed data.

### Internal References

- Existing model patterns: `backend/app/models.py`
- Route patterns: `backend/app/api/routes/items/views.py`, `backend/app/api/routes/items/service.py`
- Dependencies: `backend/app/api/deps.py`
- Router registration: `backend/app/api/main.py`
- Migration setup: `backend/app/alembic/env.py`
- Seed data: `backend/app/initial_data.py`, `backend/app/core/db.py`
- Coding standards: `backend/AGENTS.md` (MANDATORY)
