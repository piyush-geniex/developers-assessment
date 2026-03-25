import { freelancers, timeEntries, worklogs } from "./data"

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const clampToDayStartUtc = (isoDate: string) => `${isoDate}T00:00:00.000Z`
const clampToDayEndUtc = (isoDate: string) => `${isoDate}T23:59:59.999Z`

const parseMs = (iso: string) => Date.parse(iso)

const formatMoney = (cents: number, currency: string) => {
  const sign = cents < 0 ? "-" : ""
  const abs = Math.abs(cents)
  const dollars = Math.floor(abs / 100)
  const remainder = String(abs % 100).padStart(2, "0")
  return `${sign}${currency} ${dollars}.${remainder}`
}

const sumMinutesForWorklog = (worklogId: string, includedTimeEntryIds?: Set<string>) => {
  const entries = timeEntries.filter((e) => e.worklog_id === worklogId)
  return entries.reduce((acc, entry) => {
    if (includedTimeEntryIds && !includedTimeEntryIds.has(entry.id)) return acc
    return acc + entry.minutes
  }, 0)
}

const getWorklogDateRange = (worklogId: string) => {
  const entries = timeEntries.filter((e) => e.worklog_id === worklogId)
  if (entries.length === 0) {
    return { min_started_at: null as string | null, max_ended_at: null as string | null }
  }
  const minStartedAt = entries.reduce(
    (min, e) => (parseMs(e.started_at) < parseMs(min) ? e.started_at : min),
    entries[0]?.started_at ?? "",
  )
  const maxEndedAt = entries.reduce(
    (max, e) => (parseMs(e.ended_at) > parseMs(max) ? e.ended_at : max),
    entries[0]?.ended_at ?? "",
  )
  return { min_started_at: minStartedAt, max_ended_at: maxEndedAt }
}

export type ListWorklogsParams = {
  date_start?: string | null // YYYY-MM-DD
  date_end?: string | null // YYYY-MM-DD
  freelancer_id?: string | null
}

export async function mockListFreelancers(): Promise<any> {
  await sleep(250)
  return {
    data: freelancers,
    meta: { total: freelancers.length },
  }
}

export async function mockListWorklogs(params: ListWorklogsParams): Promise<any> {
  await sleep(350)

  const startMs = params.date_start ? parseMs(clampToDayStartUtc(params.date_start)) : null
  const endMs = params.date_end ? parseMs(clampToDayEndUtc(params.date_end)) : null

  const filtered = worklogs
    .filter((wl) => {
      if (params.freelancer_id && wl.freelancer_id !== params.freelancer_id) return false
      if (!startMs && !endMs) return true
      const { min_started_at, max_ended_at } = getWorklogDateRange(wl.id)
      if (!min_started_at || !max_ended_at) return false
      const minMs = parseMs(min_started_at)
      const maxMs = parseMs(max_ended_at)
      if (startMs !== null && maxMs < startMs) return false
      if (endMs !== null && minMs > endMs) return false
      return true
    })
    .map((wl) => {
      const freelancer = freelancers.find((f) => f.id === wl.freelancer_id) || null
      const minutes = sumMinutesForWorklog(wl.id)
      const earnings_cents =
        freelancer && wl.currency === "USD"
          ? Math.round((minutes / 60) * freelancer.hourly_rate_cents)
          : 0
      const range = getWorklogDateRange(wl.id)
      return {
        ...wl,
        freelancer,
        totals: {
          minutes,
          earnings_cents,
          earnings_formatted: formatMoney(earnings_cents, wl.currency),
        },
        date_range: range,
      }
    })

  return {
    data: filtered,
    meta: { total: filtered.length },
  }
}

