import type {
  Freelancer,
  TimeEntry,
  Worklog,
  WorklogWithDetails,
} from "./types"


export const freelancers: Freelancer[] = [
  {
    id: "fr-001",
    name: "Alex Johnson",
    email: "alex.johnson@mail.com",
    hourly_rate: 85,
    avatar_url: null,
  },
  {
    id: "fr-002",
    name: "Maria Garcia",
    email: "maria.garcia@mail.com",
    hourly_rate: 95,
    avatar_url: null,
  },
  {
    id: "fr-003",
    name: "David Kim",
    email: "david.kim@mail.com",
    hourly_rate: 110,
    avatar_url: null,
  },
  {
    id: "fr-004",
    name: "Emily Chen",
    email: "emily.chen@mail.com",
    hourly_rate: 90,
    avatar_url: null,
  },
  {
    id: "fr-005",
    name: "James Okafor",
    email: "james.okafor@mail.com",
    hourly_rate: 75,
    avatar_url: null,
  },
]


export const worklogs: Worklog[] = [
  {
    id: "wl-001",
    task_name: "Homepage Redesign",
    project: "Website Revamp",
    freelancer_id: "fr-001",
    status: "pending",
    created_at: "2026-03-01T09:00:00Z",
    updated_at: "2026-03-15T17:30:00Z",
  },
  {
    id: "wl-002",
    task_name: "REST API Authentication",
    project: "Backend Services",
    freelancer_id: "fr-003",
    status: "approved",
    created_at: "2026-03-02T10:15:00Z",
    updated_at: "2026-03-16T14:00:00Z",
  },
  {
    id: "wl-003",
    task_name: "Mobile App Onboarding Flow",
    project: "Mobile App v2",
    freelancer_id: "fr-002",
    status: "pending",
    created_at: "2026-03-03T08:30:00Z",
    updated_at: "2026-03-17T16:45:00Z",
  },
  {
    id: "wl-004",
    task_name: "Database Migration Script",
    project: "Backend Services",
    freelancer_id: "fr-003",
    status: "paid",
    created_at: "2026-03-04T11:00:00Z",
    updated_at: "2026-03-14T15:00:00Z",
  },
  {
    id: "wl-005",
    task_name: "Dashboard Analytics Charts",
    project: "Admin Portal",
    freelancer_id: "fr-004",
    status: "pending",
    created_at: "2026-03-05T09:45:00Z",
    updated_at: "2026-03-18T12:20:00Z",
  },
  {
    id: "wl-006",
    task_name: "Email Notification Templates",
    project: "Backend Services",
    freelancer_id: "fr-005",
    status: "approved",
    created_at: "2026-03-06T13:00:00Z",
    updated_at: "2026-03-19T10:30:00Z",
  },
  {
    id: "wl-007",
    task_name: "User Profile Settings Page",
    project: "Website Revamp",
    freelancer_id: "fr-001",
    status: "pending",
    created_at: "2026-03-01T08:00:00Z",
    updated_at: "2026-03-10T16:00:00Z",
  },
  {
    id: "wl-008",
    task_name: "Payment Gateway Integration",
    project: "Billing Module",
    freelancer_id: "fr-002",
    status: "rejected",
    created_at: "2026-03-07T10:00:00Z",
    updated_at: "2026-03-16T09:00:00Z",
  },
  {
    id: "wl-009",
    task_name: "Search Indexing Service",
    project: "Backend Services",
    freelancer_id: "fr-004",
    status: "approved",
    created_at: "2026-03-05T11:30:00Z",
    updated_at: "2026-03-15T14:45:00Z",
  },
  {
    id: "wl-010",
    task_name: "CI/CD Pipeline Setup",
    project: "DevOps",
    freelancer_id: "fr-005",
    status: "pending",
    created_at: "2026-03-08T07:00:00Z",
    updated_at: "2026-03-18T18:00:00Z",
  },
  {
    id: "wl-011",
    task_name: "Accessibility Audit Fixes",
    project: "Website Revamp",
    freelancer_id: "fr-004",
    status: "pending",
    created_at: "2026-03-12T09:15:00Z",
    updated_at: "2026-03-20T11:30:00Z",
  },
  {
    id: "wl-012",
    task_name: "Localization Support",
    project: "Mobile App v2",
    freelancer_id: "fr-002",
    status: "approved",
    created_at: "2026-03-10T10:00:00Z",
    updated_at: "2026-03-20T17:00:00Z",
  },
]

