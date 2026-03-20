import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

interface FreelancerLine {
  name: string
  subtotal: number
}

interface PaymentSummaryCardProps {
  freelancers: FreelancerLine[]
  grandTotal: number
  onConfirm: () => void
}

export function PaymentSummaryCard({
  freelancers,
  grandTotal,
  onConfirm,
}: PaymentSummaryCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Payment summary</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {freelancers.map((f) => (
          <div
            key={f.name}
            className="flex items-center justify-between text-sm"
          >
            <span>{f.name}</span>
            <span>${f.subtotal.toFixed(2)}</span>
          </div>
        ))}
        <div className="mt-2 flex items-center justify-between border-t pt-2 font-semibold">
          <span>Total</span>
          <span>${grandTotal.toFixed(2)}</span>
        </div>
      </CardContent>
      <CardFooter>
        <Button className="w-full" onClick={onConfirm}>
          Confirm payment
        </Button>
      </CardFooter>
    </Card>
  )
}
