# WorkLog Settlement System - Implementation Documentation

## Overview

This implementation provides a financially correct settlement system for compensating independent workers based on reported time. The system handles the complex realities of:

1. **Work evolution after payment** - Additional time segments can be recorded against previously settled work
2. **Retroactive adjustments** - Quality issues or disputes may result in deductions applied to past or future work
3. **Settlement uncertainty** - Payout attempts may fail or be cancelled without invalidating the underlying settlement

## Architecture

### Key Design Principles

1. **Immutability**: Time segments are immutable after creation. Corrections use Adjustment records instead of modifying existing data.

2. **Audit Trail**: Every financial calculation is preserved through junction tables linking Settlements to WorkLogs and Adjustments.

3. **Separation of Concerns**: 
   - **Settlement** = Calculation of what is owed
   - **Remittance** = Actual payout attempt (can fail)

4. **Adjustment Scoping**: Adjustments can target past, future, or all periods for flexible correction handling.

## Database Schema

See `schema.dbml` for the complete DBML diagram.

### Core Tables

| Table | Purpose |
|-------|---------|
| `workers` | Workers who report time and receive payments |
| `worklogs` | Container for all work on a specific task |
| `time_segments` | Individual time entries within a worklog |
| `adjustments` | Retroactive corrections (deductions or bonuses) |
| `settlements` | Point-in-time calculation of amounts owed |
| `settlement_worklogs` | Junction: which worklogs in each settlement |
| `settlement_adjustments` | Junction: which adjustments applied to each settlement |
| `remittances` | Actual payout attempts |

### Key Relationships

```
workers (1) ──→ (N) worklogs
workers (1) ──→ (N) adjustments
workers (1) ──→ (N) remittances
workers (1) ──→ (N) settlements

worklogs (1) ──→ (N) time_segments
worklogs (N) ──↔── (N) settlements [via settlement_worklogs]

adjustments (N) ──↔── (N) settlements [via settlement_adjustments]

settlements (1) ──→ (0..1) remittances [unique, restrict delete]
```

## API Endpoints

### 1. Generate Remittances for All Users

```http
POST /api/v1/settlement/generate-remittances-for-all-users
```

**Description**: Generates remittances for all workers based on eligible work in the specified period.

**Query Parameters**:
- `period_start` (optional, date): Start of settlement period. Defaults to first of current month.
- `period_end` (optional, date): End of settlement period. Defaults to today.

**Process**:
1. Identifies all active workers
2. For each worker, finds unsettled worklogs in the period
3. Calculates total hours and gross amount (hours × rate)
4. Applies eligible adjustments based on scope
5. Creates a Settlement record
6. Creates a Remittance record for the settlement
7. Links worklogs and adjustments to the settlement

**Sample Response**:
```json
{
  "results": [
    {
      "worker_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      "worker_name": "John Doe",
      "settlement_id": "11111111-2222-3333-4444-555555555555",
      "remittance_id": "66666666-7777-8888-9999-aaaaaaaaaaaa",
      "status": "Remittance generated successfully",
      "amount": "1250.00"
    }
  ],
  "total_generated": 1,
  "total_amount": "1250.00",
  "message": "Generated 1 remittances totaling $1250.00"
}
```

### 2. List All WorkLogs

```http
GET /api/v1/settlement/list-all-worklogs?remittanceStatus=UNREMITTED&skip=0&limit=100
```

**Description**: Lists all worklogs with optional filtering by remittance status.

**Query Parameters**:
- `remittanceStatus` (optional): Filter by remittance status
  - `REMITTED`: Only worklogs with completed payouts
  - `UNREMITTED`: Only worklogs without completed payouts
- `skip` (optional, int): Number of records to skip (default: 0)
- `limit` (optional, int): Maximum records to return (default: 100, max: 1000)

**Response Fields**:
- `id`: WorkLog UUID
- `worker_id`: Worker UUID
- `task_id`: External task identifier
- `task_description`: Description of work performed
- `period_start`: Start of work period
- `period_end`: End of work period
- `total_hours`: Sum of all time segments
- `calculated_amount`: Hours × worker's hourly rate
- `remittance_status`: Current remittance status (if settled)
- `created_at`: Creation timestamp

