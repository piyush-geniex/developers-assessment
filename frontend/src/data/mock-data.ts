/**
 * Mock Data Layer — simulates REST API responses.
 *
 * In a real app these would come from endpoints like:
 *   GET /api/v1/freelancers
 *   GET /api/v1/worklogs
 *   GET /api/v1/worklogs/:id/time-entries
 *   GET /api/v1/payments/summary
 */

import type {
  Freelancer,
  Task,
  TimeEntry,
  Worklog,
  WorklogWithDetails,
} from "@/types/worklog"

// ─── GET /api/v1/freelancers ────────────────────────────────────────────────
export const freelancers: Freelancer[] = [
  {
    id: "fl_001",
    name: "Alice Johnson",
    email: "alice.johnson@freelance.io",
    hourlyRate: 75,
  },
  {
    id: "fl_002",
    name: "Bob Martinez",
    email: "bob.martinez@freelance.io",
    hourlyRate: 90,
  },
  {
    id: "fl_003",
    name: "Carol Chen",
    email: "carol.chen@freelance.io",
    hourlyRate: 110,
  },
  {
    id: "fl_004",
    name: "David Park",
    email: "david.park@freelance.io",
    hourlyRate: 85,
  },
  {
    id: "fl_005",
    name: "Eva Schmidt",
    email: "eva.schmidt@freelance.io",
    hourlyRate: 95,
  },
]

// ─── GET /api/v1/tasks ──────────────────────────────────────────────────────
export const tasks: Task[] = [
  {
    id: "task_001",
    title: "Landing Page Redesign",
    description: "Redesign the main landing page with new brand guidelines",
    projectName: "Website Revamp",
  },
  {
    id: "task_002",
    title: "API Integration",
    description: "Integrate third-party payment gateway API",
    projectName: "Payment System",
  },
  {
    id: "task_003",
    title: "Mobile App Bug Fixes",
    description: "Fix critical bugs reported in the last sprint",
    projectName: "Mobile App v2",
  },
  {
    id: "task_004",
    title: "Database Migration",
    description: "Migrate from PostgreSQL 14 to 16 with zero downtime",
    projectName: "Infrastructure",
  },
  {
    id: "task_005",
    title: "User Dashboard",
    description: "Build analytics dashboard for end users",
    projectName: "Website Revamp",
  },
  {
    id: "task_006",
    title: "CI/CD Pipeline Setup",
    description: "Set up GitHub Actions CI/CD for staging and production",
    projectName: "Infrastructure",
  },
  {
    id: "task_007",
    title: "Email Template System",
    description: "Create transactional email templates with MJML",
    projectName: "Notifications",
  },
  {
    id: "task_008",
    title: "Search Functionality",
    description: "Implement full-text search using Elasticsearch",
    projectName: "Website Revamp",
  },
]

