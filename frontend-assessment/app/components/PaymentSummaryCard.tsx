import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Worklog, Freelancer } from "@/app/types";
import { totalHours, totalEarnings } from "@/app/lib/mockData";
import { formatCurrency, formatDateShort } from "@/app/lib/utils";

interface PaymentSummaryCardProps {
  freelancer: Freelancer;
  worklogs: Worklog[];
}

export default function PaymentSummaryCard({
  freelancer,
  worklogs,
}: PaymentSummaryCardProps) {
  const totalH = worklogs.reduce((s, w) => s + totalHours(w), 0);
  const totalAmt = worklogs.reduce((s, w) => s + totalEarnings(w), 0);

  return (
    <div className="bg-white/4 border border-white/8 rounded-2xl overflow-hidden">
      {/* Card header */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-white/7 bg-white/2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-linear-to-br from-violet-500/80 to-indigo-600/80 flex items-center justify-center text-sm font-bold text-white">
            {freelancer.avatarInitials}
          </div>
          <div>
            <p className="text-white/90 font-semibold">{freelancer.name}</p>
            <p className="text-white/35 text-xs">{freelancer.email}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-emerald-400 font-bold text-xl font-mono">
            {formatCurrency(totalAmt)}
          </p>
          <p className="text-white/35 text-xs mt-0.5">
            {totalH.toFixed(1)} hrs total
          </p>
        </div>
      </div>

      {/* Worklog rows */}
      <div className="divide-y divide-white/4">
        {worklogs.map((wl) => {
          const h = totalHours(wl);
          const amt = totalEarnings(wl);
          return (
            <div
              key={wl.id}
              className="flex items-center justify-between px-6 py-3.5 hover:bg-white/2 transition-colors group"
            >
              <div className="flex-1 min-w-0 mr-4">
                <p className="text-white/75 text-sm font-medium truncate">
                  {wl.taskName}
                </p>
                <p className="text-white/30 text-xs mt-0.5">
                  {formatDateShort(wl.startDate)} —{" "}
                  {formatDateShort(wl.endDate)} · {wl.timeEntries.length}{" "}
                  entries
                </p>
              </div>
              <div className="flex items-center gap-4 shrink-0">
                <span className="text-white/45 text-xs font-mono">
                  {h.toFixed(1)}h
                </span>
                <span className="text-emerald-400/80 font-semibold font-mono text-sm">
                  {formatCurrency(amt)}
                </span>
                <Link
                  href={`/worklogs/${wl.id}`}
                  className="text-white/20 hover:text-violet-400 transition-colors opacity-0 group-hover:opacity-100"
                >
                  <ChevronRight size={14} />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
