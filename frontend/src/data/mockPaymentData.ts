// Mock data for WorkLog Payment Dashboard
// Simulates backend API responses

export interface TimeEntry {
  id: string;
  date: string;
  hours: number;
  description: string;
  status: "approved" | "pending" | "rejected";
}

export interface Worklog {
  id: string;
  freelancerId: string;
  freelancerName: string;
  taskId: string;
  taskName: string;
  hourlyRate: number;
  totalHours: number;
  totalEarnings: number;
  startDate: string;
  endDate: string;
  timeEntries: TimeEntry[];
  status: "completed" | "pending" | "in_review";
}

export interface Freelancer {
  id: string;
  name: string;
  email: string;
  hourlyRate: number;
}

const mockTimeEntries: Record<string, TimeEntry[]> = {
  "worklog-1-1": [
    {
      id: "entry-1-1",
      date: "2026-01-10",
      hours: 8,
      description: "Frontend implementation - header component",
      status: "approved",
    },
    {
      id: "entry-1-2",
      date: "2026-01-11",
      hours: 7.5,
      description: "Frontend implementation - navigation component",
      status: "approved",
    },
    {
      id: "entry-1-3",
      date: "2026-01-12",
      hours: 8,
      description: "Bug fixes and testing",
      status: "approved",
    },
  ],
  "worklog-1-2": [
    {
      id: "entry-2-1",
      date: "2026-01-13",
      hours: 8,
      description: "API integration - user endpoints",
      status: "approved",
    },
    {
      id: "entry-2-2",
      date: "2026-01-14",
      hours: 6,
      description: "Documentation and code review notes",
      status: "pending",
    },
  ],
  "worklog-2-1": [
    {
      id: "entry-3-1",
      date: "2026-02-01",
      hours: 8,
      description: "Database schema design",
      status: "approved",
    },
    {
      id: "entry-3-2",
      date: "2026-02-02",
      hours: 8,
      description: "Database implementation",
      status: "approved",
    },
    {
      id: "entry-3-3",
      date: "2026-02-03",
      hours: 4,
      description: "Migration scripts",
      status: "rejected",
    },
    {
      id: "entry-3-4",
      date: "2026-02-04",
      hours: 8,
      description: "Testing and optimization",
      status: "approved",
    },
  ],
  "worklog-2-2": [
    {
      id: "entry-4-1",
      date: "2026-02-05",
      hours: 8,
      description: "API authentication endpoints",
      status: "approved",
    },
  ],
  "worklog-3-1": [
    {
      id: "entry-5-1",
      date: "2026-03-01",
      hours: 6,
      description: "Project setup and configuration",
      status: "approved",
    },
    {
      id: "entry-5-2",
      date: "2026-03-02",
      hours: 8,
      description: "Initial implementation",
      status: "approved",
    },
    {
      id: "entry-5-3",
      date: "2026-03-03",
      hours: 8,
      description: "Feature development",
      status: "approved",
    },
  ],
}

export const mockWorklogs: Worklog[] = [
  {
    id: "worklog-1-1",
    freelancerId: "freelancer-1",
    freelancerName: "Alice Johnson",
    taskId: "task-1",
    taskName: "Frontend Header Component",
    hourlyRate: 75,
    totalHours: 23.5,
    totalEarnings: 1762.5,
    startDate: "2026-01-10",
    endDate: "2026-01-12",
    timeEntries: mockTimeEntries["worklog-1-1"],
    status: "completed",
  },
  {
    id: "worklog-1-2",
    freelancerId: "freelancer-1",
    freelancerName: "Alice Johnson",
    taskId: "task-2",
    taskName: "API Integration",
    hourlyRate: 75,
    totalHours: 14,
    totalEarnings: 1050,
    startDate: "2026-01-13",
    endDate: "2026-01-14",
    timeEntries: mockTimeEntries["worklog-1-2"],
    status: "pending",
  },
  {
    id: "worklog-2-1",
    freelancerId: "freelancer-2",
    freelancerName: "Bob Smith",
    taskId: "task-3",
    taskName: "Database Design & Implementation",
    hourlyRate: 85,
    totalHours: 28,
    totalEarnings: 2380,
    startDate: "2026-02-01",
    endDate: "2026-02-04",
    timeEntries: mockTimeEntries["worklog-2-1"],
    status: "completed",
  },
  {
    id: "worklog-2-2",
    freelancerId: "freelancer-2",
    freelancerName: "Bob Smith",
    taskId: "task-4",
    taskName: "API Authentication",
    hourlyRate: 85,
    totalHours: 8,
    totalEarnings: 680,
    startDate: "2026-02-05",
    endDate: "2026-02-05",
    timeEntries: mockTimeEntries["worklog-2-2"],
    status: "completed",
  },
  {
    id: "worklog-3-1",
    freelancerId: "freelancer-3",
    freelancerName: "Carol Davis",
    taskId: "task-5",
    taskName: "Mobile App Development",
    hourlyRate: 95,
    totalHours: 22,
    totalEarnings: 2090,
    startDate: "2026-03-01",
    endDate: "2026-03-03",
    timeEntries: mockTimeEntries["worklog-3-1"],
    status: "completed",
  },
]

export const mockFreelancers: Freelancer[] = [
  {
    id: "freelancer-1",
    name: "Alice Johnson",
    email: "alice@example.com",
    hourlyRate: 75,
  },
  {
    id: "freelancer-2",
    name: "Bob Smith",
    email: "bob@example.com",
    hourlyRate: 85,
  },
  {
    id: "freelancer-3",
    name: "Carol Davis",
    email: "carol@example.com",
    hourlyRate: 95,
  },
]

// Mock API functions that return data
export const mockApi = {
  getWorklogs: async (): Promise<any> => {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 300))
    return { data: mockWorklogs }
  },

  getWorklogById: async (id: string): Promise<any> => {
    await new Promise((resolve) => setTimeout(resolve, 200))
    const worklog = mockWorklogs.find((w) => w.id === id)
    return { data: worklog }
  },

  getFreelancers: async (): Promise<any> => {
    await new Promise((resolve) => setTimeout(resolve, 200))
    return { data: mockFreelancers }
  },

  processPayment: async (selectedWorklogs: string[], excludedIds: string[]) => {
    await new Promise((resolve) => setTimeout(resolve, 500))
    const total = mockWorklogs
      .filter((w) => selectedWorklogs.includes(w.id) && !excludedIds.includes(w.id))
      .reduce((sum, w) => sum + w.totalEarnings, 0)
    return {
      data: {
        success: true,
        message: "Payment processed successfully",
        totalAmount: total,
        paymentDate: new Date().toISOString(),
      },
    }
  },
}
