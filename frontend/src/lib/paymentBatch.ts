import { utcDatePart } from "@/mock/paymentDashboardData"
import type { PaymentDashboardWorklogRow } from "@/mock/paymentDashboardService"

export type PaymentBatchStorageState = {
  from_utc_date: string // YYYY-MM-DD
  to_utc_date: string // YYYY-MM-DD
  excluded_worklog_ids: string[]
  excluded_freelancer_ids: string[]
  last_payment_confirmed_at?: string // UTC ISO timestamp
}

const STORAGE_KEY = "payment_batch_storage_v1"

function getCurrentUtcDateRange() {
  const now = new Date()
  const from_utc_date = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1),
  )
    .toISOString()
    .slice(0, 10)
  const to_utc_date = now.toISOString().slice(0, 10)

  return { from_utc_date, to_utc_date }
}

const DEFAULT_STATE: PaymentBatchStorageState = {
  ...getCurrentUtcDateRange(),
  excluded_worklog_ids: [],
  excluded_freelancer_ids: [],
}

function readJsonSafely<T>(raw: string | null): T | null {
  if (!raw) return null
  try {
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

export function getPaymentBatchStorageState(): PaymentBatchStorageState {
  const parsed = readJsonSafely<PaymentBatchStorageState>(
    localStorage.getItem(STORAGE_KEY),
  )
  if (!parsed) return DEFAULT_STATE
  return {
    ...DEFAULT_STATE,
    ...parsed,
    excluded_worklog_ids: parsed.excluded_worklog_ids ?? [],
    excluded_freelancer_ids: parsed.excluded_freelancer_ids ?? [],
  }
}

export function setPaymentBatchStorageState(
  next: Partial<PaymentBatchStorageState>,
): PaymentBatchStorageState {
  const current = getPaymentBatchStorageState()
  const merged: PaymentBatchStorageState = {
    ...current,
    ...next,
    // Ensure exclusions arrays always exist.
    excluded_worklog_ids:
      next.excluded_worklog_ids ?? current.excluded_worklog_ids,
    excluded_freelancer_ids:
      next.excluded_freelancer_ids ?? current.excluded_freelancer_ids,
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(merged))
  return merged
}

export function buildUtcDateRangeFromIsoTimestamps(input: {
  from_at: string
  to_at: string
}): { from_utc_date: string; to_utc_date: string } {
  return {
    from_utc_date: utcDatePart(input.from_at),
    to_utc_date: utcDatePart(input.to_at),
  }
}

export function isWorklogIncluded(
  row: PaymentDashboardWorklogRow,
  excludedWorklogIds: string[],
  excludedFreelancerIds: string[],
) {
  return (
    !excludedWorklogIds.includes(row.id) &&
    !excludedFreelancerIds.includes(row.freelancer_id)
  )
}

export function getIncludedWorklogs(
  rows: PaymentDashboardWorklogRow[],
  excludedWorklogIds: string[],
  excludedFreelancerIds: string[],
) {
  return rows.filter((row) =>
    isWorklogIncluded(row, excludedWorklogIds, excludedFreelancerIds),
  )
}
