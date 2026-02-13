import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type { User } from '@shared/api';

export function useCurrentUser() {
  return useQuery({
    queryKey: ['user', 'current'],
    queryFn: async () => {
      const { data } = await apiClient.get<User>('/api/users/me');
      return data;
    },
  });
}

export function useUser(username: string) {
  return useQuery({
    queryKey: ['user', username],
    queryFn: async () => {
      const { data } = await apiClient.get<User>(`/api/users/${username}`);
      return data;
    },
    enabled: !!username,
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (userData: Partial<User>) => {
      const { data } = await apiClient.put<User>('/api/users/me', userData);
      return data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['user', 'current'], data);
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
  });
}

export function useUserPosts(username: string, page = 1, limit = 10) {
  return useQuery({
    queryKey: ['user', username, 'posts', page, limit],
    queryFn: async () => {
      const { data } = await apiClient.get(`/api/users/${username}/posts`, {
        params: { page, limit },
      });
      return data;
    },
    enabled: !!username,
  });
}