export const timeEntries: TimeEntry[] = [
  { id: "te-001", worklog_id: "wl-001", date: "2026-03-02", hours: 6, description: "Wireframe creation and initial mockups", created_at: "2026-03-02T09:00:00Z" },
  { id: "te-002", worklog_id: "wl-001", date: "2026-03-04", hours: 8, description: "Hero section and navigation implementation", created_at: "2026-03-04T09:30:00Z" },
  { id: "te-003", worklog_id: "wl-001", date: "2026-03-06", hours: 4, description: "Responsive layout adjustments", created_at: "2026-03-06T10:00:00Z" },
  { id: "te-004", worklog_id: "wl-001", date: "2026-03-09", hours: 5, description: "Footer redesign and content sections", created_at: "2026-03-09T08:45:00Z" },

  { id: "te-005", worklog_id: "wl-002", date: "2026-03-03", hours: 7, description: "JWT token implementation and refresh logic", created_at: "2026-03-03T10:15:00Z" },
  { id: "te-006", worklog_id: "wl-002", date: "2026-03-05", hours: 6, description: "OAuth2 provider integration", created_at: "2026-03-05T09:00:00Z" },
  { id: "te-007", worklog_id: "wl-002", date: "2026-03-09", hours: 4, description: "Rate limiting and security middleware", created_at: "2026-03-09T11:00:00Z" },
  { id: "te-008", worklog_id: "wl-002", date: "2026-03-11", hours: 3, description: "Unit tests for auth endpoints", created_at: "2026-03-11T14:00:00Z" },

  { id: "te-009", worklog_id: "wl-003", date: "2026-03-04", hours: 5, description: "Onboarding screen designs and transitions", created_at: "2026-03-04T08:30:00Z" },
  { id: "te-010", worklog_id: "wl-003", date: "2026-03-06", hours: 7, description: "User preference collection screens", created_at: "2026-03-06T09:00:00Z" },
  { id: "te-011", worklog_id: "wl-003", date: "2026-03-10", hours: 4, description: "Animation polish and loading states", created_at: "2026-03-10T10:30:00Z" },

  { id: "te-012", worklog_id: "wl-004", date: "2026-03-05", hours: 8, description: "Schema analysis and migration plan", created_at: "2026-03-05T11:00:00Z" },
  { id: "te-013", worklog_id: "wl-004", date: "2026-03-07", hours: 6, description: "Data transformation scripts", created_at: "2026-03-07T09:30:00Z" },
  { id: "te-014", worklog_id: "wl-004", date: "2026-03-10", hours: 4, description: "Migration testing and rollback procedures", created_at: "2026-03-10T13:00:00Z" },

  { id: "te-015", worklog_id: "wl-005", date: "2026-03-06", hours: 6, description: "Chart component setup with D3.js", created_at: "2026-03-06T09:45:00Z" },
  { id: "te-016", worklog_id: "wl-005", date: "2026-03-09", hours: 7, description: "Revenue and user growth charts", created_at: "2026-03-09T10:00:00Z" },
  { id: "te-017", worklog_id: "wl-005", date: "2026-03-11", hours: 5, description: "Interactive tooltips and drill-down", created_at: "2026-03-11T08:30:00Z" },
  { id: "te-018", worklog_id: "wl-005", date: "2026-03-14", hours: 3, description: "Dark mode chart styling", created_at: "2026-03-14T14:00:00Z" },

  { id: "te-019", worklog_id: "wl-006", date: "2026-03-07", hours: 4, description: "Welcome email template design", created_at: "2026-03-07T13:00:00Z" },
  { id: "te-020", worklog_id: "wl-006", date: "2026-03-09", hours: 5, description: "Password reset and invoice templates", created_at: "2026-03-09T09:00:00Z" },
  { id: "te-021", worklog_id: "wl-006", date: "2026-03-12", hours: 3, description: "Email rendering compatibility testing", created_at: "2026-03-12T11:30:00Z" },

  { id: "te-022", worklog_id: "wl-007", date: "2026-03-02", hours: 5, description: "Profile form layout and validation", created_at: "2026-03-02T08:00:00Z" },
  { id: "te-023", worklog_id: "wl-007", date: "2026-03-04", hours: 6, description: "Avatar upload and image cropping", created_at: "2026-03-04T09:15:00Z" },
  { id: "te-024", worklog_id: "wl-007", date: "2026-03-06", hours: 4, description: "Privacy settings and notification preferences", created_at: "2026-03-06T10:30:00Z" },

  { id: "te-025", worklog_id: "wl-008", date: "2026-03-08", hours: 8, description: "Stripe SDK integration and checkout flow", created_at: "2026-03-08T10:00:00Z" },
  { id: "te-026", worklog_id: "wl-008", date: "2026-03-10", hours: 6, description: "Webhook handling and payment status tracking", created_at: "2026-03-10T09:00:00Z" },
  { id: "te-027", worklog_id: "wl-008", date: "2026-03-13", hours: 4, description: "Error handling and retry logic", created_at: "2026-03-13T11:00:00Z" },

  { id: "te-028", worklog_id: "wl-009", date: "2026-03-06", hours: 7, description: "Elasticsearch index configuration", created_at: "2026-03-06T11:30:00Z" },
  { id: "te-029", worklog_id: "wl-009", date: "2026-03-10", hours: 5, description: "Document ingestion pipeline", created_at: "2026-03-10T09:00:00Z" },
  { id: "te-030", worklog_id: "wl-009", date: "2026-03-13", hours: 6, description: "Search query optimization and ranking", created_at: "2026-03-13T10:15:00Z" },

  { id: "te-031", worklog_id: "wl-010", date: "2026-03-09", hours: 6, description: "GitHub Actions workflow configuration", created_at: "2026-03-09T07:00:00Z" },
  { id: "te-032", worklog_id: "wl-010", date: "2026-03-11", hours: 5, description: "Docker build and push stages", created_at: "2026-03-11T08:30:00Z" },
  { id: "te-033", worklog_id: "wl-010", date: "2026-03-14", hours: 4, description: "Staging deployment and smoke tests", created_at: "2026-03-14T10:00:00Z" },
  { id: "te-034", worklog_id: "wl-010", date: "2026-03-17", hours: 3, description: "Production deployment approval gates", created_at: "2026-03-17T13:00:00Z" },

  { id: "te-035", worklog_id: "wl-011", date: "2026-03-13", hours: 5, description: "ARIA labels and keyboard navigation", created_at: "2026-03-13T09:15:00Z" },
  { id: "te-036", worklog_id: "wl-011", date: "2026-03-16", hours: 6, description: "Color contrast and focus indicator fixes", created_at: "2026-03-16T10:00:00Z" },
  { id: "te-037", worklog_id: "wl-011", date: "2026-03-19", hours: 4, description: "Screen reader testing and fixes", created_at: "2026-03-19T08:45:00Z" },

  { id: "te-038", worklog_id: "wl-012", date: "2026-03-11", hours: 6, description: "i18n framework integration", created_at: "2026-03-11T10:00:00Z" },
  { id: "te-039", worklog_id: "wl-012", date: "2026-03-14", hours: 7, description: "String extraction and translation files", created_at: "2026-03-14T09:00:00Z" },
  { id: "te-040", worklog_id: "wl-012", date: "2026-03-01", hours: 5, description: "RTL layout support and testing", created_at: "2026-03-01T11:00:00Z" },
  { id: "te-041", worklog_id: "wl-012", date: "2026-03-04", hours: 3, description: "Date and number formatting per locale", created_at: "2026-03-04T14:30:00Z" },
]

