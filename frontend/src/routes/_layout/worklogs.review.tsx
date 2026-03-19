import { useQuery } from "@tanstack/react-query"
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router"
import { useCallback, useEffect, useMemo, useRef } from "react"
import PendingWorklogReview from "@/components/Pending/PendingWorklogReview"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import useCustomToast from "@/hooks/useCustomToast"
import { getPaymentBatchStorageState } from "@/lib/paymentBatch"
import type { PaymentDashboardWorklogRow } from "@/mock/paymentDashboardService"
import { fetchWorklogsSummaryByDateRange } from "@/mock/paymentDashboardService"
import { formatCurrency } from "@/utils"

function isWorklogIncluded(
  row: PaymentDashboardWorklogRow,
  excludedWorklogIds: string[],
  excludedFreelancerIds: string[],
) {
  return (
    !excludedWorklogIds.includes(row.id) &&
    !excludedFreelancerIds.includes(row.freelancer_id)
  )
}

function ReviewPage() {
  const navigate = useNavigate()
  const { showSuccessToast } = useCustomToast()
  const redirectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const stored = getPaymentBatchStorageState()

  const {
    from_utc_date,
    to_utc_date,
    excluded_worklog_ids,
    excluded_freelancer_ids,
  } = stored

  const { data: worklogs = [], isLoading } = useQuery({
    queryKey: ["review_worklogs", from_utc_date, to_utc_date],
    queryFn: () =>
      fetchWorklogsSummaryByDateRange({
        from_utc_date,
        to_utc_date,
      }),
  })

  const includedRows = useMemo(
    () =>
      worklogs.filter((row) =>
        isWorklogIncluded(row, excluded_worklog_ids, excluded_freelancer_ids),
      ),
    [worklogs, excluded_worklog_ids, excluded_freelancer_ids],
  )

  const excludedRows = useMemo(
    () =>
      worklogs.filter(
        (row) =>
          excluded_worklog_ids.includes(row.id) ||
          excluded_freelancer_ids.includes(row.freelancer_id),
      ),
    [worklogs, excluded_worklog_ids, excluded_freelancer_ids],
  )

  const totalEarnings = useMemo(() => {
    return includedRows.reduce((acc, row) => acc + row.total_earnings, 0)
  }, [includedRows])

  const freelancerCount = useMemo(() => {
    return new Set(includedRows.map((r) => r.freelancer_id)).size
  }, [includedRows])

  useEffect(() => {
    return () => {
      if (redirectTimeoutRef.current) {
        clearTimeout(redirectTimeoutRef.current)
      }
    }
  }, [])

  const handleConfirmPayment = useCallback(() => {
    showSuccessToast("Payment confirmed. Redirecting to worklogs...")
    redirectTimeoutRef.current = setTimeout(() => {
      navigate({ to: "/worklogs" })
    }, 2500)
  }, [navigate, showSuccessToast])

  if (isLoading) {
    return <PendingWorklogReview />
  }

  return (
    <div className="flex flex-col gap-6 p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Payment Review</h1>
          <p className="text-muted-foreground text-sm">
            Review included worklogs before confirming payment.
          </p>
        </div>

        <Button variant="outline" asChild>
          <Link to="/worklogs">Back</Link>
        </Button>
      </div>

      {/* Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Summary</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <div className="text-muted-foreground">Included Worklogs</div>
            <div className="font-semibold">{includedRows.length}</div>
          </div>

          <div>
            <div className="text-muted-foreground">Freelancers</div>
            <div className="font-semibold">{freelancerCount}</div>
          </div>

          <div>
            <div className="text-muted-foreground">Excluded Worklogs</div>
            <div className="font-semibold">{excludedRows.length}</div>
          </div>

          <div>
            <div className="text-muted-foreground">Total Payout</div>
            <div className="font-bold text-lg">
              {formatCurrency(totalEarnings)}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Included Worklogs */}
      <Card>
        <CardHeader>
          <CardTitle>Included Worklogs</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {includedRows.length === 0 ? (
            <div className="text-sm text-muted-foreground">
              No worklogs included.
            </div>
          ) : (
            includedRows.map((row) => (
              <div
                key={row.id}
                className="flex items-center justify-between border rounded-md p-3"
              >
                <div>
                  <div className="font-medium">{row.task_title}</div>
                  <div className="text-xs text-muted-foreground">
                    {row.freelancer_name}
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-medium">
                    {formatCurrency(row.total_earnings)}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {row.total_hours.toFixed(2)} hrs
                  </div>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Excluded Worklogs */}
      {excludedRows.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Excluded</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {excludedRows.map((row) => {
              const excludedByFreelancer = excluded_freelancer_ids.includes(
                row.freelancer_id,
              )

              return (
                <div
                  key={row.id}
                  className="flex items-center justify-between border rounded-md p-3 opacity-60"
                >
                  <div>
                    <div className="font-medium line-through">
                      {row.task_title}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {row.freelancer_name}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge variant="destructive">
                      {excludedByFreelancer
                        ? "Freelancer excluded"
                        : "Excluded"}
                    </Badge>
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>
      )}

      <Separator />

      {/* Footer */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          Please confirm before proceeding with payment.
        </div>

        <Button
          size="lg"
          disabled={includedRows.length === 0}
          onClick={handleConfirmPayment}
        >
          Confirm Payment ({formatCurrency(totalEarnings)})
        </Button>
      </div>
    </div>
  )
}

export const Route = createFileRoute("/_layout/worklogs/review")({
  component: ReviewPage,
})
