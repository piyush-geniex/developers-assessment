'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { updateWorklogStatus } from '@/lib/mock-data'
import { TimeEntriesTable } from '@/components/time-entries-table'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import { Worklog } from '@/lib/types'
import { StatusActionCard } from '@/components/worklogs/status-action-card'
import { SummaryStatGrid } from '@/components/worklogs/summary-stat-grid'
import { RejectionDialog } from '@/components/worklogs/rejection-dialog'

const statusColors: Record<string, string> = {
  pending: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  approved: 'bg-primary/15 text-primary border-primary/30',
  paid: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  rejected: 'bg-red-500/15 text-red-400 border-red-500/30',
}

interface WorklogDetailsClientProps {
  initialWorklog: Worklog
}

export function WorklogDetailsClient({ initialWorklog }: WorklogDetailsClientProps) {
  const router = useRouter()
  const [worklog, setWorklog] = useState<Worklog>(initialWorklog)
  const [showRejectDialog, setShowRejectDialog] = useState(false)

  const handleProcessPayment = () => {
    router.push(`/payment-review?ids=${worklog.id}`)
  }

  const handleReject = (reason: string) => {
    const updated = updateWorklogStatus(worklog.id, 'rejected', reason.trim() || undefined)
    if (updated) {
      setWorklog(updated)
    }
    setShowRejectDialog(false)
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    })
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6">
          <header className="flex flex-col gap-4">
            <Button variant="ghost" className="w-fit" asChild>
              <Link href="/">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
              </Link>
            </Button>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex flex-col gap-1">
                <h1 className="text-2xl font-semibold tracking-tight">
                  {worklog.taskName}
                </h1>
                <p className="text-sm text-muted-foreground max-w-2xl">
                  {worklog.taskDescription}
                </p>
              </div>

              <Badge
                variant="outline"
                className={`${statusColors[worklog.status]} uppercase tracking-wider text-[10px] font-bold`}
              >
                {worklog.status}
              </Badge>
            </div>
          </header>

          <StatusActionCard
            worklog={worklog}
            onReject={() => setShowRejectDialog(true)}
            onProcessPayment={handleProcessPayment}
          />

          <SummaryStatGrid
            worklog={worklog}
            formatCurrency={formatCurrency}
            formatDate={formatDate}
          />

          <Card className="bg-card border-border shadow-sm">
            <CardHeader className="border-b border-border/50 py-4">
              <CardTitle className="text-lg font-medium">Time Entries</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <TimeEntriesTable
                entries={worklog.timeEntries}
                hourlyRate={worklog.freelancer.hourlyRate}
              />
            </CardContent>
          </Card>
        </div>
      </div>

      <RejectionDialog
        open={showRejectDialog}
        onOpenChange={setShowRejectDialog}
        onConfirm={handleReject}
      />
    </main>
  )
}
