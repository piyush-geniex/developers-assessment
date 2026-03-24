import { createContext, useCallback, useContext, useMemo, useState } from "react"
import type { WorklogWithDetails } from "@/types/worklog"

interface PaymentContextType {
  selectedWorklogs: WorklogWithDetails[]
  excludedWorklogIds: Set<string>
  excludedFreelancerIds: Set<string>
  addWorklogs: (worklogs: WorklogWithDetails[]) => void
  clearSelection: () => void
  toggleWorklogExclusion: (worklogId: string) => void
  toggleFreelancerExclusion: (freelancerId: string) => void
  getPayableWorklogs: () => WorklogWithDetails[]
  getTotalPayableAmount: () => number
}

const PaymentContext = createContext<PaymentContextType | null>(null)

export function PaymentProvider({ children }: { children: React.ReactNode }) {
  const [selectedWorklogs, setSelectedWorklogs] = useState<WorklogWithDetails[]>([])
  const [excludedWorklogIds, setExcludedWorklogIds] = useState<Set<string>>(new Set())
  const [excludedFreelancerIds, setExcludedFreelancerIds] = useState<Set<string>>(new Set())

  const addWorklogs = useCallback((worklogs: WorklogWithDetails[]) => {
    setSelectedWorklogs(worklogs)
    setExcludedWorklogIds(new Set())
    setExcludedFreelancerIds(new Set())
  }, [])

  const clearSelection = useCallback(() => {
    setSelectedWorklogs([])
    setExcludedWorklogIds(new Set())
    setExcludedFreelancerIds(new Set())
  }, [])

  const toggleWorklogExclusion = useCallback((worklogId: string) => {
    setExcludedWorklogIds((prev) => {
      const next = new Set(prev)
      if (next.has(worklogId)) {
        next.delete(worklogId)
      } else {
        next.add(worklogId)
      }
      return next
    })
  }, [])

  const toggleFreelancerExclusion = useCallback((freelancerId: string) => {
    setExcludedFreelancerIds((prev) => {
      const next = new Set(prev)
      if (next.has(freelancerId)) {
        next.delete(freelancerId)
      } else {
        next.add(freelancerId)
      }
      return next
    })
  }, [])

  const getPayableWorklogs = useCallback(() => {
    return selectedWorklogs.filter(
      (w) => !excludedWorklogIds.has(w.id) && !excludedFreelancerIds.has(w.freelancerId),
    )
  }, [selectedWorklogs, excludedWorklogIds, excludedFreelancerIds])

  const getTotalPayableAmount = useCallback(() => {
    return getPayableWorklogs().reduce((sum, w) => sum + w.totalEarnings, 0)
  }, [getPayableWorklogs])

  const value = useMemo(
    () => ({
      selectedWorklogs,
      excludedWorklogIds,
      excludedFreelancerIds,
      addWorklogs,
      clearSelection,
      toggleWorklogExclusion,
      toggleFreelancerExclusion,
      getPayableWorklogs,
      getTotalPayableAmount,
    }),
    [
      selectedWorklogs,
      excludedWorklogIds,
      excludedFreelancerIds,
      addWorklogs,
      clearSelection,
      toggleWorklogExclusion,
      toggleFreelancerExclusion,
      getPayableWorklogs,
      getTotalPayableAmount,
    ],
  )

  return <PaymentContext.Provider value={value}>{children}</PaymentContext.Provider>
}

export function usePayment() {
  const context = useContext(PaymentContext)
  if (!context) {
    throw new Error("usePayment must be used within a PaymentProvider")
  }
  return context
}
