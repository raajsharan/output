import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

export function useBranding() {
  return useQuery({
    queryKey: ['/api/settings/branding'],
    queryFn: () => apiFetch<any>('/api/settings/branding')
  });
}

export function useUpdateBranding() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => apiFetch('/api/settings/branding', {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['/api/settings/branding'] })
  });
}

export function useVisibility() {
  return useQuery({
    queryKey: ['/api/settings/visibility'],
    queryFn: () => apiFetch<any>('/api/settings/visibility')
  });
}

export function useUpdateVisibility() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => apiFetch('/api/settings/visibility', {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['/api/settings/visibility'] })
  });
}

export function useDbCheck() {
  return useQuery({
    queryKey: ['/api/settings/db-check'],
    queryFn: () => apiFetch<any>('/api/settings/db-check'),
    refetchOnWindowFocus: false
  });
}
