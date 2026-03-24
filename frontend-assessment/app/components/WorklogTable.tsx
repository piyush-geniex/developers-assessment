"use client";

import Link from "next/link";
import { ChevronRight, ExternalLink } from "lucide-react";
import StatusBadge from "./StatusBadge";
import { Worklog, Freelancer } from "@/app/types";
import { totalHours, totalEarnings } from "@/app/lib/mockData";
import { formatCurrency, formatDateMedium } from "@/app/lib/utils";

interface WorklogRow {
  worklog: Worklog;
  freelancer: Freelancer;
  isExcluded: boolean;
  onToggleExclude: (id: string) => void;
}

interface WorklogTableProps {
  rows: WorklogRow[];
}

export default function WorklogTable({ rows }: WorklogTableProps) {
  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-white/25">
        <svg
          width="40"
          height="40"
          viewBox="0 0 24 24"
          fill="none"
          className="mb-3 opacity-40"
        >
          <rect
            x="3"
            y="4"
            width="18"
            height="16"
            rx="2"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M7 9h10M7 13h6"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
        <p className="text-sm">No worklogs match the selected date range.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-white/[0.07]">
            <th className="text-left text-white/35 text-xs font-semibold uppercase tracking-wider py-3 px-4 w-10">
              Include
            </th>
            <th className="text-left text-white/35 text-xs font-semibold uppercase tracking-wider py-3 px-4">
              Task
            </th>
            <th className="text-left text-white/35 text-xs font-semibold uppercase tracking-wider py-3 px-4">
              Freelancer
            </th>
            <th className="text-left text-white/35 text-xs font-semibold uppercase tracking-wider py-3 px-4">
              Period
            </th>
            <th className="text-right text-white/35 text-xs font-semibold uppercase tracking-wider py-3 px-4">
              Hours
            </th>
            <th className="text-right text-white/35 text-xs font-semibold uppercase tracking-wider py-3 px-4">
              Earnings
            </th>
            <th className="text-left text-white/35 text-xs font-semibold uppercase tracking-wider py-3 px-4">
              Status
            </th>
            <th className="py-3 px-4 w-10" />
          </tr>
        </thead>
        <tbody className="divide-y divide-white/4">
          {rows.map(({ worklog, freelancer, isExcluded, onToggleExclude }) => {
            const hours = totalHours(worklog);
            const earnings = totalEarnings(worklog);
            const status = isExcluded ? "excluded" : worklog.status;

            return (
              <tr
                key={worklog.id}
                className={`group transition-colors duration-100 ${
                  isExcluded ? "opacity-45 bg-red-500/2" : "hover:bg-white/3"
                }`}
              >
                {/* Checkbox */}
                <td className="py-4 px-4">
                  <input
                    type="checkbox"
                    id={`exclude-${worklog.id}`}
                    checked={!isExcluded}
                    onChange={() => onToggleExclude(worklog.id)}
                    className="w-4 h-4 rounded accent-violet-500 cursor-pointer"
                    title={
                      isExcluded ? "Include in payment" : "Exclude from payment"
                    }
                  />
                </td>

                {/* Task */}
                <td className="py-4 px-4">
                  <span
                    className={`font-medium ${
                      isExcluded
                        ? "text-white/40 line-through"
                        : "text-white/85"
                    }`}
                  >
                    {worklog.taskName}
                  </span>
                  <p className="text-white/30 text-xs mt-0.5">{worklog.id}</p>
                </td>

                {/* Freelancer */}
                <td className="py-4 px-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-linear-to-br from-violet-500/80 to-indigo-600/80 flex items-center justify-center text-xs font-semibold text-white shrink-0">
                      {freelancer.avatarInitials}
                    </div>
                    <div>
                      <p className="text-white/75 font-medium text-sm">
                        {freelancer.name}
                      </p>
                      <p className="text-white/30 text-xs">
                        {freelancer.email}
                      </p>
                    </div>
                  </div>
                </td>

                {/* Period */}
                <td className="py-4 px-4 text-white/50 text-xs whitespace-nowrap">
                  {formatDateMedium(worklog.startDate)} —{" "}
                  {formatDateMedium(worklog.endDate)}
                </td>

                {/* Hours */}
                <td className="py-4 px-4 text-right">
                  <span className="text-white/70 font-mono text-sm">
                    {hours.toFixed(1)}h
                  </span>
                </td>

                {/* Earnings */}
                <td className="py-4 px-4 text-right">
                  <span
                    className={`font-semibold font-mono ${
                      isExcluded ? "text-white/30" : "text-emerald-400"
                    }`}
                  >
                    {formatCurrency(earnings)}
                  </span>
                </td>

                {/* Status */}
                <td className="py-4 px-4">
                  <StatusBadge status={status} />
                </td>

                {/* Detail link */}
                <td className="py-4 px-4">
                  <Link
                    href={`/worklogs/${worklog.id}`}
                    className="inline-flex items-center gap-1 text-violet-400/60 hover:text-violet-400 text-xs transition-colors"
                    title="View time entries"
                  >
                    <ExternalLink size={13} />
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
