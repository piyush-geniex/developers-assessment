import type { ColumnDef } from "@tanstack/react-table";
import { ArrowUpRight } from "lucide-react";

import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";

export type WorklogTableRow = {
  id: string;
  freelancerName: string;
  freelancerAvatarUrl?: string;
  taskTitle: string;
  projectName: string;
  hours: number;
  earnings: number;
  entriesCount: number;
};

export function getWorklogColumns(opts: {
  onViewEntries: (rowId: string) => void;
}): ColumnDef<WorklogTableRow>[] {
  return [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all worklogs"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label={`Select ${row.original.taskTitle}`}
        />
      ),
    },
    {
      accessorKey: "freelancerName",
      header: "Freelancer",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Avatar className="size-8">
            <AvatarImage
              src={row.original.freelancerAvatarUrl}
              alt={row.original.freelancerName}
            />
          </Avatar>
          <span className="font-medium">{row.original.freelancerName}</span>
        </div>
      ),
    },
    {
      accessorKey: "taskTitle",
      header: "Task",
      cell: ({ row }) => (
        <div>
          <div className="font-medium">{row.original.taskTitle}</div>
          <div className="text-sm text-muted-foreground">
            {row.original.projectName}
          </div>
        </div>
      ),
    },
    {
      accessorKey: "hours",
      header: "Hours",
      cell: ({ row }) => <span>{row.original.hours} hrs</span>,
    },
    {
      accessorKey: "earnings",
      header: "Earnings",
      cell: ({ row }) => <span>${row.original.earnings.toFixed(2)}</span>,
    },
    {
      id: "entries",
      header: "Entries",
      cell: ({ row }) => (
        <button
          type="button"
          className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
          onClick={() => opts.onViewEntries(row.original.id)}
          aria-label={`View entries for ${row.original.taskTitle}`}
        >
          {row.original.entriesCount}{" "}
          {row.original.entriesCount === 1 ? "entry" : "entries"}
          <ArrowUpRight className="size-3" />
        </button>
      ),
    },
  ];
}
