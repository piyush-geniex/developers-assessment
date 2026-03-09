export type WorklogStatus = "READY" | "IN_REVIEW" | "PAID" | "EXCLUDED"

export type TimeEntry = {
  id: string
  started_at: string
  ended_at: string
  hours: number
  rate_per_hour: number
  amount: number
  note: string
}

export type Worklog = {
  id: string
  task_id: string
  task_name: string
  freelancer_id: string
  freelancer_name: string
  period_start: string
  period_end: string
  currency: "USD"
  total_hours: number
  total_amount: number
  status: WorklogStatus
  entries: TimeEntry[]
}

export type WorklogFilterRequest = {
  date_from: string
  date_to: string
}

export type WorklogFilterResponse = {
  data: Worklog[]
  count: number
}

export type WorklogDetailResponse = {
  data: Worklog
}

export type PaymentReviewRequest = {
  date_from: string
  date_to: string
  selected_worklog_ids: string[]
  excluded_worklog_ids: string[]
  excluded_freelancer_ids: string[]
}

export type PaymentReviewItem = {
  worklog_id: string
  task_name: string
  freelancer_id: string
  freelancer_name: string
  amount: number
  excluded_reason: "NONE" | "WORKLOG" | "FREELANCER"
}

export type PaymentReviewResponse = {
  data: {
    currency: "USD"
    payable_count: number
    excluded_count: number
    total_payable_amount: number
    items: PaymentReviewItem[]
  }
}

export type PaymentConfirmRequest = PaymentReviewRequest & {
  confirmed_by: string
}

export type PaymentConfirmResponse = {
  data: {
    batch_id: string
    status: "CONFIRMED"
    paid_worklog_ids: string[]
    total_paid_amount: number
    currency: "USD"
    confirmed_at: string
  }
}
