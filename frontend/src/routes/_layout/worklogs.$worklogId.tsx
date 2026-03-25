import { useQuery } from "@tanstack/react-query"
import { createFileRoute, Link } from "@tanstack/react-router"
import { ArrowLeft, CheckCircle2, Circle } from "lucide-react"
import { useMemo, useState } from "react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Skeleton } from "@/components/ui/skeleton"
import { mockGetWorklogDetails } from "@/mock/api"
import { loadPaymentBatchDraft, savePaymentBatchDraft } from "@/mock/paymentBatchStore"

export const Route = createFileRoute("/_layout/worklogs/$worklogId")({
  component: WorklogDetails,
  head: ({ params }) => ({
    meta: [
      {
        title: `Worklog ${params.worklogId} - Worklog Payments`,
      },
    ],
  }),
})

function formatMoney(cents: number, currency: string) {
  const sign = cents < 0 ? "-" : ""
  const abs = Math.abs(cents)
  const dollars = Math.floor(abs / 100)
  const remainder = String(abs % 100).padStart(2, "0")
  return `${sign}${currency} ${dollars}.${remainder}`
}

function WorklogDetails() {
  const { worklogId } = Route.useParams()
  const [draft, setDraft] = useState(() => loadPaymentBatchDraft())

  const detailsQuery = useQuery({
    queryKey: ["mock", "worklogDetails", worklogId],
    queryFn: () => mockGetWorklogDetails(worklogId),
  })

  const details = detailsQuery.data?.data ?? null
  const currency = details?.worklog?.currency ?? "USD"

  const excludedTimeEntryIds = useMemo(
    () => new Set(draft.excluded_time_entry_ids),
    [draft.excluded_time_entry_ids],
  )

  const isWorklogSelected = draft.selected_worklog_ids.includes(worklogId)

  const includedEntries = useMemo(() => {
    const entries: any[] = details?.time_entries ?? []
    return entries.filter((e) => !excludedTimeEntryIds.has(e.id))
  }, [details?.time_entries, excludedTimeEntryIds])

  const excludedEntries = useMemo(() => {
    const entries: any[] = details?.time_entries ?? []
    return entries.filter((e) => excludedTimeEntryIds.has(e.id))
  }, [details?.time_entries, excludedTimeEntryIds])

  const includedMinutes = useMemo(
    () => includedEntries.reduce((acc, e) => acc + (e.minutes ?? 0), 0),
    [includedEntries],
  )

  const hourlyRateCents = details?.freelancer?.hourly_rate_cents ?? 0
  const includedEarningsCents = useMemo(() => {
    return Math.round((includedMinutes / 60) * hourlyRateCents)
  }, [hourlyRateCents, includedMinutes])

  const toggleEntryIncluded = (timeEntryId: string) => {
    const next = loadPaymentBatchDraft()
    const set = new Set(next.excluded_time_entry_ids)
    if (set.has(timeEntryId)) set.delete(timeEntryId)
    else set.add(timeEntryId)
    const updated = { ...next, excluded_time_entry_ids: Array.from(set) }
    savePaymentBatchDraft(updated)
    setDraft(updated)
  }

  const toggleWorklogSelected = () => {
    const next = loadPaymentBatchDraft()
    const set = new Set(next.selected_worklog_ids)
    if (set.has(worklogId)) set.delete(worklogId)
    else set.add(worklogId)
    const updated = { ...next, selected_worklog_ids: Array.from(set) }
    savePaymentBatchDraft(updated)
    setDraft(updated)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button asChild variant="secondary" size="sm">
            <Link to="/worklogs" aria-label="Back to worklogs">
              <ArrowLeft className="mr-2 size-4" />
              Back
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Worklog details</h1>
            <p className="text-muted-foreground font-mono text-xs">{worklogId}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant={isWorklogSelected ? "default" : "secondary"}
            onClick={toggleWorklogSelected}
            aria-label={isWorklogSelected ? "Remove worklog from batch" : "Add worklog to batch"}
          >
            {isWorklogSelected ? (
              <>
                <CheckCircle2 className="mr-2 size-4" />
                In batch
              </>
            ) : (
              <>
                <Circle className="mr-2 size-4" />
                Add to batch
              </>
            )}
          </Button>
          <Button asChild>
            <Link to="/payments" aria-label="Go to payment batch review">
              Review batch
            </Link>
          </Button>
        </div>
      </div>

      <Card className="p-4">
        {detailsQuery.isLoading ? (
          <div className="flex flex-col gap-3">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-96" />
          </div>
        ) : detailsQuery.isError ? (
          <div className="text-sm text-destructive">Failed to load worklog details. Please try again.</div>
        ) : !details ? (
          <div className="text-sm text-destructive">Worklog not found.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <div className="text-sm text-muted-foreground">Task</div>
              <div className="text-lg font-semibold">{details.worklog.task_name}</div>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div>
                  <div className="text-muted-foreground">Freelancer</div>
                  <div className="font-medium">{details.freelancer?.full_name ?? "Unknown"}</div>
                  <div className="text-muted-foreground">{details.freelancer?.email ?? details.worklog.freelancer_id}</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Hourly rate</div>
                  <div className="font-medium">{formatMoney(hourlyRateCents, currency)}/hr</div>
                  <div className="text-muted-foreground font-mono text-xs">{details.worklog.currency}</div>
                </div>
              </div>
            </div>

            <div className="rounded-md border p-3">
              <div className="text-sm text-muted-foreground">Included totals</div>
              <div className="mt-2 flex flex-col gap-1">
                <div className="text-sm">
                  Minutes: <span className="font-medium">{includedMinutes}</span>
                </div>
                <div className="text-sm">
                  Earnings: <span className="font-medium">{formatMoney(includedEarningsCents, currency)}</span>
                </div>
                <div className="text-xs text-muted-foreground">
                  Date range (UTC):
                  <div className="font-mono">{details.date_range?.min_started_at ?? "-"}</div>
                  <div className="font-mono">{details.date_range?.max_ended_at ?? "-"}</div>
                </div>
              </div>
              {excludedEntries.length > 0 ? (
                <div className="mt-3 text-xs text-muted-foreground">
                  Excluded entries: <span className="font-medium text-foreground">{excludedEntries.length}</span>
                </div>
              ) : null}
            </div>
          </div>
        )}
      </Card>

      <Card className="p-0 overflow-hidden">
        {detailsQuery.isLoading ? (
          <div className="p-4">
            <div className="flex flex-col gap-3">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          </div>
        ) : detailsQuery.isError ? (
          <div className="p-4 text-sm text-destructive">Failed to load time entries.</div>
        ) : !details ? (
          <div className="p-4 text-sm text-destructive">No time entries.</div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/40">
                <tr className="text-left">
                  <th className="p-3 w-[48px]">
                    <span className="sr-only">Include</span>
                  </th>
                  <th className="p-3">Time entry</th>
                  <th className="p-3">Minutes</th>
                  <th className="p-3">Started (UTC)</th>
                  <th className="p-3">Ended (UTC)</th>
                  <th className="p-3">Note</th>
                </tr>
              </thead>
              <tbody>
                {(details.time_entries ?? []).map((entry: any) => {
                  const isExcluded = excludedTimeEntryIds.has(entry.id)
                  return (
                    <tr key={entry.id} className="border-t">
                      <td className="p-3 align-middle">
                        <Checkbox
                          checked={!isExcluded}
                          onCheckedChange={() => toggleEntryIncluded(entry.id)}
                          aria-label={isExcluded ? "Include time entry in payment" : "Exclude time entry from payment"}
                        />
                      </td>
                      <td className="p-3 align-middle">
                        <div className="font-mono text-xs text-muted-foreground">{entry.id}</div>
                        <div className="text-xs text-muted-foreground">{entry.created_at}</div>
                      </td>
                      <td className="p-3 align-middle">{entry.minutes}</td>
                      <td className="p-3 align-middle font-mono text-xs text-muted-foreground">{entry.started_at}</td>
                      <td className="p-3 align-middle font-mono text-xs text-muted-foreground">{entry.ended_at}</td>
                      <td className="p-3 align-middle">
                        <span className={entry.note ? "" : "italic text-muted-foreground"}>
                          {entry.note || "No note"}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}

