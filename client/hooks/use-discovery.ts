import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type { Tag, Post, User, SearchResults } from '@shared/api';

// Tags hooks
export function useTags(sort: 'popular' | 'recent' | 'alphabetical' = 'popular') {
  return useQuery({
    queryKey: ['tags', sort],
    queryFn: async () => {
      const { data } = await apiClient.get<Tag[]>('/api/tags', {
        params: { sort },
      });
      return data;
    },
  });
}

export function useTag(slug: string) {
  return useQuery({
    queryKey: ['tag', slug],
    queryFn: async () => {
      const { data } = await apiClient.get<Tag>(`/api/tags/${slug}`);
      return data;
    },
    enabled: !!slug,
  });
}

// Search hooks
export function useSearch(query: string, type?: 'posts' | 'users' | 'tags') {
  return useQuery({
    queryKey: ['search', query, type],
    queryFn: async () => {
      const { data } = await apiClient.get<SearchResults>('/api/search', {
        params: { q: query, type },
      });
      return data;
    },
    enabled: query.length >= 2, // Only search if query is at least 2 characters
  });
}

// Trending hooks
export function useTrending(limit = 10) {
  return useQuery({
    queryKey: ['trending', limit],
    queryFn: async () => {
      const { data } = await apiClient.get<Post[]>('/api/trending', {
        params: { limit },
      });
      return data;
    },
  });
}
