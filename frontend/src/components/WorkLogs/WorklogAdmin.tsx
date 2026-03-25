import { FREELANCERS, WORKLOGS } from "@/constants";
import { useMemo, useState } from "react";
import WorklogReviewPanel, { Worklog } from "./WorklogReviewPanel";
import { formatCurrency } from "@/helpers/Worklog";

export default function WorklogAdmin() {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [expandedWorklogs, setExpandedWorklogs] = useState<Set<string>>(
    new Set(),
  );
  const [selectedWorklogs, setSelectedWorklogs] = useState<Set<string>>(
    new Set(WORKLOGS.map((it) => it.id)),
  );
  const [selectedEntryIds, setSelectedEntryIds] = useState<
    Record<string, Set<string>>
  >(() => {
    const map: Record<string, Set<string>> = {};
    WORKLOGS.forEach((worklog) => {
      map[worklog.id] = new Set(worklog.entries.map((entry) => entry.id));
    });
    return map;
  });
  const [excludedFreelancerIds, setExcludedFreelancerIds] = useState<
    Set<string>
  >(new Set());

  function getTotalForWorklog(worklog: Worklog) {
    return worklog.entries.reduce(
      (sum, entry) => sum + entry.hours * entry.rate,
      0,
    );
  }

  function getWorklogDateDisplay(worklog: Worklog) {
    return `${worklog.startDate} → ${worklog.endDate}`;
  }

  const filteredWorklogs = useMemo(() => {
    return WORKLOGS.filter((worklog) => {
      if (startDate && worklog.endDate < startDate) return false;
      if (endDate && worklog.startDate > endDate) return false;
      return true;
    });
  }, [startDate, endDate]);

  const displayWorklogs = filteredWorklogs.map((worklog) => ({
    ...worklog,
    total: getTotalForWorklog(worklog),
    freelancer: FREELANCERS.find((f) => f.id === worklog.freelancerId),
  }));

  const effectiveWorklogs = displayWorklogs.filter(
    (wl) =>
      selectedWorklogs.has(wl.id) &&
      !excludedFreelancerIds.has(wl.freelancerId),
  );

  return (
    <section className="rounded-lg border p-4">
      <h2 className="text-xl font-semibold">
        Freelancer Worklog Payment Review
      </h2>
      <p className="text-muted-foreground mb-3">
        Filter, inspect and approve logs before payout.
      </p>

      <div className="mb-4 grid gap-3 md:grid-cols-3">
        <div>
          <label className="text-sm font-medium">Start date</label>
          <input
            type="date"
            className="mt-1 w-full rounded border px-2 py-1"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>
        <div>
          <label className="text-sm font-medium">End date</label>
          <input
            type="date"
            className="mt-1 w-full rounded border px-2 py-1"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
        <div>
          <label className="text-sm font-medium">Exclude freelancers</label>
          <div className="mt-1 space-y-1 rounded border p-2 bg-slate-50">
            {FREELANCERS.map((freelancer) => (
              <label
                key={freelancer.id}
                className="flex items-center gap-2 text-sm"
              >
                <input
                  type="checkbox"
                  checked={excludedFreelancerIds.has(freelancer.id)}
                  onChange={() => {
                    setExcludedFreelancerIds((prev) => {
                      const next = new Set(prev);
                      if (next.has(freelancer.id)) next.delete(freelancer.id);
                      else next.add(freelancer.id);
                      return next;
                    });
                  }}
                />
                {freelancer.name}
              </label>
            ))}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b">
              <th className="p-2" />
              <th className="p-2">Task</th>
              <th className="p-2">Freelancer</th>
              <th className="p-2">Period</th>
              <th className="p-2">Entries</th>
              <th className="p-2">Total</th>
              <th className="p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {displayWorklogs.map((worklog) => {
              const isSelected = selectedWorklogs.has(worklog.id);
              // const included = !excludedFreelancerIds.has(worklog.freelancerId);
              return (
                <>
                  <tr key={worklog.id} className="border-b hover:bg-muted">
                    <td className="p-2">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={(e) => {
                          setSelectedWorklogs((prev) => {
                            const next = new Set(prev);
                            if (e.target.checked) next.add(worklog.id);
                            else next.delete(worklog.id);
                            return next;
                          });
                        }}
                      />
                    </td>
                    <td className="p-2">{worklog.task}</td>
                    <td className="p-2">
                      {worklog.freelancer?.name || "Unknown"}
                    </td>
                    <td className="p-2">{getWorklogDateDisplay(worklog)}</td>
                    <td className="p-2">{worklog.entries.length}</td>
                    <td className="p-2">{formatCurrency(worklog.total)}</td>
                    <td className="p-2 space-x-1">
                      <button
                        type="button"
                        className="rounded bg-secondary px-2 py-1 text-xs text-white"
                        onClick={() => {
                          setExpandedWorklogs((prev) => {
                            const next = new Set(prev);
                            if (next.has(worklog.id)) next.delete(worklog.id);
                            else next.add(worklog.id);
                            return next;
                          });
                        }}
                      >
                        {expandedWorklogs.has(worklog.id)
                          ? "Collapse"
                          : "Expand"}
                      </button>
                      <button
                        type="button"
                        className="rounded bg-destructive px-2 py-1 text-xs text-white"
                        onClick={() => {
                          setSelectedWorklogs((prev) => {
                            const next = new Set(prev);
                            next.delete(worklog.id);
                            return next;
                          });
                        }}
                      >
                        Exclude worklog
                      </button>
                    </td>
                  </tr>
                  {expandedWorklogs.has(worklog.id) && (
                    <tr className="bg-slate-50">
                      <td colSpan={7} className="p-2">
                        <div className="rounded border bg-white p-2">
                          <p className="mb-2 font-medium">Time entries</p>
                          <table className="w-full text-left text-sm">
                            <thead>
                              <tr className="border-b">
                                <th className="p-1">Include</th>
                                <th className="p-1">Date</th>
                                <th className="p-1">Task</th>
                                <th className="p-1">Hours</th>
                                <th className="p-1">Rate</th>
                                <th className="p-1">Amount</th>
                              </tr>
                            </thead>
                            <tbody>
                              {worklog.entries.map((entry) => {
                                const selectSet =
                                  selectedEntryIds[worklog.id] || new Set();
                                const isEntrySelected = selectSet.has(entry.id);
                                return (
                                  <tr key={entry.id} className="border-b">
                                    <td className="p-1">
                                      <input
                                        type="checkbox"
                                        checked={isEntrySelected}
                                        onChange={(e) => {
                                          setSelectedEntryIds((prev) => {
                                            const next = { ...prev };
                                            const entriesSet = new Set(
                                              next[worklog.id] || [],
                                            );
                                            if (e.target.checked)
                                              entriesSet.add(entry.id);
                                            else entriesSet.delete(entry.id);
                                            next[worklog.id] = entriesSet;
                                            return next;
                                          });
                                        }}
                                      />
                                    </td>
                                    <td className="p-1">{entry.date}</td>
                                    <td className="p-1">{entry.description}</td>
                                    <td className="p-1">{entry.hours}</td>
                                    <td className="p-1">
                                      {formatCurrency(entry.rate)}
                                    </td>
                                    <td className="p-1">
                                      {formatCurrency(entry.hours * entry.rate)}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm">
          Showing {displayWorklogs.length} filtered worklogs (selected{" "}
          {effectiveWorklogs.length})
        </p>
      </div>

      <WorklogReviewPanel
        selectedWorklogs={WORKLOGS.filter((wl) => selectedWorklogs.has(wl.id))}
        selectedEntryIds={selectedEntryIds}
        excludedFreelancerIds={excludedFreelancerIds}
      />
    </section>
  );
}