// ─── GET /api/v1/worklogs ───────────────────────────────────────────────────
// Dates spread: Jan 2026, Feb 2026, Mar 2026 (current month)
export const worklogs: Worklog[] = [
  // ── January 2026 (older, already paid / rejected) ──
  {
    id: "wl_001",
    taskId: "task_003",
    freelancerId: "fl_003",
    status: "paid",
    createdAt: "2026-01-05T09:00:00Z",
    updatedAt: "2026-01-12T17:00:00Z",
  },
  {
    id: "wl_002",
    taskId: "task_007",
    freelancerId: "fl_001",
    status: "paid",
    createdAt: "2026-01-10T10:00:00Z",
    updatedAt: "2026-01-18T16:00:00Z",
  },
  {
    id: "wl_003",
    taskId: "task_003",
    freelancerId: "fl_005",
    status: "rejected",
    createdAt: "2026-01-15T08:00:00Z",
    updatedAt: "2026-01-20T16:00:00Z",
  },

  // ── February 2026 (mix of paid and pending) ──
  {
    id: "wl_004",
    taskId: "task_001",
    freelancerId: "fl_001",
    status: "pending",
    createdAt: "2026-02-03T09:00:00Z",
    updatedAt: "2026-02-10T17:00:00Z",
  },
  {
    id: "wl_005",
    taskId: "task_002",
    freelancerId: "fl_002",
    status: "pending",
    createdAt: "2026-02-05T10:00:00Z",
    updatedAt: "2026-02-12T16:00:00Z",
  },
  {
    id: "wl_006",
    taskId: "task_004",
    freelancerId: "fl_002",
    status: "pending",
    createdAt: "2026-02-10T09:00:00Z",
    updatedAt: "2026-02-18T17:30:00Z",
  },
  {
    id: "wl_007",
    taskId: "task_001",
    freelancerId: "fl_005",
    status: "paid",
    createdAt: "2026-02-12T09:00:00Z",
    updatedAt: "2026-02-20T17:00:00Z",
  },

  // ── March 2026 (current month — all pending) ──
  {
    id: "wl_008",
    taskId: "task_005",
    freelancerId: "fl_004",
    status: "pending",
    createdAt: "2026-03-01T08:30:00Z",
    updatedAt: "2026-03-07T16:00:00Z",
  },
  {
    id: "wl_009",
    taskId: "task_006",
    freelancerId: "fl_003",
    status: "pending",
    createdAt: "2026-03-05T10:00:00Z",
    updatedAt: "2026-03-12T15:00:00Z",
  },
  {
    id: "wl_010",
    taskId: "task_008",
    freelancerId: "fl_004",
    status: "pending",
    createdAt: "2026-03-10T08:00:00Z",
    updatedAt: "2026-03-17T17:00:00Z",
  },
  {
    id: "wl_011",
    taskId: "task_005",
    freelancerId: "fl_001",
    status: "pending",
    createdAt: "2026-03-15T09:00:00Z",
    updatedAt: "2026-03-22T17:00:00Z",
  },
  {
    id: "wl_012",
    taskId: "task_002",
    freelancerId: "fl_004",
    status: "pending",
    createdAt: "2026-03-18T10:00:00Z",
    updatedAt: "2026-03-24T16:00:00Z",
  },
]

