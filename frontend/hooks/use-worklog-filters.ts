'use client'

import { useState, useMemo } from 'react'
import { Worklog } from '@/lib/types'
import { DateRange } from 'react-day-picker'

export function useWorklogFilters(allWorklogs: Worklog[]) {
  const [dateRange, setDateRange] = useState<DateRange | undefined>()
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [statusFilter, setStatusFilter] = useState<string>('all')

  const filteredWorklogs = useMemo(() => {
    let result = allWorklogs

    // Filter by status
    if (statusFilter !== 'all') {
      result = result.filter(w => w.status === statusFilter)
    }

    // Filter by date range
    if (dateRange?.from) {
      result = result.filter(worklog => {
        const worklogDate = new Date(worklog.createdAt)
        const from = new Date(dateRange.from!)
        const to = new Date(dateRange.to || dateRange.from!)

        from.setHours(0, 0, 0, 0)
        to.setHours(23, 59, 59, 999)

        return worklogDate >= from && worklogDate <= to
      })
    }

    return result
  }, [allWorklogs, dateRange, statusFilter])

  const handleSelectionChange = (ids: Set<string>) => {
    // Only allow selecting pending worklogs for payment processing
    const pendingWorklogs = filteredWorklogs.filter(w => w.status === 'pending')
    const validIds = new Set(
      [...ids].filter(id => 
        pendingWorklogs.some(w => w.id === id)
      )
    )
    setSelectedIds(validIds)
  }

  const selectedWorklogs = useMemo(() => 
    filteredWorklogs.filter(w => selectedIds.has(w.id)),
    [filteredWorklogs, selectedIds]
  )

  const totalSelectedAmount = useMemo(() => 
    selectedWorklogs.reduce((sum, w) => sum + w.totalEarnings, 0),
    [selectedWorklogs]
  )

  return {
    dateRange,
    setDateRange,
    selectedIds,
    setSelectedIds,
    statusFilter,
    setStatusFilter,
    filteredWorklogs,
    selectedWorklogs,
    totalSelectedAmount,
    handleSelectionChange
  }
}
