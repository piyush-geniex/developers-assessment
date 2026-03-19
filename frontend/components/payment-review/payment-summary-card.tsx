'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Check, Info } from 'lucide-react'

interface PaymentSummaryCardProps {
  totals: {
    includedFreelancersCount: number
    includedWorklogsCount: number
    totalHours: number
    totalAmount: number
  }
  onConfirm: () => void
  formatCurrency: (amount: number) => string
}

export function PaymentSummaryCard({ totals, onConfirm, formatCurrency }: PaymentSummaryCardProps) {
  return (
    <Card className="bg-card border-border shadow-md overflow-hidden gap-0">
      <CardHeader className="pb-2">
        <div className="flex justify-between gap-1">
          <CardTitle className="text-xl font-semibold tracking-tight text-foreground">
            Payment Summary
          </CardTitle>
          <div className="flex items-center gap-2 text-sm text-muted-foreground font-medium">
            <span>{totals.includedFreelancersCount} {totals.includedFreelancersCount === 1 ? 'Freelancer' : 'Freelancers'}</span>
            <span className="text-muted-foreground/50">•</span>
            <span>{totals.includedWorklogsCount} {totals.includedWorklogsCount === 1 ? 'Worklog' : 'Worklogs'}</span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between py-2">
          <div className="grid grid-cols-2 gap-8">
            <div className="flex flex-col">
              <span className="text-sm text-muted-foreground">Total Hours</span>
              <span className="text-2xl font-semibold">{totals.totalHours}h</span>
            </div>
            <div className="flex flex-col">
              <span className="text-sm text-muted-foreground">Total Amount</span>
              <span className="text-2xl font-semibold text-primary">{formatCurrency(totals.totalAmount)}</span>
            </div>
          </div>
          <Button
            size="lg"
            onClick={onConfirm}
            disabled={totals.includedWorklogsCount === 0}
            className="px-8 shadow-lg shadow-primary/20"
          >
            <Check className="mr-2 h-4 w-4" />
            Confirm Payment
          </Button>
        </div>

        <div className="flex items-start gap-2 pt-2 border-t border-border/40">
          <Info className="h-3.5 w-3.5 text-muted-foreground mt-0.5 shrink-0" />
          <p className="text-[11px] text-muted-foreground leading-normal">
            Batch payments are processed individually per freelancer to ensure accurate tax and accounting records.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
