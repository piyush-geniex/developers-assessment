"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Header from "@/app/components/Header";
import DateRangeFilter from "@/app/components/DateRangeFilter";
import WorklogTable from "@/app/components/WorklogTable";
import { worklogs, getFreelancer, totalEarnings } from "@/app/lib/mockData";
import { formatCurrencyCompact } from "@/app/lib/utils";
import { CreditCard, TrendingUp, Clock, Users } from "lucide-react";

export default function WorklogsPage() {
  const router = useRouter();
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [excludedIds, setExcludedIds] = useState<Set<string>>(new Set());

  const filteredWorklogs = useMemo(() => {
    return worklogs.filter((wl) => {
      if (dateFrom && wl.endDate < dateFrom) return false;
      if (dateTo && wl.startDate > dateTo) return false;
      return true;
    });
  }, [dateFrom, dateTo]);

  const tableRows = useMemo(() => {
    return filteredWorklogs.map((wl) => ({
      worklog: wl,
      freelancer: getFreelancer(wl.freelancerId)!,
      isExcluded: excludedIds.has(wl.id),
      onToggleExclude: (id: string) => {
        setExcludedIds((prev) => {
          const next = new Set(prev);
          if (next.has(id)) next.delete(id);
          else next.add(id);
          return next;
        });
      },
    }));
  }, [filteredWorklogs, excludedIds]);

  // Stats
  const includedWorklogs = filteredWorklogs.filter(
    (w) => !excludedIds.has(w.id),
  );
  const totalPayout = includedWorklogs.reduce(
    (s, w) => s + totalEarnings(w),
    0,
  );
  const totalHoursAll = includedWorklogs.reduce(
    (s, w) => s + w.timeEntries.reduce((h, t) => h + t.hours, 0),
    0,
  );
  const uniqueFreelancers = new Set(includedWorklogs.map((w) => w.freelancerId))
    .size;

  const handleReviewPayment = () => {
    sessionStorage.setItem("excludedIds", JSON.stringify([...excludedIds]));
    sessionStorage.setItem("dateFrom", dateFrom);
    sessionStorage.setItem("dateTo", dateTo);
    router.push("/payment-review");
  };

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <Header
        title="Worklogs"
        subtitle="Review and manage freelancer work logs for this payment cycle"
      />

      <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6">
        {/* Stats row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: "Total Payout",
              value: formatCurrencyCompact(totalPayout),
              icon: CreditCard,
              color: "from-violet-500/20 to-indigo-600/10",
              iconColor: "text-violet-400",
              valueColor: "text-violet-300",
            },
            {
              label: "Total Hours",
              value: `${totalHoursAll.toFixed(1)}h`,
              icon: Clock,
              color: "from-blue-500/20 to-sky-600/10",
              iconColor: "text-blue-400",
              valueColor: "text-blue-300",
            },
            {
              label: "Worklogs",
              value: String(includedWorklogs.length),
              icon: TrendingUp,
              color: "from-emerald-500/20 to-teal-600/10",
              iconColor: "text-emerald-400",
              valueColor: "text-emerald-300",
            },
            {
              label: "Freelancers",
              value: String(uniqueFreelancers),
              icon: Users,
              color: "from-amber-500/20 to-orange-600/10",
              iconColor: "text-amber-400",
              valueColor: "text-amber-300",
            },
          ].map(
            ({ label, value, icon: Icon, color, iconColor, valueColor }) => (
              <div
                key={label}
                className={`bg-linear-to-br ${color} border border-white/8 rounded-2xl p-5`}
              >
                <div className="flex items-center justify-between mb-3">
                  <p className="text-white/45 text-xs font-medium uppercase tracking-wide">
                    {label}
                  </p>
                  <Icon size={15} className={iconColor} />
                </div>
                <p className={`text-2xl font-bold font-mono ${valueColor}`}>
                  {value}
                </p>
              </div>
            ),
          )}
        </div>

        {/* Table card */}
        <div className="bg-[#0f1623]/80 border border-white/[0.07] rounded-2xl overflow-hidden">
          {/* Card header */}
          <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-5 border-b border-white/[0.07]">
            <DateRangeFilter
              dateFrom={dateFrom}
              dateTo={dateTo}
              onFromChange={setDateFrom}
              onToChange={setDateTo}
              onClear={() => {
                setDateFrom("");
                setDateTo("");
              }}
            />
            <div className="flex items-center gap-3">
              <span className="text-white/30 text-xs">
                {filteredWorklogs.length} of {worklogs.length} worklogs
                {excludedIds.size > 0 && ` · ${excludedIds.size} excluded`}
              </span>
              <button
                onClick={handleReviewPayment}
                className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-linear-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-sm font-semibold transition-all shadow-lg shadow-violet-600/25 hover:shadow-violet-500/35"
              >
                <CreditCard size={14} />
                Review Payment
              </button>
            </div>
          </div>

          <WorklogTable rows={tableRows} />
        </div>
      </div>
    </div>
  );
}