**Sample Response**:
```json
{
  "data": [
    {
      "id": "worklog-0001-0001-0001-000000000001",
      "worker_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      "task_id": "TASK-2026-001",
      "task_description": "Implement user authentication system",
      "period_start": "2026-03-01",
      "period_end": "2026-03-07",
      "total_hours": "40.00",
      "calculated_amount": "2000.00",
      "remittance_status": "PENDING",
      "created_at": "2026-03-01T09:00:00Z"
    }
  ],
  "count": 1
}
```

### 3. Seed Demo Data (Local Only)

```http
POST /api/v1/settlement/seed-demo-data
```

**Description**: Seeds the database with demo data for testing. Only available in local environment.

**Response**:
```json
{
  "message": "Demo data seeded successfully"
}
```

## Financial Correctness

### Handling Retroactive Changes

The system preserves financial correctness through several mechanisms:

1. **Adjustment Scoping**:
   - `PAST_ONLY`: Apply to already-settled periods (creates receivable)
   - `FUTURE_ONLY`: Apply to future settlements only
   - `ALL`: Apply to both past and future

2. **Settlement Immutability**: Once confirmed, settlements cannot be modified. Corrections require new adjustment records.

3. **Remittance Independence**: If a remittance fails, the settlement remains valid and can be retried.

### Example Scenarios

#### Scenario 1: Additional Time After Settlement

```
1. Worker reports 40 hours → Settlement created → Remittance completed
2. Worker reports 5 more hours for same period
3. Next settlement run includes the 5 hours (worklog not yet settled)
```

#### Scenario 2: Retroactive Deduction

```
1. Worker paid for 40 hours in February
2. In March, quality issue discovered for February work
3. Create Adjustment with scope=PAST_ONLY, amount=100
4. System creates receivable; worker owes $100
5. Next settlement applies the adjustment
```

#### Scenario 3: Failed Payment

```
1. Settlement calculated: $1000
2. Remittance created, status=PENDING
3. Payment processor fails
4. Remittance status=FAILED, failure_reason="Insufficient funds"
5. Settlement status reverts to CONFIRMED
6. Next run can retry with new Remittance
```

## Testing

### Running Tests

```bash
# Start all services
docker compose up

# Seed demo data (via API)
curl -X POST http://localhost:8000/api/v1/settlement/seed-demo-data

# List worklogs
curl http://localhost:8000/api/v1/settlement/list-all-worklogs

# Generate remittances
curl -X POST "http://localhost:8000/api/v1/settlement/generate-remittances-for-all-users?period_start=2026-03-01&period_end=2026-03-02"
```

### Using the API Documentation

Visit `http://localhost:8000/docs` for interactive API documentation with:
- Request/response schemas
- Try-it-out functionality
- Authentication support

## Files Structure

```
backend/app/
├── models_settlement.py          # SQLModel models for settlement system
├── api/
│   ├── routes/
│   │   └── settlement/
│   │       ├── __init__.py
│   │       ├── service.py        # Business logic
│   │       ├── views.py          # API endpoints
│   │       └── test_service.py   # Demo data seeding
├── alembic/
│   └── versions/
│       └── f384f8d2e5a1_add_settlement_system_models.py  # Migration

Root directory:
├── schema.dbml                   # Database schema diagram
└── sample-responses.json         # Sample API responses
```

## Migration

To apply the database migration:

```bash
# The migration is automatically applied when running:
docker compose up

# Or manually:
cd backend
alembic upgrade head
```

## Conclusion

This implementation provides a robust, financially correct settlement system that:

- ✅ Handles work evolution after payment
- ✅ Supports retroactive adjustments
- ✅ Manages failed/cancelled payouts gracefully
- ✅ Maintains complete audit trail
- ✅ Provides clear API for integration

The design prioritizes data integrity and auditability over simplicity, ensuring accurate financial tracking over time.
