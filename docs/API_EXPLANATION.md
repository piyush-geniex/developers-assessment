# Worker Remittance System - API Explanation

## Table of Contents

1. [System Overview](#system-overview)
2. [Database Schema](#database-schema)
3. [Seed Data Walkthrough](#seed-data-walkthrough)
4. [API Endpoints](#api-endpoints)
5. [Sample Responses Explained](#sample-responses-explained)
6. [Settlement Algorithm Deep Dive](#settlement-algorithm-deep-dive)
7. [Edge Cases and Financial Correctness](#edge-cases-and-financial-correctness)

---

## System Overview

The Worker Remittance System compensates independent workers based on time reported against tasks. The core flow is:

```
Worker logs time segments against tasks (WorkLogs)
         |
         v
System calculates effective amounts (gross - adjustments)
         |
         v
Settlement run generates Remittances (one per user)
         |
         v
Each Remittance contains line items linking back to settled WorkLogs
```

**Key design principle:** Historical financial data is not immutable. Time segments can be added after payment, adjustments can be retroactive, and settlement attempts can fail. The system must preserve financial correctness across all these scenarios.

---

## Database Schema

```
+----------+       +----------+       +--------------+
|   user   |1----*|  work_log |1----*| time_segment  |
+----------+       +----------+       +--------------+
     |                   |
     |                   |1----*+--------------+
     |                   |      |  adjustment  |
     |                   |      +--------------+
     |                   |
     |1----*+------------+----*1+------------------------+
     |      | remittance |      | remittance_line_item   |
     |      +------------+      +------------------------+
```

### Entity Relationships

| Entity | Description | Key Fields |
|--------|-------------|------------|
| **user** | Worker or admin | `id`, `email`, `is_superuser` |
| **work_log** | Container for all work on a task | `user_id`, `task_name`, `hourly_rate` |
| **time_segment** | A block of recorded hours | `work_log_id`, `start_time`, `end_time` |
| **adjustment** | Deduction or credit against a worklog | `work_log_id`, `amount`, `reason` |
| **remittance** | A single payout to a worker | `user_id`, `total_amount`, `status` |
| **remittance_line_item** | Links a remittance to the worklogs it settles | `remittance_id`, `work_log_id`, `amount` |

### Amount Calculation Formula

For any WorkLog, the effective amount is:

```
effective_amount = (sum of all time segment hours) * hourly_rate - (sum of all adjustments)
```

For example, a worklog with 2 segments of 3 hours each at $55/hr with a $30 adjustment:

```
gross   = (3 + 3) * 55 = $330
adjusted = $330 - $30  = $300
```

### Remittance Status Lifecycle

```
PENDING -----> COMPLETED   (payout succeeded)
    |
    +-------> FAILED       (payout attempt failed, work can be re-settled)
    |
    +-------> CANCELLED    (payout explicitly cancelled, work can be re-settled)
```

- **COMPLETED** and **PENDING**: Count as "already remitted" (prevents double payouts)
- **FAILED** and **CANCELLED**: Do NOT count (work becomes eligible for re-settlement)

---

## Seed Data Walkthrough

The system seeds 3 workers and 6 worklogs covering every edge case:

### Workers

| Worker | Email | User ID |
|--------|-------|---------|
| Alice | alice@example.com | `6ab0c008-6881-4b91-ad04-1f161cbc7074` |
| Bob | bob@example.com | `4d3e76bb-31ba-4c62-a9bb-ba911a5caba6` |
| Charlie | charlie@example.com | `acaba10b-91ea-4f89-9c67-482ee9762d9c` |

---

### Alice's WorkLogs

#### WL-1: "Frontend redesign" (Fully Remitted)

| Property | Value |
|----------|-------|
| Hourly Rate | $50/hr |
| Time Segments | 3 segments x 2 hours each = **6 hours** |
| Adjustments | None |
| Gross Amount | 6 hrs x $50 = **$300** |
| Effective Amount | **$300** |
| Remittance | COMPLETED for $300 |
| Status | **REMITTED** |

**What this tests:** A straightforward, fully-paid worklog. The COMPLETED remittance covers the full amount, so it shows as REMITTED.

#### WL-2: "API integration" (Unremitted, Has Adjustment)

| Property | Value |
|----------|-------|
| Hourly Rate | $55/hr |
| Time Segments | 2 segments x 3 hours each = **6 hours** |
| Adjustments | $30 deduction ("Quality review: minor code issues") |
| Gross Amount | 6 hrs x $55 = **$330** |
| Effective Amount | $330 - $30 = **$300** |
| Remittance | None |
| Status | **UNREMITTED** |

**What this tests:** A worklog with a quality adjustment that reduces the payout. No settlement has been run for this work yet, so it appears as UNREMITTED.

#### WL-3: "Bug fixes" (Unremitted, Post-Settlement Work)

| Property | Value |
|----------|-------|
| Hourly Rate | $50/hr |
| Time Segments | 1 segment x 4 hours = **4 hours** |
| Adjustments | None |
| Gross Amount | 4 hrs x $50 = **$200** |
| Effective Amount | **$200** |
| Remittance | None |
| Status | **UNREMITTED** |

**What this tests:** New work added after Alice's first settlement. This work has never been included in any remittance.

---

### Bob's WorkLogs

#### WL-4: "Database migration" (Remitted, Retroactive Adjustment)

| Property | Value |
|----------|-------|
| Hourly Rate | $60/hr |
| Time Segments | 2 segments x 5 hours each = **10 hours** |
| Adjustments | $100 retroactive deduction ("data integrity issues") |
| Gross Amount | 10 hrs x $60 = **$600** |
| Effective Amount | $600 - $100 = **$500** |
| Remittance | COMPLETED for $600 (paid before the adjustment) |
| Status | **REMITTED** |

**What this tests:** This is the most complex edge case. Bob was originally paid $600, but a $100 retroactive adjustment was applied after payment. The effective amount is now $500, but $600 was already paid. This means:

- The delta is: $500 (current) - $600 (already paid) = **-$100**
- A negative delta means the system **overpaid** Bob by $100
- The settlement algorithm skips negative deltas (does not create a "clawback" remittance)
- The worklog still shows as REMITTED because `remitted ($600) >= effective ($500)`

#### WL-5: "API documentation" (Unremitted, Failed Remittance)

| Property | Value |
|----------|-------|
| Hourly Rate | $45/hr |
| Time Segments | 1 segment x 6 hours = **6 hours** |
| Adjustments | None |
| Gross Amount | 6 hrs x $45 = **$270** |
| Effective Amount | **$270** |
| Remittance | FAILED for $270 |
| Status | **UNREMITTED** |

**What this tests:** A payout was attempted for this work but the remittance failed. Since FAILED remittances do not count as "already remitted," this worklog is still eligible for settlement. It appears as UNREMITTED and will be included in the next settlement run.

---

### Charlie's WorkLogs

#### WL-6: "Mobile app testing" (Never Remitted)

| Property | Value |
|----------|-------|
| Hourly Rate | $40/hr |
| Time Segments | 2 segments x 4 hours each = **8 hours** |
| Adjustments | None |
| Gross Amount | 8 hrs x $40 = **$320** |
| Effective Amount | **$320** |
| Remittance | None |
| Status | **UNREMITTED** |

**What this tests:** The simplest case. Charlie has done work that has never been part of any settlement run.

---

## API Endpoints

### Authentication

All endpoints require a Bearer token. Obtain one via:

```
POST /api/v1/login/access-token
Content-Type: application/x-www-form-urlencoded

username=admin@example.com&password=changethis
```

Response:
```json
{
    "access_token": "eyJhbGciOiJIUzI1NiIs...",
    "token_type": "bearer"
}
```

Use the token in subsequent requests:
```
Authorization: Bearer <access_token>
```

---

### Endpoint 1: `GET /api/v1/worklogs/`

Lists all worklogs with computed amount and remittance status.

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `remittanceStatus` | string | No | Filter by `REMITTED` or `UNREMITTED` |
| `skip` | int | No | Pagination offset (default: 0) |
| `limit` | int | No | Pagination limit (default: 100) |

**Access Control:**
- Superusers see all worklogs across all users
- Regular users see only their own worklogs

**How `amount` is calculated:**

For each worklog, the system:
1. Sums all time segment durations: `sum((end_time - start_time) for each segment)`
2. Multiplies by the hourly rate: `total_hours * hourly_rate = gross`
3. Subtracts all adjustments: `gross - sum(adjustments) = effective_amount`

**How `remittance_status` is determined:**

For each worklog, the system:
1. Finds all `remittance_line_item` rows referencing this worklog
2. Filters to only those belonging to COMPLETED or PENDING remittances
3. Sums their amounts = `total_remitted`
4. If `effective_amount > 0` AND `total_remitted >= effective_amount` --> **REMITTED**
5. Otherwise --> **UNREMITTED**

---

### Endpoint 2: `POST /api/v1/remittances/generate`

Generates remittances for all users with eligible (unsettled) work.

**Access Control:** Superusers only.

**Returns:** HTTP 201 with the list of newly created remittances.

**How the settlement algorithm works (step by step):**

```
For each user in the system:
  1. Fetch all of the user's worklogs
  2. For each worklog:
     a. Calculate the current effective amount (time * rate - adjustments)
     b. Calculate the total already-remitted amount (from COMPLETED + PENDING remittances)
     c. Compute the delta: effective_amount - already_remitted
     d. If delta > 0, this worklog has unsettled money owed
     e. If delta <= 0, skip (already fully paid or overpaid)
  3. If any worklogs have positive deltas:
     a. Create a new Remittance (status: PENDING) with total = sum of all deltas
     b. Create a RemittanceLineItem for each worklog with a positive delta
  4. If no positive deltas exist for this user, skip (nothing owed)
```

---

## Sample Responses Explained

Below is a step-by-step walkthrough of each response in `sample-responses.json`.

---

### Response 1: `list_all_worklogs`

**Request:** `GET /api/v1/worklogs/` (no filter)

**Response:** Returns all 6 worklogs across all 3 workers.

```json
{
    "data": [
        {
            "id": "d83453be-...",
            "user_id": "6ab0c008-...",
            "task_name": "Frontend redesign",
            "hourly_rate": 50.0,
            "description": "Redesign landing page",
            "created_at": "2026-01-12T19:16:47.668214",
            "amount": 300.0,
            "remittance_status": "REMITTED"
        }
    ],
    "count": 6
}
```

**Breakdown of each worklog's amount:**

| # | Task | Calculation | Amount | Status | Why |
|---|------|-------------|--------|--------|-----|
| 1 | Frontend redesign | 3 segs x 2 hrs x $50 | $300 | REMITTED | COMPLETED remittance covers $300 |
| 2 | API integration | 2 segs x 3 hrs x $55 - $30 adj | $300 | UNREMITTED | No remittance exists |
| 3 | Bug fixes | 1 seg x 4 hrs x $50 | $200 | UNREMITTED | No remittance exists |
| 4 | Database migration | 2 segs x 5 hrs x $60 - $100 adj | $500 | REMITTED | COMPLETED remittance was $600 >= $500 |
| 5 | API documentation | 1 seg x 6 hrs x $45 | $270 | UNREMITTED | Only a FAILED remittance (doesn't count) |
| 6 | Mobile app testing | 2 segs x 4 hrs x $40 | $320 | UNREMITTED | No remittance exists |

---

### Response 2: `list_worklogs_remitted`

**Request:** `GET /api/v1/worklogs/?remittanceStatus=REMITTED`

**Response:** Returns only the 2 worklogs that have been fully settled.

```json
{
    "data": [
        {
            "task_name": "Frontend redesign",
            "amount": 300.0,
            "remittance_status": "REMITTED"
        },
        {
            "task_name": "Database migration",
            "amount": 500.0,
            "remittance_status": "REMITTED"
        }
    ],
    "count": 2
}
```

**Why only these two?**

- **Frontend redesign** (Alice WL-1): Has a COMPLETED remittance for $300. Since $300 (remitted) >= $300 (effective), it's REMITTED.
- **Database migration** (Bob WL-4): Has a COMPLETED remittance for $600. Despite the retroactive $100 adjustment reducing the effective amount to $500, $600 (remitted) >= $500 (effective), so it's still REMITTED.

---

### Response 3: `list_worklogs_unremitted`

**Request:** `GET /api/v1/worklogs/?remittanceStatus=UNREMITTED`

**Response:** Returns the 4 worklogs that still have unsettled amounts.

```json
{
    "data": [
        {
            "task_name": "API integration",
            "amount": 300.0,
            "remittance_status": "UNREMITTED"
        },
        {
            "task_name": "Bug fixes",
            "amount": 200.0,
            "remittance_status": "UNREMITTED"
        },
        {
            "task_name": "API documentation",
            "amount": 270.0,
            "remittance_status": "UNREMITTED"
        },
        {
            "task_name": "Mobile app testing",
            "amount": 320.0,
            "remittance_status": "UNREMITTED"
        }
    ],
    "count": 4
}
```

**Why each is UNREMITTED:**

| Task | Owner | Amount | Reason |
|------|-------|--------|--------|
| API integration | Alice | $300 | Never settled |
| Bug fixes | Alice | $200 | Never settled (post-settlement work) |
| API documentation | Bob | $270 | FAILED remittance doesn't count |
| Mobile app testing | Charlie | $320 | Never settled |

---

### Response 4: `generate_remittances`

**Request:** `POST /api/v1/remittances/generate`

**Response:** Creates 3 new remittances (one per user with eligible work).

```json
{
    "data": [
        {
            "id": "a4c40558-...",
            "user_id": "6ab0c008-...",
            "total_amount": 500.0,
            "status": "PENDING",
            "period_start": null,
            "period_end": "2026-02-26T19:20:29.604544",
            "created_at": "2026-02-26T19:20:29.604544",
            "line_items": [
                {
                    "work_log_id": "bd552e89-...",
                    "amount": 300.0
                },
                {
                    "work_log_id": "32eda805-...",
                    "amount": 200.0
                }
            ]
        }
    ],
    "count": 3
}
```

**Step-by-step settlement for each user:**

#### Alice (user_id: `6ab0c008-...`) --> Remittance: $500

| WorkLog | Effective | Already Remitted | Delta | Settled? |
|---------|-----------|-----------------|-------|----------|
| WL-1: Frontend redesign | $300 | $300 (COMPLETED) | $0 | No (delta = 0) |
| WL-2: API integration | $300 | $0 | **+$300** | Yes |
| WL-3: Bug fixes | $200 | $0 | **+$200** | Yes |

Total remittance for Alice: $300 + $200 = **$500**

Line items:
- WL-2 "API integration" for $300
- WL-3 "Bug fixes" for $200

#### Bob (user_id: `4d3e76bb-...`) --> Remittance: $270

| WorkLog | Effective | Already Remitted | Delta | Settled? |
|---------|-----------|-----------------|-------|----------|
| WL-4: Database migration | $500 | $600 (COMPLETED) | -$100 | No (overpaid, negative delta) |
| WL-5: API documentation | $270 | $0 (FAILED doesn't count) | **+$270** | Yes |

Total remittance for Bob: $270

Line items:
- WL-5 "API documentation" for $270

**Note on WL-4:** Bob was paid $600 for work that's now worth $500 (due to the retroactive $100 adjustment). The delta is negative (-$100), meaning the system overpaid. The algorithm skips negative deltas -- it does not automatically create clawback remittances.

**Note on WL-5:** Even though a previous remittance attempt was made for $270, it had a status of FAILED. Failed remittances are excluded from the "already remitted" calculation, so this worklog is treated as having $0 remitted and gets re-settled.

#### Charlie (user_id: `acaba10b-...`) --> Remittance: $320

| WorkLog | Effective | Already Remitted | Delta | Settled? |
|---------|-----------|-----------------|-------|----------|
| WL-6: Mobile app testing | $320 | $0 | **+$320** | Yes |

Total remittance for Charlie: $320

Line items:
- WL-6 "Mobile app testing" for $320

#### Who is NOT included?

The admin superuser (`admin@example.com`) has no worklogs, so no remittance is generated for them.

---

## Settlement Algorithm Deep Dive

### The Delta-Based Approach

Traditional settlement would simply mark worklogs as "paid" and skip them in future runs. However, because adjustments can be retroactive and time segments can be added after payment, we use a **delta-based** approach:

```
delta = current_effective_amount - total_already_remitted
```

This formula naturally handles every scenario:

| Scenario | Effective | Remitted | Delta | Action |
|----------|-----------|----------|-------|--------|
| Never paid | $300 | $0 | +$300 | Settle $300 |
| Fully paid | $300 | $300 | $0 | Skip |
| Partially paid | $500 | $200 | +$300 | Settle remaining $300 |
| Overpaid (retroactive adj.) | $500 | $600 | -$100 | Skip (no clawback) |
| Failed payment | $270 | $0 | +$270 | Re-settle $270 |
| New work added after payment | $500 | $300 | +$200 | Settle new $200 |

### Idempotency

After a successful settlement run, calling the generate endpoint again returns an empty result:

```json
{
    "data": [],
    "count": 0
}
```

This is because newly created PENDING remittances immediately count as "already remitted." The delta for all worklogs becomes 0 or negative, so there's nothing new to settle.

### Why PENDING Counts as Remitted

If PENDING remittances were not counted, running generate twice would create **duplicate payouts**:

1. First call: Creates PENDING remittance for Alice ($500)
2. Second call: PENDING not counted --> delta still $500 --> creates another $500 remittance

By counting PENDING as remitted, the second call correctly computes delta = 0 and skips.

---

## Edge Cases and Financial Correctness

### 1. Retroactive Adjustments on Already-Settled Work

**Scenario:** Bob's WL-4 was settled for $600, then a $100 retroactive adjustment is applied.

**How the system handles it:**
- Effective amount drops from $600 to $500
- Delta = $500 - $600 = -$100
- Negative delta is skipped (no automatic clawback)
- The worklog still shows as REMITTED ($600 >= $500)

**Why no clawback?** Automatic clawbacks in a financial system require human oversight and approval. The system records the discrepancy and lets an administrator decide how to handle it.

### 2. Failed Payment Attempts

**Scenario:** Bob's WL-5 had a FAILED remittance for $270.

**How the system handles it:**
- FAILED remittances are excluded from the "already remitted" calculation
- The worklog shows as UNREMITTED
- The next settlement run re-generates a new PENDING remittance for $270

### 3. Post-Settlement Work

**Scenario:** Alice's WL-3 was created after her first settlement (WL-1).

**How the system handles it:**
- WL-3 has $0 already remitted
- Delta = $200 - $0 = $200
- Included in Alice's next remittance alongside WL-2

### 4. Adjustments Reducing Amount Below Settled Amount

**Scenario:** A worklog was settled for $600, but adjustments reduce the effective amount to $500.

**How the system handles it:**
- The delta is negative (-$100)
- The system skips it during settlement (no negative line items)
- The worklog remains marked as REMITTED
- This preserves the audit trail of what was actually paid

### 5. Multiple Settlement Runs

**Scenario:** The generate endpoint is called multiple times.

**How the system handles it:**
- First call: Creates PENDING remittances for all eligible work
- Second call: Returns empty (all deltas are now 0 or negative)
- Third call: Still empty (idempotent)

### 6. Mixed Remittance Statuses Per User

**Scenario:** Bob has both COMPLETED and FAILED remittances.

**How the system handles it:**
- COMPLETED remittance (WL-4, $600): Counted in "already remitted"
- FAILED remittance (WL-5, $270): NOT counted
- Settlement correctly re-settles WL-5 while recognizing WL-4 is overpaid

---

## Summary

| Endpoint | Method | Path | Auth | Description |
|----------|--------|------|------|-------------|
| List WorkLogs | GET | `/api/v1/worklogs/` | All users | List worklogs with amounts and remittance status |
| Generate Remittances | POST | `/api/v1/remittances/generate` | Superuser only | Run settlement for all users |

The system achieves financial correctness through:

1. **Delta-based settlement** -- always compares current effective amount vs. what's been paid
2. **Status-aware remittance counting** -- COMPLETED and PENDING count; FAILED and CANCELLED don't
3. **Idempotent generation** -- running settlement multiple times never creates duplicates
4. **No automatic clawbacks** -- overpayments are recorded but not auto-reversed
5. **Full audit trail** -- every remittance and line item is preserved, even failed ones
