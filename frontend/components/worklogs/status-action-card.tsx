'use client'

import { Worklog } from '@/lib/types'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CheckCircle, AlertCircle, X, CreditCard } from 'lucide-react'

interface StatusActionCardProps {
  worklog: Worklog
  onReject: () => void
  onProcessPayment: () => void
}

export function StatusActionCard({ worklog, onReject, onProcessPayment }: StatusActionCardProps) {
  if (worklog.status === 'pending') {
    return (
      <Card className="bg-card border-border border-amber-500/20 shadow-lg shadow-amber-500/5">
        <CardContent className="p-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-amber-500/15 p-2">
                <AlertCircle className="h-5 w-5 text-amber-400" />
              </div>
              <div className="flex flex-col">
                <span className="font-medium text-foreground">Pending Review</span>
                <span className="text-sm text-muted-foreground">
                  This worklog requires your review before payment can be processed.
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={onReject}
                className="border-red-500/30 text-red-400 hover:bg-red-500/10 hover:text-red-400"
              >
                <X className="mr-2 h-4 w-4" />
                Reject
              </Button>
              <Button
                size="sm"
                onClick={onProcessPayment}
                className="shadow-md shadow-primary/20"
              >
                <CreditCard className="mr-2 h-4 w-4" />
                Process Payment
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (worklog.status === 'approved') {
    return (
      <Card className="bg-card border-primary/20 shadow-md shadow-primary/5">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary/15 p-2">
              <CheckCircle className="h-5 w-5 text-primary" />
            </div>
            <div className="flex flex-col">
              <span className="font-medium text-foreground">Approved</span>
              <span className="text-sm text-muted-foreground">
                This worklog has been approved and is awaiting payment.
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (worklog.status === 'paid') {
    return (
      <Card className="bg-card border-emerald-500/20 shadow-md shadow-emerald-500/5">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-emerald-500/15 p-2">
              <CheckCircle className="h-5 w-5 text-emerald-400" />
            </div>
            <div className="flex flex-col">
              <span className="font-medium text-foreground">Payment Complete</span>
              <span className="text-sm text-muted-foreground">
                This worklog has been paid to the freelancer.
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (worklog.status === 'rejected') {
    return (
      <Card className="bg-card border-red-500/20 shadow-md shadow-red-500/5">
        <CardContent className="p-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-red-500/15 p-2">
                <X className="h-5 w-5 text-red-400" />
              </div>
              <div className="flex flex-col">
                <span className="font-medium text-foreground">Rejected</span>
                <span className="text-sm text-muted-foreground">
                  This worklog has been rejected and will not be processed for payment.
                </span>
              </div>
            </div>
            {worklog.rejectionReason && (
              <div className="ml-12 rounded-lg bg-muted/30 p-3 italic">
                <span className="text-xs font-medium text-muted-foreground">Rejection Reason:</span>
                <p className="mt-1 text-sm text-foreground">{worklog.rejectionReason}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    )
  }

  return null
}
