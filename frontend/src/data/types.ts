export interface Freelancer {
  id: string
  name: string
  email: string
  hourlyRate: number
  avatar: string
}

export type WorklogStatus = "pending" | "approved" | "paid" | "rejected"

export interface TimeEntry {
  id: string
  worklogId: string
  date: string
  hours: number
  description: string
}

export interface Worklog {
  id: string
  freelancerId: string
  taskName: string
  status: WorklogStatus
  totalHours: number
  totalEarnings: number
  createdAt: string
  updatedAt: string
  timeEntries: TimeEntry[]
}

export interface PaymentBatchItem {
  worklogId: string
  freelancerId: string
  taskName: string
  freelancerName: string
  totalHours: number
  totalEarnings: number
}

export interface PaymentSummary {
  totalAmount: number
  totalWorklogs: number
  totalFreelancers: number
  items: PaymentBatchItem[]
}
