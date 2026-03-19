'use client'

import { TimeEntry } from '@/lib/types'

interface TimeEntriesTableProps {
  entries: TimeEntry[]
  hourlyRate: number
}

export function TimeEntriesTable({ entries, hourlyRate }: TimeEntriesTableProps) {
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
    })
  }

  return (
    <div className="w-full">
      <div className="grid grid-cols-12 gap-4 px-4 py-3 bg-muted/50 text-xs font-medium text-muted-foreground border-b border-border uppercase tracking-wider">
        <div className="col-span-2">Date</div>
        <div className="col-span-6">Description</div>
        <div className="col-span-2 text-right">Hours</div>
        <div className="col-span-2 text-right">Amount</div>
      </div>
      <div className="divide-y divide-border">
        {entries.map(entry => (
          <div key={entry.id} className="grid grid-cols-12 gap-4 px-4 py-4 items-center">
            <div className="col-span-2">
              <span className="text-sm font-medium text-foreground">
                {formatDate(entry.date)}
              </span>
            </div>
            
            <div className="col-span-6 min-w-0">
              <p className="text-sm text-foreground leading-relaxed">{entry.description}</p>
              <p className="text-[10px] text-muted-foreground mt-1 font-mono uppercase tracking-tight">
                {entry.startTime} - {entry.endTime}
              </p>
            </div>
            
            <div className="col-span-2 text-right">
              <span className="text-sm font-mono font-medium text-foreground">{entry.hours}h</span>
            </div>
            <div className="col-span-2 text-right">
              <span className="text-sm font-mono font-medium text-primary">
                {formatCurrency(entry.hours * hourlyRate)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
