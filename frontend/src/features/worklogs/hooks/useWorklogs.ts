import { useQuery } from "@tanstack/react-query";
import { fetchWorklogs } from "../service";

export function useWorklogs(filter: { startDate?: string; endDate?: string }) {
  return useQuery({
    queryKey: ["worklogs", filter],
    queryFn: () => fetchWorklogs(filter),
  });
}
