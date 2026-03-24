import { createFileRoute, Link } from "@tanstack/react-router"
import {
  ArrowLeft,
  CheckCircle,
  Clock,
  DollarSign,
  Trash2,
  UserX,
} from "lucide-react"
import { useMemo, useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  formatCurrency,
  formatHours,
  getWorklogsWithDetails,
} from "@/data/mock-worklogs"
import type { WorklogWithDetails } from "@/data/types"

type PaymentSearch = {
  worklogIds?: string
}

export const Route = createFileRoute("/_layout/payments")({
  component: PaymentsPage,
  validateSearch: (search: Record<string, unknown>): PaymentSearch => ({
    worklogIds: (search.worklogIds as string) || "",
  }),
  head: () => ({
    meta: [{ title: "Payment Review - WorkLog Dashboard" }],
  }),
})

function PaymentsPage() {
  const { worklogIds } = Route.useSearch()
  const allWorklogs = useMemo(() => getWorklogsWithDetails(), [])

  const initialIds = useMemo(() => {
    if (worklogIds) {
      return new Set(worklogIds.split(",").filter(Boolean))
    }
    return new Set(
      allWorklogs
        .filter((wl) => wl.status === "pending" || wl.status === "approved")
        .map((wl) => wl.id),
    )
  }, [worklogIds, allWorklogs])

  const [includedWorklogIds, setIncludedWorklogIds] = useState<Set<string>>(initialIds)
  const [excludedFreelancers, setExcludedFreelancers] = useState<Set<string>>(new Set())
  const [isConfirmed, setIsConfirmed] = useState(false)

  const paymentWorklogs = useMemo(() => {
    return allWorklogs.filter(
      (wl) =>
        includedWorklogIds.has(wl.id) &&
        !excludedFreelancers.has(wl.freelancer_id),
    )
  }, [allWorklogs, includedWorklogIds, excludedFreelancers])

  const groupedByFreelancer = useMemo(() => {
    const groups: Record<string, WorklogWithDetails[]> = {}
    for (const wl of paymentWorklogs) {
      if (!groups[wl.freelancer_id]) {
        groups[wl.freelancer_id] = []
      }
      groups[wl.freelancer_id].push(wl)
    }
    return groups
  }, [paymentWorklogs])

  const totalAmount = useMemo(
    () => paymentWorklogs.reduce((sum, wl) => sum + wl.total_earnings, 0),
    [paymentWorklogs],
  )

  const totalHours = useMemo(
    () => paymentWorklogs.reduce((sum, wl) => sum + wl.total_hours, 0),
    [paymentWorklogs],
  )

  const removeWorklog = (worklogId: string) => {
    setIncludedWorklogIds((prev) => {
      const next = new Set(prev)
      next.delete(worklogId)
      return next
    })
  }

  const toggleFreelancerExclusion = (freelancerId: string) => {
    setExcludedFreelancers((prev) => {
      const next = new Set(prev)
      if (next.has(freelancerId)) {
        next.delete(freelancerId)
      } else {
        next.add(freelancerId)
      }
      return next
    })
  }

  const handleConfirmPayment = () => {
    setIsConfirmed(true)
  }

  if (isConfirmed) {
    const handleNewBatch = () => {
      const payableIds = new Set(
        allWorklogs
          .filter((wl) => wl.status === "pending" || wl.status === "approved")
          .map((wl) => wl.id),
      )
      setIncludedWorklogIds(payableIds)
      setExcludedFreelancers(new Set())
      setIsConfirmed(false)
    }

    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="py-16 text-center space-y-4">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />
            <h2 className="text-2xl font-semibold">Payment Confirmed</h2>
            <p className="text-muted-foreground max-w-md mx-auto">
              Payment batch of {formatCurrency(totalAmount)} for{" "}
              {paymentWorklogs.length} worklog
              {paymentWorklogs.length !== 1 && "s"} has been submitted for
              processing.
            </p>
            <div className="flex justify-center gap-3 pt-4">
              <Link to="/worklogs">
                <Button variant="outline">Back to Worklogs</Button>
              </Link>
              <Button onClick={handleNewBatch}>
                New Payment Batch
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Back Navigation */}
      <Link to="/worklogs">
        <Button variant="ghost" size="sm">
          <ArrowLeft className="mr-1 h-4 w-4" />
          Back to Worklogs
        </Button>
      </Link>

      <div>
        <h1 className="text-2xl font-semibold">Payment Review</h1>
        <p className="text-muted-foreground text-sm">
          Review and confirm the payment batch before processing
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <DollarSign className="h-4 w-4" />
              Batch Total
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CardTitle className="text-2xl">
              {formatCurrency(totalAmount)}
            </CardTitle>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <Clock className="h-4 w-4" />
              Total Hours
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CardTitle className="text-2xl">
              {formatHours(totalHours)}
            </CardTitle>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Freelancers</CardDescription>
          </CardHeader>
          <CardContent>
            <CardTitle className="text-2xl">
              {Object.keys(groupedByFreelancer).length}
            </CardTitle>
          </CardContent>
        </Card>
      </div>

      {Object.keys(groupedByFreelancer).length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">
              No worklogs in this payment batch. Go back and select worklogs to
              pay.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {Object.entries(groupedByFreelancer).map(
            ([freelancerId, freelancerWorklogs]) => {
              const freelancer = freelancerWorklogs[0].freelancer
              const freelancerTotal = freelancerWorklogs.reduce(
                (sum, wl) => sum + wl.total_earnings,
                0,
              )
              const freelancerHours = freelancerWorklogs.reduce(
                (sum, wl) => sum + wl.total_hours,
                0,
              )

              return (
                <Card key={freelancerId}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-base">
                          {freelancer.name}
                        </CardTitle>
                        <CardDescription>
                          {freelancer.email} &middot;{" "}
                          {formatCurrency(freelancer.hourly_rate)}/hr &middot;{" "}
                          {formatHours(freelancerHours)} &middot;{" "}
                          {formatCurrency(freelancerTotal)}
                        </CardDescription>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          toggleFreelancerExclusion(freelancerId)
                        }
                        aria-label={`Exclude ${freelancer.name} from payment`}
                        className="text-destructive hover:text-destructive"
                      >
                        <UserX className="mr-1 h-4 w-4" />
                        Exclude Freelancer
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Task</TableHead>
                          <TableHead>Project</TableHead>
                          <TableHead>Hours</TableHead>
                          <TableHead>Amount</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="w-12" />
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {freelancerWorklogs.map((wl) => (
                          <TableRow key={wl.id}>
                            <TableCell className="font-medium">
                              <Link
                                to="/worklogs/$worklogId"
                                params={{ worklogId: wl.id }}
                                className="hover:underline"
                              >
                                {wl.task_name}
                              </Link>
                            </TableCell>
                            <TableCell>
                              <Badge variant="secondary">{wl.project}</Badge>
                            </TableCell>
                            <TableCell>{formatHours(wl.total_hours)}</TableCell>
                            <TableCell className="font-medium">
                              {formatCurrency(wl.total_earnings)}
                            </TableCell>
                            <TableCell>
                              <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400">
                                {wl.status}
                              </span>
                            </TableCell>
                            <TableCell>
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                onClick={() => removeWorklog(wl.id)}
                                aria-label={`Remove ${wl.task_name} from payment`}
                                className="text-destructive hover:text-destructive"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              )
            },
          )}
        </div>
      )}

      {excludedFreelancers.size > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Excluded Freelancers</CardTitle>
            <CardDescription>
              These freelancers have been excluded from this payment batch
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {Array.from(excludedFreelancers).map((freelancerId) => {
                const freelancer = allWorklogs.find(
                  (wl) => wl.freelancer_id === freelancerId,
                )?.freelancer
                if (!freelancer) return null
                return (
                  <Badge
                    key={freelancerId}
                    variant="outline"
                    className="cursor-pointer gap-1.5 pr-1.5"
                    onClick={() => toggleFreelancerExclusion(freelancerId)}
                  >
                    {freelancer.name}
                    <span className="text-xs" aria-label={`Re-include ${freelancer.name}`}>
                      ✕
                    </span>
                  </Badge>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {paymentWorklogs.length > 0 && (
        <div className="flex justify-end gap-3 pt-2">
          <Link to="/worklogs">
            <Button variant="outline">Cancel</Button>
          </Link>
          <Button onClick={handleConfirmPayment}>
            <CheckCircle className="mr-1 h-4 w-4" />
            Confirm Payment ({formatCurrency(totalAmount)})
          </Button>
        </div>
      )}
    </div>
  )
}
