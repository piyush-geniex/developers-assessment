"use client";

import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Clock,
  DollarSign,
  CalendarRange,
  User,
} from "lucide-react";
import Header from "@/app/components/Header";
import TimeEntriesTable from "@/app/components/TimeEntriesTable";
import StatusBadge from "@/app/components/StatusBadge";
import {
  getWorklog,
  getFreelancer,
  totalHours,
  totalEarnings,
} from "@/app/lib/mockData";
import { formatCurrency, formatDateLong } from "@/app/lib/utils";
import { use } from "react";

interface Props {
  params: Promise<{ id: string }>;
}

export default function WorklogDetailPage({ params }: Props) {
  const { id } = use(params);
  const worklog = getWorklog(id);

  if (!worklog) notFound();

  const freelancer = getFreelancer(worklog.freelancerId)!;
  const hours = totalHours(worklog);
  const earnings = totalEarnings(worklog);
  const avgRate = earnings / hours;

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <Header title={worklog.taskName} subtitle={`Worklog · ${worklog.id}`} />

      <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6">
        {/* Breadcrumb */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-white/40 hover:text-white/70 text-sm transition-colors"
        >
          <ArrowLeft size={14} />
          Back to Worklogs
        </Link>

        {/* Info cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: "Freelancer",
              value: freelancer.name,
              sub: freelancer.email,
              icon: User,
              color: "from-violet-500/20 to-indigo-600/10",
              iconColor: "text-violet-400",
              valueColor: "text-white/85",
            },
            {
              label: "Period",
              value: formatDateLong(worklog.startDate),
              sub: `→ ${formatDateLong(worklog.endDate)}`,
              icon: CalendarRange,
              color: "from-blue-500/20 to-sky-600/10",
              iconColor: "text-blue-400",
              valueColor: "text-white/75",
            },
            {
              label: "Total Hours",
              value: `${hours.toFixed(1)}h`,
              sub: `${worklog.timeEntries.length} time entries`,
              icon: Clock,
              color: "from-emerald-500/20 to-teal-600/10",
              iconColor: "text-emerald-400",
              valueColor: "text-emerald-300",
            },
            {
              label: "Total Earnings",
              value: formatCurrency(earnings),
              sub: `Avg ${formatCurrency(avgRate)}/hr`,
              icon: DollarSign,
              color: "from-amber-500/20 to-orange-600/10",
              iconColor: "text-amber-400",
              valueColor: "text-amber-300",
            },
          ].map(
            ({
              label,
              value,
              sub,
              icon: Icon,
              color,
              iconColor,
              valueColor,
            }) => (
              <div
                key={label}
                className={`bg-linear-to-br ${color} border border-white/8 rounded-2xl p-5`}
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="text-white/40 text-xs font-medium uppercase tracking-wide">
                    {label}
                  </p>
                  <Icon size={14} className={iconColor} />
                </div>
                <p
                  className={`font-semibold text-sm ${valueColor} leading-snug`}
                >
                  {value}
                </p>
                <p className="text-white/30 text-xs mt-0.5 truncate">{sub}</p>
              </div>
            ),
          )}
        </div>

        {/* Table card */}
        <div className="bg-[#0f1623]/80 border border-white/[0.07] rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.07]">
            <div>
              <h2 className="text-white/80 font-semibold">Time Entries</h2>
              <p className="text-white/35 text-xs mt-0.5">
                {worklog.timeEntries.length} entries recorded by{" "}
                {freelancer.name}
              </p>
            </div>
            <StatusBadge status={worklog.status} />
          </div>
          <TimeEntriesTable entries={worklog.timeEntries} />
        </div>
      </div>
    </div>
  );
}
