import { createFileRoute } from '@tanstack/react-router'
import PaymentsPage from './-components/PaymentsPage'

export const Route = createFileRoute('/_layout/payments/')({
  component: Payments,
})

function Payments() {
  return <PaymentsPage />
}
