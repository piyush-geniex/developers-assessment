import { useMemo, useState } from "react"
import { createFileRoute, Link } from "@tanstack/react-router"
import { format } from "date-fns"
import { ArrowLeft } from "lucide-react"
import { toast } from "sonner"

import {
  type PaymentTableRow,
  getPaymentColumns,
} from "@/components/ReviewPayment/columns"
import { FreelancerGroup } from "@/components/ReviewPayment/FreelancerGroup"
import { PaymentSummaryCard } from "@/components/ReviewPayment/PaymentSummaryCard"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  calculateEarnings,
  filterEntriesInRange,
  getFreelancer,
  getTotalHours,
} from "@/lib/helpers"
import { worklogs as allWorklogs } from "@/lib/mock-data/worklogs"

export const Route = createFileRoute("/_layout/review-payment")({
  component: ReviewPayment,
  validateSearch: (search: Record<string, unknown>) => ({
    ids: String(search.ids || ""),
    from: String(search.from || ""),
    to: String(search.to || ""),
  }),
  head: () => ({
    meta: [
      {
        title: "Review Payment",
      },
    ],
  }),
})

function ReviewPayment() {
  const { ids, from, to } = Route.useSearch()

  const selectedIds = ids ? ids.split(",") : []
  const dateFrom = from ? new Date(from) : null
  const dateTo = to ? new Date(to) : null

  const selectedWorklogs = allWorklogs.filter((wl) =>
    selectedIds.includes(wl.id)
  )

  const [excludedIds, setExcludedIds] = useState<Set<string>>(new Set())

  const toggleInclude = (worklogId: string) => {
    setExcludedIds((prev) => {
      const next = new Set(prev)
      if (next.has(worklogId)) next.delete(worklogId)
      else next.add(worklogId)
      return next
    })
  }

  const toggleFreelancer = (worklogIds: string[]) => {
    setExcludedIds((prev) => {
      const next = new Set(prev)
      const allExcluded = worklogIds.every((id) => prev.has(id))
      for (const id of worklogIds) {
        if (allExcluded) next.delete(id)
        else next.add(id)
      }
      return next
    })
  }

  const getEntriesInRange = (wl: (typeof selectedWorklogs)[0]) => {
    if (!dateFrom || !dateTo) return wl.timeEntries
    return filterEntriesInRange(wl.timeEntries, dateFrom, dateTo)
  }

  const grouped = new Map<string, typeof selectedWorklogs>()
  for (const wl of selectedWorklogs) {
    if (!grouped.has(wl.freelancerId)) grouped.set(wl.freelancerId, [])
    grouped.get(wl.freelancerId)!.push(wl)
  }

  const freelancerSummaries = Array.from(grouped.entries()).map(
    ([freelancerId, wls]) => {
      const freelancer = getFreelancer(freelancerId)
      const subtotal = wls
        .filter((wl) => !excludedIds.has(wl.id))
        .reduce((sum, wl) => {
          return (
            sum +
            calculateEarnings(getEntriesInRange(wl), freelancer.hourlyRate)
          )
        }, 0)
      return { freelancer, worklogs: wls, subtotal }
    }
  )

  const grandTotal = freelancerSummaries.reduce(
    (sum, s) => sum + s.subtotal,
    0
  )

  const columns = useMemo(
    () => getPaymentColumns({ onToggleInclude: toggleInclude }),
    [excludedIds]
  )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <Link to="/worklogs">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="size-4" />
            Back
          </Button>
        </Link>
        <h1 className="text-2xl font-bold tracking-tight">Review payment</h1>
        {dateFrom && dateTo && (
          <Badge variant="secondary">
            {format(dateFrom, "LLL d")} &ndash; {format(dateTo, "LLL d, y")}
          </Badge>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-8">
          {freelancerSummaries.map(({ freelancer, worklogs: wls }) => {
            const tableData: PaymentTableRow[] = wls.map((wl) => {
              const entries = getEntriesInRange(wl)
              return {
                id: wl.id,
                taskTitle: wl.taskTitle,
                hours: getTotalHours(entries),
                subtotal: calculateEarnings(entries, freelancer.hourlyRate),
                isExcluded: excludedIds.has(wl.id),
              }
            })

            const freelancerWlIds = wls.map((wl) => wl.id)
            const allExcluded = freelancerWlIds.every((id) =>
              excludedIds.has(id)
            )

            return (
              <FreelancerGroup
                key={freelancer.id}
                freelancer={freelancer}
                tableData={tableData}
                columns={columns}
                allExcluded={allExcluded}
                onToggleFreelancer={() => toggleFreelancer(freelancerWlIds)}
              />
            )
          })}
        </div>

        <div className="lg:sticky lg:top-24">
          <PaymentSummaryCard
            freelancers={freelancerSummaries.map(({ freelancer, subtotal }) => ({
              name: freelancer.name,
              subtotal,
            }))}
            grandTotal={grandTotal}
            onConfirm={() => toast.success("Payment confirmed successfully!")}
          />
        </div>
      </div>
    </div>
  )
}
