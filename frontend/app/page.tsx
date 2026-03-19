'use client'

import { getWorklogs } from '@/lib/mock-data'
import { DashboardHeader } from '@/components/dashboard-header'
import { StatsCards } from '@/components/stats-cards'
import { WorklogsTable } from '@/components/worklogs-table'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useWorklogFilters } from '@/hooks/use-worklog-filters'
import { WorklogsFilterBar } from '@/components/dashboard/worklogs-filter-bar'
import { AlertCircle } from 'lucide-react'

export default function DashboardPage() {
  const allWorklogs = getWorklogs()
  
  const {
    dateRange,
    setDateRange,
    selectedIds,
    statusFilter,
    setStatusFilter,
    filteredWorklogs,
    totalSelectedAmount,
    handleSelectionChange
  } = useWorklogFilters(allWorklogs)

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount)
  }

  return (
    <main className="min-h-screen bg-transparent text-foreground">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8">
          <DashboardHeader
            title="WorkLog Dashboard"
            description="Review freelancer worklogs and process payments"
          />

          <StatsCards worklogs={allWorklogs} />

          <Card className="bg-card border-border shadow-xl shadow-black/5 ring-1 ring-border/50">
            <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border/40 py-5">
              <div className="flex flex-col gap-0.5">
                <CardTitle className="text-xl font-semibold tracking-tight">Worklogs</CardTitle>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest mt-1 opacity-80">
                  Viewing {filteredWorklogs.length} entries
                </p>
              </div>
              <WorklogsFilterBar
                statusFilter={statusFilter}
                onStatusChange={setStatusFilter}
                dateRange={dateRange}
                onDateRangeChange={setDateRange}
                selectedCount={selectedIds.size}
                totalSelectedAmount={totalSelectedAmount}
                selectedIds={selectedIds}
                formatCurrency={formatCurrency}
              />
            </CardHeader>
            <CardContent className="p-0">
              <WorklogsTable
                worklogs={filteredWorklogs}
                selectable
                selectedIds={selectedIds}
                onSelectionChange={handleSelectionChange}
                statusFilter={statusFilter}
              />
              {filteredWorklogs.length === 0 && (
                <EmptyStateMessage onClearFilters={() => setStatusFilter('all')} />
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  )
}

function EmptyStateMessage({ onClearFilters }: { onClearFilters: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center animate-in fade-in slide-in-from-bottom-2">
      <div className="w-12 h-12 rounded-full bg-secondary/50 flex items-center justify-center mb-4 ring-1 ring-border/50">
        <AlertCircle className="w-6 h-6 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold text-foreground">No worklogs found</h3>
      <p className="text-muted-foreground max-w-xs mx-auto text-sm">
        Try adjusting your status filter or date range to see more entries.
      </p>
      <button 
        onClick={onClearFilters}
        className="mt-4 text-xs font-semibold text-primary hover:underline"
      >
        Clear all filters
      </button>
    </div>
  )
}
