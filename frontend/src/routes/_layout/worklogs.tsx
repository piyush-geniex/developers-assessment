import { useMemo } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { CheckCircle, Clock, XCircle } from "lucide-react"
import { WorklogList } from "@/components/Worklogs/WorklogList"
import { getPaymentSummary } from "@/data/mock-data"

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount)
}

export const Route = createFileRoute("/_layout/worklogs")({
  component: WorklogsPage,
  head: () => ({
    meta: [{ title: "Worklogs - WorkLog Payment Dashboard" }],
  }),
})

function WorklogsPage() {
  const summary = useMemo(() => getPaymentSummary(), [])

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Worklogs</h1>
        <p className="text-muted-foreground">
          Review freelancer worklogs and process payments
        </p>
      </div>

      {/* Payment Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-lg border p-4 flex items-start gap-3">
          <div className="rounded-full bg-yellow-500/10 p-2">
            <Clock className="h-5 w-5 text-yellow-600" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Pending</p>
            <p className="text-xl font-bold">{formatCurrency(summary.totalPending)}</p>
            <p className="text-xs text-muted-foreground">{summary.pendingWorklogCount} worklogs</p>
          </div>
        </div>
        <div className="rounded-lg border p-4 flex items-start gap-3">
          <div className="rounded-full bg-green-500/10 p-2">
            <CheckCircle className="h-5 w-5 text-green-600" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Paid</p>
            <p className="text-xl font-bold">{formatCurrency(summary.totalPaid)}</p>
            <p className="text-xs text-muted-foreground">{summary.paidWorklogCount} worklogs</p>
          </div>
        </div>
        <div className="rounded-lg border p-4 flex items-start gap-3">
          <div className="rounded-full bg-red-500/10 p-2">
            <XCircle className="h-5 w-5 text-red-600" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Rejected</p>
            <p className="text-xl font-bold">{formatCurrency(summary.totalRejected)}</p>
            <p className="text-xs text-muted-foreground">{summary.rejectedWorklogCount} worklogs</p>
          </div>
        </div>
      </div>

      <WorklogList />
    </div>
  )
}
