export interface Freelancer {
  id: string
  name: string
  email: string
  hourly_rate: number
  avatar_url: string | null
}

export interface TimeEntry {
  id: string
  worklog_id: string
  date: string
  hours: number
  description: string
  created_at: string
}

export interface Worklog {
  id: string
  task_name: string
  project: string
  freelancer_id: string
  status: "pending" | "approved" | "paid" | "rejected"
  created_at: string
  updated_at: string
}

export interface PaymentBatch {
  id: string
  created_at: string
  status: "draft" | "confirmed" | "processing" | "completed"
  worklog_ids: string[]
  total_amount: number
  note: string
}

export interface WorklogWithDetails extends Worklog {
  freelancer: Freelancer
  time_entries: TimeEntry[]
  total_hours: number
  total_earnings: number
}
