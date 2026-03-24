import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Banknote,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Clock3,
  FileText,
} from "lucide-react";

import { ItemsService } from "@/client";
import { useWorklogs } from "@/features/worklogs/hooks/useWorklogs";
import useAuth from "@/hooks/useAuth";

export const Route = createFileRoute("/_layout/")({
  component: Dashboard,
  head: () => ({
    meta: [
      {
        title: "Dashboard - FastAPI Cloud",
      },
    ],
  }),
});

function Dashboard() {
  const { user: currentUser } = useAuth();

  const { data: itemsResponse, isLoading: itemsLoading } = useQuery({
    queryKey: ["dashboard-items-count"],
    queryFn: () => ItemsService.readItems({ skip: 0, limit: 100 }),
  });

  const { data: worklogs = [], isLoading: worklogsLoading } = useWorklogs({});

  const itemsCount = itemsResponse?.data?.length ?? 0;
  const worklogsCount = worklogs.length;

  const totalHours = worklogs.reduce(
    (sum, worklog) => sum + worklog.totalHours,
    0,
  );
  const totalEarnings = worklogs.reduce(
    (sum, worklog) => sum + worklog.totalEarnings,
    0,
  );
  const totalEntries = worklogs.reduce(
    (sum, worklog) => sum + worklog.timeEntries.length,
    0,
  );
  const totalPaid = worklogs.filter(
    (worklog) => worklog.status === "paid",
  ).length;
  const totalReadyForPayment = worklogs.filter(
    (worklog) => worklog.status === "ready_for_payment",
  ).length;

  const loading = itemsLoading || worklogsLoading;

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl truncate max-w-sm font-bold">
          Hi, {currentUser?.full_name || currentUser?.email} 👋
        </h1>
        <p className="text-muted-foreground">
          Welcome back, nice to see you again!!!
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <DashboardTile
          to="/items"
          title="Total Items"
          value={loading ? "..." : itemsCount.toString()}
          subtitle="View and manage your current items"
          icon={<Briefcase className="h-5 w-5" />}
        />

        <DashboardTile
          to="/worklogs"
          title="Total Worklogs"
          value={loading ? "..." : worklogsCount.toString()}
          subtitle="Review all submitted worklogs"
          icon={<ClipboardList className="h-5 w-5" />}
        />

        <DashboardTile
          to="/worklogs"
          title="Total Hours"
          value={loading ? "..." : totalHours.toFixed(2)}
          subtitle="Combined hours across all freelancers"
          icon={<Clock3 className="h-5 w-5" />}
        />

        <DashboardTile
          to="/worklogs"
          title="Total Earnings"
          value={loading ? "..." : `$${totalEarnings.toFixed(2)}`}
          subtitle="Total earnings across all worklogs"
          icon={<Banknote className="h-5 w-5" />}
        />

        <DashboardTile
          to="/worklogs"
          title="Total Entries"
          value={loading ? "..." : totalEntries.toString()}
          subtitle="All logged time entries"
          icon={<FileText className="h-5 w-5" />}
        />

        <DashboardTile
          to="/worklogs"
          title="Paid Worklogs"
          value={loading ? "..." : totalPaid.toString()}
          subtitle="Worklogs already marked as paid"
          icon={<CheckCircle2 className="h-5 w-5" />}
        />

        <DashboardTile
          to="/worklogs"
          title="Ready for Payment"
          value={loading ? "..." : totalReadyForPayment.toString()}
          subtitle="Worklogs ready to be reviewed"
          icon={<CheckCircle2 className="h-5 w-5" />}
        />
      </div>
    </div>
  );
}

type DashboardTileProps = {
  to: "/items" | "/worklogs";
  title: string;
  value: string;
  subtitle: string;
  icon: React.ReactNode;
};

function DashboardTile({
  to,
  title,
  value,
  subtitle,
  icon,
}: DashboardTileProps) {
  return (
    <Link
      to={to}
      className="rounded-xl border p-5 transition-colors hover:bg-accent/40"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="mt-2 text-3xl font-bold truncate">{value}</p>
          <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
        </div>

        <div className="rounded-lg border p-3 shrink-0">{icon}</div>
      </div>
    </Link>
  );
}
