"use client";

import { Calendar } from "lucide-react";

interface DateRangeFilterProps {
  dateFrom: string;
  dateTo: string;
  onFromChange: (val: string) => void;
  onToChange: (val: string) => void;
  onClear: () => void;
}

export default function DateRangeFilter({
  dateFrom,
  dateTo,
  onFromChange,
  onToChange,
  onClear,
}: DateRangeFilterProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-2 text-white/40">
        <Calendar size={14} />
        <span className="text-xs font-medium uppercase tracking-wide">
          Filter by Date
        </span>
      </div>

      <div className="flex items-center gap-2">
        <input
          type="date"
          value={dateFrom}
          onChange={(e) => onFromChange(e.target.value)}
          className="bg-white/6 border border-white/10 rounded-lg px-3 py-2 text-sm text-white/70 focus:outline-none focus:border-violet-500/60 focus:bg-white/9 transition-all scheme-dark"
        />
        <span className="text-white/30 text-sm">→</span>
        <input
          type="date"
          value={dateTo}
          onChange={(e) => onToChange(e.target.value)}
          className="bg-white/6 border border-white/10 rounded-lg px-3 py-2 text-sm text-white/70 focus:outline-none focus:border-violet-500/60 focus:bg-white/9 transition-all scheme-dark"
        />
      </div>

      {(dateFrom || dateTo) && (
        <button
          onClick={onClear}
          className="px-3 py-2 rounded-lg text-xs text-white/40 hover:text-white/70 bg-white/4 hover:bg-white/8 border border-white/[0.07] transition-all"
        >
          Clear
        </button>
      )}
    </div>
  );
}
