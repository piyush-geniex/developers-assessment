import { createFileRoute, Link, useNavigate } from "@tanstack/react-router"
import { useState } from "react"
import { format } from "date-fns"
import {
  ArrowLeftRight,
  CalendarIcon,
  CheckCircle,
  Clock,
  DollarSign,
  ExternalLink,
  Eye,
  FileText,
  MoreHorizontal,
  ThumbsUp,
  Users,
  X,
  XCircle,
} from "lucide-react"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

import { useWorklogs, useFreelancerMap, useTimeEntries } from "@/hooks/useWorklogStore"
import { updateWorklogStatus } from "@/data/worklog-store"

export const Route = createFileRoute("/_layout/worklogs")({
  component: WorklogsPage,
  head: () => ({
    meta: [
      {
        title: "Worklogs - Admin Dashboard",
      },
    ],
  }),
})

const statusConfig: Record<string, { label: string; className: string }> = {
  pending: {
    label: "Pending",
    className:
      "bg-zinc-100 text-zinc-700 border-zinc-300 dark:bg-zinc-700/50 dark:text-zinc-200 dark:border-zinc-600 hover:bg-zinc-100 dark:hover:bg-zinc-700/50",
  },
  approved: {
    label: "Approved",
    className:
      "bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-900/50 dark:text-emerald-300 dark:border-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-900/50",
  },
  rejected: {
    label: "Rejected",
    className:
      "bg-red-50 text-red-700 border-red-300 dark:bg-red-900/50 dark:text-red-300 dark:border-red-700 hover:bg-red-50 dark:hover:bg-red-900/50",
  },
  paid: {
    label: "Paid",
    className:
      "bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-900/30",
  },
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
}

const avatarColors = [
  "bg-violet-600",
  "bg-sky-600",
  "bg-amber-600",
  "bg-rose-600",
  "bg-emerald-600",
]

function getAvatarColor(id: string) {
  let hash = 0
  for (const ch of id) hash = ch.charCodeAt(0) + ((hash << 5) - hash)
  return avatarColors[Math.abs(hash) % avatarColors.length]
}

