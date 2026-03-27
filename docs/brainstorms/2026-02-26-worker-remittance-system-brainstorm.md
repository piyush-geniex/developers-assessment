# Brainstorm: Worker Remittance System

**Date:** 2026-02-26
**Status:** Complete

## What We're Building

A backend feature for compensating independent workers based on time reported against tasks. The system must:

1. Track work via **WorkLogs** (containers of time segments per task per user)
2. Perform monthly **settlement runs** that calculate total owed and issue a single **Remittance** (payout) per user
3. Handle **retroactive adjustments** — deductions/credits applied to both settled and unsettled work
4. Handle **failed/cancelled payouts** — remittances that don't complete must not lose data

### Two Required Endpoints

- `POST /api/v1/remittances/generate` — Generate remittances for all users based on eligible work
- `GET /api/v1/worklogs/` — List all worklogs with filtering by remittance status (REMITTED/UNREMITTED) and amount info

### Required Deliverables

- DBML schema diagram (`schema.dbml`)
- Sample API responses (`sample-responses.json`)

## Why This Approach

### Domain Model (5 entities)

| Entity | Purpose |
|--------|---------|
| **WorkLog** | Container for all work done by a user on a task. Has a hourly rate. |
| **TimeSegment** | Individual recorded time entry within a WorkLog (start/end times). |
| **Adjustment** | Deduction or credit applied to a specific WorkLog (disputes, quality issues). |
| **Remittance** | A single payout attempt for a user covering a settlement period. Has status lifecycle. |
| **RemittanceLineItem** | Junction table linking a Remittance to WorkLogs, recording the amount settled per WorkLog at that point in time. |

### Adjustment Model: Records linked to WorkLogs

- Each adjustment is a separate record tied to a specific WorkLog
- WorkLog effective amount = `sum(time_segments duration * hourly_rate) - sum(adjustments)`
- Full traceability: every deduction has a reason and is linked to specific work
- Simple to query and audit

### Remittance Lifecycle: Simple statuses

```
PENDING → COMPLETED (payout succeeded)
PENDING → FAILED (payout attempt failed)
PENDING → CANCELLED (manually cancelled)
```

- Only COMPLETED remittances count as "settled"
- FAILED/CANCELLED remittances: their associated WorkLog amounts become eligible for the next settlement
- No reversal records needed — status is sufficient for this scope

### Settlement Granularity: WorkLog level

- Track remitted amounts per WorkLog via RemittanceLineItem
- Settlement algorithm per user:
  1. For each WorkLog, compute current total: `sum(segments) * rate - sum(adjustments)`
  2. Subtract amount already successfully remitted (sum of RemittanceLineItems from COMPLETED remittances)
  3. The delta is what's owed
  4. If delta > 0, create a new Remittance with line items

### Seed Data Strategy

Include comprehensive seed data covering:
- Multiple users with different WorkLog states
- WorkLogs with multiple time segments
- WorkLogs with adjustments (deductions)
- A completed remittance (to show retroactive adjustment scenario)
- A failed remittance (to show retry scenario)
- Unremitted WorkLogs (new work not yet settled)

## Key Decisions

1. **Adjustments are tied to WorkLogs** — not free-floating user-level entries. This keeps traceability simple.
2. **Simple status lifecycle for Remittances** — PENDING/COMPLETED/FAILED/CANCELLED. No reversal records.
3. **Settlement tracks at WorkLog level** — RemittanceLineItem records how much was settled per WorkLog per Remittance.
4. **Delta-based settlement** — Each run calculates `current_total - already_remitted` to handle retroactive changes naturally.
5. **Follow existing codebase patterns** — Domain-based folders, SQLModel models, service layer, sync routes (no async).
6. **Meaningful seed data** — Demonstrates all edge cases for sample API responses.

## Schema Overview

```
User (existing) ─┐
                  │ 1:N
                  ▼
              WorkLog ──┐
              │         │ 1:N
              │ 1:N     ▼
              │     TimeSegment
              │
              │ 1:N
              ▼
          Adjustment

User ─── 1:N ──→ Remittance ─── 1:N ──→ RemittanceLineItem ──→ WorkLog
```

## Open Questions

None — all key decisions resolved.
