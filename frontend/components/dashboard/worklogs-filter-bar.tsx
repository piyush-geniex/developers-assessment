'use client'

import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { DateRangeFilter } from '@/components/date-range-filter'
import Link from 'next/link'
import { CreditCard } from 'lucide-react'
import { DateRange } from 'react-day-picker'

interface WorklogsFilterBarProps {
  statusFilter: string
  onStatusChange: (status: string) => void
  dateRange: DateRange | undefined
  onDateRangeChange: (range: DateRange | undefined) => void
  selectedCount: number
  totalSelectedAmount: number
  selectedIds: Set<string>
  formatCurrency: (amount: number) => string
}

export function WorklogsFilterBar({
  statusFilter,
  onStatusChange,
  dateRange,
  onDateRangeChange,
  selectedCount,
  totalSelectedAmount,
  selectedIds,
  formatCurrency,
}: WorklogsFilterBarProps) {
  return (
    <div className="flex flex-wrap gap-3 items-center">
      <Select value={statusFilter} onValueChange={onStatusChange}>
        <SelectTrigger className="w-[140px] bg-secondary/50 border-border/50 font-medium">
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Status</SelectItem>
          <SelectItem value="pending">Pending</SelectItem>
          <SelectItem value="approved">Approved</SelectItem>
          <SelectItem value="paid">Paid</SelectItem>
          <SelectItem value="rejected">Rejected</SelectItem>
        </SelectContent>
      </Select>
      <DateRangeFilter
        dateRange={dateRange}
        onDateRangeChange={onDateRangeChange}
      />
      {selectedCount > 0 && (
        <Button asChild className="shadow-lg shadow-primary/20 animate-in zoom-in-95 duration-200">
          <Link
            href={{
              pathname: '/payment-review',
              query: { ids: [...selectedIds].join(',') }
            }}
          >
            <CreditCard className="mr-2 h-4 w-4" />
            Process Batch ({selectedCount})
            {/* <span className="ml-2 text-xs font-bold bg-primary-foreground/20 px-1.5 py-0.5 rounded tracking-tight">
              {formatCurrency(totalSelectedAmount)}
            </span> */}
          </Link>
        </Button>
      )}
    </div>
  )
}
