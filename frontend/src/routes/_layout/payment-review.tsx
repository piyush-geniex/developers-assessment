import { createFileRoute, Link } from "@tanstack/react-router"
import { useState, useMemo } from "react"
import {
  ArrowLeft,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  DollarSign,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Separator } from "@/components/ui/separator"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

import { useWorklogs, useFreelancerMap, useTimeEntries } from "@/hooks/useWorklogStore"
import { markWorklogsPaid } from "@/data/worklog-store"

type PaymentSearchParams = {
  from?: string
  to?: string
}

export const Route = createFileRoute("/_layout/payment-review")({
  component: PaymentReviewPage,
  validateSearch: (search: Record<string, unknown>): PaymentSearchParams => ({
    from: typeof search.from === "string" ? search.from : undefined,
    to: typeof search.to === "string" ? search.to : undefined,
  }),
  head: () => ({
    meta: [
      {
        title: "Payment Review - Admin Dashboard",
      },
    ],
  }),
})

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
}

const avatarColors = [
  "bg-violet-600",
  "bg-sky-600",
  "bg-amber-600",
  "bg-rose-600",
  "bg-emerald-600",
]

function getAvatarColor(id: string) {
  let hash = 0
  for (const ch of id) hash = ch.charCodeAt(0) + ((hash << 5) - hash)
  return avatarColors[Math.abs(hash) % avatarColors.length]
}

