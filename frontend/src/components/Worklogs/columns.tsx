import type { ColumnDef } from "@tanstack/react-table";
import { MoreVertical } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export type WorklogTableRow = {
  id: string;
  taskId: string;
  taskName: string;
  projectName: string;
  freelancerId: string;
  freelancerName: string;
  freelancerEmail: string;
  hourlyRate: number;
  totalHours: number;
  totalEarnings: number;
  entriesCount: number;
  status: "open" | "ready_for_payment" | "paid";
  submittedAt: string;
};

type ColumnsOptions = {
  selectedIds: string[];
  excludedWorklogIds: string[];
  excludedFreelancerIds: string[];
  onToggleSelect: (id: string) => void;
  onToggleExcludeWorklog: (id: string) => void;
  onToggleExcludeFreelancer: (freelancerId: string) => void;
  onViewDetails: (id: string) => void;
};

export function getColumns({
  selectedIds,
  excludedWorklogIds,
  excludedFreelancerIds,
  onToggleSelect,
  onToggleExcludeWorklog,
  onToggleExcludeFreelancer,
  onViewDetails,
}: ColumnsOptions): ColumnDef<WorklogTableRow>[] {
  return [
    {
      id: "select",
      header: "Select",
      cell: ({ row }) => {
        const worklog = row.original;
        const isSelected = selectedIds.includes(worklog.id);

        return (
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() => onToggleSelect(worklog.id)}
            className="h-4 w-4"
          />
        );
      },
    },
    {
      accessorKey: "taskName",
      header: "Task",
      cell: ({ row }) => (
        <div className="min-w-[220px]">
          <div className="font-medium truncate">{row.original.taskName}</div>
          <div className="text-xs text-muted-foreground truncate">
            {row.original.projectName}
          </div>
        </div>
      ),
    },
    {
      accessorKey: "freelancerName",
      header: "Freelancer",
      cell: ({ row }) => (
        <div className="min-w-[180px]">
          <div className="font-medium truncate">
            {row.original.freelancerName}
          </div>
          <div className="text-xs text-muted-foreground truncate">
            {row.original.freelancerEmail}
          </div>
        </div>
      ),
    },
    {
      accessorKey: "entriesCount",
      header: "Entries",
      cell: ({ row }) => <span>{row.original.entriesCount}</span>,
    },
    {
      accessorKey: "totalHours",
      header: "Hours",
      cell: ({ row }) => <span>{row.original.totalHours.toFixed(2)}</span>,
    },
    {
      accessorKey: "totalEarnings",
      header: "Earnings",
      cell: ({ row }) => (
        <span className="font-medium">
          ${row.original.totalEarnings.toFixed(2)}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const worklog = row.original;
        const isExcluded = excludedWorklogIds.includes(worklog.id);
        const isFreelancerExcluded = excludedFreelancerIds.includes(
          worklog.freelancerId,
        );

        if (isExcluded) {
          return (
            <span className="rounded-full border px-2 py-1 text-xs">
              Excluded worklog
            </span>
          );
        }

        if (isFreelancerExcluded) {
          return (
            <span className="rounded-full border px-2 py-1 text-xs">
              Freelancer excluded
            </span>
          );
        }

        return (
          <span className="rounded-full border px-2 py-1 text-xs capitalize">
            {worklog.status.replace(/_/g, " ")}
          </span>
        );
      },
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => {
        const worklog = row.original;
        const isExcluded = excludedWorklogIds.includes(worklog.id);
        const isFreelancerExcluded = excludedFreelancerIds.includes(
          worklog.freelancerId,
        );

        return (
          <div className="flex justify-end">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <MoreVertical className="h-4 w-4" />
                  <span className="sr-only">Open actions</span>
                </Button>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuItem onClick={() => onViewDetails(worklog.id)}>
                  View details
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() => onToggleExcludeWorklog(worklog.id)}
                >
                  {isExcluded ? "Include worklog" : "Exclude worklog"}
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() =>
                    onToggleExcludeFreelancer(worklog.freelancerId)
                  }
                >
                  {isFreelancerExcluded
                    ? "Include freelancer"
                    : "Exclude freelancer"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
    },
  ];
}
