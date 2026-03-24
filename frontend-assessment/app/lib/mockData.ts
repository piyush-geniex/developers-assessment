import type { Freelancer, Worklog } from "@/app/types";

export const freelancers: Freelancer[] = [
  {
    id: "fl-001",
    name: "Alex Johnson",
    email: "alex.johnson@freelance.io",
    avatarInitials: "AJ",
  },
  {
    id: "fl-002",
    name: "Maria Garcia",
    email: "maria.garcia@freelance.io",
    avatarInitials: "MG",
  },
  {
    id: "fl-003",
    name: "Sam Lee",
    email: "sam.lee@freelance.io",
    avatarInitials: "SL",
  },
  {
    id: "fl-004",
    name: "Jordan Kim",
    email: "jordan.kim@freelance.io",
    avatarInitials: "JK",
  },
];

export const worklogs: Worklog[] = [
  // ── Alex Johnson ──────────────────────────────────────────────
  {
    id: "wl-001",
    taskName: "API Integration — Auth Module",
    freelancerId: "fl-001",
    startDate: "2026-03-01",
    endDate: "2026-03-07",
    status: "pending",
    timeEntries: [
      {
        id: "te-001",
        worklogId: "wl-001",
        date: "2026-03-01",
        description: "Set up OAuth2 provider configuration",
        hours: 3,
        hourlyRate: 85,
      },
      {
        id: "te-002",
        worklogId: "wl-001",
        date: "2026-03-03",
        description: "Implement JWT refresh-token flow",
        hours: 4.5,
        hourlyRate: 85,
      },
      {
        id: "te-003",
        worklogId: "wl-001",
        date: "2026-03-05",
        description: "Write unit tests for auth middleware",
        hours: 2,
        hourlyRate: 85,
      },
      {
        id: "te-004",
        worklogId: "wl-001",
        date: "2026-03-07",
        description: "Code review & bug fixes",
        hours: 1.5,
        hourlyRate: 85,
      },
    ],
  },
  {
    id: "wl-002",
    taskName: "Dashboard UI Redesign",
    freelancerId: "fl-001",
    startDate: "2026-03-10",
    endDate: "2026-03-17",
    status: "pending",
    timeEntries: [
      {
        id: "te-005",
        worklogId: "wl-002",
        date: "2026-03-10",
        description: "Wireframing and component planning",
        hours: 2,
        hourlyRate: 85,
      },
      {
        id: "te-006",
        worklogId: "wl-002",
        date: "2026-03-12",
        description: "Build new SideNav component",
        hours: 3.5,
        hourlyRate: 85,
      },
      {
        id: "te-007",
        worklogId: "wl-002",
        date: "2026-03-15",
        description: "Responsive layout fixes",
        hours: 2.5,
        hourlyRate: 85,
      },
      {
        id: "te-008",
        worklogId: "wl-002",
        date: "2026-03-17",
        description: "Dark mode implementation",
        hours: 4,
        hourlyRate: 85,
      },
    ],
  },

  // ── Maria Garcia ──────────────────────────────────────────────
  {
    id: "wl-003",
    taskName: "Database Schema Migration",
    freelancerId: "fl-002",
    startDate: "2026-03-02",
    endDate: "2026-03-08",
    status: "pending",
    timeEntries: [
      {
        id: "te-009",
        worklogId: "wl-003",
        date: "2026-03-02",
        description: "Audit existing schema and plan migrations",
        hours: 3,
        hourlyRate: 95,
      },
      {
        id: "te-010",
        worklogId: "wl-003",
        date: "2026-03-04",
        description: "Write migration scripts",
        hours: 5,
        hourlyRate: 95,
      },
      {
        id: "te-011",
        worklogId: "wl-003",
        date: "2026-03-06",
        description: "Test migrations on staging",
        hours: 2.5,
        hourlyRate: 95,
      },
      {
        id: "te-012",
        worklogId: "wl-003",
        date: "2026-03-08",
        description: "Rollback plan documentation",
        hours: 1,
        hourlyRate: 95,
      },
    ],
  },
  {
    id: "wl-004",
    taskName: "Performance Optimisation",
    freelancerId: "fl-002",
    startDate: "2026-03-18",
    endDate: "2026-03-22",
    status: "pending",
    timeEntries: [
      {
        id: "te-013",
        worklogId: "wl-004",
        date: "2026-03-18",
        description: "Profiling slow queries",
        hours: 4,
        hourlyRate: 95,
      },
      {
        id: "te-014",
        worklogId: "wl-004",
        date: "2026-03-20",
        description: "Add DB indexes and query optimisation",
        hours: 5,
        hourlyRate: 95,
      },
      {
        id: "te-015",
        worklogId: "wl-004",
        date: "2026-03-22",
        description: "Benchmark and document results",
        hours: 2,
        hourlyRate: 95,
      },
    ],
  },

  // ── Sam Lee ───────────────────────────────────────────────────
  {
    id: "wl-005",
    taskName: "Mobile App — Push Notifications",
    freelancerId: "fl-003",
    startDate: "2026-03-05",
    endDate: "2026-03-11",
    status: "pending",
    timeEntries: [
      {
        id: "te-016",
        worklogId: "wl-005",
        date: "2026-03-05",
        description: "FCM integration setup",
        hours: 3,
        hourlyRate: 75,
      },
      {
        id: "te-017",
        worklogId: "wl-005",
        date: "2026-03-07",
        description: "Build notification service layer",
        hours: 4,
        hourlyRate: 75,
      },
      {
        id: "te-018",
        worklogId: "wl-005",
        date: "2026-03-09",
        description: "Handle background/foreground notification states",
        hours: 3.5,
        hourlyRate: 75,
      },
      {
        id: "te-019",
        worklogId: "wl-005",
        date: "2026-03-11",
        description: "End-to-end testing on devices",
        hours: 2,
        hourlyRate: 75,
      },
    ],
  },
  {
    id: "wl-006",
    taskName: "CI/CD Pipeline Setup",
    freelancerId: "fl-003",
    startDate: "2026-03-14",
    endDate: "2026-03-19",
    status: "pending",
    timeEntries: [
      {
        id: "te-020",
        worklogId: "wl-006",
        date: "2026-03-14",
        description: "GitHub Actions workflow scaffold",
        hours: 2,
        hourlyRate: 75,
      },
      {
        id: "te-021",
        worklogId: "wl-006",
        date: "2026-03-16",
        description: "Docker build + push stages",
        hours: 3,
        hourlyRate: 75,
      },
      {
        id: "te-022",
        worklogId: "wl-006",
        date: "2026-03-18",
        description: "Deployment to staging environment",
        hours: 2.5,
        hourlyRate: 75,
      },
      {
        id: "te-023",
        worklogId: "wl-006",
        date: "2026-03-19",
        description: "Monitoring & alerting setup",
        hours: 2,
        hourlyRate: 75,
      },
    ],
  },

  // ── Jordan Kim ────────────────────────────────────────────────
  {
    id: "wl-007",
    taskName: "Content Management System Integration",
    freelancerId: "fl-004",
    startDate: "2026-03-03",
    endDate: "2026-03-10",
    status: "pending",
    timeEntries: [
      {
        id: "te-024",
        worklogId: "wl-007",
        date: "2026-03-03",
        description: "Headless CMS selection and API study",
        hours: 2,
        hourlyRate: 80,
      },
      {
        id: "te-025",
        worklogId: "wl-007",
        date: "2026-03-05",
        description: "Content type modelling",
        hours: 3,
        hourlyRate: 80,
      },
      {
        id: "te-026",
        worklogId: "wl-007",
        date: "2026-03-08",
        description: "Frontend data-fetching layer",
        hours: 4,
        hourlyRate: 80,
      },
      {
        id: "te-027",
        worklogId: "wl-007",
        date: "2026-03-10",
        description: "Preview mode & webhook setup",
        hours: 2,
        hourlyRate: 80,
      },
    ],
  },
  {
    id: "wl-008",
    taskName: "SEO Audit & Fixes",
    freelancerId: "fl-004",
    startDate: "2026-03-20",
    endDate: "2026-03-24",
    status: "pending",
    timeEntries: [
      {
        id: "te-028",
        worklogId: "wl-008",
        date: "2026-03-20",
        description: "Crawl site and identify SEO issues",
        hours: 3,
        hourlyRate: 80,
      },
      {
        id: "te-029",
        worklogId: "wl-008",
        date: "2026-03-22",
        description: "Meta tags & structured data fixes",
        hours: 4,
        hourlyRate: 80,
      },
      {
        id: "te-030",
        worklogId: "wl-008",
        date: "2026-03-24",
        description: "Validate fixes with Lighthouse",
        hours: 2,
        hourlyRate: 80,
      },
    ],
  },
];

// Helper to get freelancer by id
export function getFreelancer(id: string): Freelancer | undefined {
  return freelancers.find((f) => f.id === id);
}

// Helper to get worklog by id
export function getWorklog(id: string): Worklog | undefined {
  return worklogs.find((w) => w.id === id);
}

// Compute total hours for a worklog
export function totalHours(worklog: Worklog): number {
  return worklog.timeEntries.reduce((sum, te) => sum + te.hours, 0);
}

// Compute total earnings for a worklog
export function totalEarnings(worklog: Worklog): number {
  return worklog.timeEntries.reduce(
    (sum, te) => sum + te.hours * te.hourlyRate,
    0
  );
}
