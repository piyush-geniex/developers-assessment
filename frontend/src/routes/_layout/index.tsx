import { createFileRoute, Link } from "@tanstack/react-router"
import { ArrowRight, ClipboardList, Clock, CreditCard, DollarSign } from "lucide-react"
import { useMemo } from "react"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { formatCurrency, formatHours, getWorklogsWithDetails } from "@/data/mock-worklogs"
import useAuth from "@/hooks/useAuth"

export const Route = createFileRoute("/_layout/")({
  component: Dashboard,
  head: () => ({
    meta: [
      {
        title: "Dashboard - WorkLog",
      },
    ],
  }),
})

function Dashboard() {
  const { user: currentUser } = useAuth()
  const worklogs = useMemo(() => getWorklogsWithDetails(), [])

  const stats = useMemo(() => {
    const pending = worklogs.filter((wl) => wl.status === "pending")
    const approved = worklogs.filter((wl) => wl.status === "approved")
    const totalPendingAmount = pending.reduce((sum, wl) => sum + wl.total_earnings, 0)
    const totalApprovedAmount = approved.reduce((sum, wl) => sum + wl.total_earnings, 0)
    const totalHours = worklogs.reduce((sum, wl) => sum + wl.total_hours, 0)
    return {
      pendingCount: pending.length,
      approvedCount: approved.length,
      totalPendingAmount,
      totalApprovedAmount,
      totalHours,
      totalWorklogs: worklogs.length,
    }
  }, [worklogs])

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl truncate max-w-sm">
          Hi, {currentUser?.full_name || currentUser?.email} 👋
        </h1>
        <p className="text-muted-foreground">
          Welcome back, nice to see you again!
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <ClipboardList className="h-4 w-4" />
              Total Worklogs
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CardTitle className="text-2xl">{stats.totalWorklogs}</CardTitle>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <Clock className="h-4 w-4" />
              Pending Review
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CardTitle className="text-2xl">{stats.pendingCount}</CardTitle>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <DollarSign className="h-4 w-4" />
              Pending Amount
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CardTitle className="text-2xl">
              {formatCurrency(stats.totalPendingAmount)}
            </CardTitle>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <Clock className="h-4 w-4" />
              Total Hours Logged
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CardTitle className="text-2xl">
              {formatHours(stats.totalHours)}
            </CardTitle>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link to="/worklogs">
          <Card className="hover:border-primary/50 transition-colors cursor-pointer">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ClipboardList className="h-5 w-5 text-primary" />
                Review Worklogs
              </CardTitle>
              <CardDescription>
                {stats.pendingCount} worklogs pending review with{" "}
                {formatCurrency(stats.totalPendingAmount)} in earnings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <span className="text-sm text-primary flex items-center gap-1">
                View all worklogs <ArrowRight className="h-4 w-4" />
              </span>
            </CardContent>
          </Card>
        </Link>
        <Link to="/payments">
          <Card className="hover:border-primary/50 transition-colors cursor-pointer">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <CreditCard className="h-5 w-5 text-primary" />
                Process Payments
              </CardTitle>
              <CardDescription>
                {stats.approvedCount} approved worklogs ready for payment totaling{" "}
                {formatCurrency(stats.totalApprovedAmount)}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <span className="text-sm text-primary flex items-center gap-1">
                Go to payments <ArrowRight className="h-4 w-4" />
              </span>
            </CardContent>
          </Card>
        </Link>
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-4">Recent Worklogs</h2>
        <div className="space-y-3">
          {worklogs.slice(0, 5).map((wl) => (
            <Link
              key={wl.id}
              to="/worklogs/$worklogId"
              params={{ worklogId: wl.id }}
            >
              <Card className="hover:border-primary/30 transition-colors cursor-pointer py-1 mb-4">
                <CardContent className="flex items-center justify-between py-4">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{wl.task_name}</p>
                    <p className="text-sm text-muted-foreground">
                      {wl.freelancer.name} &middot; {wl.project}
                    </p>
                  </div>
                  <div className="text-right ml-4 shrink-0">
                    <p className="font-medium">{formatCurrency(wl.total_earnings)}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatHours(wl.total_hours)}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
