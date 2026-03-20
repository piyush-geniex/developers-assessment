import { createFileRoute, Link } from "@tanstack/react-router"
import { ArrowLeft, Clock, DollarSign, User } from "lucide-react"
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
import { getFreelancerById, getWorklogById } from "@/data/mockData"
import type { WorklogStatus } from "@/data/types"
import { formatDate, formatDateTime } from "@/lib/formatDate"

export const Route = createFileRoute("/_layout/worklogs/$worklogId")({
  component: WorklogDetailPage,
  head: () => ({
    meta: [{ title: "Worklog Details - Payment Dashboard" }],
  }),
})

const STATUS_VARIANT: Record<
  WorklogStatus,
  "default" | "secondary" | "destructive" | "outline"
> = {
  approved: "default",
  pending: "secondary",
  paid: "outline",
  rejected: "destructive",
}

function WorklogDetailPage() {
  const { worklogId } = Route.useParams()
  const worklog = getWorklogById(worklogId)

  if (!worklog) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20">
        <h2 className="text-xl font-semibold">Worklog not found</h2>
        <p className="text-muted-foreground">
          The worklog with ID &quot;{worklogId}&quot; does not exist.
        </p>
        <Link to="/worklogs">
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Worklogs
          </Button>
        </Link>
      </div>
    )
  }

  const freelancer = getFreelancerById(worklog.freelancerId)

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
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {worklog.taskName}
          </h1>
          <p className="text-muted-foreground mt-1">Worklog ID: {worklog.id}</p>
        </div>
        <Badge variant={STATUS_VARIANT[worklog.status]} className="text-sm">
          {worklog.status}
        </Badge>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <User className="h-4 w-4" />
              Freelancer
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="font-semibold">{freelancer?.name ?? "Unknown"}</div>
            <div className="text-sm text-muted-foreground">
              {freelancer?.email}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Clock className="h-4 w-4" />
              Total Hours
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums">
              {worklog.totalHours}h
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <DollarSign className="h-4 w-4" />
              Total Earnings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums">
              ${worklog.totalEarnings.toLocaleString()}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Hourly Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums">
              ${freelancer?.hourlyRate ?? 0}/hr
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Timestamps */}
      <div className="flex flex-wrap gap-6 text-sm text-muted-foreground">
        <span>
          <strong className="text-foreground">Created:</strong>{" "}
          {formatDateTime(worklog.createdAt)}
        </span>
        <span>
          <strong className="text-foreground">Updated:</strong>{" "}
          {formatDateTime(worklog.updatedAt)}
        </span>
      </div>

      {/* Time Entries Table */}
      <div>
        <h2 className="mb-4 text-lg font-semibold">
          Time Entries ({worklog.timeEntries.length})
        </h2>
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">#</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Hours</TableHead>
                  <TableHead>Description</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {worklog.timeEntries.map((entry, index) => (
                  <TableRow key={entry.id}>
                    <TableCell className="text-muted-foreground tabular-nums">
                      {index + 1}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {formatDate(entry.date)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums font-medium">
                      {entry.hours}h
                    </TableCell>
                    <TableCell>{entry.description}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