function getFreelancerById(id: string): Freelancer | undefined {
  return freelancers.find((f) => f.id === id)
}

function getTimeEntriesForWorklog(worklogId: string): TimeEntry[] {
  return timeEntries.filter((te) => te.worklog_id === worklogId)
}

export function getWorklogsWithDetails(): WorklogWithDetails[] {
  return worklogs.map((wl) => {
    const freelancer = getFreelancerById(wl.freelancer_id)!
    const entries = getTimeEntriesForWorklog(wl.id)
    const totalHours = entries.reduce((sum, te) => sum + te.hours, 0)
    const totalEarnings = totalHours * freelancer.hourly_rate

    return {
      ...wl,
      freelancer,
      time_entries: entries,
      total_hours: totalHours,
      total_earnings: totalEarnings,
    }
  })
}

export function getWorklogById(
  worklogId: string,
): WorklogWithDetails | undefined {
  const all = getWorklogsWithDetails()
  return all.find((wl) => wl.id === worklogId)
}

export function getWorklogsInDateRange(
  startDate: string,
  endDate: string,
): WorklogWithDetails[] {
  const start = new Date(startDate)
  const end = new Date(endDate)
  end.setHours(23, 59, 59, 999)

  return getWorklogsWithDetails().filter((wl) => {
    const created = new Date(wl.created_at)
    return created >= start && created <= end
  })
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount)
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

export function formatHours(hours: number): string {
  return `${hours}h`
}
