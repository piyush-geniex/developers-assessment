import WorklogAdmin from "@/components/WorkLogs/WorklogAdmin";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_layout/worklogs")({
  component: Worklogs,
  head: () => ({
    meta: [
      {
        title: "Worklogs - FastAPI Cloud",
      },
    ],
  }),
});

function Worklogs() {
  return (
    <div className="flex flex-col gap-6">
      <WorklogAdmin />
    </div>
  );
}
