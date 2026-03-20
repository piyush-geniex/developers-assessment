import { createFileRoute, Link } from "@tanstack/react-router"
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Filter,
  X,
} from "lucide-react"
import { useCallback, useMemo, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { freelancers, getFreelancerName, worklogs } from "@/data/mockData"
import type { Worklog, WorklogStatus } from "@/data/types"
import { formatDate } from "@/lib/formatDate"

export const Route = createFileRoute("/_layout/worklogs/")({
  component: WorklogsPage,
  head: () => ({
    meta: [{ title: "Worklogs - Payment Dashboard" }],
  }),
})

const PAGE_SIZE = 10

const STATUS_VARIANT: Record<
  WorklogStatus,
  "default" | "secondary" | "destructive" | "outline"
> = {
  approved: "default",
  pending: "secondary",
  paid: "outline",
  rejected: "destructive",
}

type ActiveFilter = "none" | "dateRange" | "status" | "freelancer"

function WorklogsPage() {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [page, setPage] = useState(1)
  const [activeFilter, setActiveFilter] = useState<ActiveFilter>("none")

  // Filter values
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const [statusFilter, setStatusFilter] = useState<WorklogStatus | "">("")
  const [freelancerFilter, setFreelancerFilter] = useState("")

  const filteredWorklogs = useMemo(() => {
    let result = worklogs

    if (dateFrom) {
      const from = new Date(dateFrom)
      result = result.filter((w) => new Date(w.createdAt) >= from)
    }
    if (dateTo) {
      const to = new Date(dateTo)
      to.setHours(23, 59, 59, 999)
      result = result.filter((w) => new Date(w.createdAt) <= to)
    }
    if (statusFilter) {
      result = result.filter((w) => w.status === statusFilter)
    }
    if (freelancerFilter) {
      result = result.filter((w) => w.freelancerId === freelancerFilter)
    }

    return result
  }, [dateFrom, dateTo, statusFilter, freelancerFilter])

  const totalPages = Math.max(1, Math.ceil(filteredWorklogs.length / PAGE_SIZE))
  const paginatedWorklogs = useMemo(
    () => filteredWorklogs.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [filteredWorklogs, page],
  )

  const handleSelectAll = useCallback(
    (checked: boolean) => {
      if (checked) {
        setSelectedIds(new Set(filteredWorklogs.map((w) => w.id)))
      } else {
        setSelectedIds(new Set())
      }
    },
    [filteredWorklogs],
  )

  const handleSelectOne = useCallback((id: string, checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (checked) {
        next.add(id)
      } else {
        next.delete(id)
      }
      return next
    })
  }, [])

  const toggleFilter = useCallback((filter: ActiveFilter) => {
    setActiveFilter((prev) => (prev === filter ? "none" : filter))
  }, [])

  const clearFilters = useCallback(() => {
    setDateFrom("")
    setDateTo("")
    setStatusFilter("")
    setFreelancerFilter("")
    setActiveFilter("none")
    setPage(1)
  }, [])

  const hasActiveFilters =
    dateFrom || dateTo || statusFilter || freelancerFilter

  const allOnPageSelected =
    paginatedWorklogs.length > 0 &&
    paginatedWorklogs.every((w) => selectedIds.has(w.id))

  const summaryStats = useMemo(() => {
    const selected = worklogs.filter((w) => selectedIds.has(w.id))
    return {
      count: selected.length,
      totalAmount: selected.reduce((sum, w) => sum + w.totalEarnings, 0),
      totalHours: selected.reduce((sum, w) => sum + w.totalHours, 0),
    }
  }, [selectedIds])

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Worklogs</h1>
          <p className="text-muted-foreground">
            Review freelancer worklogs and process payments
          </p>
        </div>
        {selectedIds.size > 0 && (
          <Link
            to="/payment-review"
            search={{ ids: Array.from(selectedIds).join(",") }}
          >
            <Button aria-label="Review selected worklogs for payment">
              <CreditCard className="mr-2 h-4 w-4" />
              Review Payment ({summaryStats.count})
            </Button>
          </Link>
        )}
      </div>

      {/* Summary Cards */}
      {selectedIds.size > 0 && (
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Selected Worklogs
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summaryStats.count}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Hours
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {summaryStats.totalHours}h
              </div>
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
                ${summaryStats.totalAmount.toLocaleString()}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <FilterTab
          label="Date Range"
          icon={<Calendar className="h-3.5 w-3.5" />}
          active={activeFilter === "dateRange"}
          onClick={() => toggleFilter("dateRange")}
          hasValue={!!(dateFrom || dateTo)}
        />
        <FilterTab
          label="Status"
          icon={<Filter className="h-3.5 w-3.5" />}
          active={activeFilter === "status"}
          onClick={() => toggleFilter("status")}
          hasValue={!!statusFilter}
        />
        <FilterTab
          label="Freelancer"
          icon={<Filter className="h-3.5 w-3.5" />}
          active={activeFilter === "freelancer"}
          onClick={() => toggleFilter("freelancer")}
          hasValue={!!freelancerFilter}
        />
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            aria-label="Clear all filters"
            className="text-muted-foreground"
          >
            <X className="mr-1 h-3.5 w-3.5" />
            Clear
          </Button>
        )}
      </div>

      {/* Expanded Filter Panel */}
      {activeFilter === "dateRange" && (
        <Card>
          <CardContent className="flex flex-wrap items-end gap-4 pt-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="dateFrom" className="text-sm font-medium">
                From
              </label>
              <input
                id="dateFrom"
                type="date"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value)
                  setPage(1)
                }}
                className="rounded-md border border-input bg-background px-3 py-2 text-sm [color-scheme:dark] cursor-pointer"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="dateTo" className="text-sm font-medium">
                To
              </label>
              <input
                id="dateTo"
                type="date"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value)
                  setPage(1)
                }}
                className="rounded-md border border-input bg-background px-3 py-2 text-sm [color-scheme:dark] cursor-pointer"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {activeFilter === "status" && (
        <Card>
          <CardContent className="pt-4">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as WorklogStatus | "")
                setPage(1)
              }}
              aria-label="Filter by status"
              className="rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="paid">Paid</option>
              <option value="rejected">Rejected</option>
            </select>
          </CardContent>
        </Card>
      )}

      {activeFilter === "freelancer" && (
        <Card>
          <CardContent className="pt-4">
            <select
              value={freelancerFilter}
              onChange={(e) => {
                setFreelancerFilter(e.target.value)
                setPage(1)
              }}
              aria-label="Filter by freelancer"
              className="rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="">All Freelancers</option>
              {freelancers.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </CardContent>
        </Card>
      )}

      {/* Worklogs Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <Checkbox
                    checked={allOnPageSelected}
                    onCheckedChange={(checked) =>
                      handleSelectAll(checked === true)
                    }
                    aria-label="Select all worklogs on this page"
                  />
                </TableHead>
                <TableHead>Task</TableHead>
                <TableHead>Freelancer</TableHead>
                <TableHead className="text-right">Hours</TableHead>
                <TableHead className="text-right">Earnings</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedWorklogs.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="h-24 text-center text-muted-foreground"
                  >
                    No worklogs found matching your filters.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedWorklogs.map((worklog) => (
                  <WorklogRow
                    key={worklog.id}
                    worklog={worklog}
                    selected={selectedIds.has(worklog.id)}
                    onSelect={handleSelectOne}
                  />
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {(page - 1) * PAGE_SIZE + 1}–
            {Math.min(page * PAGE_SIZE, filteredWorklogs.length)} of{" "}
            {filteredWorklogs.length} worklogs
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm font-medium">
              {page} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}



function FilterTab({
  label,
  icon,
  active,
  onClick,
  hasValue,
}: {
  label: string
  icon: React.ReactNode
  active: boolean
  onClick: () => void
  hasValue: boolean
}) {
  return (
    <Button
      variant={active ? "default" : "outline"}
      size="sm"
      onClick={onClick}
      aria-label={`Filter by ${label}`}
      className={hasValue && !active ? "border-primary text-primary" : ""}
    >
      {icon}
      <span className="ml-1.5">{label}</span>
      {hasValue && !active && (
        <span className="ml-1 h-1.5 w-1.5 rounded-full bg-primary" />
      )}
    </Button>
  )
}

function WorklogRow({
  worklog,
  selected,
  onSelect,
}: {
  worklog: Worklog
  selected: boolean
  onSelect: (id: string, checked: boolean) => void
}) {
  return (
    <TableRow
      className={selected ? "bg-muted/50" : ""}
      data-state={selected ? "selected" : undefined}
    >
      <TableCell>
        <Checkbox
          checked={selected}
          onCheckedChange={(checked) => onSelect(worklog.id, checked === true)}
          aria-label={`Select worklog ${worklog.taskName}`}
        />
      </TableCell>
      <TableCell>
        <Link
          to="/worklogs/$worklogId"
          params={{ worklogId: worklog.id }}
          className="font-medium text-primary hover:underline"
        >
          {worklog.taskName}
        </Link>
      </TableCell>
      <TableCell className="text-muted-foreground">
        {getFreelancerName(worklog.freelancerId)}
      </TableCell>
      <TableCell className="text-right tabular-nums">
        {worklog.totalHours}h
      </TableCell>
      <TableCell className="text-right tabular-nums font-medium">
        ${worklog.totalEarnings.toLocaleString()}
      </TableCell>
      <TableCell>
        <Badge variant={STATUS_VARIANT[worklog.status]}>{worklog.status}</Badge>
      </TableCell>
      <TableCell className="text-muted-foreground text-sm">
        {formatDate(worklog.createdAt)}
      </TableCell>
    </TableRow>
  )
}
