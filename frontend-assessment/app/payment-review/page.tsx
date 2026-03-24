"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, AlertCircle, CreditCard } from "lucide-react";
import Header from "@/app/components/Header";
import PaymentSummaryCard from "@/app/components/PaymentSummaryCard";
import { worklogs, getFreelancer, totalEarnings } from "@/app/lib/mockData";
import { formatCurrency } from "@/app/lib/utils";
import { Worklog } from "@/app/types";

export default function PaymentReviewPage() {
  const router = useRouter();
  const [excludedIds, setExcludedIds] = useState<Set<string>>(new Set());
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    try {
      const storedExcluded = sessionStorage.getItem("excludedIds");
      const storedFrom = sessionStorage.getItem("dateFrom");
      const storedTo = sessionStorage.getItem("dateTo");
      if (storedExcluded) setExcludedIds(new Set(JSON.parse(storedExcluded)));
      if (storedFrom) setDateFrom(storedFrom);
      if (storedTo) setDateTo(storedTo);
    } catch {
      // sessionStorage not available (SSR)
    }
  }, []);

  const includedWorklogs = useMemo(() => {
    return worklogs.filter((wl) => {
      if (excludedIds.has(wl.id)) return false;
      if (dateFrom && wl.endDate < dateFrom) return false;
      if (dateTo && wl.startDate > dateTo) return false;
      return true;
    });
  }, [excludedIds, dateFrom, dateTo]);

  // Group by freelancer
  const grouped = useMemo(() => {
    const map = new Map<string, Worklog[]>();
    for (const wl of includedWorklogs) {
      const existing = map.get(wl.freelancerId) ?? [];
      map.set(wl.freelancerId, [...existing, wl]);
    }
    return map;
  }, [includedWorklogs]);

  const grandTotal = useMemo(
    () => includedWorklogs.reduce((s, w) => s + totalEarnings(w), 0),
    [includedWorklogs],
  );
  const grandHours = useMemo(
    () =>
      includedWorklogs.reduce(
        (s, w) => s + w.timeEntries.reduce((h, t) => h + t.hours, 0),
        0,
      ),
    [includedWorklogs],
  );

  const handleConfirm = async () => {
    setSubmitting(true);
    // Simulate API call delay
    await new Promise((r) => setTimeout(r, 1400));
    setSubmitting(false);
    setConfirmed(true);
    // Clear session
    sessionStorage.removeItem("excludedIds");
    sessionStorage.removeItem("dateFrom");
    sessionStorage.removeItem("dateTo");
  };

  if (confirmed) {
    return (
      <div className="flex flex-col flex-1 min-h-0">
        <Header title="Payment Review" subtitle="Confirm payment batch" />
        <div className="flex-1 flex flex-col items-center justify-center gap-6 px-8 py-16">
          <div className="w-20 h-20 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
            <CheckCircle2 size={40} className="text-emerald-400" />
          </div>
          <div className="text-center">
            <h2 className="text-white text-2xl font-bold">
              Payment Confirmed!
            </h2>
            <p className="text-white/45 mt-2 max-w-sm">
              {formatCurrency(grandTotal)} has been queued for {grouped.size}{" "}
              freelancer{grouped.size !== 1 ? "s" : ""} covering{" "}
              {includedWorklogs.length} worklogs.
            </p>
          </div>
          <div className="flex items-center gap-3 mt-2">
            <Link
              href="/"
              className="px-5 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-colors"
            >
              Back to Worklogs
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <Header
        title="Payment Review"
        subtitle="Review the payment batch before confirming"
      />

      <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6">
        {/* Breadcrumb */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-white/40 hover:text-white/70 text-sm transition-colors"
        >
          <ArrowLeft size={14} />
          Back to Worklogs
        </Link>

        {includedWorklogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <AlertCircle size={36} className="text-amber-400/60" />
            <p className="text-white/45 text-sm">
              No worklogs are included in this payment batch.
            </p>
            <Link
              href="/"
              className="px-4 py-2 rounded-lg bg-white/6 hover:bg-white/10 text-white/60 text-sm transition-colors"
            >
              Go back and select worklogs
            </Link>
          </div>
        ) : (
          <>
            {/* Summary banner */}
            <div className="bg-linear-to-r from-violet-600/20 to-indigo-600/10 border border-violet-500/20 rounded-2xl px-6 py-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-white/50 text-xs uppercase tracking-wide font-semibold mb-1">
                  Payment Batch Summary
                </p>
                <div className="flex items-baseline gap-3">
                  <span className="text-white text-3xl font-bold font-mono">
                    {formatCurrency(grandTotal)}
                  </span>
                  <span className="text-white/40 text-sm">
                    across {grouped.size} freelancer
                    {grouped.size !== 1 ? "s" : ""} · {grandHours.toFixed(1)}h ·{" "}
                    {includedWorklogs.length} worklogs
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {excludedIds.size > 0 && (
                  <span className="text-white/35 text-xs">
                    {excludedIds.size} worklog
                    {excludedIds.size !== 1 ? "s" : ""} excluded
                  </span>
                )}
                <button
                  onClick={handleConfirm}
                  disabled={submitting}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold transition-all shadow-lg shadow-emerald-600/25"
                >
                  <CreditCard size={14} />
                  {submitting ? "Processing…" : "Confirm Payment"}
                </button>
              </div>
            </div>

            {/* Per-freelancer cards */}
            <div className="space-y-4">
              {[...grouped.entries()].map(([freelancerId, wls]) => {
                const freelancer = getFreelancer(freelancerId)!;
                return (
                  <PaymentSummaryCard
                    key={freelancerId}
                    freelancer={freelancer}
                    worklogs={wls}
                  />
                );
              })}
            </div>

            {/* Grand total footer */}
            <div className="bg-white/3 border border-white/[0.07] rounded-2xl px-6 py-4 flex items-center justify-between">
              <p className="text-white/50 text-sm font-medium">Grand Total</p>
              <p className="text-emerald-400 font-bold text-xl font-mono">
                {formatCurrency(grandTotal)}
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
