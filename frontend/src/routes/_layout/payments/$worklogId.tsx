import { createFileRoute } from "@tanstack/react-router";
import WorklogDetailPage from "./-components/WorklogDetailPage";

export const Route = createFileRoute("/_layout/payments/$worklogId")({
  component: WorklogDetailPage,
})