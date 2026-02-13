import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type { Comment, CreateCommentRequest, ClapRequest, PaginatedResponse, Post } from '@shared/api';

// Clap hooks
export function useClapPost(postSlug: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (count: number = 1) => {
      const { data } = await apiClient.post<{ totalClaps: number; userClaps: number }>(
        `/api/posts/${postSlug}/clap`,
        { count } as ClapRequest
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['post', postSlug] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });
}

// Comment hooks
export function useComments(postSlug: string) {
  return useQuery({
    queryKey: ['comments', postSlug],
    queryFn: async () => {
      const { data } = await apiClient.get<Comment[]>(`/api/posts/${postSlug}/comments`);
      return data;
    },
    enabled: !!postSlug,
  });
}

export function useCreateComment(postSlug: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (commentData: CreateCommentRequest) => {
      const { data } = await apiClient.post<Comment>(
        `/api/posts/${postSlug}/comments`,
        commentData
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', postSlug] });
      queryClient.invalidateQueries({ queryKey: ['post', postSlug] });
    },
  });
}

export function useDeleteComment(postSlug: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (commentId: string) => {
      await apiClient.delete(`/api/posts/${postSlug}/comments/${commentId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', postSlug] });
      queryClient.invalidateQueries({ queryKey: ['post', postSlug] });
    },
  });
}

// Bookmark hooks
export function useBookmarkPost(postSlug: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async () => {
      const { data } = await apiClient.post<{ isBookmarked: boolean }>(
        `/api/posts/${postSlug}/bookmark`
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['post', postSlug] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['bookmarks'] });
    },
  });
}

export function useBookmarks(page = 1, limit = 10) {
  return useQuery({
    queryKey: ['bookmarks', page, limit],
    queryFn: async () => {
      const { data } = await apiClient.get<PaginatedResponse<Post>>('/api/bookmarks', {
        params: { page, limit },
      });
      return data;
    },
  });
}
