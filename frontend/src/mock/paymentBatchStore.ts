export type PaymentBatchDraft = {
  date_start: string | null // YYYY-MM-DD
  date_end: string | null // YYYY-MM-DD
  selected_worklog_ids: string[]
  excluded_worklog_ids: string[]
  excluded_freelancer_ids: string[]
  excluded_time_entry_ids: string[]
}

const STORAGE_KEY = "mock_payment_batch_draft_v1"

const emptyDraft: PaymentBatchDraft = {
  date_start: null,
  date_end: null,
  selected_worklog_ids: [],
  excluded_worklog_ids: [],
  excluded_freelancer_ids: [],
  excluded_time_entry_ids: [],
}

export function loadPaymentBatchDraft(): PaymentBatchDraft {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return emptyDraft
    const parsed = JSON.parse(raw) as PaymentBatchDraft
    return {
      ...emptyDraft,
      ...parsed,
      selected_worklog_ids: Array.isArray(parsed.selected_worklog_ids) ? parsed.selected_worklog_ids : [],
      excluded_worklog_ids: Array.isArray(parsed.excluded_worklog_ids) ? parsed.excluded_worklog_ids : [],
      excluded_freelancer_ids: Array.isArray(parsed.excluded_freelancer_ids) ? parsed.excluded_freelancer_ids : [],
      excluded_time_entry_ids: Array.isArray(parsed.excluded_time_entry_ids) ? parsed.excluded_time_entry_ids : [],
    }
  } catch {
    return emptyDraft
  }
}

export function savePaymentBatchDraft(draft: PaymentBatchDraft) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(draft))
}

export function clearPaymentBatchDraft() {
  localStorage.removeItem(STORAGE_KEY)
}

