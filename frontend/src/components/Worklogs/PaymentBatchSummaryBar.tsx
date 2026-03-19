import { Link } from "@tanstack/react-router"
import { ArrowRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { formatCurrency } from "@/utils"

type PaymentBatchSummaryBarProps = {
  includedWorklogCount: number
  includedFreelancerCount: number
  excludedWorklogCount: number
  excludedFreelancerCount: number
  totalEarningsIncluded: number
  reviewDisabled?: boolean
}

function SummaryStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border bg-muted/30 px-3 py-2">
      <div className="text-[11px] leading-4 text-muted-foreground">{label}</div>
      <div className="mt-1 text-sm font-semibold">{value}</div>
    </div>
  )
}

export default function PaymentBatchSummaryBar({
  includedWorklogCount,
  includedFreelancerCount,
  excludedWorklogCount,
  excludedFreelancerCount,
  totalEarningsIncluded,
  reviewDisabled = false,
}: PaymentBatchSummaryBarProps) {
  return (
    <div className="md:sticky bottom-3 z-30 mt-6 w-full">
      <Card className="border-border/70 bg-background/95 shadow-lg backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <CardContent>
          <div className="flex flex-col gap-4">
            <div className="min-w-0">
              <p className="text-sm font-semibold">Payment batch summary</p>
              <p className="text-xs text-muted-foreground">
                Final payout reflects the current worklog and freelancer
                exclusions.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <SummaryStat
                label="Included worklogs"
                value={includedWorklogCount}
              />
              <SummaryStat
                label="Included freelancers"
                value={includedFreelancerCount}
              />
              <SummaryStat
                label="Excluded worklogs"
                value={excludedWorklogCount}
              />
              <SummaryStat
                label="Excluded freelancers"
                value={excludedFreelancerCount}
              />
            </div>

            <div className="flex flex-col gap-3 border-t pt-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="text-xs text-muted-foreground">
                  Total payout
                </div>
                <div className="text-2xl font-bold tracking-tight">
                  {formatCurrency(totalEarningsIncluded)}
                </div>
              </div>

              <Button
                asChild
                size="lg"
                className="w-full sm:w-auto"
                disabled={reviewDisabled}
              >
                <Link to="/worklogs/review">
                  Review payment
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
