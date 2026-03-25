import { Calendar, Clock, CreditCard, DollarSign, User, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { Freelancer, Worklog } from "@/data/worklogs"

const STATUS_STYLE: Record<string, string> = {
  pending: "bg-red-500/10 text-red-500 border-red-500/20",
  in_progress: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
  completed: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  paid: "bg-blue-500/10 text-blue-500 border-blue-500/20",
}

const STATUS_DOT: Record<string, string> = {
  pending: "bg-red-500",
  in_progress: "bg-yellow-500",
  completed: "bg-emerald-500",
  paid: "bg-blue-500",
}

const STATUS_LABEL: Record<string, string> = {
  pending: "Pending",
  in_progress: "In Progress",
  completed: "Completed",
  paid: "Paid",
}

interface Props {
  worklog: Worklog | null
  freelancer: Freelancer | undefined
  open: boolean
  onClose: () => void
  isSelected: boolean
  onToggle: () => void
}

export function WorklogDetail({
  worklog,
  freelancer,
  open,
  onClose,
  isSelected,
  onToggle,
}: Props) {
  if (!worklog) return null

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <div className="flex items-start justify-between gap-3 pr-6">
            <div>
              <DialogTitle className="text-lg">{worklog.taskName}</DialogTitle>
              <p className="text-sm text-muted-foreground mt-0.5">
                {worklog.taskDescription}
              </p>
            </div>
            <span
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLE[worklog.status]}`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[worklog.status]}`}
              />
              {STATUS_LABEL[worklog.status]}
            </span>
          </div>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-3">
          {[
            {
              icon: User,
              accent: "bg-violet-500/10 text-violet-500",
              label: "Freelancer",
              line1: freelancer?.name ?? "Unknown",
              line2: `$${freelancer?.hourlyRate}/hr`,
            },
            {
              icon: Calendar,
              accent: "bg-blue-500/10 text-blue-500",
              label: "Period",
              line1: worklog.periodStart,
              line2: `→ ${worklog.periodEnd}`,
            },
            {
              icon: Clock,
              accent: "bg-orange-500/10 text-orange-500",
              label: "Total Hours",
              line1: `${worklog.totalHours}h`,
              line2: `${worklog.entries.length} entries`,
            },
            {
              icon: DollarSign,
              accent: "bg-emerald-500/10 text-emerald-500",
              label: "Total Earnings",
              line1: `$${worklog.totalEarnings.toFixed(2)}`,
              line2: `at $${freelancer?.hourlyRate}/hr`,
            },
          ].map(({ icon: Icon, accent, label, line1, line2 }) => (
            <div
              key={label}
              className="flex items-center gap-3 rounded-lg border bg-muted/30 p-3"
            >
              <span className={`p-1.5 rounded-md ${accent}`}>
                <Icon className="h-3.5 w-3.5" />
              </span>
              <div>
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="text-sm font-medium">{line1}</p>
                <p className="text-xs text-muted-foreground">{line2}</p>
              </div>
            </div>
          ))}
        </div>

        <Separator />

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
            Time Entries
          </p>
          <div className="rounded-lg border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent bg-muted/30">
                  <TableHead className="text-xs">Date</TableHead>
                  <TableHead className="text-xs">Description</TableHead>
                  <TableHead className="text-xs text-right">Hours</TableHead>
                  <TableHead className="text-xs text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {worklog.entries.map((e) => (
                  <TableRow key={e.id}>
                    <TableCell className="text-xs text-muted-foreground py-2 whitespace-nowrap">
                      {e.date}
                    </TableCell>
                    <TableCell className="text-xs py-2">
                      {e.description}
                    </TableCell>
                    <TableCell className="text-xs text-right py-2 tabular-nums">
                      {e.hours}h
                    </TableCell>
                    <TableCell className="text-xs text-right py-2 tabular-nums font-medium">
                      ${((freelancer?.hourlyRate ?? 0) * e.hours).toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
          {worklog.status !== "paid" && (
            <Button
              size="sm"
              variant={isSelected ? "destructive" : "default"}
              className="gap-2"
              onClick={() => {
                onToggle()
                onClose()
              }}
            >
              {isSelected ? (
                <>
                  <X className="h-3.5 w-3.5" />
                  Remove from Payment
                </>
              ) : (
                <>
                  <CreditCard className="h-3.5 w-3.5" />
                  Add to Payment
                </>
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