export async function mockGetWorklogDetails(worklogId: string): Promise<any> {
  await sleep(300)

  const worklog = worklogs.find((w) => w.id === worklogId) || null
  if (!worklog) {
    return { data: null, error: { message: "Worklog not found" } }
  }

  const freelancer = freelancers.find((f) => f.id === worklog.freelancer_id) || null
  const entries = timeEntries
    .filter((e) => e.worklog_id === worklog.id)
    .sort((a, b) => parseMs(a.started_at) - parseMs(b.started_at))

  const minutes = sumMinutesForWorklog(worklog.id)
  const earnings_cents =
    freelancer && worklog.currency === "USD"
      ? Math.round((minutes / 60) * freelancer.hourly_rate_cents)
      : 0

  return {
    data: {
      worklog,
      freelancer,
      time_entries: entries,
      totals: {
        minutes,
        earnings_cents,
        earnings_formatted: formatMoney(earnings_cents, worklog.currency),
      },
      date_range: getWorklogDateRange(worklog.id),
    },
  }
}

export type MockPaymentReviewInput = {
  date_start: string | null // YYYY-MM-DD
  date_end: string | null // YYYY-MM-DD
  selected_worklog_ids: string[]
  excluded_worklog_ids: string[]
  excluded_freelancer_ids: string[]
  excluded_time_entry_ids: string[]
}

export async function mockBuildPaymentSummary(input: MockPaymentReviewInput): Promise<any> {
  await sleep(400)

  const excludedWorklogs = new Set(input.excluded_worklog_ids)
  const excludedFreelancers = new Set(input.excluded_freelancer_ids)
  const excludedTimeEntries = new Set(input.excluded_time_entry_ids)

  const eligibleWorklogs = worklogs
    .filter((wl) => input.selected_worklog_ids.includes(wl.id))
    .filter((wl) => !excludedWorklogs.has(wl.id))
    .filter((wl) => !excludedFreelancers.has(wl.freelancer_id))
    .map((wl) => {
      const freelancer = freelancers.find((f) => f.id === wl.freelancer_id) || null
      const entries = timeEntries.filter((e) => e.worklog_id === wl.id)
      const includedEntryIds = new Set(entries.map((e) => e.id).filter((id) => !excludedTimeEntries.has(id)))
      const minutes = sumMinutesForWorklog(wl.id, includedEntryIds)
      const earnings_cents =
        freelancer && wl.currency === "USD"
          ? Math.round((minutes / 60) * freelancer.hourly_rate_cents)
          : 0
      return {
        ...wl,
        freelancer,
        included_time_entries: entries.filter((e) => includedEntryIds.has(e.id)),
        excluded_time_entries: entries.filter((e) => !includedEntryIds.has(e.id)),
        totals: {
          minutes,
          earnings_cents,
          earnings_formatted: formatMoney(earnings_cents, wl.currency),
        },
        date_range: getWorklogDateRange(wl.id),
      }
    })

  const total_cents = eligibleWorklogs.reduce((acc, wl) => acc + wl.totals.earnings_cents, 0)
  const currency = eligibleWorklogs[0]?.currency ?? "USD"

  const byFreelancer = eligibleWorklogs.reduce(
    (acc: Record<string, any>, wl) => {
      const freelancerId = wl.freelancer?.id || wl.freelancer_id
      if (!acc[freelancerId]) {
        acc[freelancerId] = {
          freelancer: wl.freelancer,
          worklogs: [],
          totals: { minutes: 0, earnings_cents: 0, earnings_formatted: formatMoney(0, currency) },
        }
      }
      acc[freelancerId].worklogs.push(wl)
      acc[freelancerId].totals.minutes += wl.totals.minutes
      acc[freelancerId].totals.earnings_cents += wl.totals.earnings_cents
      acc[freelancerId].totals.earnings_formatted = formatMoney(acc[freelancerId].totals.earnings_cents, currency)
      return acc
    },
    {},
  )

  return {
    data: {
      id: `pay_${Math.random().toString(16).slice(2)}`,
      created_at: new Date().toISOString(),
      date_start: input.date_start,
      date_end: input.date_end,
      selected_worklog_ids: input.selected_worklog_ids,
      excluded_worklog_ids: input.excluded_worklog_ids,
      excluded_freelancer_ids: input.excluded_freelancer_ids,
      excluded_time_entry_ids: input.excluded_time_entry_ids,
      currency,
      totals: {
        earnings_cents: total_cents,
        earnings_formatted: formatMoney(total_cents, currency),
      },
      summary_by_freelancer: Object.values(byFreelancer),
      included_worklogs: eligibleWorklogs,
    },
  }
}

