'use client'

import { useState } from 'react'
import { Worklog } from '@/lib/types'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { ChevronRight, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface WorklogsTableProps {
  worklogs: Worklog[]
  selectable?: boolean
  selectedIds?: Set<string>
  onSelectionChange?: (ids: Set<string>) => void
  statusFilter?: string
}

type SortField = 'taskName' | 'freelancer' | 'hours' | 'earnings' | 'date'
type SortDirection = 'asc' | 'desc'

const statusColors: Record<string, string> = {
  pending: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  approved: 'bg-primary/15 text-primary border-primary/30',
  paid: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  rejected: 'bg-red-500/15 text-red-400 border-red-500/30',
}

export function WorklogsTable({
  worklogs,
  selectable = false,
  selectedIds = new Set(),
  onSelectionChange,
  statusFilter,
}: WorklogsTableProps) {
  const [sortField, setSortField] = useState<SortField>('date')
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc')
  const router = useRouter()

  // Apply status filter
  const filteredWorklogs = statusFilter && statusFilter !== 'all'
    ? worklogs.filter(w => w.status === statusFilter)
    : worklogs

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('asc')
    }
  }

  const sortedWorklogs = [...filteredWorklogs].sort((a, b) => {
    let comparison = 0
    switch (sortField) {
      case 'taskName':
        comparison = a.taskName.localeCompare(b.taskName)
        break
      case 'freelancer':
        comparison = a.freelancer.name.localeCompare(b.freelancer.name)
        break
      case 'hours':
        comparison = a.totalHours - b.totalHours
        break
      case 'earnings':
        comparison = a.totalEarnings - b.totalEarnings
        break
      case 'date':
        comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        break
    }
    return sortDirection === 'asc' ? comparison : -comparison
  })

  // For selection, only consider pending worklogs
  const selectableWorklogs = sortedWorklogs.filter(w => w.status === 'pending')

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const pendingIds = selectableWorklogs.map(w => w.id)
      onSelectionChange?.(new Set(pendingIds))
    } else {
      onSelectionChange?.(new Set())
    }
  }

  const handleSelectOne = (id: string, checked: boolean) => {
    const newSet = new Set(selectedIds)
    if (checked) {
      newSet.add(id)
    } else {
      newSet.delete(id)
    }
    onSelectionChange?.(newSet)
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  const allPendingSelected = selectableWorklogs.length > 0 && selectableWorklogs.every(w => selectedIds.has(w.id))
  const somePendingSelected = selectableWorklogs.some(w => selectedIds.has(w.id)) && !allPendingSelected

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ArrowUpDown className="h-3 w-3 ml-1 opacity-50" />
    return sortDirection === 'asc' 
      ? <ArrowUp className="h-3 w-3 ml-1" /> 
      : <ArrowDown className="h-3 w-3 ml-1" />
  }

  const SortableHeader = ({ field, children, className }: { field: SortField; children: React.ReactNode; className?: string }) => (
    <TableHead className={className}>
      <button
        onClick={() => handleSort(field)}
        className="flex items-center hover:text-foreground transition-colors"
      >
        {children}
        <SortIcon field={field} />
      </button>
    </TableHead>
  )

  return (
    <Table>
      <TableHeader>
        <TableRow className="border-border hover:bg-transparent">
          {selectable && (
            <TableHead className="w-[1px] whitespace-nowrap">
              <Checkbox
                checked={allPendingSelected}
                onCheckedChange={(checked) => handleSelectAll(!!checked)}
                aria-label="Select all pending"
                className={somePendingSelected ? 'data-[state=checked]:bg-primary' : ''}
                {...(somePendingSelected ? { 'data-state': 'indeterminate' } : {})}
              />
            </TableHead>
          )}
          <SortableHeader field="taskName">Task</SortableHeader>
          <SortableHeader field="freelancer">Freelancer</SortableHeader>
          <SortableHeader field="hours" className="text-right">Hours</SortableHeader>
          <SortableHeader field="earnings" className="text-right">Earnings</SortableHeader>
          <TableHead>Status</TableHead>
          <SortableHeader field="date">Date</SortableHeader>
          <TableHead className="w-12"></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sortedWorklogs.map(worklog => {
          const isPending = worklog.status === 'pending'
          const isSelected = selectedIds.has(worklog.id)
          
          return (
            <TableRow 
              key={worklog.id} 
              className="border-border cursor-pointer hover:bg-muted/50 transition-colors group"
              onClick={() => router.push(`/worklogs/${worklog.id}`)}
            >
              {selectable && (
                <TableCell className="w-[1px] whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                  {isPending ? (
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={(checked) => handleSelectOne(worklog.id, !!checked)}
                      aria-label={`Select ${worklog.taskName}`}
                    />
                  ) : (
                    <div className="w-4 h-4" />
                  )}
                </TableCell>
              )}
              <TableCell>
                <div className="flex flex-col gap-0.5">
                  <span className="font-medium text-foreground group-hover:text-primary transition-colors">{worklog.taskName}</span>
                  <span className="text-xs text-muted-foreground line-clamp-1">
                    {worklog.taskDescription}
                  </span>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex flex-col gap-0.5">
                  <span className="text-foreground">{worklog.freelancer.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {formatCurrency(worklog.freelancer.hourlyRate)}/hr
                  </span>
                </div>
              </TableCell>
              <TableCell className="text-right font-mono">
                {worklog.totalHours}h
              </TableCell>
              <TableCell className="text-right font-mono font-medium">
                {formatCurrency(worklog.totalEarnings)}
              </TableCell>
              <TableCell>
                <Badge
                  variant="outline"
                  className={statusColors[worklog.status]}
                >
                  {worklog.status}
                </Badge>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {formatDate(worklog.createdAt)}
              </TableCell>
              <TableCell onClick={(e) => e.stopPropagation()}>
                <Button variant="ghost" size="icon" asChild>
                  <Link href={`/worklogs/${worklog.id}`}>
                    <ChevronRight className="h-4 w-4" />
                    <span className="sr-only">View details</span>
                  </Link>
                </Button>
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
