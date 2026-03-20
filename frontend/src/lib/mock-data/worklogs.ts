import { Worklog } from "@/lib/types";

export const worklogs: Worklog[] = [
  {
    id: "wl_001",
    freelancerId: "fl_001",
    taskTitle: "Homepage Redesign",
    projectName: "Acme Corp Website",
    timeEntries: [
      {
        id: "te_001",
        worklogId: "wl_001",
        date: "2025-02-10",
        hoursLogged: 3,
        description: "Wireframes and layout planning",
      },
      {
        id: "te_002",
        worklogId: "wl_001",
        date: "2025-02-14",
        hoursLogged: 4,
        description: "Hero section and navigation",
      },
      {
        id: "te_003",
        worklogId: "wl_001",
        date: "2025-03-02",
        hoursLogged: 2.5,
        description: "Responsive adjustments",
      },
    ],
  },
  {
    id: "wl_002",
    freelancerId: "fl_001",
    taskTitle: "Mobile Responsive Fixes",
    projectName: "Acme Corp Website",
    timeEntries: [
      {
        id: "te_004",
        worklogId: "wl_002",
        date: "2025-03-05",
        hoursLogged: 2,
        description: "Audit existing breakpoints",
      },
      {
        id: "te_005",
        worklogId: "wl_002",
        date: "2025-03-08",
        hoursLogged: 3.5,
        description: "Fix nav and footer on mobile",
      },
    ],
  },
  {
    id: "wl_003",
    freelancerId: "fl_002",
    taskTitle: "API Integration",
    projectName: "Acme Corp Website",
    timeEntries: [
      {
        id: "te_006",
        worklogId: "wl_003",
        date: "2025-02-20",
        hoursLogged: 5,
        description: "Axios client and base endpoints",
      },
      {
        id: "te_007",
        worklogId: "wl_003",
        date: "2025-02-25",
        hoursLogged: 4,
        description: "Auth token refresh logic",
      },
      {
        id: "te_008",
        worklogId: "wl_003",
        date: "2025-03-01",
        hoursLogged: 3,
        description: "Error handling and retry strategy",
      },
    ],
  },
  {
    id: "wl_004",
    freelancerId: "fl_002",
    taskTitle: "Auth Flow Implementation",
    projectName: "Internal Tools v2",
    timeEntries: [
      {
        id: "te_009",
        worklogId: "wl_004",
        date: "2025-01-15",
        hoursLogged: 6,
        description: "Login and signup page UI",
      },
      {
        id: "te_010",
        worklogId: "wl_004",
        date: "2025-01-20",
        hoursLogged: 5,
        description: "JWT integration and session management",
      },
    ],
  },
  {
    id: "wl_005",
    freelancerId: "fl_003",
    taskTitle: "Dashboard UI",
    projectName: "Internal Tools v2",
    timeEntries: [
      {
        id: "te_011",
        worklogId: "wl_005",
        date: "2025-02-18",
        hoursLogged: 4,
        description: "Chart components with Recharts",
      },
      {
        id: "te_012",
        worklogId: "wl_005",
        date: "2025-02-22",
        hoursLogged: 3,
        description: "KPI cards and summary widgets",
      },
      {
        id: "te_013",
        worklogId: "wl_005",
        date: "2025-03-10",
        hoursLogged: 2,
        description: "Dark mode support",
      },
    ],
  },
  {
    id: "wl_006",
    freelancerId: "fl_003",
    taskTitle: "Auth Flow Implementation",
    projectName: "Internal Tools v2",
    timeEntries: [
      {
        id: "te_014",
        worklogId: "wl_006",
        date: "2025-03-12",
        hoursLogged: 1.5,
        description: "Password reset flow UI",
      },
    ],
  },
];
