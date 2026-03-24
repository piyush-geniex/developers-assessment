import { createFileRoute, Link } from "@tanstack/react-router"
import { ArrowLeft, Calendar, Clock, DollarSign, User } from "lucide-react"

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
  formatDate,
  formatHours,
  getWorklogById,
} from "@/data/mock-worklogs"

export const Route = createFileRoute("/_layout/worklogs/$worklogId")({
  component: WorklogDetailPage,
  head: () => ({
    meta: [{ title: "Worklog Details - WorkLog Dashboard" }],
  }),
})

const STATUS_STYLES: Record<string, string> = {
  pending:
    "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  approved:
    "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  paid: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  rejected:
    "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
}

function WorklogDetailPage() {
  const { worklogId } = Route.useParams()
  const worklog = getWorklogById(worklogId)

  if (!worklog) {
    return (
      <div className="space-y-4">
        <Link to="/worklogs">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-1 h-4 w-4" />
            Back to Worklogs
          </Button>
        </Link>
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">Worklog not found.</p>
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

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold">{worklog.task_name}</h1>
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${STATUS_STYLES[worklog.status] || ""}`}
            >
              {worklog.status}
            </span>
          </div>
          <p className="text-muted-foreground text-sm mt-1">
            <Badge variant="secondary">{worklog.project}</Badge>
          </p>
        </div>
        {(worklog.status === "pending" || worklog.status === "approved") && (
          <Link
            to="/payments"
            search={{ worklogIds: worklog.id }}
          >
            <Button>
              <DollarSign className="mr-1 h-4 w-4" />
              Process Payment
            </Button>
          </Link>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <User className="h-4 w-4" />
              Freelancer
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="font-semibold">{worklog.freelancer.name}</p>
            <p className="text-xs text-muted-foreground">
              {worklog.freelancer.email}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <DollarSign className="h-4 w-4" />
              Hourly Rate
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CardTitle className="text-xl">
              {formatCurrency(worklog.freelancer.hourly_rate)}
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
            <CardTitle className="text-xl">
              {formatHours(worklog.total_hours)}
            </CardTitle>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <DollarSign className="h-4 w-4" />
              Total Earnings
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CardTitle className="text-xl">
              {formatCurrency(worklog.total_earnings)}
            </CardTitle>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Details</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4 text-sm">
            <div>
              <dt className="text-muted-foreground">Created</dt>
              <dd className="font-medium flex items-center gap-1.5 mt-0.5">
                <Calendar className="h-3.5 w-3.5" />
                {formatDate(worklog.created_at)}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Last Updated</dt>
              <dd className="font-medium flex items-center gap-1.5 mt-0.5">
                <Calendar className="h-3.5 w-3.5" />
                {formatDate(worklog.updated_at)}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Time Entries</dt>
              <dd className="font-medium mt-0.5">
                {worklog.time_entries.length}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Worklog ID</dt>
              <dd className="font-mono text-xs mt-0.5">{worklog.id}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <div>
        <h2 className="text-lg font-semibold mb-4">Time Entries</h2>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Hours</TableHead>
              <TableHead>Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {worklog.time_entries.map((entry) => (
              <TableRow key={entry.id}>
                <TableCell className="text-muted-foreground">
                  {formatDate(entry.date)}
                </TableCell>
                <TableCell>{entry.description}</TableCell>
                <TableCell>{formatHours(entry.hours)}</TableCell>
                <TableCell className="font-medium">
                  {formatCurrency(entry.hours * worklog.freelancer.hourly_rate)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
