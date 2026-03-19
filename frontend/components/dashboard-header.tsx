'use client'

import { Button } from '@/components/ui/button'
import { CreditCard } from 'lucide-react'
import Link from 'next/link'

interface DashboardHeaderProps {
  title: string
  description?: string
  showPaymentButton?: boolean
  selectedCount?: number
}

export function DashboardHeader({
  title,
  description,
  showPaymentButton = false,
  selectedCount = 0,
}: DashboardHeaderProps) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          {title}
        </h1>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {showPaymentButton && (
        <Button asChild disabled={selectedCount === 0}>
          <Link href="/payment-review">
            <CreditCard className="mr-2 h-4 w-4" />
            Process Payment
            {selectedCount > 0 && (
              <span className="ml-2 rounded-full bg-primary-foreground/20 px-2 py-0.5 text-xs">
                {selectedCount}
              </span>
            )}
          </Link>
        </Button>
      )}
    </header>
  )
}
