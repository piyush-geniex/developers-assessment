export type Freelancer = {
  id: string
  full_name: string
  email: string
  hourly_rate: number
}

export type Task = {
  id: string
  title: string
}

export type Worklog = {
  id: string
  task_id: string
  freelancer_id: string
  period_start_at: string // UTC ISO timestamp
  period_end_at: string // UTC ISO timestamp
  created_at: string // UTC ISO timestamp
}

export type TimeEntry = {
  id: string
  worklog_id: string
  started_at: string // UTC ISO timestamp
  ended_at: string // UTC ISO timestamp
  hours: number
  created_at: string // UTC ISO timestamp
}

export type PaymentDashboardMockData = {
  freelancers: Freelancer[]
  tasks: Task[]
  worklogs: Worklog[]
  time_entries: TimeEntry[]
}

// NOTE: This is frontend-only mock JSON data. No backend calls are made.
export const paymentDashboardMockData: PaymentDashboardMockData = {
  freelancers: [
    {
      id: "freelancer_ava_chen",
      full_name: "Ava Chen",
      email: "ava.chen@example.com",
      hourly_rate: 90,
    },
    {
      id: "freelancer_noah_patel",
      full_name: "Noah Patel",
      email: "noah.patel@example.com",
      hourly_rate: 110,
    },
    {
      id: "freelancer_sophia_garcia",
      full_name: "Sophia Garcia",
      email: "sophia.garcia@example.com",
      hourly_rate: 100,
    },
  ],
  tasks: [
    { id: "task_frontend_revamp", title: "Frontend Revamp" },
    { id: "task_backend_integration", title: "Backend Integration" },
    { id: "task_qa_testing", title: "QA & Testing" },
  ],
  worklogs: [
    {
      id: "worklog_1001",
      task_id: "task_frontend_revamp",
      freelancer_id: "freelancer_ava_chen",
      period_start_at: "2026-03-01T00:00:00.000Z",
      period_end_at: "2026-03-14T23:59:59.000Z",
      created_at: "2026-03-15T09:22:10.000Z",
    },
    {
      id: "worklog_1002",
      task_id: "task_frontend_revamp",
      freelancer_id: "freelancer_noah_patel",
      period_start_at: "2026-03-01T00:00:00.000Z",
      period_end_at: "2026-03-14T23:59:59.000Z",
      created_at: "2026-03-15T10:05:41.000Z",
    },
    {
      id: "worklog_2001",
      task_id: "task_backend_integration",
      freelancer_id: "freelancer_ava_chen",
      period_start_at: "2026-03-05T00:00:00.000Z",
      period_end_at: "2026-03-18T23:59:59.000Z",
      created_at: "2026-03-19T15:44:02.000Z",
    },
    {
      id: "worklog_2002",
      task_id: "task_backend_integration",
      freelancer_id: "freelancer_sophia_garcia",
      period_start_at: "2026-03-05T00:00:00.000Z",
      period_end_at: "2026-03-18T23:59:59.000Z",
      created_at: "2026-03-19T16:10:12.000Z",
    },
    {
      id: "worklog_3001",
      task_id: "task_qa_testing",
      freelancer_id: "freelancer_noah_patel",
      period_start_at: "2026-03-10T00:00:00.000Z",
      period_end_at: "2026-03-21T23:59:59.000Z",
      created_at: "2026-03-22T11:18:55.000Z",
    },
    {
      id: "worklog_3002",
      task_id: "task_qa_testing",
      freelancer_id: "freelancer_ava_chen",
      period_start_at: "2026-02-10T00:00:00.000Z",
      period_end_at: "2026-02-20T23:59:59.000Z",
      created_at: "2026-02-21T09:05:33.000Z",
    },
    // worklog_4001..4010 (additional mock cycles)
    {
      id: "worklog_4001",
      task_id: "task_frontend_revamp",
      freelancer_id: "freelancer_ava_chen",
      period_start_at: "2026-03-15T00:00:00.000Z",
      period_end_at: "2026-03-21T23:59:59.000Z",
      created_at: "2026-03-22T09:10:00.000Z",
    },
    {
      id: "worklog_4002",
      task_id: "task_frontend_revamp",
      freelancer_id: "freelancer_noah_patel",
      period_start_at: "2026-03-16T00:00:00.000Z",
      period_end_at: "2026-03-29T23:59:59.000Z",
      created_at: "2026-03-30T10:05:00.000Z",
    },
    {
      id: "worklog_4003",
      task_id: "task_frontend_revamp",
      freelancer_id: "freelancer_sophia_garcia",
      period_start_at: "2026-03-08T00:00:00.000Z",
      period_end_at: "2026-03-21T23:59:59.000Z",
      created_at: "2026-03-22T12:30:00.000Z",
    },
    {
      id: "worklog_4004",
      task_id: "task_backend_integration",
      freelancer_id: "freelancer_ava_chen",
      period_start_at: "2026-03-18T00:00:00.000Z",
      period_end_at: "2026-03-31T23:59:59.000Z",
      created_at: "2026-04-02T15:00:00.000Z",
    },
    {
      id: "worklog_4005",
      task_id: "task_backend_integration",
      freelancer_id: "freelancer_noah_patel",
      period_start_at: "2026-03-12T00:00:00.000Z",
      period_end_at: "2026-03-25T23:59:59.000Z",
      created_at: "2026-03-26T09:20:00.000Z",
    },
    {
      id: "worklog_4006",
      task_id: "task_backend_integration",
      freelancer_id: "freelancer_sophia_garcia",
      period_start_at: "2026-03-01T00:00:00.000Z",
      period_end_at: "2026-03-14T23:59:59.000Z",
      created_at: "2026-03-15T11:45:00.000Z",
    },
    {
      id: "worklog_4007",
      task_id: "task_qa_testing",
      freelancer_id: "freelancer_noah_patel",
      period_start_at: "2026-03-19T00:00:00.000Z",
      period_end_at: "2026-04-01T23:59:59.000Z",
      created_at: "2026-04-02T09:40:00.000Z",
    },
    {
      id: "worklog_4008",
      task_id: "task_qa_testing",
      freelancer_id: "freelancer_ava_chen",
      period_start_at: "2026-03-07T00:00:00.000Z",
      period_end_at: "2026-03-20T23:59:59.000Z",
      created_at: "2026-03-21T16:20:00.000Z",
    },
    {
      id: "worklog_4009",
      task_id: "task_qa_testing",
      freelancer_id: "freelancer_noah_patel",
      period_start_at: "2026-02-25T00:00:00.000Z",
      period_end_at: "2026-03-10T23:59:59.000Z",
      created_at: "2026-03-11T13:05:00.000Z",
    },
    {
      id: "worklog_4010",
      task_id: "task_frontend_revamp",
      freelancer_id: "freelancer_sophia_garcia",
      period_start_at: "2026-03-22T00:00:00.000Z",
      period_end_at: "2026-04-04T23:59:59.000Z",
      created_at: "2026-04-05T08:25:00.000Z",
    },
  ],
  time_entries: [
    // worklog_1001 (Ava / Frontend Revamp)
    {
      id: "entry_1001_1",
      worklog_id: "worklog_1001",
      started_at: "2026-03-02T09:00:00.000Z",
      ended_at: "2026-03-02T11:30:00.000Z",
      hours: 2.5,
      created_at: "2026-03-02T12:00:00.000Z",
    },
    {
      id: "entry_1001_2",
      worklog_id: "worklog_1001",
      started_at: "2026-03-04T13:00:00.000Z",
      ended_at: "2026-03-04T17:00:00.000Z",
      hours: 4,
      created_at: "2026-03-04T17:10:00.000Z",
    },
    {
      id: "entry_1001_3",
      worklog_id: "worklog_1001",
      started_at: "2026-03-10T10:00:00.000Z",
      ended_at: "2026-03-10T13:00:00.000Z",
      hours: 3,
      created_at: "2026-03-10T13:15:00.000Z",
    },

    // worklog_1002 (Noah / Frontend Revamp)
    {
      id: "entry_1002_1",
      worklog_id: "worklog_1002",
      started_at: "2026-03-03T09:30:00.000Z",
      ended_at: "2026-03-03T12:00:00.000Z",
      hours: 2.5,
      created_at: "2026-03-03T12:15:00.000Z",
    },
    {
      id: "entry_1002_2",
      worklog_id: "worklog_1002",
      started_at: "2026-03-07T14:00:00.000Z",
      ended_at: "2026-03-07T18:00:00.000Z",
      hours: 4,
      created_at: "2026-03-07T18:05:00.000Z",
    },

    // worklog_2001 (Ava / Backend Integration)
    {
      id: "entry_2001_1",
      worklog_id: "worklog_2001",
      started_at: "2026-03-06T10:00:00.000Z",
      ended_at: "2026-03-06T15:00:00.000Z",
      hours: 5,
      created_at: "2026-03-06T15:10:00.000Z",
    },
    {
      id: "entry_2001_2",
      worklog_id: "worklog_2001",
      started_at: "2026-03-12T09:00:00.000Z",
      ended_at: "2026-03-12T11:00:00.000Z",
      hours: 2,
      created_at: "2026-03-12T11:05:00.000Z",
    },

    // worklog_2002 (Sophia / Backend Integration)
    {
      id: "entry_2002_1",
      worklog_id: "worklog_2002",
      started_at: "2026-03-08T13:00:00.000Z",
      ended_at: "2026-03-08T16:00:00.000Z",
      hours: 3,
      created_at: "2026-03-08T16:20:00.000Z",
    },
    {
      id: "entry_2002_2",
      worklog_id: "worklog_2002",
      started_at: "2026-03-17T09:00:00.000Z",
      ended_at: "2026-03-17T12:30:00.000Z",
      hours: 3.5,
      created_at: "2026-03-17T12:45:00.000Z",
    },

    // worklog_3001 (Noah / QA & Testing)
    {
      id: "entry_3001_1",
      worklog_id: "worklog_3001",
      started_at: "2026-03-11T10:00:00.000Z",
      ended_at: "2026-03-11T14:00:00.000Z",
      hours: 4,
      created_at: "2026-03-11T14:05:00.000Z",
    },
    {
      id: "entry_3001_2",
      worklog_id: "worklog_3001",
      started_at: "2026-03-20T09:30:00.000Z",
      ended_at: "2026-03-20T12:30:00.000Z",
      hours: 3,
      created_at: "2026-03-20T12:40:00.000Z",
    },

    // worklog_3002 (Ava / QA & Testing - previous cycle)
    {
      id: "entry_3002_1",
      worklog_id: "worklog_3002",
      started_at: "2026-02-12T10:00:00.000Z",
      ended_at: "2026-02-12T13:00:00.000Z",
      hours: 3,
      created_at: "2026-02-12T13:10:00.000Z",
    },
    {
      id: "entry_3002_2",
      worklog_id: "worklog_3002",
      started_at: "2026-02-18T09:00:00.000Z",
      ended_at: "2026-02-18T11:30:00.000Z",
      hours: 2.5,
      created_at: "2026-02-18T11:40:00.000Z",
    },
    // worklog_4001 (Ava / Frontend Revamp)
    {
      id: "entry_4001_1",
      worklog_id: "worklog_4001",
      started_at: "2026-03-16T09:00:00.000Z",
      ended_at: "2026-03-16T12:00:00.000Z",
      hours: 3,
      created_at: "2026-03-16T12:10:00.000Z",
    },
    {
      id: "entry_4001_2",
      worklog_id: "worklog_4001",
      started_at: "2026-03-18T13:00:00.000Z",
      ended_at: "2026-03-18T16:30:00.000Z",
      hours: 3.5,
      created_at: "2026-03-18T16:45:00.000Z",
    },
    // worklog_4002 (Noah / Frontend Revamp)
    {
      id: "entry_4002_1",
      worklog_id: "worklog_4002",
      started_at: "2026-03-17T10:00:00.000Z",
      ended_at: "2026-03-17T14:00:00.000Z",
      hours: 4,
      created_at: "2026-03-17T14:10:00.000Z",
    },
    {
      id: "entry_4002_2",
      worklog_id: "worklog_4002",
      started_at: "2026-03-22T09:30:00.000Z",
      ended_at: "2026-03-22T11:30:00.000Z",
      hours: 2,
      created_at: "2026-03-22T11:40:00.000Z",
    },
    // worklog_4003 (Sophia / Frontend Revamp)
    {
      id: "entry_4003_1",
      worklog_id: "worklog_4003",
      started_at: "2026-03-09T11:00:00.000Z",
      ended_at: "2026-03-09T14:00:00.000Z",
      hours: 3,
      created_at: "2026-03-09T14:15:00.000Z",
    },
    {
      id: "entry_4003_2",
      worklog_id: "worklog_4003",
      started_at: "2026-03-19T15:00:00.000Z",
      ended_at: "2026-03-19T18:00:00.000Z",
      hours: 3,
      created_at: "2026-03-19T18:05:00.000Z",
    },
    // worklog_4004 (Ava / Backend Integration)
    {
      id: "entry_4004_1",
      worklog_id: "worklog_4004",
      started_at: "2026-03-19T10:00:00.000Z",
      ended_at: "2026-03-19T15:00:00.000Z",
      hours: 5,
      created_at: "2026-03-19T15:10:00.000Z",
    },
    // worklog_4005 (Noah / Backend Integration)
    {
      id: "entry_4005_1",
      worklog_id: "worklog_4005",
      started_at: "2026-03-13T09:00:00.000Z",
      ended_at: "2026-03-13T12:30:00.000Z",
      hours: 3.5,
      created_at: "2026-03-13T12:40:00.000Z",
    },
    {
      id: "entry_4005_2",
      worklog_id: "worklog_4005",
      started_at: "2026-03-24T13:30:00.000Z",
      ended_at: "2026-03-24T16:30:00.000Z",
      hours: 3,
      created_at: "2026-03-24T16:40:00.000Z",
    },
    // worklog_4006 (Sophia / Backend Integration)
    {
      id: "entry_4006_1",
      worklog_id: "worklog_4006",
      started_at: "2026-03-02T10:30:00.000Z",
      ended_at: "2026-03-02T13:00:00.000Z",
      hours: 2.5,
      created_at: "2026-03-02T13:10:00.000Z",
    },
    {
      id: "entry_4006_2",
      worklog_id: "worklog_4006",
      started_at: "2026-03-10T09:00:00.000Z",
      ended_at: "2026-03-10T12:00:00.000Z",
      hours: 3,
      created_at: "2026-03-10T12:05:00.000Z",
    },
    // worklog_4007 (Noah / QA & Testing)
    {
      id: "entry_4007_1",
      worklog_id: "worklog_4007",
      started_at: "2026-03-20T10:00:00.000Z",
      ended_at: "2026-03-20T13:00:00.000Z",
      hours: 3,
      created_at: "2026-03-20T13:10:00.000Z",
    },
    {
      id: "entry_4007_2",
      worklog_id: "worklog_4007",
      started_at: "2026-03-28T14:00:00.000Z",
      ended_at: "2026-03-28T16:00:00.000Z",
      hours: 2,
      created_at: "2026-03-28T16:10:00.000Z",
    },
    // worklog_4008 (Ava / QA & Testing)
    {
      id: "entry_4008_1",
      worklog_id: "worklog_4008",
      started_at: "2026-03-08T09:30:00.000Z",
      ended_at: "2026-03-08T12:00:00.000Z",
      hours: 2.5,
      created_at: "2026-03-08T12:10:00.000Z",
    },
    {
      id: "entry_4008_2",
      worklog_id: "worklog_4008",
      started_at: "2026-03-18T10:00:00.000Z",
      ended_at: "2026-03-18T12:30:00.000Z",
      hours: 2.5,
      created_at: "2026-03-18T12:40:00.000Z",
    },
    // worklog_4009 (Noah / QA & Testing - previous cycle)
    {
      id: "entry_4009_1",
      worklog_id: "worklog_4009",
      started_at: "2026-02-26T11:00:00.000Z",
      ended_at: "2026-02-26T14:30:00.000Z",
      hours: 3.5,
      created_at: "2026-02-26T14:45:00.000Z",
    },
    // worklog_4010 (Sophia / Frontend Revamp - next cycle)
    {
      id: "entry_4010_1",
      worklog_id: "worklog_4010",
      started_at: "2026-03-23T09:00:00.000Z",
      ended_at: "2026-03-23T12:00:00.000Z",
      hours: 3,
      created_at: "2026-03-23T12:10:00.000Z",
    },
  ],
}

export function utcDatePart(utcIso: string) {
  // Input is already UTC ISO; we intentionally do not localize/format.
  return utcIso.slice(0, 10)
}
