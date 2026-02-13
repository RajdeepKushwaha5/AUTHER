/**
 * useExplore Hook
 * Comprehensive hook for Explore page with filters, pagination, real-time updates
 */

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiClient } from '@/lib/api-client';
import type {
  ExploreFilters,
  ExploreDataResponse,
  DiscoveryPost,
  GenreFilter,
  TrendingTag,
  ExploreStats,
  UseExploreReturn,
  PostPublishedEvent,
  PostTrendingEvent,
  TagTrendingEvent,
  ExploreStatsUpdatedEvent,
} from '@/types/explore';
import { useToast } from './use-toast';

// Socket.IO will be imported when backend is ready
// import { socket } from '@/lib/socket';

const QUERY_KEY = 'explore';
const STALE_TIME = 2 * 60 * 1000; // 2 minutes
const ITEMS_PER_PAGE = 12;

/**
 * Build query parameters from filters
 */
function buildQueryParams(filters: ExploreFilters): URLSearchParams {
  const params = new URLSearchParams();
  
  if (filters.query) params.set('query', filters.query);
  if (filters.genre && filters.genre !== 'all') params.set('genre', filters.genre);
  if (filters.tags && filters.tags.length > 0) {
    filters.tags.forEach(tag => params.append('tags', tag));
  }
  if (filters.sortBy) params.set('sortBy', filters.sortBy);
  if (filters.timeframe && filters.timeframe !== 'all') params.set('timeframe', filters.timeframe);
  if (filters.tab) params.set('tab', filters.tab);
  if (filters.status && filters.status !== 'PUBLISHED') params.set('status', filters.status);
  
  params.set('page', filters.page?.toString() || '1');
  params.set('limit', filters.limit?.toString() || ITEMS_PER_PAGE.toString());
  
  return params;
}

/**
 * Fetch explore data from API
 */
async function fetchExploreData(filters: ExploreFilters): Promise<ExploreDataResponse> {
  const params = buildQueryParams(filters);
  const response = await apiClient.get<ExploreDataResponse>(`/api/explore?${params.toString()}`);
  return response.data;
}

/**
 * Main useExplore hook
 */
