import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

export function useDashboardSummary() {
  return useQuery({
    queryKey: ['/api/dashboard/summary'],
    queryFn: () => apiFetch<any>('/api/dashboard/summary')
  });
}
