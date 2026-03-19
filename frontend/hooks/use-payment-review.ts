'use client'

import { useState, useMemo } from 'react'
import { Worklog } from '@/lib/types'
import { updateWorklogStatus } from '@/lib/mock-data'

interface PaymentReviewSummary {
  totalAmount: number
  totalHours: number
  includedFreelancersCount: number
  includedWorklogsCount: number
  totalFreelancersCount: number
  totalWorklogsCount: number
}

export function usePaymentReview(initialWorklogs: Worklog[]) {
  const [excludedWorklogIds, setExcludedWorklogIds] = useState<Set<string>>(new Set())
  const [excludedFreelancerIds, setExcludedFreelancerIds] = useState<Set<string>>(new Set())
  const [isConfirmed, setIsConfirmed] = useState(false)
  const [confirmedSummary, setConfirmedSummary] = useState<{ amount: number, count: number } | null>(null)

  const includedWorklogs = useMemo(() => {
    return initialWorklogs.filter(
      w => !excludedWorklogIds.has(w.id) && !excludedFreelancerIds.has(w.freelancerId)
    )
  }, [initialWorklogs, excludedWorklogIds, excludedFreelancerIds])

  const worklogsByFreelancer = useMemo(() => {
    const grouped = new Map<string, Worklog[]>()
    initialWorklogs.forEach(worklog => {
      const existing = grouped.get(worklog.freelancerId) || []
      grouped.set(worklog.freelancerId, [...existing, worklog])
    })
    return grouped
  }, [initialWorklogs])

  const totals = useMemo<PaymentReviewSummary>(() => {
    const amount = includedWorklogs.reduce((sum, w) => sum + w.totalEarnings, 0)
    const hours = includedWorklogs.reduce((sum, w) => sum + w.totalHours, 0)
    const includedFreelancersCount = new Set(includedWorklogs.map(w => w.freelancerId)).size
    const totalFreelancersCount = new Set(initialWorklogs.map(w => w.freelancerId)).size

    return {
      totalAmount: amount,
      totalHours: hours,
      includedFreelancersCount,
      includedWorklogsCount: includedWorklogs.length,
      totalFreelancersCount,
      totalWorklogsCount: initialWorklogs.length
    }
  }, [includedWorklogs, initialWorklogs])

  const handleExcludeWorklog = (id: string, excluded: boolean) => {
    const newSet = new Set(excludedWorklogIds)
    if (excluded) {
      newSet.add(id)
    } else {
      newSet.delete(id)
    }
    setExcludedWorklogIds(newSet)
  }

  const handleExcludeFreelancer = (id: string, excluded: boolean) => {
    const newSet = new Set(excludedFreelancerIds)
    if (excluded) {
      newSet.add(id)
    } else {
      newSet.delete(id)
    }
    setExcludedFreelancerIds(newSet)
  }

  const handleConfirmPayment = () => {
    setConfirmedSummary({
      amount: totals.totalAmount,
      count: totals.includedWorklogsCount
    })

    includedWorklogs.forEach(w => {
      updateWorklogStatus(w.id, 'paid')
    })
    setIsConfirmed(true)
  }

  return {
    excludedWorklogIds,
    excludedFreelancerIds,
    isConfirmed,
    confirmedSummary,
    includedWorklogs,
    worklogsByFreelancer,
    totals,
    handleExcludeWorklog,
    handleExcludeFreelancer,
    handleConfirmPayment
  }
}
