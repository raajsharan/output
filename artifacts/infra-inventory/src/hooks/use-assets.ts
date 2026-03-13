import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

export function useAssets(params: Record<string, any> = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.append(key, value.toString());
    }
  });
  
  return useQuery({
    queryKey: ['/api/assets', searchParams.toString()],
    queryFn: () => apiFetch<any>(`/api/assets?${searchParams.toString()}`)
  });
}

export function useAsset(id: number | null) {
  return useQuery({
    queryKey: ['/api/assets', id],
    queryFn: () => apiFetch<any>(`/api/assets/${id}`),
    enabled: !!id
  });
}

export function useCreateAsset() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => apiFetch('/api/assets', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['/api/assets'] })
  });
}

export function useUpdateAsset() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => apiFetch(`/api/assets/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['/api/assets'] })
  });
}

export function useDeleteAsset() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => apiFetch(`/api/assets/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['/api/assets'] })
  });
}

export function useImportAssets() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      return apiFetch<any>('/api/assets/import', {
        method: 'POST',
        body: formData
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['/api/assets'] })
  });
}
