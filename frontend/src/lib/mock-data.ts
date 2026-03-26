export interface TimeEntry {
  id: string
  date: string
  hours: number
  description: string
}

export interface Worklog {
  id: string
  taskId: string
  taskTitle: string
  freelancerId: string
  freelancerName: string
  periodStart: string
  periodEnd: string
  totalHours: number
  hourlyRate: number
  totalEarnings: number
  status: "pending" | "approved"
  timeEntries: TimeEntry[]
}

export const mockWorklogs: Worklog[] = [
  {
    id: "wl-001",
    taskId: "TASK-001",
    taskTitle: "Implement user authentication module",
    freelancerId: "freel-101",
    freelancerName: "Alice Johnson",
    periodStart: "2026-03-01",
    periodEnd: "2026-03-15",
    totalHours: 24.5,
    hourlyRate: 45,
    totalEarnings: 1102.5,
    status: "pending",
    timeEntries: [
      { id: "te-001", date: "2026-03-02", hours: 8, description: "Set up auth routes and JWT" },
      { id: "te-002", date: "2026-03-05", hours: 6.5, description: "Implement Google OAuth" },
      { id: "te-003", date: "2026-03-10", hours: 10, description: "Add password reset flow" },
    ],
  },
  {
    id: "wl-002",
    taskId: "TASK-002",
    taskTitle: "Design and build landing page",
    freelancerId: "freel-102",
    freelancerName: "Bob Chen",
    periodStart: "2026-03-05",
    periodEnd: "2026-03-20",
    totalHours: 18,
    hourlyRate: 60,
    totalEarnings: 1080,
    status: "pending",
    timeEntries: [
      { id: "te-004", date: "2026-03-06", hours: 7, description: "Create Figma designs" },
      { id: "te-005", date: "2026-03-12", hours: 11, description: "Convert designs to Tailwind + React" },
    ],
  },
  {
    id: "wl-003",
    taskId: "TASK-003",
    taskTitle: "Payment integration with Stripe",
    freelancerId: "freel-103",
    freelancerName: "Sarah Patel",
    periodStart: "2026-03-10",
    periodEnd: "2026-03-25",
    totalHours: 15,
    hourlyRate: 55,
    totalEarnings: 825,
    status: "pending",
    timeEntries: [
      { id: "te-006", date: "2026-03-11", hours: 5, description: "Set up Stripe webhook" },
      { id: "te-007", date: "2026-03-18", hours: 10, description: "Build checkout flow" },
    ],
  },
  {
    id: "wl-004",
    taskId: "TASK-004",
    taskTitle: "Mobile app UI overhaul",
    freelancerId: "freel-101",
    freelancerName: "Alice Johnson",
    periodStart: "2026-03-15",
    periodEnd: "2026-03-30",
    totalHours: 32,
    hourlyRate: 45,
    totalEarnings: 1440,
    status: "pending",
    timeEntries: [
      { id: "te-008", date: "2026-03-16", hours: 12, description: "Redesign bottom navigation" },
      { id: "te-009", date: "2026-03-22", hours: 20, description: "Implement dark mode" },
    ],
  },
  {
    id: "wl-005",
    taskId: "TASK-005",
    taskTitle: "Database optimization",
    freelancerId: "freel-104",
    freelancerName: "Michael Torres",
    periodStart: "2026-03-01",
    periodEnd: "2026-03-10",
    totalHours: 12,
    hourlyRate: 70,
    totalEarnings: 840,
    status: "approved",
    timeEntries: [
      { id: "te-010", date: "2026-03-03", hours: 8, description: "Add indexes on frequent queries" },
      { id: "te-011", date: "2026-03-08", hours: 4, description: "Refactor slow joins" },
    ],
  },
  {
    id: "wl-006",
    taskId: "TASK-006",
    taskTitle: "Email notification system",
    freelancerId: "freel-102",
    freelancerName: "Bob Chen",
    periodStart: "2026-03-20",
    periodEnd: "2026-04-05",
    totalHours: 9,
    hourlyRate: 60,
    totalEarnings: 540,
    status: "pending",
    timeEntries: [
      { id: "te-012", date: "2026-03-21", hours: 9, description: "Build transactional email templates" },
    ],
  },
  {
    id: "wl-007",
    taskId: "TASK-007",
    taskTitle: "Analytics dashboard backend",
    freelancerId: "freel-105",
    freelancerName: "Emma Rodriguez",
    periodStart: "2026-03-12",
    periodEnd: "2026-03-28",
    totalHours: 28,
    hourlyRate: 50,
    totalEarnings: 1400,
    status: "pending",
    timeEntries: [
      { id: "te-013", date: "2026-03-13", hours: 8, description: "Set up data pipeline" },
      { id: "te-014", date: "2026-03-20", hours: 12, description: "Create aggregation queries" },
      { id: "te-015", date: "2026-03-25", hours: 8, description: "Add caching layer" },
    ],
  },
  {
    id: "wl-008",
    taskId: "TASK-008",
    taskTitle: "API documentation with Swagger",
    freelancerId: "freel-103",
    freelancerName: "Sarah Patel",
    periodStart: "2026-03-08",
    periodEnd: "2026-03-18",
    totalHours: 6,
    hourlyRate: 55,
    totalEarnings: 330,
    status: "approved",
    timeEntries: [
      { id: "te-016", date: "2026-03-09", hours: 6, description: "Document all endpoints" },
    ],
  },
]