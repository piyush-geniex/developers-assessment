import type { ReactNode } from "react"
import { createContext, useContext, useMemo, useState } from "react"

type WorklogBatchContextValue = {
  dateFrom: string
  dateTo: string
  selectedWorklogIds: string[]
  excludedWorklogIds: string[]
  excludedFreelancerIds: string[]
  setDateRange: (dateFrom: string, dateTo: string) => void
  toggleSelection: (worklogId: string) => void
  setSelectedWorklogIds: (worklogIds: string[]) => void
  toggleExcludedWorklog: (worklogId: string) => void
  setExcludedWorklogIds: (worklogIds: string[]) => void
  toggleExcludedFreelancer: (freelancerId: string) => void
  setExcludedFreelancerIds: (freelancerIds: string[]) => void
  resetBatch: () => void
}

const DEFAULT_FROM = "2026-02-01T00:00:00.000Z"
const DEFAULT_TO = "2026-02-28T23:59:59.000Z"

const WorklogBatchContext = createContext<WorklogBatchContextValue | null>(null)

const toggle = (current: string[], value: string) =>
  current.includes(value)
    ? current.filter((item) => item !== value)
    : [...current, value]

export function WorklogBatchProvider({ children }: { children: ReactNode }) {
  const [dateFrom, setDateFrom] = useState(DEFAULT_FROM)
  const [dateTo, setDateTo] = useState(DEFAULT_TO)
  const [selectedWorklogIds, setSelectedWorklogIds] = useState<string[]>([])
  const [excludedWorklogIds, setExcludedWorklogIds] = useState<string[]>([])
  const [excludedFreelancerIds, setExcludedFreelancerIds] = useState<string[]>([])

  const value = useMemo<WorklogBatchContextValue>(
    () => ({
      dateFrom,
      dateTo,
      selectedWorklogIds,
      excludedWorklogIds,
      excludedFreelancerIds,
      setDateRange: (from, to) => {
        setDateFrom(from)
        setDateTo(to)
      },
      toggleSelection: (worklogId) =>
        setSelectedWorklogIds((current) => toggle(current, worklogId)),
      setSelectedWorklogIds: (worklogIds) => setSelectedWorklogIds(worklogIds),
      toggleExcludedWorklog: (worklogId) =>
        setExcludedWorklogIds((current) => toggle(current, worklogId)),
      setExcludedWorklogIds: (worklogIds) => setExcludedWorklogIds(worklogIds),
      toggleExcludedFreelancer: (freelancerId) =>
        setExcludedFreelancerIds((current) => toggle(current, freelancerId)),
      setExcludedFreelancerIds: (freelancerIds) =>
        setExcludedFreelancerIds(freelancerIds),
      resetBatch: () => {
        setDateFrom(DEFAULT_FROM)
        setDateTo(DEFAULT_TO)
        setSelectedWorklogIds([])
        setExcludedWorklogIds([])
        setExcludedFreelancerIds([])
      },
    }),
    [dateFrom, dateTo, selectedWorklogIds, excludedWorklogIds, excludedFreelancerIds],
  )

  return (
    <WorklogBatchContext.Provider value={value}>
      {children}
    </WorklogBatchContext.Provider>
  )
}

export function useWorklogBatch() {
  const value = useContext(WorklogBatchContext)
  if (!value) {
    throw new Error("useWorklogBatch must be used within WorklogBatchProvider")
  }
  return value
}