export function useExplore(initialFilters?: Partial<ExploreFilters>): UseExploreReturn {
  const [searchParams, setSearchParams] = useSearchParams();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Initialize filters from URL params or defaults
  const [filters, setFilters] = useState<ExploreFilters>(() => ({
    query: searchParams.get('q') || initialFilters?.query || '',
    genre: (searchParams.get('genre') as ExploreFilters['genre']) || initialFilters?.genre || 'all',
    tags: searchParams.getAll('tags') || initialFilters?.tags || [],
    sortBy: (searchParams.get('sortBy') as ExploreFilters['sortBy']) || initialFilters?.sortBy || 'trending',
    timeframe: (searchParams.get('timeframe') as ExploreFilters['timeframe']) || initialFilters?.timeframe || 'all',
    tab: (searchParams.get('tab') as ExploreFilters['tab']) || initialFilters?.tab || 'trending',
    status: 'PUBLISHED',
    page: parseInt(searchParams.get('page') || '1', 10),
    limit: parseInt(searchParams.get('limit') || ITEMS_PER_PAGE.toString(), 10),
  }));

  // Local state for real-time updates
  const [localPosts, setLocalPosts] = useState<DiscoveryPost[]>([]);
  const [localStats, setLocalStats] = useState<ExploreStats | null>(null);

  // Fetch data with React Query
  const {
    data: serverData,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: [QUERY_KEY, filters],
    queryFn: () => fetchExploreData(filters),
    staleTime: STALE_TIME,
    retry: 3,
    refetchOnWindowFocus: false,
  });

  // Merge server data with local real-time updates
  const posts = useMemo(() => {
    if (!serverData?.posts) return localPosts;
    if (localPosts.length === 0) return serverData.posts;
    
    // Merge: prioritize local updates, append server data not in local
    const localIds = new Set(localPosts.map(p => p.id));
    const serverOnly = serverData.posts.filter(p => !localIds.has(p.id));
    return [...localPosts, ...serverOnly];
  }, [serverData?.posts, localPosts]);

  const featuredPost = serverData?.featuredPost || null;
  const pagination = useMemo(() => {
    return serverData?.pagination || {
      page: filters.page || 1,
      limit: filters.limit || ITEMS_PER_PAGE,
      total: 0,
      totalPages: 0,
      hasMore: false,
    };
  }, [serverData?.pagination, filters.page, filters.limit]);
  const genres = serverData?.filters?.genres || [];
  const trendingTags = serverData?.filters?.trendingTags || [];
  const stats = localStats || serverData?.stats || null;
  const recommendations = serverData?.recommendations || [];

  // Sync filters to URL params
  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.query) params.set('q', filters.query);
    if (filters.genre && filters.genre !== 'all') params.set('genre', filters.genre);
    if (filters.tags && filters.tags.length > 0) {
      filters.tags.forEach(tag => params.append('tags', tag));
    }
    if (filters.sortBy) params.set('sortBy', filters.sortBy);
    if (filters.timeframe && filters.timeframe !== 'all') params.set('timeframe', filters.timeframe);
    if (filters.tab) params.set('tab', filters.tab);
    if (filters.page && filters.page > 1) params.set('page', filters.page.toString());
    
    setSearchParams(params, { replace: true });
  }, [filters, setSearchParams]);

  // Socket.IO real-time updates (ready for backend)
  useEffect(() => {
    // Uncomment when Socket.IO backend is ready
    /*
    const handlePostPublished = (event: PostPublishedEvent) => {
      if (event.matchesFilters) {
        setLocalPosts(prev => [event.post, ...prev]);
        toast({
          title: 'New Story Published',
          description: `"${event.post.title}" by ${event.post.author.name}`,
          duration: 3000,
        });
      }
    };

    const handlePostTrending = (event: PostTrendingEvent) => {
      setLocalPosts(prev =>
        prev.map(p =>
          p.id === event.postId
            ? { ...p, isTrending: event.isTrending, trendingRank: event.rank }
            : p
        )
      );
    };

    const handleTagTrending = (event: TagTrendingEvent) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
    };

    const handleStatsUpdated = (event: ExploreStatsUpdatedEvent) => {
      setLocalStats(event.stats);
    };

    socket.on('post:published', handlePostPublished);
    socket.on('post:trending', handlePostTrending);
    socket.on('tag:trending', handleTagTrending);
    socket.on('explore:stats', handleStatsUpdated);

    return () => {
      socket.off('post:published', handlePostPublished);
      socket.off('post:trending', handlePostTrending);
      socket.off('tag:trending', handleTagTrending);
      socket.off('explore:stats', handleStatsUpdated);
    };
    */
  }, [queryClient, toast]);

  // Filter actions
  const setQuery = useCallback((query: string) => {
    setFilters(prev => ({ ...prev, query, page: 1 }));
  }, []);

  const setGenre = useCallback((genre: ExploreFilters['genre']) => {
    setFilters(prev => ({ ...prev, genre, page: 1 }));
  }, []);

  const setTags = useCallback((tags: string[]) => {
    setFilters(prev => ({ ...prev, tags, page: 1 }));
  }, []);

  const setSortBy = useCallback((sortBy: ExploreFilters['sortBy']) => {
    setFilters(prev => ({ ...prev, sortBy, page: 1 }));
  }, []);

  const setTimeframe = useCallback((timeframe: ExploreFilters['timeframe']) => {
    setFilters(prev => ({ ...prev, timeframe, page: 1 }));
  }, []);

  const setTab = useCallback((tab: ExploreFilters['tab']) => {
    setFilters(prev => ({ ...prev, tab, page: 1 }));
  }, []);

  const filterByGenre = useCallback((genre: string) => {
    setGenre(genre as ExploreFilters['genre']);
  }, [setGenre]);

  const filterByTag = useCallback((tag: string) => {
    setFilters(prev => {
      const newTags = prev.tags?.includes(tag)
        ? prev.tags.filter(t => t !== tag)
        : [...(prev.tags || []), tag];
      return { ...prev, tags: newTags, page: 1 };
    });
  }, []);

  const clearFilters = useCallback(() => {
    setFilters({
      query: '',
      genre: 'all',
      tags: [],
      sortBy: 'trending',
      timeframe: 'all',
      tab: 'trending',
      status: 'PUBLISHED',
      page: 1,
      limit: ITEMS_PER_PAGE,
    });
    setLocalPosts([]);
  }, []);

  // Pagination actions
  const loadMore = useCallback(async () => {
    if (pagination.hasMore && !isFetching) {
      setFilters(prev => ({ ...prev, page: (prev.page || 1) + 1 }));
    }
  }, [pagination.hasMore, isFetching]);

  const goToPage = useCallback((page: number) => {
    setFilters(prev => ({ ...prev, page }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Search action
  const search = useCallback(async (query: string) => {
    setQuery(query);
  }, [setQuery]);

  // Refresh action
  const refreshExplore = useCallback(async () => {
    setLocalPosts([]);
    setLocalStats(null);
    await refetch();
  }, [refetch]);

  return {
    // Data
    posts,
    featuredPost: featuredPost || undefined,
    genres,
    trendingTags,
    stats: stats || {
      activeStories: 0,
      activeWriters: 0,
      totalReads: 0,
      totalClaps: 0,
      storiesPublishedToday: 0,
      newWritersThisWeek: 0,
    },
    recommendations,
    
    // Pagination
    pagination,
    
    // Filters
    filters,
    setFilters: (newFilters: Partial<ExploreFilters>) => {
      setFilters(prev => ({ ...prev, ...newFilters }));
    },
    resetFilters: clearFilters,
    
    // Actions
    loadMore,
    search,
    filterByGenre,
    filterByTag,
    sortBy: setSortBy,
    setTimeframe,
    setTab,
    
    // State
    isLoading,
    isLoadingMore: isFetching && (filters.page || 1) > 1,
    isError,
    error: error as Error | null,
    
    // Refetch
    refetch: async () => { await refetch(); },
    refresh: refreshExplore,
  };
}
