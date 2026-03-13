import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

export function useConfigItems(table: string) {
  return useQuery({
    queryKey: ['/api/config', table],
    queryFn: () => apiFetch<any[]>(`/api/config/${table}`),
    enabled: !!table
  });
}

export function useCreateConfigItem(table: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => apiFetch(`/api/config/${table}`, {
      method: 'POST',
      body: JSON.stringify(data)
    }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['/api/config', table] })
  });
}

export function useUpdateConfigItem(table: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => apiFetch(`/api/config/${table}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['/api/config', table] })
  });
}

export function useDeleteConfigItem(table: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => apiFetch(`/api/config/${table}/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['/api/config', table] })
  });
}

// Helper to fetch all configs at once for the asset form
export function useAllConfigs() {
  const tables = ['asset_types', 'os_types', 'os_versions', 'departments', 'server_status', 'patching_schedule', 'patching_type', 'locations'];
  
  const results = tables.map(table => 
    useQuery({
      queryKey: ['/api/config', table],
      queryFn: () => apiFetch<any[]>(`/api/config/${table}`)
    })
  );

  const isLoading = results.some(r => r.isLoading);
  const data = tables.reduce((acc, table, idx) => {
    acc[table] = results[idx].data || [];
    return acc;
  }, {} as Record<string, any[]>);

  return { data, isLoading };
}
