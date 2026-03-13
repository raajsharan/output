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

async function fetchCurrentUser(): Promise<User | null> {
  const token = localStorage.getItem('auth_token');
  if (!token) return null;
  try {
    return await apiFetch<User>('/api/auth/me');
  } catch {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    return null;
  }
}

export function useAuth() {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();

  const userQuery = useQuery({
    queryKey: ['/api/auth/me'],
    queryFn: fetchCurrentUser,
    retry: false,
    staleTime: 5 * 60 * 1000,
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
    user: userQuery.data ?? null,
    isLoading: userQuery.isLoading,
    login: loginMutation.mutateAsync,
    loginError: loginMutation.error,
    register: registerMutation.mutateAsync,
    registerError: registerMutation.error,
    logout: logoutMutation.mutateAsync,
  };
}
