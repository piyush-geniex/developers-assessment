'use client'

import { Worklog } from '@/lib/types'
import { Card, CardContent } from '@/components/ui/card'
import { User, Clock, DollarSign } from 'lucide-react'

interface SummaryStatGridProps {
  worklog: Worklog
  formatCurrency: (amount: number) => string
  formatDate: (dateString: string) => string
}

export function SummaryStatGrid({ worklog, formatCurrency, formatDate }: SummaryStatGridProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <SummaryStatCard
        icon={<User className="h-5 w-5" />}
        label="Freelancer"
        value={worklog.freelancer.name}
        subtext={`${formatCurrency(worklog.freelancer.hourlyRate)}/hr`}
      />
      <SummaryStatCard
        icon={<Clock className="h-5 w-5" />}
        label="Total Hours"
        value={`${worklog.totalHours} hours`}
        subtext={`${worklog.timeEntries.length} entries`}
      />
      <SummaryStatCard
        icon={<DollarSign className="h-5 w-5" />}
        label="Total Earnings"
        value={formatCurrency(worklog.totalEarnings)}
        subtext={`Created ${formatDate(worklog.createdAt)}`}
        valueColor="text-primary font-bold"
      />
    </div>
  )
}

function SummaryStatCard({ icon, label, value, subtext, valueColor = "text-foreground" }: {
  icon: React.ReactNode
  label: string
  value: string
  subtext: string
  valueColor?: string
}) {
  return (
    <Card className="bg-card border-border shadow-sm">
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-secondary/50 p-2 text-muted-foreground ring-1 ring-border/50">
            {icon}
          </div>
          <div className="flex flex-col overflow-hidden">
            <span className="text-xs text-muted-foreground font-medium uppercase tracking-tight">{label}</span>
            <span className={`text-sm font-semibold truncate ${valueColor}`}>{value}</span>
            <span className="text-[10px] text-muted-foreground/80 opacity-80">{subtext}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
