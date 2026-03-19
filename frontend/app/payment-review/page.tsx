'use client'

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { getWorklogs, getFreelancers } from '@/lib/mock-data'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import { usePaymentReview } from '@/hooks/use-payment-review'
import { FreelancerSection } from '@/components/payment-review/freelancer-section'
import { PaymentSummaryCard } from '@/components/payment-review/payment-summary-card'
import { ConfirmedView, NoSelectionView } from '@/components/payment-review/status-views'

function PaymentReviewContent() {
  const searchParams = useSearchParams()
  const idsParam = searchParams.get('ids')

  const allWorklogs = getWorklogs()
  const freelancers = getFreelancers()

  const initialIds = idsParam ? idsParam.split(',') : []
  const initialWorklogs = allWorklogs.filter(w => initialIds.includes(w.id) && w.status === 'pending')

  const {
    excludedWorklogIds,
    excludedFreelancerIds,
    isConfirmed,
    confirmedSummary,
    worklogsByFreelancer,
    totals,
    handleExcludeWorklog,
    handleExcludeFreelancer,
    handleConfirmPayment
  } = usePaymentReview(initialWorklogs)

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount)
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        {isConfirmed ? (
          <ConfirmedView
            amount={confirmedSummary?.amount || 0}
            count={confirmedSummary?.count || 0}
            formatCurrency={formatCurrency}
          />
        ) : initialWorklogs.length === 0 ? (
          <NoSelectionView />
        ) : (
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-4">
              <Button variant="ghost" className="w-fit" asChild>
                <Link href="/">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Dashboard
                </Link>
              </Button>

              <div className="flex flex-col gap-1">
                <h1 className="text-2xl font-semibold tracking-tight">Payment Review</h1>
                <p className="text-sm text-muted-foreground">
                  Review and confirm the worklogs to be included in this payment batch
                </p>
              </div>
            </div>

            <PaymentSummaryCard
              totals={totals}
              onConfirm={handleConfirmPayment}
              formatCurrency={formatCurrency}
            />

            <div>
              <div className="mb-4">
                <h2 className="text-lg font-medium">Worklogs by Freelancer</h2>
                <p className="text-sm text-muted-foreground">Uncheck freelancers or individual worklogs to exclude them from this payment</p>
              </div>
              <div className="space-y-4">
                {[...worklogsByFreelancer.entries()].map(([freelancerId, worklogs]) => {
                  const freelancer = freelancers.find(f => f.id === freelancerId)!
                  const isFreelancerExcluded = excludedFreelancerIds.has(freelancerId)
                  
                  const includedCountInGroup = worklogs.filter(
                    w => !excludedWorklogIds.has(w.id) && !isFreelancerExcluded
                  ).length
                  
                  const freelancerTotal = worklogs
                    .filter(w => !excludedWorklogIds.has(w.id) && !isFreelancerExcluded)
                    .reduce((sum, w) => sum + w.totalEarnings, 0)

                  return (
                    <FreelancerSection
                      key={freelancerId}
                      freelancer={freelancer}
                      worklogs={worklogs}
                      isFreelancerExcluded={isFreelancerExcluded}
                      includedCount={includedCountInGroup}
                      freelancerTotal={freelancerTotal}
                      excludedWorklogIds={excludedWorklogIds}
                      onExcludeFreelancer={handleExcludeFreelancer}
                      onExcludeWorklog={handleExcludeWorklog}
                      formatCurrency={formatCurrency}
                    />
                  )
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}

export default function PaymentReviewPage() {
  return (
    <Suspense fallback={
      <main className="min-h-screen bg-background">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center py-16">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
        </div>
      </main>
    }>
      <PaymentReviewContent />
    </Suspense>
  )
}
