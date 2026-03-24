import { TimeEntry } from "@/app/types";
import { formatCurrency, formatDateWithWeekday } from "@/app/lib/utils";

interface TimeEntriesTableProps {
  entries: TimeEntry[];
}

export default function TimeEntriesTable({ entries }: TimeEntriesTableProps) {
  const totalH = entries.reduce((s, e) => s + e.hours, 0);
  const totalAmt = entries.reduce((s, e) => s + e.hours * e.hourlyRate, 0);

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-white/[0.07]">
            <th className="text-left text-white/35 text-xs font-semibold uppercase tracking-wider py-3 px-4">
              #
            </th>
            <th className="text-left text-white/35 text-xs font-semibold uppercase tracking-wider py-3 px-4">
              Date
            </th>
            <th className="text-left text-white/35 text-xs font-semibold uppercase tracking-wider py-3 px-4">
              Description
            </th>
            <th className="text-right text-white/35 text-xs font-semibold uppercase tracking-wider py-3 px-4">
              Hours
            </th>
            <th className="text-right text-white/35 text-xs font-semibold uppercase tracking-wider py-3 px-4">
              Rate / hr
            </th>
            <th className="text-right text-white/35 text-xs font-semibold uppercase tracking-wider py-3 px-4">
              Amount
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/4">
          {entries.map((entry, idx) => (
            <tr key={entry.id} className="hover:bg-white/2 transition-colors">
              <td className="py-3.5 px-4 text-white/25 text-xs font-mono">
                {String(idx + 1).padStart(2, "0")}
              </td>
              <td className="py-3.5 px-4 text-white/55 text-xs whitespace-nowrap">
                {formatDateWithWeekday(entry.date)}
              </td>
              <td className="py-3.5 px-4 text-white/75">{entry.description}</td>
              <td className="py-3.5 px-4 text-right text-white/70 font-mono">
                {entry.hours.toFixed(1)}h
              </td>
              <td className="py-3.5 px-4 text-right text-white/45 font-mono">
                {formatCurrency(entry.hourlyRate)}
              </td>
              <td className="py-3.5 px-4 text-right text-emerald-400 font-semibold font-mono">
                {formatCurrency(entry.hours * entry.hourlyRate)}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t border-white/12 bg-white/2">
            <td
              colSpan={3}
              className="py-3.5 px-4 text-white/40 text-xs font-medium uppercase tracking-wide"
            >
              Totals
            </td>
            <td className="py-3.5 px-4 text-right font-semibold font-mono text-white/80">
              {totalH.toFixed(1)}h
            </td>
            <td />
            <td className="py-3.5 px-4 text-right font-bold font-mono text-emerald-400 text-base">
              {formatCurrency(totalAmt)}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
