import { createFileRoute, Link } from "@tanstack/react-router"
import axios from "axios"
import {
  ArrowRight,
  Clock,
  CreditCard,
  DollarSign,
  FileText,
  TrendingUp,
  Users,
} from "lucide-react"
import { useEffect, useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import useAuth from "@/hooks/useAuth"

export const Route = createFileRoute("/_layout/")({
  component: Dashboard,
  head: () => ({
    meta: [{ title: "Dashboard" }],
  }),
})

function Dashboard() {
  const { user: currentUser } = useAuth()
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  const token = localStorage.getItem("access_token") || ""

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true)
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/v1/worklog/stats`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        setStats(res.data)
      } catch {
        // non-critical
      } finally {
        setLoading(false)
      }
    }
    fetchStats()
  }, [])

  const statCards = [
    {
      title: "Total Paid",
      value: `$${(Number(stats?.total_paid_amt) || 0).toFixed(2)}`,
      icon: DollarSign,
      color: "text-green-500",
      bg: "bg-green-500/10",
    },
    {
      title: "Pending Amount",
      value: `$${(Number(stats?.pending_amt) || 0).toFixed(2)}`,
      icon: TrendingUp,
      color: "text-amber-500",
      bg: "bg-amber-500/10",
    },
    {
      title: "Total Hours",
      value: `${(Number(stats?.total_hours) || 0).toFixed(1)}`,
      icon: Clock,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
    },
    {
      title: "Payments Made",
      value: stats?.total_payments ?? 0,
      icon: CreditCard,
      color: "text-violet-500",
      bg: "bg-violet-500/10",
    },
    {
      title: "Freelancers",
      value: stats?.total_freelancers ?? 0,
      icon: Users,
      color: "text-cyan-500",
      bg: "bg-cyan-500/10",
    },
    {
      title: "WorkLogs",
      value: `${stats?.paid_worklogs ?? 0} / ${stats?.total_worklogs ?? 0}`,
      subtitle: "paid / total",
      icon: FileText,
      color: "text-pink-500",
      bg: "bg-pink-500/10",
    },
  ]

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Welcome back, {currentUser?.full_name || currentUser?.email || "User"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Here's an overview of your worklog and payment activity
          </p>
        </div>
        <Button asChild className="cursor-pointer gap-2">
          <Link to="/payments">
            <CreditCard className="h-4 w-4" /> New Payment
          </Link>
        </Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-28 bg-muted animate-pulse rounded-xl" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {statCards.map((card) => (
              <Card key={card.title} className="shadow-none py-0">
                <CardContent className="py-5">
                  <div className="flex items-start justify-between">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                        {card.title}
                      </span>
                      <span className="text-2xl font-bold tracking-tight">{card.value}</span>
                      {card.subtitle && (
                        <span className="text-xs text-muted-foreground">{card.subtitle}</span>
                      )}
                    </div>
                    <div className={`rounded-lg p-2.5 ${card.bg}`}>
                      <card.icon className={`h-5 w-5 ${card.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="shadow-none py-0">
              <CardHeader className="py-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">Recent WorkLogs</CardTitle>
                  <Button asChild variant="ghost" size="sm" className="cursor-pointer gap-1 text-muted-foreground">
                    <Link to="/worklogs">
                      View all <ArrowRight className="h-3 w-3" />
                    </Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="pb-5">
                {(stats?.recent_worklogs ?? []).length === 0 ? (
                  <p className="text-sm text-muted-foreground">No worklogs yet.</p>
                ) : (
                  <div className="flex flex-col gap-3">
                    {(stats?.recent_worklogs ?? []).map((wl: any) => (
                      <Link
                        key={wl.id}
                        to="/worklogs/$worklogId"
                        params={{ worklogId: wl.id }}
                        className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors cursor-pointer"
                      >
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <span className="text-sm font-medium truncate">{wl.task_title || "—"}</span>
                          <span className="text-xs text-muted-foreground">{wl.freelancer_name}</span>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="font-mono text-sm font-medium">
                            ${(Number(wl.earned_amt) || 0).toFixed(2)}
                          </span>
                          <Badge
                            variant="outline"
                            className={
                              wl.status === "paid"
                                ? "border-green-500/50 bg-green-500/10 text-green-600 dark:text-green-400"
                                : "border-amber-500/50 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                            }
                          >
                            {wl.status}
                          </Badge>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="shadow-none py-0">
              <CardHeader className="py-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">Top Freelancers</CardTitle>
                  <span className="text-xs text-muted-foreground">by total earnings</span>
                </div>
              </CardHeader>
              <CardContent className="pb-5">
                {(stats?.top_freelancers ?? []).length === 0 ? (
                  <p className="text-sm text-muted-foreground">No data yet.</p>
                ) : (
                  <div className="flex flex-col gap-3">
                    {(stats?.top_freelancers ?? []).map((fl: any, i: number) => {
                      const maxEarned = stats?.top_freelancers?.[0]?.total_earned || 1
                      const pct = Math.round((fl.total_earned / maxEarned) * 100)
                      return (
                        <div key={fl.name} className="flex flex-col gap-1.5">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="flex items-center justify-center h-6 w-6 rounded-full bg-primary/10 text-primary text-xs font-bold">
                                {i + 1}
                              </span>
                              <span className="text-sm font-medium">{fl.name}</span>
                            </div>
                            <span className="font-mono text-sm font-medium">
                              ${(Number(fl.total_earned) || 0).toFixed(2)}
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                            <div
                              className="h-full rounded-full bg-primary/60 transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  )
}
