import { createFileRoute } from "@tanstack/react-router"

import WorklogsDashboard from "@/components/Worklogs/WorklogsDashboard"

export const Route = createFileRoute("/_layout/")({
  component: Dashboard,
  head: () => ({
    meta: [
      {
        title: "Worklogs Dashboard - FastAPI Cloud",
      },
    ],
  }),
})

function Dashboard() {
  return <WorklogsDashboard />
}
