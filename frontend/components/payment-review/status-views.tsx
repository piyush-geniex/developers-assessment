'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Check, AlertCircle } from 'lucide-react'

interface ConfirmedViewProps {
  amount: number
  count: number
  formatCurrency: (amount: number) => string
}

export function ConfirmedView({ amount, count, formatCurrency }: ConfirmedViewProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16">
      <div className="rounded-full bg-emerald-500/20 p-4">
        <Check className="h-12 w-12 text-emerald-400" />
      </div>
      <h2 className="text-xl font-semibold text-foreground">Payment Confirmed</h2>
      <p className="text-muted-foreground text-center">
        Successfully processed payment of {formatCurrency(amount)} for {count} worklog(s).
      </p>
      <Button asChild>
        <Link href="/">Back to Dashboard</Link>
      </Button>
    </div>
  )
}

export function NoSelectionView() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16">
      <AlertCircle className="h-12 w-12 text-muted-foreground" />
      <h2 className="text-xl font-semibold text-foreground">No worklogs selected</h2>
      <p className="text-muted-foreground text-center">
        Please go back to the dashboard and select worklogs to process.
      </p>
      <Button asChild>
        <Link href="/">Back to Dashboard</Link>
      </Button>
    </div>
  )
}