// ─── GET /api/v1/worklogs/:id/time-entries ──────────────────────────────────
export const timeEntries: TimeEntry[] = [
  // wl_001 — Mobile Bug Fixes (Carol) — Jan, paid
  { id: "te_001", worklogId: "wl_001", date: "2026-01-06", hours: 4, description: "Crash on login screen fix" },
  { id: "te_002", worklogId: "wl_001", date: "2026-01-07", hours: 6, description: "Memory leak in list view" },
  { id: "te_003", worklogId: "wl_001", date: "2026-01-08", hours: 3, description: "Push notification fix" },

  // wl_002 — Email Templates (Alice) — Jan, paid
  { id: "te_004", worklogId: "wl_002", date: "2026-01-11", hours: 5, description: "Welcome email template" },
  { id: "te_005", worklogId: "wl_002", date: "2026-01-12", hours: 6, description: "Password reset and invoice templates" },
  { id: "te_006", worklogId: "wl_002", date: "2026-01-13", hours: 4, description: "Template testing across clients" },

  // wl_003 — Mobile Bug Fixes (Eva) — Jan, rejected
  { id: "te_007", worklogId: "wl_003", date: "2026-01-16", hours: 3, description: "Investigation of reported issues" },
  { id: "te_008", worklogId: "wl_003", date: "2026-01-17", hours: 5, description: "Attempted fixes (incomplete)" },

  // wl_004 — Landing Page Redesign (Alice) — Feb, pending
  { id: "te_009", worklogId: "wl_004", date: "2026-02-03", hours: 6, description: "Initial wireframes and mockups" },
  { id: "te_010", worklogId: "wl_004", date: "2026-02-04", hours: 8, description: "Hero section implementation" },
  { id: "te_011", worklogId: "wl_004", date: "2026-02-05", hours: 5, description: "Feature cards and testimonials" },
  { id: "te_012", worklogId: "wl_004", date: "2026-02-06", hours: 7, description: "Responsive design adjustments" },
  { id: "te_013", worklogId: "wl_004", date: "2026-02-07", hours: 4, description: "Final polish and QA fixes" },

  // wl_005 — API Integration (Bob) — Feb, pending
  { id: "te_014", worklogId: "wl_005", date: "2026-02-05", hours: 6, description: "Payment gateway SDK setup" },
  { id: "te_015", worklogId: "wl_005", date: "2026-02-06", hours: 8, description: "Webhook handler implementation" },
  { id: "te_016", worklogId: "wl_005", date: "2026-02-09", hours: 7, description: "Error handling and retry logic" },
  { id: "te_017", worklogId: "wl_005", date: "2026-02-10", hours: 5, description: "Integration tests" },

  // wl_006 — Database Migration (Bob) — Feb, pending
  { id: "te_018", worklogId: "wl_006", date: "2026-02-11", hours: 8, description: "Migration script development" },
  { id: "te_019", worklogId: "wl_006", date: "2026-02-12", hours: 6, description: "Staging environment testing" },
  { id: "te_020", worklogId: "wl_006", date: "2026-02-13", hours: 8, description: "Production migration execution" },
  { id: "te_021", worklogId: "wl_006", date: "2026-02-16", hours: 4, description: "Post-migration verification" },

  // wl_007 — Landing Page Redesign (Eva) — Feb, paid
  { id: "te_022", worklogId: "wl_007", date: "2026-02-12", hours: 5, description: "Footer and navigation redesign" },
  { id: "te_023", worklogId: "wl_007", date: "2026-02-13", hours: 7, description: "Animation and transition effects" },
  { id: "te_024", worklogId: "wl_007", date: "2026-02-16", hours: 6, description: "Accessibility audit and fixes" },

  // wl_008 — User Dashboard (David) — Mar, pending
  { id: "te_025", worklogId: "wl_008", date: "2026-03-01", hours: 7, description: "Dashboard layout and chart components" },
  { id: "te_026", worklogId: "wl_008", date: "2026-03-02", hours: 6, description: "Data aggregation logic" },
  { id: "te_027", worklogId: "wl_008", date: "2026-03-03", hours: 8, description: "Interactive filters and date pickers" },
  { id: "te_028", worklogId: "wl_008", date: "2026-03-04", hours: 5, description: "Export to CSV functionality" },
  { id: "te_029", worklogId: "wl_008", date: "2026-03-05", hours: 4, description: "Performance optimizations" },

  // wl_009 — CI/CD Pipeline (Carol) — Mar, pending
  { id: "te_030", worklogId: "wl_009", date: "2026-03-05", hours: 8, description: "GitHub Actions workflow setup" },
  { id: "te_031", worklogId: "wl_009", date: "2026-03-06", hours: 6, description: "Docker build and push stages" },
  { id: "te_032", worklogId: "wl_009", date: "2026-03-09", hours: 7, description: "Deployment automation and rollback" },
  { id: "te_033", worklogId: "wl_009", date: "2026-03-10", hours: 4, description: "Documentation and team onboarding" },

  // wl_010 — Search Functionality (David) — Mar, pending
  { id: "te_034", worklogId: "wl_010", date: "2026-03-10", hours: 8, description: "Elasticsearch index configuration" },
  { id: "te_035", worklogId: "wl_010", date: "2026-03-11", hours: 7, description: "Search API endpoints" },
  { id: "te_036", worklogId: "wl_010", date: "2026-03-12", hours: 6, description: "Frontend search UI with autocomplete" },
  { id: "te_037", worklogId: "wl_010", date: "2026-03-13", hours: 5, description: "Relevance tuning and testing" },

  // wl_011 — User Dashboard (Alice) — Mar, pending
  { id: "te_038", worklogId: "wl_011", date: "2026-03-16", hours: 6, description: "User activity timeline component" },
  { id: "te_039", worklogId: "wl_011", date: "2026-03-17", hours: 7, description: "Notification preferences panel" },
  { id: "te_040", worklogId: "wl_011", date: "2026-03-18", hours: 5, description: "Dashboard widget customization" },

  // wl_012 — API Integration (David) — Mar, pending (up to today)
  { id: "te_041", worklogId: "wl_012", date: "2026-03-19", hours: 6, description: "Subscription billing endpoints" },
  { id: "te_042", worklogId: "wl_012", date: "2026-03-20", hours: 8, description: "Invoice generation and PDF export" },
  { id: "te_043", worklogId: "wl_012", date: "2026-03-23", hours: 5, description: "Billing dashboard integration" },
  { id: "te_044", worklogId: "wl_012", date: "2026-03-24", hours: 4, description: "Final testing and code review" },
]

