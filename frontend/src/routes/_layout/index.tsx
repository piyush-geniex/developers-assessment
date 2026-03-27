import { Link, createFileRoute } from "@tanstack/react-router"
import { ArrowRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import useAuth from "@/hooks/useAuth"

export const Route = createFileRoute("/_layout/")({
  component: Dashboard,
  head: () => ({
    meta: [
      {
        title: "Dashboard - FastAPI Cloud",
      },
    ],
  }),
})

function Dashboard() {
  const { user: currentUser } = useAuth()

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-primary/30 bg-gradient-to-r from-primary/10 via-background to-background p-6">
        <h1 className="mb-1 text-2xl font-semibold truncate max-w-md">
          Hi, {currentUser?.full_name || currentUser?.email}
        </h1>
        <p className="mb-4 text-muted-foreground">
          Payment cycles are ready for review.
        </p>
        <Button asChild>
          <Link to="/worklogs">
            Open Worklogs
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </section>
    </div>
  )
}
