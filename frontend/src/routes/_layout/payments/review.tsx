import { createFileRoute } from '@tanstack/react-router'
import PaymentReviewPage from './-components/PaymentReviewPage'

export const Route = createFileRoute('/_layout/payments/review')({
  component: PaymentReviewLayout,
})

function PaymentReviewLayout() {
  return <PaymentReviewPage />
}
