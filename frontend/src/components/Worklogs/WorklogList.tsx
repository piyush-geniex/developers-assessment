import { useState, useMemo } from "react"
import { useNavigate } from "@tanstack/react-router"
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { Eye, CreditCard, Calendar, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { getWorklogsWithDetails } from "@/data/mock-data"
import { usePayment } from "@/context/PaymentContext"
import type { WorklogWithDetails } from "@/types/worklog"
import { WorklogDetail } from "./WorklogDetail"
import { DateRangeFilter } from "./DateRangeFilter"

const statusVariant: Record<string, "default" | "secondary" | "destructive"> = {
  pending: "secondary",
  paid: "default",
  rejected: "destructive",
}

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

export function WorklogList() {
  const allWorklogs = useMemo(() => getWorklogsWithDetails(), [])
  const [dateRange, setDateRange] = useState<{ start: string; end: string } | null>(null)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [detailWorklog, setDetailWorklog] = useState<WorklogWithDetails | null>(null)
  const { addWorklogs } = usePayment()
  const navigate = useNavigate()

  const filteredWorklogs = useMemo(() => {
    if (!dateRange) return allWorklogs
    return allWorklogs.filter((w) => {
      const created = w.createdAt.slice(0, 10)
      return created >= dateRange.start && created <= dateRange.end
    })
  }, [allWorklogs, dateRange])

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleSelectAll = () => {
    const pendingWorklogs = filteredWorklogs.filter((w) => w.status === "pending")
    if (selectedIds.size === pendingWorklogs.length) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(pendingWorklogs.map((w) => w.id)))
    }
  }

  const handleProcessPayment = () => {
    const selected = filteredWorklogs.filter((w) => selectedIds.has(w.id))
    addWorklogs(selected)
    navigate({ to: "/payments" })
  }

  const columns: ColumnDef<WorklogWithDetails>[] = [
    {
      id: "select",
      header: () => {
        const pendingWorklogs = filteredWorklogs.filter((w) => w.status === "pending")
        return (
          <Checkbox
            checked={pendingWorklogs.length > 0 && selectedIds.size === pendingWorklogs.length}
            onCheckedChange={toggleSelectAll}
            aria-label="Select all pending worklogs"
          />
        )
      },
      cell: ({ row }) => {
        const isPending = row.original.status === "pending"
        return (
          <Checkbox
            checked={selectedIds.has(row.original.id)}
            onCheckedChange={() => toggleSelect(row.original.id)}
            disabled={!isPending}
            aria-label={`Select worklog ${row.original.task.title}`}
          />
        )
      },
    },
    {
      accessorKey: "task.title",
      header: "Task",
      cell: ({ row }) => (
        <div>
          <div className="font-medium">{row.original.task.title}</div>
          <div className="text-sm text-muted-foreground">{row.original.task.projectName}</div>
        </div>
      ),
    },
    {
      accessorKey: "freelancer.name",
      header: "Freelancer",
      cell: ({ row }) => (
        <div>
          <div className="font-medium">{row.original.freelancer.name}</div>
          <div className="text-sm text-muted-foreground">
            {formatCurrency(row.original.freelancer.hourlyRate)}/hr
          </div>
        </div>
      ),
    },
    {
      accessorKey: "totalHours",
      header: "Hours",
      cell: ({ row }) => <span>{row.original.totalHours}h</span>,
    },
    {
      accessorKey: "totalEarnings",
      header: "Earnings",
      cell: ({ row }) => (
        <span className="font-semibold">{formatCurrency(row.original.totalEarnings)}</span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <Badge variant={statusVariant[row.original.status] ?? "secondary"}>
          {row.original.status}
        </Badge>
      ),
    },
    {
      accessorKey: "createdAt",
      header: "Created",
      cell: ({ row }) => <span>{formatDate(row.original.createdAt)}</span>,
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setDetailWorklog(row.original)}
          aria-label={`View details for ${row.original.task.title}`}
        >
          <Eye className="h-4 w-4 mr-1" />
          Details
        </Button>
      ),
    },
  ]

  const table = useReactTable({
    data: filteredWorklogs,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  const selectedCount = selectedIds.size
  const selectedTotal = filteredWorklogs
    .filter((w) => selectedIds.has(w.id))
    .reduce((sum, w) => sum + w.totalEarnings, 0)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <DateRangeFilter
          onFilter={(start, end) => {
            setDateRange({ start, end })
            setSelectedIds(new Set())
          }}
          onClear={() => {
            setDateRange(null)
            setSelectedIds(new Set())
          }}
          isActive={dateRange !== null}
        />

        {selectedCount > 0 && (
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">
              {selectedCount} selected ({formatCurrency(selectedTotal)})
            </span>
            <Button onClick={handleProcessPayment} size="sm">
              <CreditCard className="h-4 w-4 mr-1" />
              Review Payment
            </Button>
          </div>
        )}
      </div>

      {dateRange && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 px-3 py-2 rounded-md">
          <Calendar className="h-4 w-4" />
          Showing worklogs from {formatDate(dateRange.start)} to {formatDate(dateRange.end)}
          <span className="font-medium text-foreground">({filteredWorklogs.length} results)</span>
        </div>
      )}

      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id} className="hover:bg-transparent">
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id}>
                  {header.isPlaceholder
                    ? null
                    : flexRender(header.column.columnDef.header, header.getContext())}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                className={selectedIds.has(row.original.id) ? "bg-muted/50" : ""}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={columns.length} className="h-32 text-center text-muted-foreground">
                No worklogs found for the selected date range.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      {table.getPageCount() > 1 && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 border-t bg-muted/20">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="text-sm text-muted-foreground">
              Showing{" "}
              {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1}{" "}
              to{" "}
              {Math.min(
                (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
                filteredWorklogs.length,
              )}{" "}
              of <span className="font-medium text-foreground">{filteredWorklogs.length}</span>{" "}
              entries
            </div>
            <div className="flex items-center gap-x-2">
              <p className="text-sm text-muted-foreground">Rows per page</p>
              <Select
                value={`${table.getState().pagination.pageSize}`}
                onValueChange={(value) => table.setPageSize(Number(value))}
              >
                <SelectTrigger className="h-8 w-[70px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent side="top">
                  {[5, 10, 25].map((pageSize) => (
                    <SelectItem key={pageSize} value={`${pageSize}`}>
                      {pageSize}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex items-center gap-x-6">
            <div className="flex items-center gap-x-1 text-sm text-muted-foreground">
              <span>Page</span>
              <span className="font-medium text-foreground">
                {table.getState().pagination.pageIndex + 1}
              </span>
              <span>of</span>
              <span className="font-medium text-foreground">{table.getPageCount()}</span>
            </div>
            <div className="flex items-center gap-x-1">
              <Button variant="outline" size="sm" className="h-8 w-8 p-0" onClick={() => table.setPageIndex(0)} disabled={!table.getCanPreviousPage()}>
                <span className="sr-only">Go to first page</span>
                <ChevronsLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" className="h-8 w-8 p-0" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>
                <span className="sr-only">Go to previous page</span>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" className="h-8 w-8 p-0" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
                <span className="sr-only">Go to next page</span>
                <ChevronRight className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" className="h-8 w-8 p-0" onClick={() => table.setPageIndex(table.getPageCount() - 1)} disabled={!table.getCanNextPage()}>
                <span className="sr-only">Go to last page</span>
                <ChevronsRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      <Dialog open={detailWorklog !== null} onOpenChange={() => setDetailWorklog(null)}>
        <DialogContent className="max-w-4xl w-[90vw] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Worklog Details</DialogTitle>
          </DialogHeader>
          {detailWorklog && <WorklogDetail worklog={detailWorklog} />}
        </DialogContent>
      </Dialog>
    </div>
  )
}
