'use client'

import { useState, useEffect } from 'react'
import { Clock, DollarSign, FileText, Users } from 'lucide-react'
import { Worklog } from '@/lib/types'
import { Card, CardContent } from '@/components/ui/card'

interface StatsCardsProps {
  worklogs: Worklog[]
}

export function StatsCards({ worklogs }: StatsCardsProps) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const totalEarnings = worklogs.reduce((sum, w) => sum + w.totalEarnings, 0)
  const totalHours = worklogs.reduce((sum, w) => sum + w.totalHours, 0)
  const pendingWorklogs = worklogs.filter(w => w.status === 'pending').length
  const uniqueFreelancers = new Set(worklogs.map(w => w.freelancerId)).size

  const formatCurrency = (amount: number) => {
    return `$${amount.toLocaleString('en-US')}`
  }

  const stats = [
    {
      label: 'Total Earnings',
      value: mounted ? formatCurrency(totalEarnings) : '--',
      icon: DollarSign,
    },
    {
      label: 'Total Hours',
      value: mounted ? `${totalHours}h` : '--',
      icon: Clock,
    },
    {
      label: 'Pending',
      value: mounted ? pendingWorklogs : '--',
      icon: FileText,
    },
    {
      label: 'Freelancers',
      value: mounted ? uniqueFreelancers : '--',
      icon: Users,
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.label} className="bg-card border-border">
          <CardContent className="p-3">
            <div className="flex items-center gap-2">
              <div className="rounded-md bg-primary/10 p-1.5">
                <stat.icon className="h-3.5 w-3.5 text-primary" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-muted-foreground">{stat.label}</span>
                <span className="text-base font-semibold text-foreground">{stat.value}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