function WorklogsPage() {
  const [page, setPage] = useState(1)
  const [dateFrom, setDateFrom] = useState<Date | undefined>(undefined)
  const [dateTo, setDateTo] = useState<Date | undefined>(undefined)
  const [statusFilter, setStatusFilter] = useState("all")
  const [sortField, setSortField] = useState<"hours" | "earnings" | null>(null)
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc")
  const [previewWorklogId, setPreviewWorklogId] = useState<string | null>(null)
  const navigate = useNavigate()

  const worklogsData = useWorklogs()
  const freelancerMap = useFreelancerMap()
  const timeEntriesData = useTimeEntries()

  const allWorklogsWithEarnings = worklogsData.map((wl) => {
    const entries = timeEntriesData.filter((te) => te.worklog_id === wl.id)
    const totalHours = entries.reduce((sum, te) => sum + te.hours, 0)
    const freelancer = freelancerMap[wl.freelancer_id]
    const totalEarnings = totalHours * (freelancer?.hourly_rate || 0)
    return {
      ...wl,
      freelancer,
      entries,
      totalHours,
      totalEarnings,
    }
  })

  // Filtering
  let filteredWorklogs = allWorklogsWithEarnings.filter((wl) => {
    if (dateFrom && new Date(wl.period_start) < dateFrom) return false
    if (dateTo) {
      const to = new Date(dateTo)
      to.setHours(23, 59, 59, 999)
      if (new Date(wl.period_end) > to) return false
    }
    if (statusFilter !== "all" && wl.status !== statusFilter) return false
    return true
  })

  // Sorting
  if (sortField) {
    filteredWorklogs = [...filteredWorklogs].sort((a, b) => {
      const valA = sortField === "hours" ? a.totalHours : a.totalEarnings
      const valB = sortField === "hours" ? b.totalHours : b.totalEarnings
      return sortDir === "asc" ? valA - valB : valB - valA
    })
  }

  const isFiltered =
    dateFrom !== undefined || dateTo !== undefined || statusFilter !== "all"

  // Stats
  const totalEarnings = allWorklogsWithEarnings.reduce((s, wl) => s + wl.totalEarnings, 0)
  const totalHours = allWorklogsWithEarnings.reduce((s, wl) => s + wl.totalHours, 0)
  const pendingCount = allWorklogsWithEarnings.filter((wl) => wl.status === "pending").length
  const uniqueFreelancers = new Set(worklogsData.map((wl) => wl.freelancer_id)).size

  // Client-side pagination
  const pageSize = 10
  const displayed = filteredWorklogs.slice(
    (page - 1) * pageSize,
    page * pageSize,
  )
  const totalPages = Math.ceil(filteredWorklogs.length / pageSize)

  const toggleSort = (field: "hours" | "earnings") => {
    if (sortField === field) {
      if (sortDir === "desc") {
        setSortDir("asc")
      } else {
        // Third click — reset to no sort
        setSortField(null)
        setSortDir("desc")
      }
    } else {
      setSortField(field)
      setSortDir("desc")
    }
  }

  const clearFilters = () => {
    setDateFrom(undefined)
    setDateTo(undefined)
    setStatusFilter("all")
    setPage(1)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Worklogs</h1>
          <p className="text-sm text-muted-foreground">
            Review and manage freelancer work logs
          </p>
        </div>
        <Link
          to="/payment-review"
          search={{
            ...(dateFrom ? { from: format(dateFrom, "yyyy-MM-dd") } : {}),
            ...(dateTo ? { to: format(dateTo, "yyyy-MM-dd") } : {}),
          }}
        >
          <Button>
            <DollarSign className="h-4 w-4" />
            Review Payments
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <Card className="py-0">
          <CardContent className="flex items-center gap-3 px-4 py-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-900/30">
              <DollarSign className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total Earnings</p>
              <p className="text-lg font-bold tabular-nums">
                ${totalEarnings.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className="py-0">
          <CardContent className="flex items-center gap-3 px-4 py-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
              <Clock className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total Hours</p>
              <p className="text-lg font-bold tabular-nums">{totalHours}h</p>
            </div>
          </CardContent>
        </Card>
        <Card className="py-0">
          <CardContent className="flex items-center gap-3 px-4 py-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/30">
              <FileText className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Pending Review</p>
              <p className="text-lg font-bold tabular-nums">{pendingCount}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="py-0">
          <CardContent className="flex items-center gap-3 px-4 py-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-100 dark:bg-violet-900/30">
              <Users className="h-4 w-4 text-violet-600 dark:text-violet-400" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Freelancers</p>
              <p className="text-lg font-bold tabular-nums">{uniqueFreelancers}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters row */}
      <div className="flex items-center gap-3 flex-wrap">
        <Select
          value={statusFilter}
          onValueChange={(v) => {
            setStatusFilter(v)
            setPage(1)
          }}
        >
          <SelectTrigger className="w-[140px]" aria-label="Filter by status">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
            <SelectItem value="paid">Paid</SelectItem>
          </SelectContent>
        </Select>

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="w-[160px] justify-start text-left font-normal">
              <CalendarIcon className="mr-2 h-4 w-4 text-muted-foreground" />
              {dateFrom ? format(dateFrom, "yyyy-MM-dd") : "Start date"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={dateFrom}
              onSelect={(d) => {
                setDateFrom(d)
                setPage(1)
              }}
            />
          </PopoverContent>
        </Popover>

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="w-[160px] justify-start text-left font-normal">
              <CalendarIcon className="mr-2 h-4 w-4 text-muted-foreground" />
              {dateTo ? format(dateTo, "yyyy-MM-dd") : "End date"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={dateTo}
              onSelect={(d) => {
                setDateTo(d)
                setPage(1)
              }}
            />
          </PopoverContent>
        </Popover>

        {isFiltered && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="text-muted-foreground"
            aria-label="Clear all filters"
          >
            <X className="h-4 w-4 mr-1" />
            Clear filters
          </Button>
        )}

        {isFiltered && (
          <span className="text-sm text-muted-foreground ml-auto">
            {filteredWorklogs.length} of {allWorklogsWithEarnings.length}{" "}
            worklogs
          </span>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Freelancer</TableHead>
            <TableHead>Task</TableHead>
            <TableHead>Project</TableHead>
            <TableHead>
              <button
                type="button"
                className="flex items-center gap-1.5 uppercase hover:text-foreground transition-colors cursor-pointer"
                onClick={() => toggleSort("hours")}
                aria-label={`Sort by hours${sortField === "hours" ? `, currently ${sortDir}ending` : ""}`}
              >
                Hours
                <span className="inline-flex flex-col leading-none text-[10px] -space-y-0.5">
                  <span className={sortField === "hours" && sortDir === "asc" ? "text-foreground" : "opacity-30"}>▲</span>
                  <span className={sortField === "hours" && sortDir === "desc" ? "text-foreground" : "opacity-30"}>▼</span>
                </span>
              </button>
            </TableHead>
            <TableHead>
              <button
                type="button"
                className="flex items-center gap-1.5 uppercase hover:text-foreground transition-colors cursor-pointer"
                onClick={() => toggleSort("earnings")}
                aria-label={`Sort by earnings${sortField === "earnings" ? `, currently ${sortDir}ending` : ""}`}
              >
                Earnings
                <span className="inline-flex flex-col leading-none text-[10px] -space-y-0.5">
                  <span className={sortField === "earnings" && sortDir === "asc" ? "text-foreground" : "opacity-30"}>▲</span>
                  <span className={sortField === "earnings" && sortDir === "desc" ? "text-foreground" : "opacity-30"}>▼</span>
                </span>
              </button>
            </TableHead>
            <TableHead>Period</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="w-12" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {displayed.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={8}
                className="text-center py-12 text-muted-foreground"
              >
                No worklogs found matching your filters.
              </TableCell>
            </TableRow>
          ) : (
            displayed.map((wl) => {
              const config = statusConfig[wl.status] || statusConfig.pending
              return (
                <TableRow
                  key={wl.id}
                  className="cursor-pointer"
                  onClick={() => navigate({ to: "/worklogs/$worklogId", params: { worklogId: wl.id } })}
                >
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-medium text-white ${getAvatarColor(wl.freelancer_id)}`}
                      >
                        {getInitials(wl.freelancer?.name || "")}
                      </div>
                      <span className="font-medium text-sm whitespace-nowrap">
                        {wl.freelancer?.name}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="font-medium text-sm max-w-[240px] truncate block">
                      {wl.task}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm whitespace-nowrap">
                    {wl.project}
                  </TableCell>
                  <TableCell className="text-sm tabular-nums">
                    {wl.totalHours}h
                  </TableCell>
                  <TableCell className="font-medium text-sm tabular-nums">
                    $
                    {wl.totalEarnings.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                    })}
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm tabular-nums whitespace-nowrap">
                    {wl.period_start} – {wl.period_end}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={config.className}
                    >
                      {config.label}
                    </Badge>
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label="Worklog actions"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setPreviewWorklogId(wl.id)}>
                          <Eye className="h-4 w-4 mr-2" />
                          Quick view
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link
                            to="/worklogs/$worklogId"
                            params={{ worklogId: wl.id }}
                          >
                            <ExternalLink className="h-4 w-4 mr-2" />
                            View details
                          </Link>
                        </DropdownMenuItem>
                        {wl.status === "pending" && (
                          <DropdownMenuItem onClick={() => updateWorklogStatus(wl.id, "approved")}>
                            <ThumbsUp className="h-4 w-4 mr-2" />
                            Approve
                          </DropdownMenuItem>
                        )}
                        {wl.status === "pending" && (
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => updateWorklogStatus(wl.id, "rejected")}
                          >
                            <XCircle className="h-4 w-4 mr-2" />
                            Reject
                          </DropdownMenuItem>
                        )}
                        {(wl.status === "approved" || wl.status === "rejected") && (
                          <DropdownMenuItem onClick={() => updateWorklogStatus(wl.id, "pending")}>
                            <ArrowLeftRight className="h-4 w-4 mr-2" />
                            Revert to Pending
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              )
            })
          )}
        </TableBody>
      </Table>
      </div>

      {/* Pagination */}
      {filteredWorklogs.length > 0 && (
        <div className="flex items-center justify-between text-sm">
          <p className="text-muted-foreground">
            Showing {(page - 1) * pageSize + 1}–
            {Math.min(page * pageSize, filteredWorklogs.length)} of{" "}
            {filteredWorklogs.length}
          </p>
          {totalPages > 1 && (
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
                aria-label="Go to previous page"
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page === totalPages}
                onClick={() => setPage(page + 1)}
                aria-label="Go to next page"
              >
                Next
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Quick view modal */}
      <Dialog open={!!previewWorklogId} onOpenChange={(open) => !open && setPreviewWorklogId(null)}>
        <DialogContent className="sm:max-w-[680px] max-h-[85vh] flex flex-col overflow-hidden">
          {(() => {
            const wl = allWorklogsWithEarnings.find((w) => w.id === previewWorklogId)
            if (!wl) return null
            const config = statusConfig[wl.status] || statusConfig.pending
            return (
              <>
                <DialogHeader>
                  <div className="flex items-start justify-between gap-4 pr-6">
                    <div className="min-w-0">
                      <DialogTitle>{wl.task}</DialogTitle>
                      <p className="text-sm text-muted-foreground mt-1">{wl.project}</p>
                    </div>
                    <Badge variant="outline" className={`shrink-0 ${config.className}`}>
                      {config.label}
                    </Badge>
                  </div>
                </DialogHeader>

                {/* Summary row */}
                <div className="flex items-center justify-between gap-4 py-3 border-y">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-medium text-white ${getAvatarColor(wl.freelancer_id)}`}
                    >
                      {getInitials(wl.freelancer?.name || "")}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{wl.freelancer?.name}</p>
                      <p className="text-xs text-muted-foreground">${wl.freelancer?.hourly_rate.toFixed(2)}/hr</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6 shrink-0">
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground">Hours</p>
                      <p className="text-lg font-bold tabular-nums">{wl.totalHours}h</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Earnings</p>
                      <p className="text-lg font-bold tabular-nums">
                        ${wl.totalEarnings.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Time entries */}
                <div className="flex flex-col min-h-0 flex-1">
                  <p className="text-sm font-semibold mb-2 shrink-0">
                    Time Entries ({wl.entries.length})
                  </p>
                  <div className="overflow-y-auto space-y-0.5 min-h-0">
                    {wl.entries.map((entry) => (
                      <div
                        key={entry.id}
                        className="flex items-center gap-3 text-sm py-2 px-2.5 rounded-md hover:bg-muted/50"
                      >
                        <span className="text-muted-foreground tabular-nums text-xs shrink-0">
                          {entry.date}
                        </span>
                        <span className="flex-1 truncate">
                          {entry.description}
                        </span>
                        {entry.billable ? (
                          <CheckCircle className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                        ) : (
                          <span className="text-muted-foreground shrink-0 text-xs">—</span>
                        )}
                        <span className="tabular-nums text-muted-foreground text-xs shrink-0">
                          {entry.time_start}–{entry.time_end}
                        </span>
                        <span className="tabular-nums font-medium text-xs shrink-0">
                          {entry.hours}h
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer actions */}
                <div className="flex items-center justify-between pt-3 border-t shrink-0">
                  <div className="flex items-center gap-2">
                    {wl.status === "pending" && (
                      <>
                        <Button
                          size="sm"
                          className="bg-emerald-600 hover:bg-emerald-700 text-white"
                          onClick={() => updateWorklogStatus(wl.id, "approved")}
                        >
                          <ThumbsUp className="h-3.5 w-3.5 mr-1.5" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => updateWorklogStatus(wl.id, "rejected")}
                        >
                          <XCircle className="h-3.5 w-3.5 mr-1.5" />
                          Reject
                        </Button>
                      </>
                    )}
                    {(wl.status === "approved" || wl.status === "rejected") && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateWorklogStatus(wl.id, "pending")}
                      >
                        <ArrowLeftRight className="h-3.5 w-3.5 mr-1.5" />
                        Revert to Pending
                      </Button>
                    )}
                  </div>
                  <Link
                    to="/worklogs/$worklogId"
                    params={{ worklogId: wl.id }}
                    onClick={() => setPreviewWorklogId(null)}
                  >
                    <Button size="sm" variant="outline">
                      View Full Details
                    </Button>
                  </Link>
                </div>
              </>
            )
          })()}
        </DialogContent>
      </Dialog>
    </div>
  )
}
