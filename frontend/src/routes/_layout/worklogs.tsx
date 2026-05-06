import { createFileRoute } from "@tanstack/react-router";
import { WorklogsPage } from "@/features/worklogs/components/WorklogsPage.tsx";

export const Route = createFileRoute("/_layout/worklogs")({
  component: WorklogsPage,
  head: () => ({
    meta: [{ title: "Worklogs" }],
  }),
});
