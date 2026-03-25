export interface Freelancer {
  id: string
  name: string
  email: string
  hourlyRate: number
}

export interface TimeEntry {
  id: string
  worklogId: string
  description: string
  hours: number
  date: string
}

export interface Worklog {
  id: string
  taskName: string
  taskDescription: string
  freelancerId: string
  status: "pending" | "in_progress" | "completed" | "paid"
  totalHours: number
  totalEarnings: number
  periodStart: string
  periodEnd: string
  entries: TimeEntry[]
}

export interface PaymentSummary {
  freelancerId: string
  freelancerName: string
  worklogIds: string[]
  totalHours: number
  totalAmount: number
}

export const freelancers: Freelancer[] = [
  {
    id: "f1",
    name: "Alice Johnson",
    email: "alice@example.com",
    hourlyRate: 85,
  },
  { id: "f2", name: "Bob Martinez", email: "bob@example.com", hourlyRate: 70 },
  { id: "f3", name: "Carol Smith", email: "carol@example.com", hourlyRate: 95 },
  { id: "f4", name: "David Lee", email: "david@example.com", hourlyRate: 60 },
  { id: "f5", name: "Eva Chen", email: "eva@example.com", hourlyRate: 110 },
  {
    id: "f6",
    name: "Frank Okafor",
    email: "frank@example.com",
    hourlyRate: 75,
  },
  { id: "f7", name: "Grace Kim", email: "grace@example.com", hourlyRate: 90 },
  { id: "f8", name: "Henry Patel", email: "henry@example.com", hourlyRate: 65 },
]

const tasks = [
  ["API Integration", "Integrate third-party payment gateway"],
  ["UI Redesign", "Redesign the dashboard landing page"],
  ["Database Optimization", "Optimize slow queries and add indexes"],
  ["Mobile Bug Fixes", "Fix critical bugs in latest release"],
  ["CMS Module", "Build CMS module for blog posts"],
  ["Security Audit", "Conduct security review and pen testing"],
  ["DevOps Pipeline", "Set up CI/CD with automated testing"],
  ["Analytics Dashboard", "Build real-time analytics and KPIs"],
  ["Auth Service", "Implement OAuth2 and SSO authentication"],
  ["Email Templates", "Design transactional email templates"],
  ["Search Feature", "Full-text search with Elasticsearch"],
  ["Notification System", "Push and in-app notification service"],
  ["Data Migration", "Migrate legacy data to new schema"],
  ["Performance Audit", "Profile and optimize frontend bundle"],
  ["Onboarding Flow", "Build user onboarding wizard"],
  ["Billing Module", "Integrate Stripe subscription billing"],
  ["Reporting Engine", "Generate PDF reports from dashboard"],
  ["Webhook Service", "Inbound and outbound webhook handler"],
  ["File Upload", "S3-backed file upload with previews"],
  ["Localization", "Add i18n support for 5 languages"],
]

const descriptions = [
  "Initial research and setup",
  "Core implementation",
  "Testing and QA",
  "Code review and refactoring",
  "Documentation",
  "Bug fixes and polish",
  "Integration testing",
  "Performance tuning",
  "Deployment and monitoring",
  "Client feedback revisions",
]

const statuses: Worklog["status"][] = [
  "pending",
  "pending",
  "pending",
  "in_progress",
  "in_progress",
  "completed",
  "paid",
]

function pad(n: number) {
  return String(n).padStart(2, "0")
}

function makeEntries(
  worklogId: string,
  count: number,
  month: number,
): TimeEntry[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `${worklogId}-e${i + 1}`,
    worklogId,
    description: descriptions[i % descriptions.length],
    hours: Math.round((Math.random() * 4 + 1) * 2) / 2,
    date: `2026-${pad(month)}-${pad((i + 1) * 3)}`,
  }))
}

function generate(): Worklog[] {
  return Array.from({ length: 100 }, (_, i) => {
    const id = `wl${i + 1}`
    const freelancer = freelancers[i % freelancers.length]
    const [taskName, taskDescription] = tasks[i % tasks.length]
    const status = statuses[i % statuses.length]
    const month = (i % 6) + 1
    const entries = makeEntries(id, Math.floor(Math.random() * 4) + 2, month)
    const totalHours =
      Math.round(entries.reduce((s, e) => s + e.hours, 0) * 2) / 2
    const totalEarnings =
      Math.round(totalHours * freelancer.hourlyRate * 100) / 100
    return {
      id,
      taskName: `${taskName} #${i + 1}`,
      taskDescription,
      freelancerId: freelancer.id,
      status,
      totalHours,
      totalEarnings,
      periodStart: `2026-${pad(month)}-01`,
      periodEnd: `2026-${pad(month)}-28`,
      entries,
    }
  })
}

export const worklogs = generate()

export function getFreelancer(id: string) {
  return freelancers.find((f) => f.id === id)
}

export function paymentSummaries(ids: string[]): PaymentSummary[] {
  const map = new Map<string, PaymentSummary>()
  for (const wl of worklogs.filter((w) => ids.includes(w.id))) {
    const f = getFreelancer(wl.freelancerId)
    if (!f) continue
    const existing = map.get(f.id)
    if (existing) {
      existing.worklogIds.push(wl.id)
      existing.totalHours += wl.totalHours
      existing.totalAmount += wl.totalEarnings
    } else {
      map.set(f.id, {
        freelancerId: f.id,
        freelancerName: f.name,
        worklogIds: [wl.id],
        totalHours: wl.totalHours,
        totalAmount: wl.totalEarnings,
      })
    }
  }
  return Array.from(map.values())
}