function PaymentReviewPage() {
  const { from, to } = Route.useSearch()
  const [excludedWorklogs, setExcludedWorklogs] = useState<Set<string>>(
    new Set(),
  )
  const [excludedFreelancers, setExcludedFreelancers] = useState<Set<string>>(
    new Set(),
  )
  const [expandedWorklogs, setExpandedWorklogs] = useState<Set<string>>(
    new Set(),
  )
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)
  const [paymentProcessed, setPaymentProcessed] = useState(false)

  const worklogsData = useWorklogs()
  const freelancerMap = useFreelancerMap()
  const timeEntriesData = useTimeEntries()

  // Only approved worklogs are eligible for payment, filtered by date range if provided
  const eligibleWorklogs = worklogsData
    .filter((wl) => {
      if (wl.status !== "approved") return false
      if (from && wl.period_start < from) return false
      if (to && wl.period_end > to) return false
      return true
    })
    .map((wl) => {
      const entries = timeEntriesData.filter((te) => te.worklog_id === wl.id)
      const totalHours = entries.reduce((sum, te) => sum + te.hours, 0)
      const freelancer = freelancerMap[wl.freelancer_id]
      const totalEarnings = totalHours * (freelancer?.hourly_rate || 0)
      return { ...wl, freelancer, entries, totalHours, totalEarnings }
    })

  const activeWorklogs = eligibleWorklogs.filter(
    (wl) =>
      !excludedWorklogs.has(wl.id) &&
      !excludedFreelancers.has(wl.freelancer_id),
  )

  // Group by freelancer
  const groupedByFreelancer = useMemo(() => {
    const groups: Record<
      string,
      {
        freelancer: any
        worklogs: typeof eligibleWorklogs
        totalEarnings: number
        totalHours: number
      }
    > = {}

    for (const wl of eligibleWorklogs) {
      if (!groups[wl.freelancer_id]) {
        groups[wl.freelancer_id] = {
          freelancer: wl.freelancer,
          worklogs: [],
          totalEarnings: 0,
          totalHours: 0,
        }
      }
      groups[wl.freelancer_id].worklogs.push(wl)
      if (
        !excludedWorklogs.has(wl.id) &&
        !excludedFreelancers.has(wl.freelancer_id)
      ) {
        groups[wl.freelancer_id].totalEarnings += wl.totalEarnings
        groups[wl.freelancer_id].totalHours += wl.totalHours
      }
    }
    return Object.values(groups)
  }, [eligibleWorklogs, excludedWorklogs, excludedFreelancers])

  const totalPayment = activeWorklogs.reduce(
    (sum, wl) => sum + wl.totalEarnings,
    0,
  )
  const totalHours = activeWorklogs.reduce(
    (sum, wl) => sum + wl.totalHours,
    0,
  )

  const toggleWorklog = (id: string) => {
    setExcludedWorklogs((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleFreelancer = (id: string) => {
    setExcludedFreelancers((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleExpand = (id: string) => {
    setExpandedWorklogs((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const handleConfirmPayment = () => {
    markWorklogsPaid(activeWorklogs.map((wl) => wl.id))
    setPaymentProcessed(true)
    setShowConfirmDialog(false)
  }

  if (paymentProcessed) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <div className="rounded-full bg-emerald-900/30 p-4">
          <CheckCircle className="h-12 w-12 text-emerald-400" />
        </div>
        <h2 className="text-2xl font-bold">Payment Processed</h2>
        <p className="text-muted-foreground text-center max-w-md">
          Successfully processed $
          {totalPayment.toLocaleString("en-US", { minimumFractionDigits: 2 })}{" "}
          in payments to{" "}
          {groupedByFreelancer.filter((g) => g.totalEarnings > 0).length}{" "}
          freelancer(s) for {activeWorklogs.length} worklog(s).
        </p>
        <Link to="/worklogs">
          <Button variant="outline" className="mt-4">
            Back to Worklogs
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <Link
          to="/worklogs"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4"
          aria-label="Back to worklogs"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Worklogs
        </Link>

        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Review Payment
            </h1>
            <p className="text-sm text-muted-foreground">
              Review the selected worklogs and time entries before processing
              payment. Uncheck to exclude specific worklogs or freelancers.
            </p>
            {(from || to) && (
              <p className="text-sm text-muted-foreground mt-1">
                Filtering period: <span className="font-medium text-foreground">{from || "..."}</span> to <span className="font-medium text-foreground">{to || "..."}</span>
              </p>
            )}
          </div>
          <Button
            onClick={() => setShowConfirmDialog(true)}
            disabled={activeWorklogs.length === 0}
            aria-label="Process payment"
          >
            <DollarSign className="h-4 w-4" />
            Process Payment
          </Button>
        </div>
      </div>

      {/* Freelancer groups */}
      <div className="space-y-4">
        {groupedByFreelancer.map((group) => {
          const isFreelancerExcluded = excludedFreelancers.has(
            group.freelancer.id,
          )

          return (
            <div
              key={group.freelancer.id}
              className={`rounded-lg border ${isFreelancerExcluded ? "opacity-50" : ""}`}
            >
              {/* Freelancer header */}
              <div className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <Checkbox
                    checked={!isFreelancerExcluded}
                    onCheckedChange={() =>
                      toggleFreelancer(group.freelancer.id)
                    }
                    aria-label={`Include ${group.freelancer.name} in payment`}
                  />
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-medium text-white ${getAvatarColor(group.freelancer.id)}`}
                  >
                    {getInitials(group.freelancer.name)}
                  </div>
                  <div>
                    <p className="font-semibold text-sm">
                      {group.freelancer.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      ${group.freelancer.hourly_rate.toFixed(2)}/hr
                    </p>
                  </div>
                </div>
                <p className="text-lg font-bold tabular-nums">
                  $
                  {group.totalEarnings.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                  })}
                </p>
              </div>

              <Separator />

              {/* Worklogs under this freelancer */}
              <div className="divide-y">
                {group.worklogs.map((wl) => {
                  const isWlExcluded =
                    isFreelancerExcluded || excludedWorklogs.has(wl.id)
                  const isExpanded = expandedWorklogs.has(wl.id)

                  return (
                    <div key={wl.id}>
                      <div
                        className={`flex items-center gap-3 px-4 py-3 ${isWlExcluded && !isFreelancerExcluded ? "opacity-50" : ""}`}
                      >
                        <Checkbox
                          checked={!isWlExcluded}
                          onCheckedChange={() => toggleWorklog(wl.id)}
                          disabled={isFreelancerExcluded}
                          aria-label={`Include worklog ${wl.task} in payment`}
                        />
                        <button
                          type="button"
                          className="text-muted-foreground hover:text-foreground"
                          onClick={() => toggleExpand(wl.id)}
                          aria-label={
                            isExpanded
                              ? "Collapse time entries"
                              : "Expand time entries"
                          }
                        >
                          {isExpanded ? (
                            <ChevronDown className="h-4 w-4" />
                          ) : (
                            <ChevronRight className="h-4 w-4" />
                          )}
                        </button>
                        <div className="flex-1 min-w-0">
                          <p
                            className={`text-sm font-medium truncate ${isWlExcluded ? "line-through" : ""}`}
                          >
                            {wl.task}
                          </p>
                        </div>
                        <span className="text-sm text-muted-foreground tabular-nums">
                          {wl.totalHours}h
                        </span>
                        <span className="text-sm font-medium tabular-nums w-24 text-right">
                          $
                          {wl.totalEarnings.toLocaleString("en-US", {
                            minimumFractionDigits: 2,
                          })}
                        </span>
                      </div>

                      {/* Expanded time entries */}
                      {isExpanded && (
                        <div className="bg-muted/30 px-12 py-2">
                          <p className="text-xs font-medium text-muted-foreground mb-2">
                            Time Entries
                          </p>
                          <div className="space-y-1.5">
                            {wl.entries.map((entry) => (
                              <div
                                key={entry.id}
                                className="flex items-center gap-4 text-xs"
                              >
                                <span className="text-muted-foreground tabular-nums w-20">
                                  {entry.date}
                                </span>
                                <span className="flex-1 truncate">
                                  {entry.description}
                                </span>
                                {entry.billable ? (
                                  <CheckCircle className="h-3 w-3 text-emerald-500 shrink-0" />
                                ) : (
                                  <span className="text-muted-foreground shrink-0">
                                    —
                                  </span>
                                )}
                                <span className="tabular-nums text-muted-foreground w-10 text-right">
                                  {entry.hours}h
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      {/* Total summary */}
      <div className="flex items-center justify-between rounded-lg border p-4">
        <span className="text-sm text-muted-foreground">
          {activeWorklogs.length} worklog(s) · {totalHours}h
        </span>
        <span className="text-xl font-bold tabular-nums">
          $
          {totalPayment.toLocaleString("en-US", {
            minimumFractionDigits: 2,
          })}
        </span>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3">
        <Link to="/worklogs">
          <Button variant="outline">Cancel</Button>
        </Link>
        <Button
          onClick={() => setShowConfirmDialog(true)}
          disabled={activeWorklogs.length === 0}
          aria-label="Confirm payment"
        >
          Confirm Payment
        </Button>
      </div>

      {/* Confirmation dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Payment</DialogTitle>
            <DialogDescription>
              You are about to process a payment of{" "}
              <span className="font-semibold text-foreground">
                $
                {totalPayment.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                })}
              </span>{" "}
              to{" "}
              {groupedByFreelancer.filter((g) => g.totalEarnings > 0).length}{" "}
              freelancer(s) for {activeWorklogs.length} worklog(s). This action
              cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowConfirmDialog(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleConfirmPayment}>Confirm Payment</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
