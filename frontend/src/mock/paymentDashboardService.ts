import type {
  Freelancer,
  PaymentDashboardMockData,
  Task,
  TimeEntry,
  Worklog,
} from "./paymentDashboardData"
import { paymentDashboardMockData, utcDatePart } from "./paymentDashboardData"

const sleep = (ms: number) =>
  new Promise<void>((resolve) => {
    setTimeout(() => resolve(), ms)
  })

export type PaymentDashboardWorklogRow = {
  id: string
  task_title: string
  freelancer_id: string
  freelancer_name: string
  period_start_at: string
  period_end_at: string
  created_at: string
  total_earnings: number
  total_hours: number
}

export type PaymentDashboardWorklogDetails = {
  worklog: Worklog & { task: Task; freelancer: Freelancer }
  time_entries: Array<
    TimeEntry & {
      rate_per_hour: number
      earnings: number
    }
  >
}

export async function fetchPaymentDashboardMockData(): Promise<PaymentDashboardMockData> {
  // Simulate a network round trip so the UI can show loading states.
  await sleep(450)
  return paymentDashboardMockData
}

export async function fetchWorklogsSummaryByDateRange(input: {
  from_utc_date: string // YYYY-MM-DD
  to_utc_date: string // YYYY-MM-DD
}): Promise<PaymentDashboardWorklogRow[]> {
  const data = await fetchPaymentDashboardMockData()
  const from = input.from_utc_date
  const to = input.to_utc_date

  const freelancerById = new Map(data.freelancers.map((f) => [f.id, f]))
  const taskById = new Map(data.tasks.map((t) => [t.id, t]))

  const entriesByWorklogId = new Map<string, TimeEntry[]>()
  for (const entry of data.time_entries) {
    const current = entriesByWorklogId.get(entry.worklog_id) ?? []
    current.push(entry)
    entriesByWorklogId.set(entry.worklog_id, current)
  }

  const rows: PaymentDashboardWorklogRow[] = []
  for (const worklog of data.worklogs) {
    const startDate = utcDatePart(worklog.period_start_at)
    if (startDate < from || startDate > to) continue

    const freelancer = freelancerById.get(worklog.freelancer_id)
    const task = taskById.get(worklog.task_id)
    if (!freelancer || !task) continue

    const entries = entriesByWorklogId.get(worklog.id) ?? []
    const total_hours = entries.reduce((acc, e) => acc + e.hours, 0)
    const total_earnings = entries.reduce(
      (acc, e) => acc + e.hours * freelancer.hourly_rate,
      0,
    )

    rows.push({
      id: worklog.id,
      task_title: task.title,
      freelancer_id: freelancer.id,
      freelancer_name: freelancer.full_name,
      period_start_at: worklog.period_start_at,
      period_end_at: worklog.period_end_at,
      created_at: worklog.created_at,
      total_hours,
      total_earnings,
    })
  }

  // Stable sort for a nicer demo.
  rows.sort((a, b) => a.created_at.localeCompare(b.created_at))
  return rows
}

export async function fetchWorklogDetails(
  worklogId: string,
): Promise<PaymentDashboardWorklogDetails> {
  const data = await fetchPaymentDashboardMockData()

  const worklog = data.worklogs.find((w) => w.id === worklogId)
  if (!worklog) {
    throw new Error(`Worklog not found: ${worklogId}`)
  }

  const freelancer = data.freelancers.find(
    (f) => f.id === worklog.freelancer_id,
  )
  const task = data.tasks.find((t) => t.id === worklog.task_id)

  if (!freelancer || !task) {
    throw new Error(`Worklog context missing for: ${worklogId}`)
  }

  const time_entries = data.time_entries
    .filter((e) => e.worklog_id === worklog.id)
    .map((e) => ({
      ...e,
      rate_per_hour: freelancer.hourly_rate,
      earnings: e.hours * freelancer.hourly_rate,
    }))
    .sort((a, b) => a.started_at.localeCompare(b.started_at))

  return {
    worklog: {
      ...worklog,
      freelancer,
      task,
    },
    time_entries,
  }
}
