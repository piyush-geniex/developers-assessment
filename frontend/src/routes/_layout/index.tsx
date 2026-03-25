import { createFileRoute, redirect } from "@tanstack/react-router"

export const Route = createFileRoute("/_layout/")({
  beforeLoad: async () => {
    throw redirect({ to: "/worklogs" })
  },
  component: DashboardRedirect,
  head: () => ({
    meta: [
      {
        title: "Dashboard - Worklog Payments",
      },
    ],
  }),
})

function DashboardRedirect() {
  return null
}
