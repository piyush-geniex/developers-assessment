import { useQuery } from "@tanstack/react-query"
import {
  Link,
  Outlet,
  createFileRoute,
  useMatchRoute,
  useNavigate,
} from "@tanstack/react-router"
import { ArrowRight, CalendarDays, RefreshCcw } from "lucide-react"
import { useMemo, useState } from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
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

export const Route = createFileRoute("/_layout/worklogs")({
  component: WorklogsPage,
  head: () => ({
    meta: [
      {
        title: "Worklogs - FastAPI Cloud",
      },
    ],
  }),
})

const toDateInputValue = (iso: string) => iso.slice(0, 10)
const toStartISO = (dateString: string) => `${dateString}T00:00:00.000Z`
const toEndISO = (dateString: string) => `${dateString}T23:59:59.000Z`
const toShortDate = (iso: string) => iso.slice(0, 10)

function WorklogsPage() {
  const matchRoute = useMatchRoute()
  const navigate = useNavigate()
  const {
    dateFrom,
    dateTo,
    selectedWorklogIds,
    setDateRange,
    toggleSelection,
    setSelectedWorklogIds,
  } = useWorklogBatch()

  const [fromInput, setFromInput] = useState(toDateInputValue(dateFrom))
  const [toInput, setToInput] = useState(toDateInputValue(dateTo))

  const {
    data: response,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["worklogs", dateFrom, dateTo],
    queryFn: () => worklogsApi.list({ date_from: dateFrom, date_to: dateTo }),
  })

  const worklogs = response?.data ?? []
  const selectedCount = selectedWorklogIds.length
  const selectedTotal = useMemo(
    () =>
      worklogs
        .filter((item) => selectedWorklogIds.includes(item.id))
        .reduce((sum, item) => sum + item.total_amount, 0),
    [worklogs, selectedWorklogIds],
  )

  const applyDateFilter = () => {
    setDateRange(toStartISO(fromInput), toEndISO(toInput))
  }

  const allVisibleSelected =
    worklogs.length > 0 &&
    worklogs.every((worklog) => selectedWorklogIds.includes(worklog.id))

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedWorklogIds([])
      return
    }
    setSelectedWorklogIds(worklogs.map((worklog) => worklog.id))
  }

  const goToWorklogDetail = (worklogId: string) => {
    navigate({
      to: "/worklogs/$worklogId",
      params: { worklogId },
    })
  }

  const isDetailRoute = !!matchRoute({ to: "/worklogs/$worklogId" })
  if (isDetailRoute) {
    return <Outlet />
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-primary/30 bg-gradient-to-r from-primary/10 via-background to-background p-4 sm:p-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
              Worklog Payments
            </h1>
            <p className="text-sm text-muted-foreground">
              Review earned amounts, inspect entries, and prepare a payout batch.
            </p>
          </div>
          <div className="inline-flex w-fit items-center gap-2 rounded-lg border bg-background px-3 py-2">
            <CalendarDays className="size-4 text-muted-foreground" />
            <span className="text-sm font-medium">UTC cycle review</span>
          </div>
        </div>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Date Range Filter</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-[1fr_1fr_auto_auto]">
          <Input
            type="date"
            value={fromInput}
            onChange={(event) => setFromInput(event.target.value)}
            aria-label="Filter date from"
          />
          <Input
            type="date"
            value={toInput}
            onChange={(event) => setToInput(event.target.value)}
            aria-label="Filter date to"
          />
          <div className="flex gap-2 md:contents">
            <Button className="flex-1 md:flex-none" onClick={applyDateFilter}>
              Apply
            </Button>
            <Button
              className="flex-1 md:flex-none"
              variant="outline"
              onClick={() => refetch()}
              aria-label="Refresh"
            >
              <RefreshCcw className="size-4" />
              Refresh
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Worklogs</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-sm text-muted-foreground">Loading worklogs...</div>
          ) : error ? (
            <div className="text-sm text-destructive">
              Failed to load worklogs. Please try again.
            </div>
          ) : (
            <>
              <div className="space-y-3 md:hidden">
                {worklogs.map((worklog) => (
                  <div key={worklog.id} className="rounded-lg border p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold leading-tight">{worklog.task_name}</p>
                        <p className="text-sm text-muted-foreground">
                          {worklog.freelancer_name}
                        </p>
                      </div>
                      <p className="text-sm font-semibold">
                        {formatUSD(worklog.total_amount)}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                      <p className="truncate">Start: {worklog.period_start}</p>
                      <p className="truncate">End: {worklog.period_end}</p>
                      <p>Hours: {worklog.total_hours}</p>
                    </div>
                    <div className="grid gap-2">
                      <label className="flex items-center justify-between text-sm">
                        <span>Select</span>
                        <Checkbox
                          checked={selectedWorklogIds.includes(worklog.id)}
                          onCheckedChange={() => toggleSelection(worklog.id)}
                          aria-label={`Select worklog ${worklog.id}`}
                        />
                      </label>
                    </div>
                    <Button
                      variant="outline"
                      className="w-full"
                      type="button"
                      onClick={() => goToWorklogDetail(worklog.id)}
                    >
                      View Entries
                    </Button>
                  </div>
                ))}
              </div>

              <div className="hidden md:block">
                <Table className="text-xs lg:text-sm">
                  <TableHeader>
                    <TableRow>
                      <TableHead>
                        <div className="flex items-center gap-2">
                          <Checkbox
                            checked={allVisibleSelected}
                            onCheckedChange={toggleSelectAll}
                            aria-label="Select all worklogs"
                          />
                          <span>Select</span>
                        </div>
                      </TableHead>
                      <TableHead>Task</TableHead>
                      <TableHead>Freelancer</TableHead>
                      <TableHead>Period (UTC)</TableHead>
                      <TableHead>Total Hours</TableHead>
                      <TableHead>Total Amount</TableHead>
                      <TableHead>Entries</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {worklogs.map((worklog) => (
                      <TableRow key={worklog.id}>
                        <TableCell>
                          <Checkbox
                            checked={selectedWorklogIds.includes(worklog.id)}
                            onCheckedChange={() => toggleSelection(worklog.id)}
                            aria-label={`Select worklog ${worklog.id}`}
                          />
                        </TableCell>
                        <TableCell className="font-medium whitespace-normal break-words max-w-[12rem]">
                          {worklog.task_name}
                        </TableCell>
                        <TableCell className="whitespace-normal break-words max-w-[9rem]">
                          {worklog.freelancer_name}
                        </TableCell>
                        <TableCell className="whitespace-normal break-words max-w-[11rem]">
                          {toShortDate(worklog.period_start)} to{" "}
                          {toShortDate(worklog.period_end)}
                        </TableCell>
                        <TableCell>{worklog.total_hours}</TableCell>
                        <TableCell>{formatUSD(worklog.total_amount)}</TableCell>
                        <TableCell>
                          <Button
                            variant="outline"
                            size="sm"
                            type="button"
                            onClick={() => goToWorklogDetail(worklog.id)}
                          >
                            View
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-col gap-3 pt-6 md:flex-row md:items-center md:justify-between">
          <div className="text-sm text-muted-foreground">
            Selected: <span className="font-semibold text-foreground">{selectedCount}</span>{" "}
            worklogs | Subtotal:{" "}
            <span className="font-semibold text-foreground">{formatUSD(selectedTotal)}</span>
          </div>
          {selectedCount === 0 ? (
            <Button type="button" disabled>
              Continue To Review
              <ArrowRight className="size-4" />
            </Button>
          ) : (
            <Button asChild>
              <Link to="/payment-review">
                Continue To Review
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          )}
        </CardContent>
      </Card>

    </div>
  )
}
