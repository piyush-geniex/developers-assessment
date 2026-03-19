import { useQuery } from "@tanstack/react-query"
import { createFileRoute } from "@tanstack/react-router"
import { useEffect, useMemo, useState } from "react"
import { DataTable } from "@/components/Common/DataTable"
import PendingWorklogs from "@/components/Pending/PendingWorklogs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  getWorklogColumns,
  type WorklogTableRow,
} from "@/components/Worklogs/columns"
import FreelancerExclusionCard from "@/components/Worklogs/FreelancerExclusionCard"
import PaymentBatchSummaryBar from "@/components/Worklogs/PaymentBatchSummaryBar"
import WorklogDetailsDialog from "@/components/Worklogs/WorklogDetailsDialog"
import WorklogFilterDialog from "@/components/Worklogs/WorklogFilterDialog"
import {
  getPaymentBatchStorageState,
  setPaymentBatchStorageState,
} from "@/lib/paymentBatch"
import type { PaymentDashboardWorklogRow } from "@/mock/paymentDashboardService"
import { fetchWorklogsSummaryByDateRange } from "@/mock/paymentDashboardService"
import { formatCurrency } from "@/utils"

function dateRangeValidation(from_utc_date: string, to_utc_date: string) {
  if (!from_utc_date || !to_utc_date) return false
  return from_utc_date <= to_utc_date
}

function isWorklogIncluded(
  row: PaymentDashboardWorklogRow,
  excludedWorklogIds: string[],
  excludedFreelancerIds: string[],
) {
  return (
    !excludedWorklogIds.includes(row.id) &&
    !excludedFreelancerIds.includes(row.freelancer_id)
  )
}

const DEFAULT_FROM = new Date(
  Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), 1),
)
  .toISOString()
  .slice(0, 10)

const DEFAULT_TO = new Date().toISOString().slice(0, 10)

type FreelancerSummary = {
  id: string
  name: string
  worklogCount: number
  totalEarnings: number
}

const EMPTY_WORKLOGS: PaymentDashboardWorklogRow[] = []

function WorklogListTable({
  rows,
  excludedWorklogIds,
  excludedFreelancerIds,
  selectedWorklogIds,
  onToggleSelectWorklog,
  onToggleSelectAll,
  onBulkExcludeSelected,
  onToggleExcludeWorklog,
  onOpenDetails,
}: {
  rows: PaymentDashboardWorklogRow[]
  excludedWorklogIds: string[]
  excludedFreelancerIds: string[]
  selectedWorklogIds: string[]
  onToggleSelectWorklog: (worklogId: string) => void
  onToggleSelectAll: () => void
  onBulkExcludeSelected: () => void
  onToggleExcludeWorklog: (worklogId: string) => void
  onOpenDetails: (worklogId: string) => void
}) {
  const includedRows = useMemo(
    () =>
      rows.filter((row) =>
        isWorklogIncluded(row, excludedWorklogIds, excludedFreelancerIds),
      ),
    [rows, excludedWorklogIds, excludedFreelancerIds],
  )

  const includedTotals = useMemo(() => {
    return includedRows.reduce(
      (acc, row) => {
        acc.total_hours += row.total_hours
        acc.total_earnings += row.total_earnings
        return acc
      },
      { total_hours: 0, total_earnings: 0 },
    )
  }, [includedRows])

  const taskEarningsByTitle = useMemo(() => {
    const map = new Map<string, number>()
    for (const row of rows) {
      map.set(
        row.task_title,
        (map.get(row.task_title) ?? 0) + row.total_earnings,
      )
    }
    return map
  }, [rows])

  const tableRows: WorklogTableRow[] = useMemo(() => {
    return rows.map((row) => ({
      ...row,
      taskEarnings: taskEarningsByTitle.get(row.task_title) ?? 0,
    }))
  }, [rows, taskEarningsByTitle])

  const selectableIds = useMemo(
    () => includedRows.map((row) => row.id),
    [includedRows],
  )

  const allSelected =
    selectableIds.length > 0 &&
    selectableIds.every((id) => selectedWorklogIds.includes(id))

  const columns = useMemo(
    () =>
      getWorklogColumns({
        allSelected,
        selectedWorklogIds,
        excludedWorklogIds,
        excludedFreelancerIds,
        onToggleSelectAll,
        onToggleSelectWorklog,
        onToggleExcludeWorklog,
        onOpenDetails,
      }),
    [
      allSelected,
      selectedWorklogIds,
      excludedWorklogIds,
      excludedFreelancerIds,
      onToggleSelectAll,
      onToggleSelectWorklog,
      onToggleExcludeWorklog,
      onOpenDetails,
    ],
  )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold">Worklogs in range</h2>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="font-normal">
              Included:{" "}
              <span className="ml-1 font-medium text-foreground">
                {includedRows.length}
              </span>
            </Badge>
            <Badge variant="secondary" className="font-normal">
              Total hours:{" "}
              <span className="ml-1 font-medium text-foreground">
                {includedTotals.total_hours.toFixed(2)}
              </span>
            </Badge>
            <Badge variant="secondary" className="font-normal">
              Total earnings:{" "}
              <span className="ml-1 font-medium text-foreground">
                {formatCurrency(includedTotals.total_earnings)}
              </span>
            </Badge>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            Selected:{" "}
            <span className="font-medium text-foreground">
              {selectedWorklogIds.length}
            </span>
          </span>

          <Button
            variant="secondary"
            size="sm"
            onClick={onBulkExcludeSelected}
            disabled={selectedWorklogIds.length === 0}
          >
            Exclude selected
          </Button>
        </div>
      </div>

      <div className="flex">
        <div className="w-0 flex-1">
          <DataTable columns={columns} data={tableRows} />
        </div>
      </div>
    </div>
  )
}

