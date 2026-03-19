import { createFileRoute, Outlet } from "@tanstack/react-router"

function WorklogsLayout() {
  return <Outlet />
}

export const Route = createFileRoute("/_layout/worklogs")({
  component: WorklogsLayout,
})
