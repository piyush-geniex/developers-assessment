import { createFileRoute, Link } from "@tanstack/react-router"
import {
  ArrowRight,
  Calendar,
  Clock,
  DollarSign,
  Search,
  X,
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
  formatCurrency,
  formatDate,
  formatHours,
  getWorklogsWithDetails,
} from "@/data/mock-worklogs"
import type { WorklogWithDetails } from "@/data/types"

export const Route = createFileRoute("/_layout/worklogs/")({
  component: WorklogsPage,
  head: () => ({
    meta: [{ title: "Worklogs - WorkLog Dashboard" }],
  }),
})

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  approved: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  paid: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  rejected: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${STATUS_STYLES[status] || ""}`}
    >
      {status}
    </span>
  )
}

function WorklogsPage() {
  const allWorklogs = useMemo(() => getWorklogsWithDetails(), [])

  const [searchQuery, setSearchQuery] = useState("")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [selectedWorklogs, setSelectedWorklogs] = useState<Set<string>>(
    new Set(),
  )

  const filteredWorklogs = useMemo(() => {
    let result = allWorklogs

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      result = result.filter(
        (wl) =>
          wl.task_name.toLowerCase().includes(query) ||
          wl.project.toLowerCase().includes(query) ||
          wl.freelancer.name.toLowerCase().includes(query),
      )
    }

    if (startDate) {
      const start = new Date(startDate)
      result = result.filter((wl) => new Date(wl.created_at) >= start)
    }
    if (endDate) {
      const end = new Date(endDate)
      end.setHours(23, 59, 59, 999)
      result = result.filter((wl) => new Date(wl.created_at) <= end)
    }

    return result
  }, [allWorklogs, searchQuery, startDate, endDate])

  const summaryStats = useMemo(() => {
    const totalEarnings = filteredWorklogs.reduce(
      (sum, wl) => sum + wl.total_earnings,
      0,
    )
    const totalHours = filteredWorklogs.reduce(
      (sum, wl) => sum + wl.total_hours,
      0,
    )
    const pendingCount = filteredWorklogs.filter(
      (wl) => wl.status === "pending",
    ).length
    return { totalEarnings, totalHours, pendingCount }
  }, [filteredWorklogs])

  const clearFilters = () => {
    setSearchQuery("")
    setStartDate("")
    setEndDate("")
  }

  const hasActiveFilters = searchQuery || startDate || endDate

  const toggleWorklogSelection = (worklogId: string) => {
    setSelectedWorklogs((prev) => {
      const next = new Set(prev)
      if (next.has(worklogId)) {
        next.delete(worklogId)
      } else {
        next.add(worklogId)
      }
      return next
    })
  }

  const selectAllPayable = () => {
    const payableIds = filteredWorklogs
      .filter((wl) => wl.status === "pending" || wl.status === "approved")
      .map((wl) => wl.id)
    setSelectedWorklogs(new Set(payableIds))
  }

  const clearSelection = () => {
    setSelectedWorklogs(new Set())
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Worklogs</h1>
          <p className="text-muted-foreground text-sm">
            Review freelancer time logs and manage payments
          </p>
        </div>
        {selectedWorklogs.size > 0 && (
          <Link
            to="/payments"
            search={{ worklogIds: Array.from(selectedWorklogs).join(",") }}
          >
            <Button>
              Review Payment ({selectedWorklogs.size})
              <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </Link>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <DollarSign className="h-4 w-4" />
              Total Earnings
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CardTitle className="text-2xl">
              {formatCurrency(summaryStats.totalEarnings)}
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
              {formatHours(summaryStats.totalHours)}
            </CardTitle>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              Pending Review
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CardTitle className="text-2xl">
              {summaryStats.pendingCount}
            </CardTitle>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label
                htmlFor="search"
                className="text-sm font-medium mb-1.5 block"
              >
                Search
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Search by task, project, or freelancer..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <div>
              <label
                htmlFor="start-date"
                className="text-sm font-medium mb-1.5 block"
              >
                From
              </label>
              <Input
                id="start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div>
              <label
                htmlFor="end-date"
                className="text-sm font-medium mb-1.5 block"
              >
                To
              </label>
              <Input
                id="end-date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                <X className="mr-1 h-4 w-4" />
                Clear
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center gap-3">
        <Button variant="outline" size="sm" onClick={selectAllPayable}>
          Select All Payable
        </Button>
        {selectedWorklogs.size > 0 && (
          <Button variant="ghost" size="sm" onClick={clearSelection}>
            Clear Selection ({selectedWorklogs.size})
          </Button>
        )}
        <span className="text-muted-foreground text-sm ml-auto">
          {filteredWorklogs.length} worklog{filteredWorklogs.length !== 1 && "s"}
        </span>
      </div>

      <WorklogTable
        worklogs={filteredWorklogs}
        selectedWorklogs={selectedWorklogs}
        onToggleSelection={toggleWorklogSelection}
      />
    </div>
  )
}

function WorklogTable({
  worklogs,
  selectedWorklogs,
  onToggleSelection,
}: {
  worklogs: WorklogWithDetails[]
  selectedWorklogs: Set<string>
  onToggleSelection: (id: string) => void
}) {
  if (worklogs.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <p className="text-muted-foreground">
            No worklogs found matching your filters.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-12" />
          <TableHead>Task</TableHead>
          <TableHead>Freelancer</TableHead>
          <TableHead>Project</TableHead>
          <TableHead>Hours</TableHead>
          <TableHead>Earnings</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Created</TableHead>
          <TableHead className="w-12" />
        </TableRow>
      </TableHeader>
      <TableBody>
        {worklogs.map((wl) => {
          const isSelected = selectedWorklogs.has(wl.id)
          const isPayable = wl.status === "pending" || wl.status === "approved"

          return (
            <TableRow
              key={wl.id}
              data-state={isSelected ? "selected" : undefined}
            >
              <TableCell>
                {isPayable && (
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => onToggleSelection(wl.id)}
                    aria-label={`Select ${wl.task_name} for payment`}
                    className="h-4 w-4 rounded border-input accent-primary"
                  />
                )}
              </TableCell>
              <TableCell className="font-medium">{wl.task_name}</TableCell>
              <TableCell>
                <div>
                  <p className="text-sm">{wl.freelancer.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatCurrency(wl.freelancer.hourly_rate)}/hr
                  </p>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="secondary">{wl.project}</Badge>
              </TableCell>
              <TableCell>{formatHours(wl.total_hours)}</TableCell>
              <TableCell className="font-medium">
                {formatCurrency(wl.total_earnings)}
              </TableCell>
              <TableCell>
                <StatusBadge status={wl.status} />
              </TableCell>
              <TableCell className="text-muted-foreground text-sm">
                {formatDate(wl.created_at)}
              </TableCell>
              <TableCell>
                <Link
                  to="/worklogs/$worklogId"
                  params={{ worklogId: wl.id }}
                  aria-label={`View details for ${wl.task_name}`}
                >
                  <Button variant="ghost" size="icon-sm">
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
