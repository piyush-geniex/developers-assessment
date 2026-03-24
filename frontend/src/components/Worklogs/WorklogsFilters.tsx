type Props = {
  startDate?: string;
  endDate?: string;
  onChange: (next: { startDate?: string; endDate?: string }) => void;
};

export function WorklogsFilters({ startDate, endDate, onChange }: Props) {
  return (
    <div className="flex flex-col gap-4 rounded-lg border p-4 md:flex-row md:items-end">
      <div className="grid gap-2">
        <label className="text-sm font-medium">Start date</label>
        <input
          type="date"
          value={startDate ?? ""}
          onChange={(e) => onChange({ startDate: e.target.value, endDate })}
          className="rounded-md border px-3 py-2 bg-background"
        />
      </div>

      <div className="grid gap-2">
        <label className="text-sm font-medium">End date</label>
        <input
          type="date"
          value={endDate ?? ""}
          onChange={(e) => onChange({ startDate, endDate: e.target.value })}
          className="rounded-md border px-3 py-2 bg-background"
        />
      </div>

      <button
        type="button"
        onClick={() => onChange({ startDate: "", endDate: "" })}
        className="rounded-md border px-4 py-2 text-sm"
      >
        Clear filters
      </button>
    </div>
  );
}
