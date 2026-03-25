import { useMutation, useQuery } from "@tanstack/react-query"
import { createFileRoute, Link } from "@tanstack/react-router"
import { Ban, CheckCircle2, Trash2 } from "lucide-react"
import { useMemo, useState } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { mockBuildPaymentSummary } from "@/mock/api"
import {
  clearPaymentBatchDraft,
  loadPaymentBatchDraft,
  savePaymentBatchDraft,
  type PaymentBatchDraft,
} from "@/mock/paymentBatchStore"

export const Route = createFileRoute("/_layout/payments")({
  component: Payments,
  head: () => ({
    meta: [
      {
        title: "Payments - Worklog Payments",
      },
    ],
  }),
})

function Payments() {
  const [draft, setDraft] = useState<PaymentBatchDraft>(() => loadPaymentBatchDraft())

  const summaryQuery = useQuery({
    queryKey: ["mock", "paymentSummary", draft],
    queryFn: () =>
      mockBuildPaymentSummary({
        date_start: draft.date_start,
        date_end: draft.date_end,
        selected_worklog_ids: draft.selected_worklog_ids,
        excluded_worklog_ids: draft.excluded_worklog_ids,
        excluded_freelancer_ids: draft.excluded_freelancer_ids,
        excluded_time_entry_ids: draft.excluded_time_entry_ids,
      }),
    enabled: draft.selected_worklog_ids.length > 0,
  })

  const summary: any = summaryQuery.data?.data ?? null

  const excludedFreelancerIds = useMemo(
    () => new Set(draft.excluded_freelancer_ids),
    [draft.excluded_freelancer_ids],
  )
  const excludedWorklogIds = useMemo(
    () => new Set(draft.excluded_worklog_ids),
    [draft.excluded_worklog_ids],
  )

  const toggleFreelancerExcluded = (freelancerId: string) => {
    const next = loadPaymentBatchDraft()
    const set = new Set(next.excluded_freelancer_ids)
    if (set.has(freelancerId)) set.delete(freelancerId)
    else set.add(freelancerId)
    const updated = { ...next, excluded_freelancer_ids: Array.from(set) }
    savePaymentBatchDraft(updated)
    setDraft(updated)
  }

  const toggleWorklogExcluded = (worklogId: string) => {
    const next = loadPaymentBatchDraft()
    const set = new Set(next.excluded_worklog_ids)
    if (set.has(worklogId)) set.delete(worklogId)
    else set.add(worklogId)
    const updated = { ...next, excluded_worklog_ids: Array.from(set) }
    savePaymentBatchDraft(updated)
    setDraft(updated)
  }

  const clearAllExclusions = () => {
    const next = loadPaymentBatchDraft()
    const updated: PaymentBatchDraft = {
      ...next,
      excluded_freelancer_ids: [],
      excluded_worklog_ids: [],
      excluded_time_entry_ids: [],
    }
    savePaymentBatchDraft(updated)
    setDraft(updated)
  }

  const confirmMutation = useMutation({
    mutationFn: async () => {
      const latest = loadPaymentBatchDraft()
      return await mockBuildPaymentSummary({
        date_start: latest.date_start,
        date_end: latest.date_end,
        selected_worklog_ids: latest.selected_worklog_ids,
        excluded_worklog_ids: latest.excluded_worklog_ids,
        excluded_freelancer_ids: latest.excluded_freelancer_ids,
        excluded_time_entry_ids: latest.excluded_time_entry_ids,
      })
    },
    onSuccess: (resp: any) => {
      toast.success("Payment batch confirmed", {
        description: `Batch ${resp?.data?.id ?? ""} • Total ${resp?.data?.totals?.earnings_formatted ?? ""}`,
      })
      clearPaymentBatchDraft()
      setDraft(loadPaymentBatchDraft())
    },
    onError: (error: any) => {
      console.error(error)
      toast.error("Failed to confirm payment batch")
    },
  })

  if (draft.selected_worklog_ids.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Payment review</h1>
          <p className="text-muted-foreground">Select worklogs first, then review and confirm payment.</p>
        </div>
        <Card className="p-8 text-center">
          <div className="text-lg font-semibold">No worklogs selected</div>
          <div className="text-sm text-muted-foreground mt-1">Go back to Worklogs and add some to your batch.</div>
          <div className="mt-4">
            <Link to="/worklogs" aria-label="Go to worklogs">
              <Button>Go to worklogs</Button>
            </Link>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Payment review</h1>
          <p className="text-muted-foreground">
            Review selected worklogs and included time entries before confirming payment.
          </p>
          <div className="text-xs text-muted-foreground font-mono mt-1">
            Date range (UTC): {draft.date_start ?? "-"} → {draft.date_end ?? "-"}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/worklogs" aria-label="Back to worklogs">
            <Button variant="secondary">Back to worklogs</Button>
          </Link>
          <Button
            variant="secondary"
            onClick={clearAllExclusions}
            aria-label="Clear all exclusions"
          >
            <Trash2 className="mr-2 size-4" />
            Clear exclusions
          </Button>
          <Dialog>
            <DialogTrigger asChild>
              <Button aria-label="Confirm payment batch" disabled={summaryQuery.isLoading || confirmMutation.isPending}>
                <CheckCircle2 className="mr-2 size-4" />
                Confirm payment
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Confirm payment batch</DialogTitle>
                <DialogDescription>
                  This is a mock confirmation. It will generate a payment summary and clear the current batch draft.
                </DialogDescription>
              </DialogHeader>
              <div className="text-sm">
                <div>
                  Selected worklogs: <span className="font-medium">{draft.selected_worklog_ids.length}</span>
                </div>
                <div>
                  Excluded worklogs: <span className="font-medium">{draft.excluded_worklog_ids.length}</span>
                </div>
                <div>
                  Excluded freelancers: <span className="font-medium">{draft.excluded_freelancer_ids.length}</span>
                </div>
                <div>
                  Excluded time entries: <span className="font-medium">{draft.excluded_time_entry_ids.length}</span>
                </div>
                {summary ? (
                  <div className="mt-2">
                    Total: <span className="font-medium">{summary.totals?.earnings_formatted ?? "-"}</span>
                  </div>
                ) : null}
              </div>
              <DialogFooter>
                <Button
                  onClick={() => confirmMutation.mutate()}
                  disabled={confirmMutation.isPending}
                  aria-label="Confirm and create payment batch"
                >
                  {confirmMutation.isPending ? "Confirming..." : "Confirm"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card className="p-4">
        {summaryQuery.isLoading ? (
          <div className="flex flex-col gap-3">
            <Skeleton className="h-5 w-52" />
            <Skeleton className="h-4 w-80" />
          </div>
        ) : summaryQuery.isError ? (
          <div className="text-sm text-destructive">Failed to build payment summary. Please try again.</div>
        ) : !summary ? (
          <div className="text-sm text-muted-foreground">No summary available.</div>
        ) : (
          <div className="flex flex-col gap-2">
            <div className="text-sm text-muted-foreground">Batch totals</div>
            <div className="text-lg font-semibold">{summary.totals?.earnings_formatted ?? "-"}</div>
            <div className="text-xs text-muted-foreground font-mono">Created at: {summary.created_at}</div>
          </div>
        )}
      </Card>

      <Card className="p-0 overflow-hidden">
        {summaryQuery.isLoading ? (
          <div className="p-4">
            <div className="flex flex-col gap-3">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          </div>
        ) : summaryQuery.isError ? (
          <div className="p-4 text-sm text-destructive">Failed to load selected worklogs.</div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/40">
                <tr className="text-left">
                  <th className="p-3">Freelancer</th>
                  <th className="p-3">Worklog / Task</th>
                  <th className="p-3">Included entries</th>
                  <th className="p-3">Minutes</th>
                  <th className="p-3">Earnings</th>
                  <th className="p-3 w-[220px]">Exclusions</th>
                </tr>
              </thead>
              <tbody>
                {(summary?.included_worklogs ?? []).map((wl: any) => {
                  const freelancerId = wl.freelancer?.id ?? wl.freelancer_id
                  const isFreelancerExcluded = excludedFreelancerIds.has(freelancerId)
                  const isWorklogExcluded = excludedWorklogIds.has(wl.id)
                  const included = wl.included_time_entries ?? []

                  return (
                    <tr key={wl.id} className="border-t align-top">
                      <td className="p-3">
                        <div className="font-medium">{wl.freelancer?.full_name ?? "Unknown"}</div>
                        <div className="text-xs text-muted-foreground">{wl.freelancer?.email ?? freelancerId}</div>
                        <div className="text-xs font-mono text-muted-foreground">{freelancerId}</div>
                      </td>
                      <td className="p-3">
                        <div className="font-medium">{wl.task_name}</div>
                        <div className="text-xs font-mono text-muted-foreground">{wl.id}</div>
                        <div className="mt-2">
                          <Link to="/worklogs/$worklogId" params={{ worklogId: wl.id }} aria-label="Open worklog details">
                            <Button variant="secondary" size="sm">
                              View details
                            </Button>
                          </Link>
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="font-medium">{included.length}</div>
                        <div className="mt-2 flex flex-col gap-2">
                          {included.slice(0, 4).map((e: any) => (
                            <div key={e.id} className="rounded border p-2">
                              <div className="text-xs font-mono text-muted-foreground">{e.id}</div>
                              <div className="text-xs font-mono text-muted-foreground">{e.started_at} → {e.ended_at}</div>
                              <div className="text-xs text-muted-foreground">{e.note || "No note"}</div>
                            </div>
                          ))}
                          {included.length > 4 ? (
                            <div className="text-xs text-muted-foreground">
                              And {included.length - 4} more…
                            </div>
                          ) : null}
                        </div>
                      </td>
                      <td className="p-3">{wl.totals?.minutes ?? 0}</td>
                      <td className="p-3">{wl.totals?.earnings_formatted ?? "-"}</td>
                      <td className="p-3">
                        <div className="flex flex-col gap-2">
                          <Button
                            variant={isFreelancerExcluded ? "default" : "secondary"}
                            size="sm"
                            onClick={() => toggleFreelancerExcluded(freelancerId)}
                            aria-label={isFreelancerExcluded ? "Include freelancer in batch" : "Exclude freelancer from batch"}
                          >
                            <Ban className="mr-2 size-4" />
                            {isFreelancerExcluded ? "Freelancer excluded" : "Exclude freelancer"}
                          </Button>
                          <Button
                            variant={isWorklogExcluded ? "default" : "secondary"}
                            size="sm"
                            onClick={() => toggleWorklogExcluded(wl.id)}
                            aria-label={isWorklogExcluded ? "Include worklog in batch" : "Exclude worklog from batch"}
                          >
                            <Ban className="mr-2 size-4" />
                            {isWorklogExcluded ? "Worklog excluded" : "Exclude worklog"}
                          </Button>
                        </div>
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

