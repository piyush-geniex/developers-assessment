import { useMutation, useQuery } from "@tanstack/react-query"
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router"
import { AlertTriangle, CheckCircle2, CircleSlash, FileCheck2 } from "lucide-react"
import type { ReactNode } from "react"
import { useState } from "react"

import useCustomToast from "@/hooks/useCustomToast"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useWorklogBatch } from "@/components/Worklogs/WorklogBatchContext"
import { formatUSD, worklogsApi } from "@/lib/worklogs-api"

export const Route = createFileRoute("/_layout/payment-review")({
  component: PaymentReviewPage,
  head: () => ({
    meta: [
      {
        title: "Payment Review - FastAPI Cloud",
      },
    ],
  }),
})

const toShortDate = (isoValue: string) => isoValue.slice(0, 10)

function PaymentReviewPage() {
  const navigate = useNavigate()
  const {
    dateFrom,
    dateTo,
    selectedWorklogIds,
    excludedWorklogIds,
    excludedFreelancerIds,
    toggleExcludedWorklog,
    toggleExcludedFreelancer,
    resetBatch,
  } = useWorklogBatch()
  const { showErrorToast } = useCustomToast()
  const [excludeReasons, setExcludeReasons] = useState<Record<string, string>>({})
  const [successData, setSuccessData] = useState<{
    batchId: string
    totalPaid: number
    paidCount: number
    confirmedAt: string
  } | null>(null)

  const canReview = selectedWorklogIds.length > 0

  const { data, isLoading, error } = useQuery({
    queryKey: ["payment-review-base", dateFrom, dateTo, selectedWorklogIds],
    queryFn: () =>
      worklogsApi.review({
        date_from: dateFrom,
        date_to: dateTo,
        selected_worklog_ids: selectedWorklogIds,
        excluded_worklog_ids: [],
        excluded_freelancer_ids: [],
      }),
    enabled: canReview,
  })

  const reviewItems =
    data?.data.items.map((item) => {
      const excludedByWorklog = excludedWorklogIds.includes(item.worklog_id)
      const excludedByFreelancer = excludedFreelancerIds.includes(item.freelancer_id)
      const excluded_reason = excludedByWorklog
        ? "WORKLOG"
        : excludedByFreelancer
          ? "FREELANCER"
          : "NONE"
      return {
        ...item,
        excluded_reason,
      }
    }) ?? []

  const payableItems = reviewItems.filter((item) => item.excluded_reason === "NONE")
  const reviewSummary = {
    payable_count: payableItems.length,
    excluded_count: reviewItems.length - payableItems.length,
    total_payable_amount: payableItems.reduce((sum, item) => sum + item.amount, 0),
  }

  const confirmMutation = useMutation({
    mutationFn: () =>
      worklogsApi.confirm({
        date_from: dateFrom,
        date_to: dateTo,
        selected_worklog_ids: selectedWorklogIds,
        excluded_worklog_ids: excludedWorklogIds,
        excluded_freelancer_ids: excludedFreelancerIds,
        confirmed_by: "current_admin_user",
      }),
    onSuccess: (response) => {
      setSuccessData({
        batchId: response.data.batch_id,
        totalPaid: response.data.total_paid_amount,
        paidCount: response.data.paid_worklog_ids.length,
        confirmedAt: response.data.confirmed_at,
      })
      resetBatch()
    },
    onError: () => {
      showErrorToast("Payment confirmation failed.")
    },
  })

  const handleReasonChange = (worklogId: string, reason: string) => {
    setExcludeReasons((current) => ({
      ...current,
      [worklogId]: reason,
    }))
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-emerald-400/30 bg-gradient-to-r from-emerald-500/10 via-background to-background p-6">
        <h1 className="text-3xl font-semibold tracking-tight">Payment Review</h1>
        <p className="text-sm text-muted-foreground">
          Validate the batch before irreversible confirmation.
        </p>
      </section>

      {!canReview ? (
        <Card>
          <CardContent className="flex flex-col items-start gap-3 pt-6">
            <p className="text-sm text-muted-foreground">
              No selected worklogs found. Select at least one worklog to continue.
            </p>
            <Button asChild>
              <Link to="/worklogs">Go To Worklogs</Link>
            </Button>
          </CardContent>
        </Card>
      ) : isLoading ? (
        <Card>
          <CardContent className="pt-6 text-sm text-muted-foreground">
            Preparing review summary...
          </CardContent>
        </Card>
      ) : error || !data ? (
        <Card>
          <CardContent className="pt-6 text-sm text-destructive">
            Failed to build payment review. Please try again.
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-4">
            <SummaryCard
              icon={<FileCheck2 className="size-4" />}
              label="Selected"
              value={selectedWorklogIds.length.toString()}
            />
            <SummaryCard
              icon={<CheckCircle2 className="size-4 text-emerald-500" />}
              label="Payable"
              value={reviewSummary.payable_count.toString()}
            />
            <SummaryCard
              icon={<CircleSlash className="size-4 text-amber-500" />}
              label="Excluded"
              value={reviewSummary.excluded_count.toString()}
            />
            <SummaryCard
              icon={<AlertTriangle className="size-4 text-primary" />}
              label="Total Payable"
              value={formatUSD(reviewSummary.total_payable_amount)}
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Batch Items</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 md:hidden">
                {reviewItems.map((item) => (
                  <div key={item.worklog_id} className="rounded-lg border p-3 space-y-1">
                    <p className="font-medium">{item.task_name}</p>
                    <p className="text-sm text-muted-foreground">{item.freelancer_name}</p>
                    <p className="font-semibold">{formatUSD(item.amount)}</p>
                    <div className="space-y-2 pt-1">
                      <label className="flex items-center justify-between text-sm">
                        <span>Exclude this worklog</span>
                        <Checkbox
                          checked={excludedWorklogIds.includes(item.worklog_id)}
                          onCheckedChange={() => toggleExcludedWorklog(item.worklog_id)}
                          aria-label={`Exclude worklog ${item.task_name}`}
                        />
                      </label>
                      <label className="flex items-center justify-between text-sm">
                        <span>Exclude freelancer</span>
                        <Checkbox
                          checked={excludedFreelancerIds.includes(item.freelancer_id)}
                          onCheckedChange={() =>
                            toggleExcludedFreelancer(item.freelancer_id)
                          }
                          aria-label={`Exclude freelancer ${item.freelancer_name}`}
                        />
                      </label>
                    </div>
                    <textarea
                      className="w-full rounded-md border bg-transparent px-3 py-2 text-sm disabled:opacity-60"
                      rows={3}
                      placeholder="Exclusion reason"
                      value={excludeReasons[item.worklog_id] ?? ""}
                      disabled={
                        !excludedWorklogIds.includes(item.worklog_id) &&
                        !excludedFreelancerIds.includes(item.freelancer_id)
                      }
                      onChange={(event) =>
                        handleReasonChange(item.worklog_id, event.target.value)
                      }
                      aria-label="Exclusion reason"
                    />
                  </div>
                ))}
              </div>
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Task</TableHead>
                      <TableHead>Freelancer</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Exclude Worklog</TableHead>
                      <TableHead>Exclude Freelancer</TableHead>
                      <TableHead>Reason Note</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {reviewItems.map((item) => (
                      <TableRow key={item.worklog_id}>
                        <TableCell>{item.task_name}</TableCell>
                        <TableCell>{item.freelancer_name}</TableCell>
                        <TableCell>{formatUSD(item.amount)}</TableCell>
                        <TableCell>
                          <Checkbox
                            checked={excludedWorklogIds.includes(item.worklog_id)}
                            onCheckedChange={() => toggleExcludedWorklog(item.worklog_id)}
                            aria-label={`Exclude worklog ${item.task_name}`}
                          />
                        </TableCell>
                        <TableCell>
                          <Checkbox
                            checked={excludedFreelancerIds.includes(item.freelancer_id)}
                            onCheckedChange={() =>
                              toggleExcludedFreelancer(item.freelancer_id)
                            }
                            aria-label={`Exclude freelancer ${item.freelancer_name}`}
                          />
                        </TableCell>
                        <TableCell>
                          <textarea
                            className="w-52 rounded-md border bg-transparent px-2 py-1 text-xs disabled:opacity-60"
                            rows={2}
                            placeholder="Exclusion reason"
                            value={excludeReasons[item.worklog_id] ?? ""}
                            disabled={
                              !excludedWorklogIds.includes(item.worklog_id) &&
                              !excludedFreelancerIds.includes(item.freelancer_id)
                            }
                            onChange={(event) =>
                              handleReasonChange(item.worklog_id, event.target.value)
                            }
                            aria-label="Exclusion reason"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex flex-col gap-3 pt-6 md:flex-row md:items-center md:justify-between">
              <div className="text-sm text-muted-foreground">
                Date range: {toShortDate(dateFrom)} to {toShortDate(dateTo)}
              </div>
              <div className="flex items-center gap-2">
                <Button asChild variant="outline">
                  <Link to="/worklogs">Back</Link>
                </Button>
                <Button
                  onClick={() => confirmMutation.mutate()}
                  disabled={
                    confirmMutation.isPending || reviewSummary.total_payable_amount === 0
                  }
                >
                  {confirmMutation.isPending ? "Confirming..." : "Confirm Payment"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      <Dialog
        open={!!successData}
        onOpenChange={(open) => {
          if (!open) {
            setSuccessData(null)
          }
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Payment Confirmed</DialogTitle>
            <DialogDescription>
              Your remittance batch was created successfully.
            </DialogDescription>
          </DialogHeader>
          {!successData ? null : (
            <div className="space-y-2 text-sm">
              <p>
                Batch ID: <span className="font-medium">{successData.batchId}</span>
              </p>
              <p>
                Paid Worklogs: <span className="font-medium">{successData.paidCount}</span>
              </p>
              <p>
                Total Paid:{" "}
                <span className="font-medium">{formatUSD(successData.totalPaid)}</span>
              </p>
              <p>
                Confirmed At:{" "}
                <span className="font-medium">{successData.confirmedAt}</span>
              </p>
            </div>
          )}
          <DialogFooter>
            <Button
              type="button"
              onClick={() => {
                setSuccessData(null)
                navigate({ to: "/worklogs" })
              }}
            >
              Back To Worklogs
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function SummaryCard({
  icon,
  label,
  value,
}: {
  icon: ReactNode
  label: string
  value: string
}) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between gap-2 pt-6">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
          <p className="text-xl font-semibold">{value}</p>
        </div>
        <div className="rounded-md border p-2">{icon}</div>
      </CardContent>
    </Card>
  )
}
