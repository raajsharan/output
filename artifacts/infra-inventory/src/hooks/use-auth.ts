import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { useLocation } from "wouter";

export interface User {
  id: number;
  email: string;
  name: string;
  role: 'admin' | 'read_only' | 'read_write';
  created_at?: string;
}

export function useAuth() {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();

  const userQuery = useQuery({
    queryKey: ['/api/auth/me'],
    queryFn: () => apiFetch<User>('/api/auth/me'),
    retry: false,
    staleTime: Infinity,
  });

  const loginMutation = useMutation({
    mutationFn: (data: any) => apiFetch<{token: string, user: User}>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
    onSuccess: (data) => {
      localStorage.setItem('auth_token', data.token);
      localStorage.setItem('auth_user', JSON.stringify(data.user));
      queryClient.setQueryData(['/api/auth/me'], data.user);
      navigate('/');
    }
  });

  const registerMutation = useMutation({
    mutationFn: (data: any) => apiFetch<{token: string, user: User}>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
    onSuccess: (data) => {
      localStorage.setItem('auth_token', data.token);
      localStorage.setItem('auth_user', JSON.stringify(data.user));
      queryClient.setQueryData(['/api/auth/me'], data.user);
      navigate('/');
    }
  });

  const logoutMutation = useMutation({
    mutationFn: () => apiFetch('/api/auth/logout', { method: 'POST' }).catch(() => {}),
    onSettled: () => {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_user');
      queryClient.clear();
      navigate('/login');
    }
  });

  return {
    user: userQuery.data,
    isLoading: userQuery.isLoading,
    login: loginMutation.mutateAsync,
    register: registerMutation.mutateAsync,
    logout: logoutMutation.mutateAsync,
  };
}
