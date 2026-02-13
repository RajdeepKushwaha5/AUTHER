import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type { Post, CreatePostRequest, UpdatePostRequest, PaginatedResponse } from '@shared/api';

export function usePosts(params?: { 
  page?: number; 
  limit?: number; 
  search?: string; 
  tags?: string[];
  status?: 'PUBLISHED' | 'DRAFT';
}) {
  return useQuery({
    queryKey: ['posts', params],
    queryFn: async () => {
      const { data } = await apiClient.get<PaginatedResponse<Post>>('/api/posts', {
        params: {
          ...params,
          tags: params?.tags?.join(','),
        },
      });
      return data;
    },
  });
}

export function useInfinitePosts(params?: { 
  search?: string; 
  tags?: string[];
  status?: 'PUBLISHED' | 'DRAFT';
}) {
  return useInfiniteQuery({
    queryKey: ['posts', 'infinite', params],
    queryFn: async ({ pageParam = 1 }) => {
      const { data } = await apiClient.get<PaginatedResponse<Post>>('/api/posts', {
        params: {
          ...params,
          page: pageParam,
          limit: 10,
          tags: params?.tags?.join(','),
        },
      });
      // Server returns { posts, pagination }, normalize to { data, pagination }
      return {
        data: data.posts || data.data || [],
        pagination: data.pagination,
      };
    },
    getNextPageParam: (lastPage) => {
      const hasMore = lastPage.pagination.page < lastPage.pagination.totalPages;
      return hasMore ? lastPage.pagination.page + 1 : undefined;
    },
    initialPageParam: 1,
  });
}

export function usePost(slug: string) {
  return useQuery({
    queryKey: ['post', slug],
    queryFn: async () => {
      const { data } = await apiClient.get<Post>(`/api/posts/${slug}`);
      return data;
    },
    enabled: !!slug,
  });
}

export function useCreatePost() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (postData: CreatePostRequest) => {
      const { data } = await apiClient.post<Post>('/api/posts', postData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
  });
}

export function useUpdatePost(slug: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (postData: UpdatePostRequest) => {
      const { data } = await apiClient.put<Post>(`/api/posts/${slug}`, postData);
      return data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['post', slug], data);
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });
}

export function useDeletePost() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (slug: string) => {
      await apiClient.delete(`/api/posts/${slug}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
  });
}

export function useMyDrafts() {
  return useQuery({
    queryKey: ['posts', 'drafts'],
    queryFn: async () => {
      const { data } = await apiClient.get<Post[]>('/api/posts/my-drafts');
      return data;
    },
  });
}
