# Worklog Payment API Contract

This frontend implementation uses a mock client in `src/lib/worklogs-api.ts`. The following API contract is the expected backend interface for production integration.

## 1) List worklogs by date range

- Method: `POST`
- URL: `https://api.company.com/api/v1/worklogs/search`

Request:

```json
{
  "date_from": "2026-02-01T00:00:00.000Z",
  "date_to": "2026-02-28T23:59:59.000Z"
}
```

Response:

```json
{
  "data": [
    {
      "id": "wl_1001",
      "task_id": "task_001",
      "task_name": "Landing page redesign",
      "freelancer_id": "fr_001",
      "freelancer_name": "Avery Brooks",
      "period_start": "2026-02-01T00:00:00.000Z",
      "period_end": "2026-02-07T23:59:59.000Z",
      "currency": "USD",
      "total_hours": 18,
      "total_amount": 1260,
      "status": "READY",
      "entries": []
    }
  ],
  "count": 1
}
```

## 2) Get worklog detail with time entries

- Method: `GET`
- URL: `https://api.company.com/api/v1/worklogs/{worklog_id}`

Response:

```json
{
  "data": {
    "id": "wl_1001",
    "task_id": "task_001",
    "task_name": "Landing page redesign",
    "freelancer_id": "fr_001",
    "freelancer_name": "Avery Brooks",
    "period_start": "2026-02-01T00:00:00.000Z",
    "period_end": "2026-02-07T23:59:59.000Z",
    "currency": "USD",
    "total_hours": 18,
    "total_amount": 1260,
    "status": "READY",
    "entries": [
      {
        "id": "te_10011",
        "started_at": "2026-02-02T09:00:00.000Z",
        "ended_at": "2026-02-02T14:00:00.000Z",
        "hours": 5,
        "rate_per_hour": 70,
        "amount": 350,
        "note": "Hero section iterations"
      }
    ]
  }
}
```

## 3) Build payment review summary

- Method: `POST`
- URL: `https://api.company.com/api/v1/payments/review`

Request:

```json
{
  "date_from": "2026-02-01T00:00:00.000Z",
  "date_to": "2026-02-28T23:59:59.000Z",
  "selected_worklog_ids": ["wl_1001", "wl_1002"],
  "excluded_worklog_ids": ["wl_1002"],
  "excluded_freelancer_ids": ["fr_003"]
}
```

Response:

```json
{
  "data": {
    "currency": "USD",
    "payable_count": 1,
    "excluded_count": 1,
    "total_payable_amount": 1260,
    "items": [
      {
        "worklog_id": "wl_1001",
        "task_name": "Landing page redesign",
        "freelancer_id": "fr_001",
        "freelancer_name": "Avery Brooks",
        "amount": 1260,
        "excluded_reason": "NONE"
      },
      {
        "worklog_id": "wl_1002",
        "task_name": "Checkout flow upgrade",
        "freelancer_id": "fr_002",
        "freelancer_name": "Noah Kim",
        "amount": 1980,
        "excluded_reason": "WORKLOG"
      }
    ]
  }
}
```

## 4) Confirm payment batch

- Method: `POST`
- URL: `https://api.company.com/api/v1/payments/confirm`

Request:

```json
{
  "date_from": "2026-02-01T00:00:00.000Z",
  "date_to": "2026-02-28T23:59:59.000Z",
  "selected_worklog_ids": ["wl_1001", "wl_1002"],
  "excluded_worklog_ids": ["wl_1002"],
  "excluded_freelancer_ids": ["fr_003"],
  "confirmed_by": "current_admin_user"
}
```

Response:

```json
{
  "data": {
    "batch_id": "pay_123456",
    "status": "CONFIRMED",
    "paid_worklog_ids": ["wl_1001"],
    "total_paid_amount": 1260,
    "currency": "USD",
    "confirmed_at": "2026-03-06T11:30:00.000Z"
  }
}
```