function WorklogListScreen() {
  const stored = getPaymentBatchStorageState()

  const [appliedFromUtcDate, setAppliedFromUtcDate] = useState(
    stored.from_utc_date ?? DEFAULT_FROM,
  )
  const [appliedToUtcDate, setAppliedToUtcDate] = useState(
    stored.to_utc_date ?? DEFAULT_TO,
  )

  const [fromInput, setFromInput] = useState(appliedFromUtcDate)
  const [toInput, setToInput] = useState(appliedToUtcDate)

  const [excludedWorklogIds, setExcludedWorklogIds] = useState<string[]>(
    stored.excluded_worklog_ids ?? [],
  )
  const [excludedFreelancerIds, setExcludedFreelancerIds] = useState<string[]>(
    stored.excluded_freelancer_ids ?? [],
  )
  const [selectedWorklogIds, setSelectedWorklogIds] = useState<string[]>([])

  const [isFilterDialogOpen, setIsFilterDialogOpen] = useState(false)

  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false)
  const [detailsDialogWorklogId, setDetailsDialogWorklogId] = useState<
    string | null
  >(null)

  const onOpenDetails = (worklogId: string) => {
    setDetailsDialogWorklogId(worklogId)
    setIsDetailsDialogOpen(true)
  }

  const onDetailsOpenChange = (open: boolean) => {
    setIsDetailsDialogOpen(open)
    if (!open) {
      setTimeout(() => {
        setDetailsDialogWorklogId(null)
      }, 300)
    }
  }

  const { data: worklogsInRange = EMPTY_WORKLOGS, isFetching } = useQuery({
    queryKey: [
      "payment_dashboard_worklogs_summary",
      appliedFromUtcDate,
      appliedToUtcDate,
    ],
    queryFn: () =>
      fetchWorklogsSummaryByDateRange({
        from_utc_date: appliedFromUtcDate,
        to_utc_date: appliedToUtcDate,
      }),
  })

  const applyDateRange = () => {
    if (!dateRangeValidation(fromInput, toInput)) return

    setAppliedFromUtcDate(fromInput)
    setAppliedToUtcDate(toInput)

    setPaymentBatchStorageState({
      from_utc_date: fromInput,
      to_utc_date: toInput,
      excluded_worklog_ids: [],
      excluded_freelancer_ids: [],
    })

    setExcludedWorklogIds([])
    setExcludedFreelancerIds([])
    setSelectedWorklogIds([])
  }

  const resetDateRange = () => {
    setFromInput(DEFAULT_FROM)
    setToInput(DEFAULT_TO)

    setPaymentBatchStorageState({
      from_utc_date: DEFAULT_FROM,
      to_utc_date: DEFAULT_TO,
      excluded_worklog_ids: [],
      excluded_freelancer_ids: [],
    })

    setAppliedFromUtcDate(DEFAULT_FROM)
    setAppliedToUtcDate(DEFAULT_TO)
    setExcludedWorklogIds([])
    setExcludedFreelancerIds([])
    setSelectedWorklogIds([])
  }

  const toggleExcludeWorklog = (worklogId: string) => {
    setExcludedWorklogIds((prev) => {
      const isExcluded = prev.includes(worklogId)
      const next = isExcluded
        ? prev.filter((id) => id !== worklogId)
        : [...prev, worklogId]

      setPaymentBatchStorageState({ excluded_worklog_ids: next })
      return next
    })

    setSelectedWorklogIds((prev) => prev.filter((id) => id !== worklogId))
  }

  const toggleExcludeFreelancer = (freelancerId: string) => {
    setExcludedFreelancerIds((prev) => {
      const isExcluded = prev.includes(freelancerId)
      const next = isExcluded
        ? prev.filter((id) => id !== freelancerId)
        : [...prev, freelancerId]

      setPaymentBatchStorageState({ excluded_freelancer_ids: next })
      return next
    })

    setSelectedWorklogIds((prev) =>
      prev.filter((id) => {
        const row = worklogsInRange.find((item) => item.id === id)
        return row ? row.freelancer_id !== freelancerId : false
      }),
    )
  }

  useEffect(() => {
    setSelectedWorklogIds((prev) => {
      const next = prev.filter((id) =>
        worklogsInRange.some(
          (row) =>
            row.id === id &&
            isWorklogIncluded(row, excludedWorklogIds, excludedFreelancerIds),
        ),
      )

      if (
        next.length === prev.length &&
        next.every((id, idx) => id === prev[idx])
      ) {
        return prev
      }

      return next
    })
  }, [worklogsInRange, excludedWorklogIds, excludedFreelancerIds])

  const includedRows = useMemo(
    () =>
      worklogsInRange.filter((row) =>
        isWorklogIncluded(row, excludedWorklogIds, excludedFreelancerIds),
      ),
    [worklogsInRange, excludedWorklogIds, excludedFreelancerIds],
  )

  const toggleSelectWorklog = (worklogId: string) => {
    const row = worklogsInRange.find((item) => item.id === worklogId)
    if (!row) return

    const included = isWorklogIncluded(
      row,
      excludedWorklogIds,
      excludedFreelancerIds,
    )
    if (!included) return

    setSelectedWorklogIds((prev) =>
      prev.includes(worklogId)
        ? prev.filter((id) => id !== worklogId)
        : [...prev, worklogId],
    )
  }

  const toggleSelectAllWorklogs = () => {
    const selectableIds = includedRows.map((row) => row.id)

    setSelectedWorklogIds((prev) => {
      const allSelected =
        selectableIds.length > 0 &&
        selectableIds.every((id) => prev.includes(id))

      return allSelected ? [] : selectableIds
    })
  }

  const bulkExcludeSelected = () => {
    if (!selectedWorklogIds.length) return

    setExcludedWorklogIds((prev) => {
      const next = Array.from(new Set([...prev, ...selectedWorklogIds]))
      setPaymentBatchStorageState({ excluded_worklog_ids: next })
      return next
    })

    setSelectedWorklogIds([])
  }

  const freelancerOptions = useMemo<FreelancerSummary[]>(() => {
    const map = new Map<string, FreelancerSummary>()

    for (const row of worklogsInRange) {
      const existing = map.get(row.freelancer_id)

      if (existing) {
        existing.worklogCount += 1
        existing.totalEarnings += row.total_earnings
      } else {
        map.set(row.freelancer_id, {
          id: row.freelancer_id,
          name: row.freelancer_name,
          worklogCount: 1,
          totalEarnings: row.total_earnings,
        })
      }
    }

    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name))
  }, [worklogsInRange])

  const includedWorklogCount = includedRows.length

  const includedFreelancerCount = useMemo(() => {
    return new Set(includedRows.map((row) => row.freelancer_id)).size
  }, [includedRows])

  const totalEarningsIncluded = useMemo(() => {
    return includedRows.reduce((acc, row) => acc + row.total_earnings, 0)
  }, [includedRows])

  const excludedRows = useMemo(() => {
    return worklogsInRange.filter(
      (row) =>
        excludedWorklogIds.includes(row.id) ||
        excludedFreelancerIds.includes(row.freelancer_id),
    )
  }, [worklogsInRange, excludedWorklogIds, excludedFreelancerIds])

  const excludedWorklogCount = excludedRows.length

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            WorkLog Payment Dashboard
          </h1>
          <p className="text-muted-foreground">
            Review logged work, exclude items from the batch, and confirm
            payout.
          </p>
        </div>

        <WorklogFilterDialog
          open={isFilterDialogOpen}
          onOpenChange={setIsFilterDialogOpen}
          fromInput={fromInput}
          toInput={toInput}
          appliedFromUtcDate={appliedFromUtcDate}
          appliedToUtcDate={appliedToUtcDate}
          onFromInputChange={setFromInput}
          onToInputChange={setToInput}
          onReset={() => {
            resetDateRange()
            setIsFilterDialogOpen(false)
          }}
          onApply={() => {
            applyDateRange()
            setIsFilterDialogOpen(false)
          }}
          applyDisabled={!dateRangeValidation(fromInput, toInput) || isFetching}
        />
      </div>

      <FreelancerExclusionCard
        freelancers={freelancerOptions}
        excludedFreelancerIds={excludedFreelancerIds}
        onToggleFreelancer={toggleExcludeFreelancer}
      />

      {isFetching ? (
        <PendingWorklogs />
      ) : (
        <WorklogListTable
          rows={worklogsInRange}
          excludedWorklogIds={excludedWorklogIds}
          excludedFreelancerIds={excludedFreelancerIds}
          selectedWorklogIds={selectedWorklogIds}
          onToggleSelectWorklog={toggleSelectWorklog}
          onToggleSelectAll={toggleSelectAllWorklogs}
          onBulkExcludeSelected={bulkExcludeSelected}
          onToggleExcludeWorklog={toggleExcludeWorklog}
          onOpenDetails={onOpenDetails}
        />
      )}

      <PaymentBatchSummaryBar
        includedWorklogCount={includedWorklogCount}
        includedFreelancerCount={includedFreelancerCount}
        excludedWorklogCount={excludedWorklogCount}
        excludedFreelancerCount={excludedFreelancerIds.length}
        totalEarningsIncluded={totalEarningsIncluded}
        reviewDisabled={includedWorklogCount === 0}
      />

      <WorklogDetailsDialog
        open={isDetailsDialogOpen}
        onOpenChange={onDetailsOpenChange}
        worklogId={detailsDialogWorklogId}
        excludedWorklogIds={excludedWorklogIds}
        excludedFreelancerIds={excludedFreelancerIds}
        toggleExcludeWorklog={toggleExcludeWorklog}
        toggleExcludeFreelancer={toggleExcludeFreelancer}
      />
    </div>
  )
}

export const Route = createFileRoute("/_layout/worklogs/")({
  component: WorklogListScreen,
  head: () => ({
    meta: [
      {
        title: "Worklogs - FastAPI Cloud",
      },
    ],
  }),
})
