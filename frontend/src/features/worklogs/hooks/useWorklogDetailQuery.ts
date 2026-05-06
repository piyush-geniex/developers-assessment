import { useQuery } from "@tanstack/react-query";
import { getWorklogDetail } from "../api";

export const worklogDetailQueryKey = (id: string | null) => ["worklog", id];

export const useWorklogDetailQuery = (worklogId: string | null) => {
  return useQuery({
    queryKey: worklogDetailQueryKey(worklogId),
    queryFn: () => getWorklogDetail(worklogId!),
    enabled: !!worklogId,
    staleTime: 30_000,
  });
};
