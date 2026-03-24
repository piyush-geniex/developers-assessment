import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Separator } from "@/components/ui/separator"
import type { WorklogWithDetails } from "@/types/worklog"

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount)
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

interface WorklogDetailProps {
  worklog: WorklogWithDetails
}

export function WorklogDetail({ worklog }: WorklogDetailProps) {
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-sm text-muted-foreground">Task</p>
          <p className="font-medium">{worklog.task.title}</p>
          <p className="text-sm text-muted-foreground">{worklog.task.projectName}</p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Freelancer</p>
          <p className="font-medium">{worklog.freelancer.name}</p>
          <p className="text-sm text-muted-foreground">{worklog.freelancer.email}</p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Rate</p>
          <p className="font-medium">{formatCurrency(worklog.freelancer.hourlyRate)}/hr</p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Status</p>
          <Badge
            variant={
              worklog.status === "paid"
                ? "default"
                : worklog.status === "rejected"
                  ? "destructive"
                  : "secondary"
            }
          >
            {worklog.status}
          </Badge>
        </div>
      </div>

      <Separator />

      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold">Time Entries</h3>
          <div className="text-sm text-muted-foreground">
            {worklog.timeEntries.length} entries
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Date</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="text-right">Hours</TableHead>
              <TableHead className="text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {worklog.timeEntries.map((entry) => (
              <TableRow key={entry.id}>
                <TableCell>{formatDate(entry.date)}</TableCell>
                <TableCell>{entry.description}</TableCell>
                <TableCell className="text-right">{entry.hours}h</TableCell>
                <TableCell className="text-right">
                  {formatCurrency(entry.hours * worklog.freelancer.hourlyRate)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Separator />

      <div className="flex justify-between items-center px-1">
        <div>
          <p className="text-sm text-muted-foreground">Total Hours</p>
          <p className="text-lg font-semibold">{worklog.totalHours}h</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted-foreground">Total Earnings</p>
          <p className="text-lg font-semibold">{formatCurrency(worklog.totalEarnings)}</p>
        </div>
      </div>
    </div>
  )
}
