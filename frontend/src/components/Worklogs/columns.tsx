import type { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { formatCurrency } from "@/utils"
import WorklogActionsMenu from "./WorklogActionsMenu"

export type WorklogTableRow = {
  id: string
  task_title: string
  freelancer_id: string
  freelancer_name: string
  total_hours: number
  total_earnings: number
  taskEarnings: number
}

type GetWorklogColumnsOptions = {
  allSelected: boolean
  selectedWorklogIds: string[]
  excludedWorklogIds: string[]
  excludedFreelancerIds: string[]
  onToggleSelectAll: () => void
  onToggleSelectWorklog: (worklogId: string) => void
  onToggleExcludeWorklog: (worklogId: string) => void
  onOpenDetails: (worklogId: string) => void
}

function getRowStatus(
  row: WorklogTableRow,
  excludedWorklogIds: string[],
  excludedFreelancerIds: string[],
) {
  if (excludedFreelancerIds.includes(row.freelancer_id)) {
    return "excluded_freelancer"
  }

  if (excludedWorklogIds.includes(row.id)) {
    return "excluded_worklog"
  }

  return "included"
}

function getStatusBadge(status: ReturnType<typeof getRowStatus>): {
  label: string
  variant: "default" | "secondary" | "destructive" | "outline"
  className?: string
} {
  switch (status) {
    case "excluded_freelancer":
      return {
        label: "Excluded by freelancer",
        variant: "destructive",
      }
    case "excluded_worklog":
      return {
        label: "Excluded",
        variant: "destructive",
      }
    default:
      return {
        label: "Included",
        variant: "secondary",
        className: "text-foreground",
      }
  }
}

export function getWorklogColumns({
  allSelected,
  selectedWorklogIds,
  excludedWorklogIds,
  excludedFreelancerIds,
  onToggleSelectAll,
  onToggleSelectWorklog,
  onToggleExcludeWorklog,
  onOpenDetails,
}: GetWorklogColumnsOptions): ColumnDef<WorklogTableRow>[] {
  return [
    {
      id: "select",
      header: () => (
        <div className="flex items-center justify-center">
          <Checkbox
            checked={allSelected}
            onCheckedChange={onToggleSelectAll}
            aria-label="Select all included worklogs"
          />
        </div>
      ),
      cell: ({ row }) => {
        const worklog = row.original
        const status = getRowStatus(
          worklog,
          excludedWorklogIds,
          excludedFreelancerIds,
        )
        const isIncluded = status === "included"
        const isSelected = selectedWorklogIds.includes(worklog.id)

        return (
          <div className="flex items-center justify-center">
            <Checkbox
              checked={isSelected}
              disabled={!isIncluded}
              onCheckedChange={() => onToggleSelectWorklog(worklog.id)}
              aria-label={`Select worklog ${worklog.task_title}`}
            />
          </div>
        )
      },
      enableSorting: false,
      enableHiding: false,
      size: 48,
    },
    {
      accessorKey: "task_title",
      header: "Task",
      cell: ({ row }) => {
        const worklog = row.original
        const status = getRowStatus(
          worklog,
          excludedWorklogIds,
          excludedFreelancerIds,
        )
        const muted = status !== "included"

        return (
          <div className="min-w-[220px]">
            <div
              className={`font-medium ${
                muted ? "text-muted-foreground line-through" : "text-foreground"
              }`}
            >
              {worklog.task_title}
            </div>
            <div className="text-xs text-muted-foreground">
              Worklog ID: {worklog.id}
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: "freelancer_name",
      header: "Freelancer",
      cell: ({ row }) => {
        const worklog = row.original
        const excludedByFreelancer = excludedFreelancerIds.includes(
          worklog.freelancer_id,
        )

        return (
          <div className="min-w-[180px]">
            <div
              className={
                excludedByFreelancer
                  ? "font-medium text-muted-foreground line-through"
                  : "font-medium"
              }
            >
              {worklog.freelancer_name}
            </div>
            <div className="text-xs text-muted-foreground">
              {worklog.freelancer_id}
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: "total_hours",
      header: "Hours",
      cell: ({ row }) => {
        const worklog = row.original
        const status = getRowStatus(
          worklog,
          excludedWorklogIds,
          excludedFreelancerIds,
        )

        return (
          <div
            className={`text-right font-medium ${
              status !== "included" ? "text-muted-foreground" : ""
            }`}
          >
            {worklog.total_hours.toFixed(2)}
          </div>
        )
      },
      meta: {
        className: "text-right",
      },
    },
    {
      accessorKey: "total_earnings",
      header: "Worklog Earnings",
      cell: ({ row }) => {
        const worklog = row.original
        const status = getRowStatus(
          worklog,
          excludedWorklogIds,
          excludedFreelancerIds,
        )

        return (
          <div
            className={`text-right font-medium ${
              status !== "included" ? "text-muted-foreground" : ""
            }`}
          >
            {formatCurrency(worklog.total_earnings)}
          </div>
        )
      },
      meta: {
        className: "text-right",
      },
    },
    {
      accessorKey: "taskEarnings",
      header: "Task Total",
      cell: ({ row }) => {
        const worklog = row.original
        const status = getRowStatus(
          worklog,
          excludedWorklogIds,
          excludedFreelancerIds,
        )

        return (
          <div
            className={`text-right font-medium ${
              status !== "included" ? "text-muted-foreground" : ""
            }`}
          >
            {formatCurrency(worklog.taskEarnings)}
          </div>
        )
      },
      meta: {
        className: "text-right",
      },
    },
    {
      id: "status",
      header: "Status",
      cell: ({ row }) => {
        const worklog = row.original
        const status = getRowStatus(
          worklog,
          excludedWorklogIds,
          excludedFreelancerIds,
        )
        const badge = getStatusBadge(status)

        return (
          <Badge variant={badge.variant} className={badge.className}>
            {badge.label}
          </Badge>
        )
      },
      enableSorting: false,
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        const worklog = row.original
        const isExcluded = excludedWorklogIds.includes(worklog.id)
        const isExcludedByFreelancer = excludedFreelancerIds.includes(
          worklog.freelancer_id,
        )

        return (
          <WorklogActionsMenu
            worklogId={worklog.id}
            isExcluded={isExcluded}
            isExcludedByFreelancer={isExcludedByFreelancer}
            onOpenDetails={onOpenDetails}
            onToggleExcludeWorklog={onToggleExcludeWorklog}
          />
        )
      },
      enableSorting: false,
    },
  ]
}
