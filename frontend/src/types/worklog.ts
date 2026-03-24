export interface Freelancer {
  id: string
  name: string
  email: string
  hourlyRate: number
  avatar?: string
}

export interface Task {
  id: string
  title: string
  description: string
  projectName: string
}

export interface TimeEntry {
  id: string
  worklogId: string
  date: string
  hours: number
  description: string
}

export interface Worklog {
  id: string
  taskId: string
  freelancerId: string
  status: "pending" | "paid" | "rejected"
  createdAt: string
  updatedAt: string
}

export interface WorklogWithDetails extends Worklog {
  task: Task
  freelancer: Freelancer
  timeEntries: TimeEntry[]
  totalHours: number
  totalEarnings: number
}

export interface PaymentBatch {
  id: string
  worklogIds: string[]
  totalAmount: number
  status: "draft" | "confirmed"
  createdAt: string
}
