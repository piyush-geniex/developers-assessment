import { FREELANCERS } from "@/constants";
import { formatCurrency } from "@/helpers/Worklog";

export type Freelancer = {
  id: string;
  name: string;
  email: string;
};

export type TimeEntry = {
  id: string;
  date: string;
  hours: number;
  rate: number;
  description: string;
};

export type Worklog = {
  id: string;
  task: string;
  freelancerId: string;
  startDate: string;
  endDate: string;
  entries: TimeEntry[];
};

export default function WorklogReviewPanel({
  selectedWorklogs,
  selectedEntryIds,
  excludedFreelancerIds,
}: {
  selectedWorklogs: Worklog[];
  selectedEntryIds: Record<string, Set<string>>;
  excludedFreelancerIds: Set<string>;
}) {
  const includedWorklogs = selectedWorklogs.filter(
    (wl) => !excludedFreelancerIds.has(wl.freelancerId),
  );

  const includedEntries = includedWorklogs.flatMap((worklog) =>
    worklog.entries.filter((entry) =>
      selectedEntryIds[worklog.id]?.has(entry.id),
    ),
  );

  const totalAmount = includedEntries.reduce(
    (sum, entry) => sum + entry.hours * entry.rate,
    0,
  );

  return (
    <section className="rounded-lg border p-4">
      <h2 className="text-xl font-semibold mb-2">Review selected worklogs</h2>
      <p className="text-sm text-muted-foreground mb-3">
        Total worklogs: {includedWorklogs.length}, total payable entries:{" "}
        {includedEntries.length}
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b">
              <th className="p-2">Task</th>
              <th className="p-2">Freelancer</th>
              <th className="p-2">Entry</th>
              <th className="p-2">Date</th>
              <th className="p-2">Hours</th>
              <th className="p-2">Rate</th>
              <th className="p-2">Amount</th>
            </tr>
          </thead>
          <tbody>
            {includedWorklogs.map((worklog) => {
              const freelancer = FREELANCERS.find(
                (f) => f.id === worklog.freelancerId,
              );
              return worklog.entries
                .filter((entry) => selectedEntryIds[worklog.id]?.has(entry.id))
                .map((entry) => (
                  <tr
                    key={`${worklog.id}-${entry.id}`}
                    className="border-b hover:bg-muted"
                  >
                    <td className="p-2">{worklog.task}</td>
                    <td className="p-2">{freelancer?.name || "Unknown"}</td>
                    <td className="p-2">{entry.description}</td>
                    <td className="p-2">{entry.date}</td>
                    <td className="p-2">{entry.hours}</td>
                    <td className="p-2">{formatCurrency(entry.rate)}</td>
                    <td className="p-2">
                      {formatCurrency(entry.hours * entry.rate)}
                    </td>
                  </tr>
                ));
            })}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={6} className="p-2 text-right font-semibold">
                Total:
              </td>
              <td className="p-2 font-semibold">
                {formatCurrency(totalAmount)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
      <button
        type="button"
        className="mt-4 rounded bg-primary px-4 py-2 text-white hover:bg-primary/90"
        onClick={() => {
          alert(
            `Processed payment for ${includedEntries.length} entries, ${formatCurrency(totalAmount)} total.`,
          );
        }}
      >
        Confirm payout for selected entries
      </button>
    </section>
  );
}
