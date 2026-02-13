import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type { User, Post, PaginatedResponse } from '@shared/api';

// Follow hooks
export function useFollowUser(username: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async () => {
      const { data } = await apiClient.post<{ following: boolean }>(
        `/api/users/${username}/follow`
      );
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['user', username] });
      queryClient.invalidateQueries({ queryKey: ['followers'] });
      queryClient.invalidateQueries({ queryKey: ['following'] });
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
    },
    onError: (error) => {
      console.error('[useFollowUser] Follow failed:', error);
    },
  });
}

export function useFollowers(username: string, page = 1, limit = 20) {
  return useQuery({
    queryKey: ['followers', username, page, limit],
    queryFn: async () => {
      const { data } = await apiClient.get<PaginatedResponse<User>>(
        `/api/users/${username}/followers`,
        { params: { page, limit } }
      );
      return data;
    },
    enabled: !!username,
  });
}

export function useFollowing(username: string, page = 1, limit = 20) {
  return useQuery({
    queryKey: ['following', username, page, limit],
    queryFn: async () => {
      const { data } = await apiClient.get<PaginatedResponse<User>>(
        `/api/users/${username}/following`,
        { params: { page, limit } }
      );
      return data;
    },
    enabled: !!username,
  });
}

// Block hooks
export function useBlockUser(username: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async () => {
      await apiClient.post(`/api/users/${username}/block`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user', username] });
      queryClient.invalidateQueries({ queryKey: ['blockedUsers'] });
    },
  });
}

export function useBlockedUsers() {
  return useQuery({
    queryKey: ['blockedUsers'],
    queryFn: async () => {
      const { data } = await apiClient.get<User[]>('/api/blocked-users');
      return data;
    },
  });
}

// Feed hooks
export function usePersonalizedFeed(page = 1, limit = 10) {
  return useQuery({
    queryKey: ['feed', 'personalized', page, limit],
    queryFn: async () => {
      const { data } = await apiClient.get<PaginatedResponse<Post>>('/api/feed', {
        params: { page, limit },
      });
      return data;
    },
  });
}

// Report hooks
export function useReportContent() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({
      targetType,
      targetId,
      reason,
      description,
    }: {
      targetType: 'POST' | 'COMMENT' | 'USER';
      targetId: string;
      reason: string;
      description?: string;
    }) => {
      const { data } = await apiClient.post('/api/reports', {
        targetType,
        targetId,
        reason,
        description,
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
    },
  });
}

export function useMyReports(page = 1, limit = 20) {
  return useQuery({
    queryKey: ['reports', 'my-reports', page, limit],
    queryFn: async () => {
      const { data } = await apiClient.get('/api/reports/my-reports', {
        params: { page, limit },
      });
      return data;
    },
  });
}