// ─── GET /api/v1/payments/summary ───────────────────────────────────────────
export interface PaymentSummary {
  totalPaid: number
  totalPending: number
  totalRejected: number
  paidWorklogCount: number
  pendingWorklogCount: number
  rejectedWorklogCount: number
  byFreelancer: {
    freelancerId: string
    freelancerName: string
    totalEarnings: number
    paidAmount: number
    pendingAmount: number
  }[]
}

// ─── Helper functions (simulate API service layer) ──────────────────────────
function getFreelancer(id: string): Freelancer {
  return freelancers.find((f) => f.id === id)!
}

function getTask(id: string): Task {
  return tasks.find((t) => t.id === id)!
}

function getTimeEntriesForWorklog(worklogId: string): TimeEntry[] {
  return timeEntries.filter((te) => te.worklogId === worklogId)
}

/** Simulates GET /api/v1/worklogs?include=task,freelancer,timeEntries */
export function getWorklogsWithDetails(): WorklogWithDetails[] {
  return worklogs.map((w) => {
    const task = getTask(w.taskId)
    const freelancer = getFreelancer(w.freelancerId)
    const entries = getTimeEntriesForWorklog(w.id)
    const totalHours = entries.reduce((sum, e) => sum + e.hours, 0)
    const totalEarnings = totalHours * freelancer.hourlyRate

    return {
      ...w,
      task,
      freelancer,
      timeEntries: entries,
      totalHours,
      totalEarnings,
    }
  })
}

/** Simulates GET /api/v1/worklogs/:id */
export function getWorklogById(id: string): WorklogWithDetails | undefined {
  return getWorklogsWithDetails().find((w) => w.id === id)
}

/** Simulates GET /api/v1/worklogs?startDate=...&endDate=... */
export function getWorklogsByDateRange(
  startDate: string,
  endDate: string,
): WorklogWithDetails[] {
  return getWorklogsWithDetails().filter((w) => {
    const created = w.createdAt.slice(0, 10)
    return created >= startDate && created <= endDate
  })
}

/** Simulates GET /api/v1/payments/summary */
export function getPaymentSummary(): PaymentSummary {
  const all = getWorklogsWithDetails()

  let totalPaid = 0
  let totalPending = 0
  let totalRejected = 0
  let paidWorklogCount = 0
  let pendingWorklogCount = 0
  let rejectedWorklogCount = 0

  const freelancerMap = new Map<
    string,
    { freelancerName: string; totalEarnings: number; paidAmount: number; pendingAmount: number }
  >()

  for (const w of all) {
    const entry = freelancerMap.get(w.freelancerId) ?? {
      freelancerName: w.freelancer.name,
      totalEarnings: 0,
      paidAmount: 0,
      pendingAmount: 0,
    }

    entry.totalEarnings += w.totalEarnings

    if (w.status === "paid") {
      totalPaid += w.totalEarnings
      paidWorklogCount++
      entry.paidAmount += w.totalEarnings
    } else if (w.status === "pending") {
      totalPending += w.totalEarnings
      pendingWorklogCount++
      entry.pendingAmount += w.totalEarnings
    } else {
      totalRejected += w.totalEarnings
      rejectedWorklogCount++
    }

    freelancerMap.set(w.freelancerId, entry)
  }

  return {
    totalPaid,
    totalPending,
    totalRejected,
    paidWorklogCount,
    pendingWorklogCount,
    rejectedWorklogCount,
    byFreelancer: Array.from(freelancerMap.entries()).map(([freelancerId, data]) => ({
      freelancerId,
      ...data,
    })),
  }
}
