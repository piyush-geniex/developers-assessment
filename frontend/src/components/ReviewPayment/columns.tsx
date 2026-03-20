import type { ColumnDef } from "@tanstack/react-table"

import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"

export type PaymentTableRow = {
  id: string
  taskTitle: string
  hours: number
  subtotal: number
  isExcluded: boolean
}

export function getPaymentColumns(opts: {
  onToggleInclude: (worklogId: string) => void
}): ColumnDef<PaymentTableRow>[] {
  return [
    {
      accessorKey: "taskTitle",
      header: "Task",
      cell: ({ row }) => {
        const { taskTitle, isExcluded } = row.original
        return (
          <div className="flex items-center gap-2">
            <span className={isExcluded ? "line-through" : "font-medium"}>
              {taskTitle}
            </span>
            {isExcluded && (
              <Badge variant="outline" className="text-xs">
                excluded
              </Badge>
            )}
          </div>
        )
      },
    },
    {
      accessorKey: "hours",
      header: "Hours",
      cell: ({ row }) => `${row.original.hours} hrs`,
    },
    {
      accessorKey: "subtotal",
      header: "Subtotal",
      cell: ({ row }) => `$${row.original.subtotal.toFixed(2)}`,
    },
    {
      id: "include",
      header: "Include",
      cell: ({ row }) => (
        <Switch
          checked={!row.original.isExcluded}
          onCheckedChange={() => opts.onToggleInclude(row.original.id)}
          aria-label={`Include ${row.original.taskTitle} in payment`}
        />
      ),
    },
  ]
}
