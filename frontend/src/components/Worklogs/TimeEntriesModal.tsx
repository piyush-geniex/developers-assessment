import type { ColumnDef } from "@tanstack/react-table"
import { format } from "date-fns"

import { DataTable } from "@/components/Common/DataTable"
import { Avatar, AvatarImage } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { calculateEarnings, getTotalHours } from "@/lib/helpers"
import type { Freelancer, TimeEntry, Worklog } from "@/lib/types"

const timeEntryColumns: ColumnDef<TimeEntry>[] = [
  {
    accessorKey: "date",
    header: "Date",
    cell: ({ row }) => format(new Date(row.original.date), "MMM d, yyyy"),
  },
  {
    accessorKey: "hoursLogged",
    header: "Hours",
    cell: ({ row }) => `${row.original.hoursLogged} hrs`,
  },
  {
    accessorKey: "description",
    header: "Description",
  },
]

interface TimeEntriesModalProps {
  worklog: Worklog | null
  freelancer: Freelancer | null
  entries: TimeEntry[]
  onClose: () => void
}

export function TimeEntriesModal({
  worklog,
  freelancer,
  entries,
  onClose,
}: TimeEntriesModalProps) {
  const hours = getTotalHours(entries)
  const earnings = freelancer
    ? calculateEarnings(entries, freelancer.hourlyRate)
    : 0

  return (
    <Dialog open={!!worklog} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{worklog?.taskTitle}</DialogTitle>
          {freelancer && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Avatar className="size-5">
                <AvatarImage
                  src={freelancer.avatarUrl}
                  alt={freelancer.name}
                />
              </Avatar>
              {freelancer.name} &middot; {worklog?.projectName} &middot; $
              {freelancer.hourlyRate}/hr
            </div>
          )}
        </DialogHeader>

        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-lg border p-3">
            <div className="text-xs text-muted-foreground">Hours in range</div>
            <div className="text-lg font-semibold">{hours} hrs</div>
          </div>
          <div className="rounded-lg border p-3">
            <div className="text-xs text-muted-foreground">
              Earnings in range
            </div>
            <div className="text-lg font-semibold">${earnings.toFixed(2)}</div>
          </div>
          <div className="rounded-lg border p-3">
            <div className="text-xs text-muted-foreground">Entries</div>
            <div className="text-lg font-semibold">{entries.length}</div>
          </div>
        </div>

        <DataTable columns={timeEntryColumns} data={entries} />
      </DialogContent>
    </Dialog>
  )
}
