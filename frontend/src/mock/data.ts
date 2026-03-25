export type CurrencyCode = "USD"

export type FreelancerRecord = {
  id: string
  full_name: string
  email: string
  hourly_rate_cents: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export type WorklogRecord = {
  id: string
  task_id: string
  task_name: string
  freelancer_id: string
  currency: CurrencyCode
  status: "unpaid" | "paid"
  created_at: string
  updated_at: string
}

export type TimeEntryRecord = {
  id: string
  worklog_id: string
  started_at: string
  ended_at: string
  minutes: number
  note: string
  created_at: string
  updated_at: string
}

export const freelancers: FreelancerRecord[] = [
  {
    id: "fr_1001",
    full_name: "Ava Johnson",
    email: "ava.johnson@example.com",
    hourly_rate_cents: 8500,
    is_active: true,
    created_at: "2026-01-10T09:00:00.000Z",
    updated_at: "2026-02-01T09:00:00.000Z",
  },
  {
    id: "fr_1002",
    full_name: "Noah Kim",
    email: "noah.kim@example.com",
    hourly_rate_cents: 7200,
    is_active: true,
    created_at: "2026-01-12T09:00:00.000Z",
    updated_at: "2026-02-08T09:00:00.000Z",
  },
  {
    id: "fr_1003",
    full_name: "Mia Patel",
    email: "mia.patel@example.com",
    hourly_rate_cents: 9500,
    is_active: true,
    created_at: "2026-01-15T09:00:00.000Z",
    updated_at: "2026-03-01T09:00:00.000Z",
  },
]

export const worklogs: WorklogRecord[] = [
  {
    id: "wl_2001",
    task_id: "task_301",
    task_name: "Landing page refresh",
    freelancer_id: "fr_1001",
    currency: "USD",
    status: "unpaid",
    created_at: "2026-03-01T10:00:00.000Z",
    updated_at: "2026-03-10T10:00:00.000Z",
  },
  {
    id: "wl_2002",
    task_id: "task_302",
    task_name: "Admin dashboard UI fixes",
    freelancer_id: "fr_1002",
    currency: "USD",
    status: "unpaid",
    created_at: "2026-03-05T10:00:00.000Z",
    updated_at: "2026-03-20T10:00:00.000Z",
  },
  {
    id: "wl_2003",
    task_id: "task_303",
    task_name: "Payments export CSV",
    freelancer_id: "fr_1003",
    currency: "USD",
    status: "unpaid",
    created_at: "2026-02-10T10:00:00.000Z",
    updated_at: "2026-03-18T10:00:00.000Z",
  },
  {
    id: "wl_2004",
    task_id: "task_304",
    task_name: "Bug bash and QA support",
    freelancer_id: "fr_1001",
    currency: "USD",
    status: "unpaid",
    created_at: "2026-03-12T10:00:00.000Z",
    updated_at: "2026-03-22T10:00:00.000Z",
  },
]

export const timeEntries: TimeEntryRecord[] = [
  {
    id: "te_5001",
    worklog_id: "wl_2001",
    started_at: "2026-03-02T14:00:00.000Z",
    ended_at: "2026-03-02T16:30:00.000Z",
    minutes: 150,
    note: "Hero section layout updates",
    created_at: "2026-03-02T16:31:00.000Z",
    updated_at: "2026-03-02T16:31:00.000Z",
  },
  {
    id: "te_5002",
    worklog_id: "wl_2001",
    started_at: "2026-03-04T13:00:00.000Z",
    ended_at: "2026-03-04T15:15:00.000Z",
    minutes: 135,
    note: "Typography + spacing tweaks",
    created_at: "2026-03-04T15:16:00.000Z",
    updated_at: "2026-03-04T15:16:00.000Z",
  },
  {
    id: "te_5003",
    worklog_id: "wl_2002",
    started_at: "2026-03-06T09:00:00.000Z",
    ended_at: "2026-03-06T12:00:00.000Z",
    minutes: 180,
    note: "Fix table alignment + spacing issues",
    created_at: "2026-03-06T12:01:00.000Z",
    updated_at: "2026-03-06T12:01:00.000Z",
  },
  {
    id: "te_5004",
    worklog_id: "wl_2002",
    started_at: "2026-03-11T10:00:00.000Z",
    ended_at: "2026-03-11T11:30:00.000Z",
    minutes: 90,
    note: "Audit keyboard navigation + focus states",
    created_at: "2026-03-11T11:31:00.000Z",
    updated_at: "2026-03-11T11:31:00.000Z",
  },
  {
    id: "te_5005",
    worklog_id: "wl_2003",
    started_at: "2026-02-12T15:00:00.000Z",
    ended_at: "2026-02-12T17:00:00.000Z",
    minutes: 120,
    note: "CSV schema draft + sample export",
    created_at: "2026-02-12T17:01:00.000Z",
    updated_at: "2026-02-12T17:01:00.000Z",
  },
  {
    id: "te_5006",
    worklog_id: "wl_2003",
    started_at: "2026-03-15T15:00:00.000Z",
    ended_at: "2026-03-15T18:30:00.000Z",
    minutes: 210,
    note: "Implement export + handle edge cases",
    created_at: "2026-03-15T18:31:00.000Z",
    updated_at: "2026-03-15T18:31:00.000Z",
  },
  {
    id: "te_5007",
    worklog_id: "wl_2004",
    started_at: "2026-03-13T08:00:00.000Z",
    ended_at: "2026-03-13T09:45:00.000Z",
    minutes: 105,
    note: "Triage bug reports + reproduction steps",
    created_at: "2026-03-13T09:46:00.000Z",
    updated_at: "2026-03-13T09:46:00.000Z",
  },
  {
    id: "te_5008",
    worklog_id: "wl_2004",
    started_at: "2026-03-19T08:00:00.000Z",
    ended_at: "2026-03-19T10:00:00.000Z",
    minutes: 120,
    note: "Regression verification + release notes support",
    created_at: "2026-03-19T10:01:00.000Z",
    updated_at: "2026-03-19T10:01:00.000Z",
  },
]

