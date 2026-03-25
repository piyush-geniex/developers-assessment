import { Freelancer, Worklog } from "@/components/WorkLogs/WorklogReviewPanel";


export const FREELANCERS: Freelancer[] = [
  { id: "free1", name: "Mia Caldwell", email: "mia@freelance.com" },
  { id: "free2", name: "Arjun Patel", email: "arjun@freelance.com" },
  { id: "free3", name: "Lina Wong", email: "lina@freelance.com" },
];

export const WORKLOGS: Worklog[] = [
  {
    id: "w1",
    task: "Landing page analytics dashboard",
    freelancerId: "free1",
    startDate: "2026-02-28",
    endDate: "2026-03-02",
    entries: [
      {
        id: "w1e1",
        date: "2026-02-28",
        hours: 3.5,
        rate: 70,
        description: "UI components",
      },
      {
        id: "w1e2",
        date: "2026-03-01",
        hours: 4,
        rate: 70,
        description: "Backend APIs",
      },
      {
        id: "w1e3",
        date: "2026-03-02",
        hours: 2.5,
        rate: 70,
        description: "Integration tests",
      },
    ],
  },
  {
    id: "w2",
    task: "Marketing automation email flows",
    freelancerId: "free2",
    startDate: "2026-03-05",
    endDate: "2026-03-07",
    entries: [
      {
        id: "w2e1",
        date: "2026-03-05",
        hours: 5,
        rate: 65,
        description: "Flow planning",
      },
      {
        id: "w2e2",
        date: "2026-03-06",
        hours: 6,
        rate: 65,
        description: "Implementation",
      },
    ],
  },
  {
    id: "w3",
    task: "Refactor payment reconciliation module",
    freelancerId: "free3",
    startDate: "2026-03-12",
    endDate: "2026-03-14",
    entries: [
      {
        id: "w3e1",
        date: "2026-03-12",
        hours: 4,
        rate: 90,
        description: "Code refactoring",
      },
      {
        id: "w3e2",
        date: "2026-03-13",
        hours: 4.5,
        rate: 90,
        description: "Unit tests",
      },
      {
        id: "w3e3",
        date: "2026-03-14",
        hours: 3,
        rate: 90,
        description: "Documentation",
      },
    ],
  },
];