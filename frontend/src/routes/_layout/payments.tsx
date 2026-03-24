import { createFileRoute } from "@tanstack/react-router"
import { PaymentReview } from "@/components/Payments/PaymentReview"

export const Route = createFileRoute("/_layout/payments")({
  component: PaymentsPage,
  head: () => ({
    meta: [{ title: "Payment Review - WorkLog Payment Dashboard" }],
  }),
})

function PaymentsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Payment Review</h1>
        <p className="text-muted-foreground">
          Review and confirm payment for selected worklogs
        </p>
      </div>
      <PaymentReview />
    </div>
  )
}
