import { useInfiniteQuery } from "@tanstack/react-query";
import type { UseInfiniteWorklogsParams } from "../types.ts";
import {
  filterFromActiveTab,
  mapStatusToRemittanceFilter,
} from "../utils/filters";
import { listWorklogs } from "../api";

export default function useInfiniteWorklogs({
  activeTab,
  startDate,
  endDate,
  limit = 20,
}: UseInfiniteWorklogsParams) {
  const status = filterFromActiveTab(activeTab);
  const remittanceStatus = mapStatusToRemittanceFilter(status);

  return useInfiniteQuery({
    queryKey: ["worklogs", { startDate, endDate, remittanceStatus, limit }],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) =>
      listWorklogs({
        startDate,
        endDate,
        remittanceStatus,
        limit,
        cursor: pageParam,
      }),
    getNextPageParam: (lastPage) => {
      return lastPage.pagination.nextCursor ?? undefined;
    },
    staleTime: 30_000,
  });
}
