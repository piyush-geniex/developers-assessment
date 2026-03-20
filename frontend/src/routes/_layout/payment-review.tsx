import { createFileRoute, Link, useSearch } from "@tanstack/react-router"
import { ArrowLeft, CheckCircle, Trash2, UserX } from "lucide-react"
import { useCallback, useMemo, useState } from "react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { getFreelancerName, getWorklogById } from "@/data/mockData"
import type { Worklog } from "@/data/types"
import { formatDate } from "@/lib/formatDate"

interface PaymentSearchParams {
  ids?: string
}

export const Route = createFileRoute("/_layout/payment-review")({
  component: PaymentReviewPage,
  validateSearch: (search: Record<string, unknown>): PaymentSearchParams => ({
    ids: typeof search.ids === "string" ? search.ids : undefined,
  }),
  head: () => ({
    meta: [{ title: "Payment Review - Payment Dashboard" }],
  }),
})

interface FreelancerGroup {
  freelancerId: string
  freelancerName: string
  worklogs: Worklog[]
  totalHours: number
  totalEarnings: number
}

function PaymentReviewPage() {
  const { ids } = useSearch({ from: "/_layout/payment-review" })

  const initialWorklogs = useMemo(() => {
    if (!ids) return []
    return ids
      .split(",")
      .map((id) => getWorklogById(id.trim()))
      .filter((w): w is Worklog => w !== undefined)
  }, [ids])

  const [selectedWorklogs, setSelectedWorklogs] =
    useState<Worklog[]>(initialWorklogs)
  const [isConfirmed, setIsConfirmed] = useState(false)

  const removeWorklog = useCallback((worklogId: string) => {
    setSelectedWorklogs((prev) => prev.filter((w) => w.id !== worklogId))
  }, [])

  const removeFreelancer = useCallback((freelancerId: string) => {
    setSelectedWorklogs((prev) =>
      prev.filter((w) => w.freelancerId !== freelancerId),
    )
  }, [])

  const freelancerGroups = useMemo<FreelancerGroup[]>(() => {
    const groups = new Map<string, Worklog[]>()
    for (const w of selectedWorklogs) {
      const existing = groups.get(w.freelancerId)
      if (existing) {
        existing.push(w)
      } else {
        groups.set(w.freelancerId, [w])
      }
    }
    return Array.from(groups.entries()).map(([freelancerId, wls]) => ({
      freelancerId,
      freelancerName: getFreelancerName(freelancerId),
      worklogs: wls,
      totalHours: wls.reduce((sum, w) => sum + w.totalHours, 0),
      totalEarnings: wls.reduce((sum, w) => sum + w.totalEarnings, 0),
    }))
  }, [selectedWorklogs])

  const totals = useMemo(
    () => ({
      worklogs: selectedWorklogs.length,
      freelancers: freelancerGroups.length,
      hours: selectedWorklogs.reduce((sum, w) => sum + w.totalHours, 0),
      amount: selectedWorklogs.reduce((sum, w) => sum + w.totalEarnings, 0),
    }),
    [selectedWorklogs, freelancerGroups],
  )

  const handleConfirmPayment = useCallback(() => {
    setIsConfirmed(true)
    toast.success(
      `Payment of $${totals.amount.toLocaleString()} confirmed for ${totals.freelancers} freelancer(s)`,
      { duration: 5000 },
    )
  }, [totals])

  if (!ids || initialWorklogs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20">
        <h2 className="text-xl font-semibold">No worklogs selected</h2>
        <p className="text-muted-foreground">
          Select worklogs from the list to review them for payment.
        </p>
        <Link to="/worklogs">
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Go to Worklogs
          </Button>
        </Link>
      </div>
    )
  }

  if (isConfirmed) {
    return (
      <div className="flex flex-col items-center justify-center gap-6 py-20">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
          <CheckCircle className="h-8 w-8 text-primary" />
        </div>
        <div className="text-center">
          <h2 className="text-2xl font-bold">Payment Confirmed</h2>
          <p className="mt-2 text-muted-foreground">
            ${totals.amount.toLocaleString()} has been processed for{" "}
            {totals.freelancers} freelancer(s) across {totals.worklogs}{" "}
            worklog(s).
          </p>
        </div>
        <Link to="/worklogs">
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Worklogs
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Navigation */}
      <Link to="/worklogs">
        <Button
          variant="ghost"
          size="sm"
          className="gap-1.5 text-muted-foreground"
          aria-label="Back to worklogs list"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Worklogs
        </Button>
      </Link>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Payment Review</h1>
          <p className="text-muted-foreground">
            Review and confirm the payment batch before processing
          </p>
        </div>
        <Button
          onClick={handleConfirmPayment}
          disabled={selectedWorklogs.length === 0}
          aria-label="Confirm payment batch"
          className="gap-2"
        >
          <CheckCircle className="h-4 w-4" />
          Confirm Payment (${totals.amount.toLocaleString()})
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Worklogs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totals.worklogs}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Freelancers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totals.freelancers}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Hours
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totals.hours}h</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Amount
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${totals.amount.toLocaleString()}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Grouped by Freelancer */}
      {freelancerGroups.map((group) => (
        <Card key={group.freelancerId}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <div>
              <CardTitle className="text-lg">{group.freelancerName}</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                {group.worklogs.length} worklog(s) · {group.totalHours}h ·{" "}
                <span className="font-medium text-foreground">
                  ${group.totalEarnings.toLocaleString()}
                </span>
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => removeFreelancer(group.freelancerId)}
              aria-label={`Exclude all worklogs from ${group.freelancerName}`}
              className="text-destructive hover:text-destructive"
            >
              <UserX className="mr-1.5 h-4 w-4" />
              Exclude Freelancer
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Task</TableHead>
                  <TableHead className="text-right">Hours</TableHead>
                  <TableHead className="text-right">Earnings</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="w-12" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {group.worklogs.map((worklog) => (
                  <TableRow key={worklog.id}>
                    <TableCell>
                      <Link
                        to="/worklogs/$worklogId"
                        params={{ worklogId: worklog.id }}
                        className="font-medium text-primary hover:underline"
                      >
                        {worklog.taskName}
                      </Link>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {worklog.totalHours}h
                    </TableCell>
                    <TableCell className="text-right tabular-nums font-medium">
                      ${worklog.totalEarnings.toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{worklog.status}</Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {formatDate(worklog.createdAt)}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeWorklog(worklog.id)}
                        aria-label={`Remove ${worklog.taskName} from payment`}
                        className="h-8 w-8 text-destructive hover:text-destructive"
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
      ))}

      {/* Empty state after removing all */}
      {selectedWorklogs.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-4 py-16">
            <p className="text-muted-foreground">
              All worklogs have been excluded from this payment batch.
            </p>
            <Link to="/worklogs">
              <Button variant="outline">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Worklogs
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
