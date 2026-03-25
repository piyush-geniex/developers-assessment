import { createFileRoute, Link } from "@tanstack/react-router"
import { useState } from "react"
import {
  ArrowLeft,
  CalendarIcon,
  CheckCircle,
  Clock,
  DollarSign,
  ThumbsUp,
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

import { useWorklogs, useFreelancers, useTimeEntries } from "@/hooks/useWorklogStore"
import { updateWorklogStatus } from "@/data/worklog-store"

export const Route = createFileRoute("/_layout/worklogs_/$worklogId")({
  component: WorklogDetailPage,
  head: () => ({
    meta: [
      {
        title: "Worklog Details - Admin Dashboard",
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

function WorklogDetailPage() {
  const { worklogId } = Route.useParams()
  const [page, setPage] = useState(1)

  const worklogsData = useWorklogs()
  const freelancersData = useFreelancers()
  const timeEntriesData = useTimeEntries()

  const worklog = worklogsData.find((wl) => wl.id === worklogId)
  const freelancer = worklog
    ? freelancersData.find((f) => f.id === worklog.freelancer_id)
    : null
  const entries = worklog
    ? timeEntriesData.filter((te) => te.worklog_id === worklog.id)
    : []
  const totalHours = entries.reduce((sum, te) => sum + te.hours, 0)
  const billableHours = entries
    .filter((te) => te.billable)
    .reduce((sum, te) => sum + te.hours, 0)
  const totalEarnings = totalHours * (freelancer?.hourly_rate || 0)

  const pageSize = 10
  const displayed = entries.slice((page - 1) * pageSize, page * pageSize)
  const totalPages = Math.ceil(entries.length / pageSize)

  if (!worklog) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <p className="text-destructive">Worklog not found.</p>
        <Link
          to="/worklogs"
          className="mt-4 text-primary hover:underline text-sm"
        >
          Back to worklogs
        </Link>
      </div>
    )
  }

  const config = statusConfig[worklog.status] || statusConfig.pending

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <Link
          to="/worklogs"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4"
          aria-label="Back to worklogs"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Worklogs
        </Link>

        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              {worklog.task}
            </h1>
            <p className="text-muted-foreground">{worklog.project}</p>
          </div>
          <div className="flex items-center gap-2">
            {worklog.status === "pending" && (
              <>
                <Button
                  size="sm"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white"
                  onClick={() => updateWorklogStatus(worklog.id, "approved")}
                >
                  <ThumbsUp className="h-4 w-4" />
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => updateWorklogStatus(worklog.id, "rejected")}
                >
                  <XCircle className="h-4 w-4" />
                  Reject
                </Button>
              </>
            )}
            {(worklog.status === "approved" || worklog.status === "rejected") && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => updateWorklogStatus(worklog.id, "pending")}
              >
                Revert to Pending
              </Button>
            )}
            <Badge variant="outline" className={config.className}>
              {config.label}
            </Badge>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <Card className="py-0">
          <CardContent className="flex items-center gap-3 px-4 py-3">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-medium text-white ${getAvatarColor(worklog.freelancer_id)}`}
            >
              {getInitials(freelancer?.name || "")}
            </div>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Freelancer</p>
              <p className="font-semibold text-sm truncate">{freelancer?.name}</p>
              <p className="text-xs text-muted-foreground truncate">{freelancer?.email}</p>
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
              <p className="text-xs text-muted-foreground">Billable: {billableHours}h</p>
            </div>
          </CardContent>
        </Card>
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
              <p className="text-xs text-muted-foreground">${freelancer?.hourly_rate.toFixed(2)}/hr</p>
            </div>
          </CardContent>
        </Card>
        <Card className="py-0">
          <CardContent className="flex items-center gap-3 px-4 py-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/30">
              <CalendarIcon className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Period</p>
              <p className="text-sm font-bold tabular-nums">{worklog.period_start}</p>
              <p className="text-xs text-muted-foreground">to {worklog.period_end}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Time entries */}
      <div>
        <h2 className="text-lg font-semibold">
          Time Entries ({entries.length})
        </h2>
      </div>

      <div className="overflow-x-auto rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Time</TableHead>
            <TableHead>Hours</TableHead>
            <TableHead>Billable</TableHead>
            <TableHead>Notes</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {displayed.map((entry) => (
            <TableRow key={entry.id}>
              <TableCell className="tabular-nums text-sm">
                {entry.date}
              </TableCell>
              <TableCell className="font-medium text-sm max-w-xs">
                {entry.description}
              </TableCell>
              <TableCell className="text-muted-foreground text-sm tabular-nums">
                {entry.time_start} – {entry.time_end}
              </TableCell>
              <TableCell className="font-medium text-sm tabular-nums">
                {entry.hours}h
              </TableCell>
              <TableCell>
                {entry.billable ? (
                  <CheckCircle className="h-4 w-4 text-emerald-500" />
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </TableCell>
              <TableCell className="text-muted-foreground text-sm max-w-xs truncate">
                {entry.notes || (
                  <span className="italic">No notes</span>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <p className="text-muted-foreground">
            Showing {(page - 1) * pageSize + 1}–
            {Math.min(page * pageSize, entries.length)} of {entries.length}
          </p>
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
        </div>
      )}
    </div>
  )
}
