import { createFileRoute } from "@tanstack/react-router"
import { Eye, LoaderCircle } from "lucide-react"
import { useEffect, useMemo, useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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
import {
  fetchFreelancers,
  fetchPaymentSummaries,
  fetchTimeEntries,
  fetchWorklogs,
} from "@/mock/worklogApi"

type FilterTab = "date" | "freelancer"

const PAGE_SIZE = 4

export const Route = createFileRoute("/_layout/worklogs")({
  component: WorklogPaymentsPage,
  head: () => ({
    meta: [
      {
        title: "Worklog Payments - FastAPI Cloud",
      },
    ],
  }),
})

function WorklogPaymentsPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [worklogs, setWorklogs] = useState<any[]>([])
  const [timeEntries, setTimeEntries] = useState<any[]>([])
  const [freelancers, setFreelancers] = useState<any[]>([])
  const [paymentSummaries, setPaymentSummaries] = useState<any[]>([])

  const [activeFilterTab, setActiveFilterTab] = useState<FilterTab>("date")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [page, setPage] = useState(1)

  const [selectedWorklogId, setSelectedWorklogId] = useState("")
  const [selectedWorklogIds, setSelectedWorklogIds] = useState<string[]>([])
  const [excludedWorklogIds, setExcludedWorklogIds] = useState<string[]>([])
  const [excludedFreelancerIds, setExcludedFreelancerIds] = useState<string[]>([])
  const [confirmedPaymentBatchId, setConfirmedPaymentBatchId] = useState("")

  useEffect(() => {
    const loadMockResponses = async () => {
      try {
        setIsLoading(true)
        setError("")

        const [worklogsResponse, entriesResponse, freelancersResponse, summaries] =
          await Promise.all([
            fetchWorklogs(),
            fetchTimeEntries(),
            fetchFreelancers(),
            fetchPaymentSummaries(),
          ])

        setWorklogs(worklogsResponse.data || [])
        setTimeEntries(entriesResponse.data || [])
        setFreelancers(freelancersResponse.data || [])
        setPaymentSummaries(summaries.data || [])

        const currentCycle = summaries.data?.[0]
        if (currentCycle) {
          setStartDate(currentCycle.cycle_start.slice(0, 10))
          setEndDate(currentCycle.cycle_end.slice(0, 10))
        }
      } catch (loadError) {
        setError("Failed to load worklogs. Please try again.")
        console.error(loadError)
      } finally {
        setIsLoading(false)
      }
    }

    loadMockResponses()
  }, [])

  const freelancerById = useMemo(() => {
    return freelancers.reduce(
      (acc: Record<string, any>, freelancer: any) => {
        acc[freelancer.id] = freelancer
        return acc
      },
      {}
    )
  }, [freelancers])

  const filteredWorklogs = useMemo(() => {
    if (!startDate && !endDate) {
      return worklogs
    }

    return worklogs.filter((worklog) => {
      const rangeStart = new Date(`${startDate || "1900-01-01"}T00:00:00.000Z`)
      const rangeEnd = new Date(`${endDate || "2999-12-31"}T23:59:59.999Z`)
      const worklogStart = new Date(worklog.period_start)
      const worklogEnd = new Date(worklog.period_end)

      return worklogStart >= rangeStart && worklogEnd <= rangeEnd
    })
  }, [worklogs, startDate, endDate])

  const totalPages = Math.max(1, Math.ceil(filteredWorklogs.length / PAGE_SIZE))
  const currentPageWorklogs = filteredWorklogs.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  )

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages)
    }
  }, [page, totalPages])

  useEffect(() => {
    setPage(1)
  }, [startDate, endDate])

  const selectedWorklogs = useMemo(() => {
    return worklogs.filter((worklog) => selectedWorklogIds.includes(worklog.id))
  }, [worklogs, selectedWorklogIds])

  const selectedFreelancers = useMemo(() => {
    return freelancers.filter((freelancer) =>
      selectedWorklogs.some((worklog) => worklog.freelancer_id === freelancer.id)
    )
  }, [freelancers, selectedWorklogs])

  const includedWorklogs = useMemo(() => {
    return selectedWorklogs.filter((worklog) => {
      return (
        !excludedWorklogIds.includes(worklog.id) &&
        !excludedFreelancerIds.includes(worklog.freelancer_id)
      )
    })
  }, [selectedWorklogs, excludedWorklogIds, excludedFreelancerIds])

  const includedWorklogIds = useMemo(() => {
    return includedWorklogs.map((worklog) => worklog.id)
  }, [includedWorklogs])

  const includedEntries = useMemo(() => {
    return timeEntries.filter((entry) => includedWorklogIds.includes(entry.worklog_id))
  }, [timeEntries, includedWorklogIds])

  const selectedWorklog = useMemo(() => {
    return worklogs.find((worklog) => worklog.id === selectedWorklogId)
  }, [worklogs, selectedWorklogId])

  const selectedWorklogEntries = useMemo(() => {
    return timeEntries.filter((entry) => entry.worklog_id === selectedWorklogId)
  }, [timeEntries, selectedWorklogId])

  const totalBatchAmount = includedEntries.reduce(
    (sum, entry) => sum + Number(entry.amount || 0),
    0
  )
  const totalBatchHours = includedEntries.reduce(
    (sum, entry) => sum + Number(entry.hours || 0),
    0
  )

  const selectAllCurrentPage = (checked: boolean) => {
    if (!checked) {
      setSelectedWorklogIds((previous) =>
        previous.filter(
          (selectedId) =>
            !currentPageWorklogs.some((worklog) => worklog.id === selectedId)
        )
      )
      return
    }

    setSelectedWorklogIds((previous) => {
      const merged = new Set(previous)
      for (const worklog of currentPageWorklogs) {
        merged.add(worklog.id)
      }
      return Array.from(merged)
    })
  }

  const toggleWorklogSelection = (worklogId: string, checked: boolean) => {
    setSelectedWorklogIds((previous) => {
      if (!checked) {
        return previous.filter((id) => id !== worklogId)
      }
      return Array.from(new Set([...previous, worklogId]))
    })

    if (!checked) {
      setExcludedWorklogIds((previous) => previous.filter((id) => id !== worklogId))
    }
  }

  const toggleWorklogExclusion = (worklogId: string, checked: boolean) => {
    setExcludedWorklogIds((previous) => {
      if (!checked) {
        return previous.filter((id) => id !== worklogId)
      }
      return Array.from(new Set([...previous, worklogId]))
    })
  }

  const toggleFreelancerExclusion = (freelancerId: string, checked: boolean) => {
    setExcludedFreelancerIds((previous) => {
      if (!checked) {
        return previous.filter((id) => id !== freelancerId)
      }
      return Array.from(new Set([...previous, freelancerId]))
    })
  }

  useEffect(() => {
    setConfirmedPaymentBatchId("")
  }, [selectedWorklogIds, excludedWorklogIds, excludedFreelancerIds])

  const confirmPayment = () => {
    if (includedWorklogs.length === 0) {
      return
    }
    const paymentSummary = paymentSummaries[0]
    const batchId = paymentSummary?.cycle_id || "manual-cycle"
    setConfirmedPaymentBatchId(batchId)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24 text-muted-foreground">
        <LoaderCircle className="mr-2 h-5 w-5 animate-spin" />
        Loading worklogs...
      </div>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Unable to load worklogs</CardTitle>
          <CardDescription>{error}</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Worklog Payment Dashboard</h1>
        <p className="text-muted-foreground">
          Review worklogs, filter by payment period, and confirm payout batches.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Eligibility Filters</CardTitle>
          <CardDescription>
            Use exclusive tabs to adjust payment eligibility criteria.
          </CardDescription>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant={activeFilterTab === "date" ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveFilterTab("date")}
              aria-label="Show date range filters"
            >
              Date range
            </Button>
            <Button
              variant={activeFilterTab === "freelancer" ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveFilterTab("freelancer")}
              aria-label="Show freelancer exclusions"
            >
              Freelancer exclusions
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {activeFilterTab === "date" ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="payment-start-date" className="text-sm font-medium">
                  Start date
                </label>
                <Input
                  id="payment-start-date"
                  type="date"
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                  aria-label="Select filter start date"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="payment-end-date" className="text-sm font-medium">
                  End date
                </label>
                <Input
                  id="payment-end-date"
                  type="date"
                  value={endDate}
                  onChange={(event) => setEndDate(event.target.value)}
                  aria-label="Select filter end date"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {selectedFreelancers.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Select worklogs first, then exclude freelancers from this batch.
                </p>
              ) : (
                selectedFreelancers.map((freelancer) => (
                  <label
                    key={freelancer.id}
                    className="flex items-center gap-3 rounded-md border p-3"
                  >
                    <Checkbox
                      checked={excludedFreelancerIds.includes(freelancer.id)}
                      onCheckedChange={(checked) =>
                        toggleFreelancerExclusion(freelancer.id, checked === true)
                      }
                      aria-label={`Exclude freelancer ${freelancer.name} from payment batch`}
                    />
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">{freelancer.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {freelancer.email}
                      </span>
                    </div>
                  </label>
                ))
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Worklogs</CardTitle>
          <CardDescription>
            Select worklogs for payment and drill down into time entries.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[56px]">
                  <Checkbox
                    checked={
                      currentPageWorklogs.length > 0 &&
                      currentPageWorklogs.every((worklog) =>
                        selectedWorklogIds.includes(worklog.id)
                      )
                    }
                    onCheckedChange={(checked) => selectAllCurrentPage(checked === true)}
                    aria-label="Select all worklogs on current page"
                  />
                </TableHead>
                <TableHead>Task</TableHead>
                <TableHead>Freelancer</TableHead>
                <TableHead>Period start (UTC)</TableHead>
                <TableHead>Period end (UTC)</TableHead>
                <TableHead>Total earnings</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {currentPageWorklogs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                    No worklogs found for the selected date range.
                  </TableCell>
                </TableRow>
              ) : (
                currentPageWorklogs.map((worklog) => {
                  const freelancer = freelancerById[worklog.freelancer_id]
                  return (
                    <TableRow key={worklog.id}>
                      <TableCell>
                        <Checkbox
                          checked={selectedWorklogIds.includes(worklog.id)}
                          onCheckedChange={(checked) =>
                            toggleWorklogSelection(worklog.id, checked === true)
                          }
                          aria-label={`Select worklog ${worklog.task_name}`}
                        />
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium">{worklog.task_name}</span>
                          <span className="text-xs text-muted-foreground">
                            {worklog.id}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>{freelancer?.name || worklog.freelancer_id}</TableCell>
                      <TableCell>{worklog.period_start}</TableCell>
                      <TableCell>{worklog.period_end}</TableCell>
                      <TableCell>${Number(worklog.total_earnings).toFixed(2)}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedWorklogId(worklog.id)}
                          aria-label={`View time entries for ${worklog.task_name}`}
                        >
                          <Eye className="h-4 w-4" />
                          View entries
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>

          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Page {page} of {totalPages}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((previous) => Math.max(1, previous - 1))}
                aria-label="Go to previous worklog page"
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() =>
                  setPage((previous) => Math.min(totalPages, previous + 1))
                }
                aria-label="Go to next worklog page"
              >
                Next
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Worklog Details</CardTitle>
          <CardDescription>
            Drill down into individual time entries before including work in payment.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!selectedWorklog ? (
            <p className="text-sm text-muted-foreground">
              Choose a worklog from the table to inspect its entries.
            </p>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary">{selectedWorklog.task_name}</Badge>
                <Badge variant="outline">{selectedWorklog.id}</Badge>
                <Badge variant="outline">
                  {freelancerById[selectedWorklog.freelancer_id]?.name ||
                    selectedWorklog.freelancer_id}
                </Badge>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Description</TableHead>
                    <TableHead>Started at (UTC)</TableHead>
                    <TableHead>Ended at (UTC)</TableHead>
                    <TableHead>Hours</TableHead>
                    <TableHead>Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {selectedWorklogEntries.map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell>{entry.description}</TableCell>
                      <TableCell>{entry.started_at}</TableCell>
                      <TableCell>{entry.ended_at}</TableCell>
                      <TableCell>{entry.hours}</TableCell>
                      <TableCell>${Number(entry.amount).toFixed(2)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Payment Review</CardTitle>
          <CardDescription>
            Exclude specific worklogs or freelancers and confirm the final payment batch.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {selectedWorklogs.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Select at least one worklog to start reviewing a payment batch.
            </p>
          ) : (
            <>
              <div className="space-y-3">
                <h3 className="text-sm font-semibold">Selected worklogs</h3>
                {selectedWorklogs.map((worklog) => (
                  <label
                    key={worklog.id}
                    className="flex items-center justify-between gap-4 rounded-md border p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{worklog.task_name}</p>
                      <p className="text-xs text-muted-foreground">
                        {worklog.id} -{" "}
                        {freelancerById[worklog.freelancer_id]?.name ||
                          worklog.freelancer_id}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">Exclude</span>
                      <Checkbox
                        checked={excludedWorklogIds.includes(worklog.id)}
                        onCheckedChange={(checked) =>
                          toggleWorklogExclusion(worklog.id, checked === true)
                        }
                        aria-label={`Exclude worklog ${worklog.task_name} from selection`}
                      />
                    </div>
                  </label>
                ))}
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold">Included time entries</h3>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Worklog</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Started at (UTC)</TableHead>
                      <TableHead>Ended at (UTC)</TableHead>
                      <TableHead>Hours</TableHead>
                      <TableHead>Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {includedEntries.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={6}
                          className="py-8 text-center text-muted-foreground"
                        >
                          No entries left after exclusions.
                        </TableCell>
                      </TableRow>
                    ) : (
                      includedEntries.map((entry) => (
                        <TableRow key={entry.id}>
                          <TableCell>{entry.worklog_id}</TableCell>
                          <TableCell>{entry.description}</TableCell>
                          <TableCell>{entry.started_at}</TableCell>
                          <TableCell>{entry.ended_at}</TableCell>
                          <TableCell>{entry.hours}</TableCell>
                          <TableCell>${Number(entry.amount).toFixed(2)}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>

              <div className="grid gap-3 rounded-md border p-4 md:grid-cols-3">
                <div>
                  <p className="text-xs text-muted-foreground">Included worklogs</p>
                  <p className="text-xl font-semibold">{includedWorklogs.length}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Included hours</p>
                  <p className="text-xl font-semibold">{totalBatchHours.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Batch total</p>
                  <p className="text-xl font-semibold">${totalBatchAmount.toFixed(2)}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">
                  Excluded freelancers: {excludedFreelancerIds.length} | Excluded
                  worklogs: {excludedWorklogIds.length}
                </p>
                <Button
                  onClick={confirmPayment}
                  disabled={includedWorklogs.length === 0}
                  aria-label="Confirm payment batch"
                >
                  Confirm payment
                </Button>
              </div>
            </>
          )}

          {confirmedPaymentBatchId ? (
            <div className="rounded-md border border-green-600/40 bg-green-600/10 p-4">
              <p className="text-sm font-medium text-green-300">
                Payment batch {confirmedPaymentBatchId} confirmed for{" "}
                {includedWorklogs.length} worklogs and ${totalBatchAmount.toFixed(2)}.
              </p>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  )
}
