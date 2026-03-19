// Types for the WorkLog Payment Dashboard

export interface Freelancer {
  id: string
  name: string
  email: string
  hourlyRate: number
  avatarUrl?: string
}

export interface TimeEntry {
  id: string
  worklogId: string
  description: string
  startTime: string
  endTime: string
  hours: number
  date: string
}

export interface Worklog {
  id: string
  taskName: string
  taskDescription: string
  freelancerId: string
  freelancer: Freelancer
  timeEntries: TimeEntry[]
  totalHours: number
  totalEarnings: number
  status: 'pending' | 'approved' | 'paid' | 'rejected'
  rejectionReason?: string
  createdAt: string
  updatedAt: string
}

export interface PaymentBatch {
  id: string
  worklogs: Worklog[]
  totalAmount: number
  status: 'draft' | 'confirmed' | 'processed'
  createdAt: string
}

export interface DateRange {
  from: Date | undefined
  to: Date | undefined
}
