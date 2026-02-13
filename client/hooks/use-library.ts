  /**
 * React Query hook for Library page
 * Manages bookmarks, reading lists, reading history, and progress tracking
 */

import { useState, useCallback, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import {
  UseLibraryReturn,
  LibraryDataResponse,
  LibraryFilters,
  LibraryTab,
  LibrarySort,
  SavedStory,
  ReadingList,
  ReadingHistoryEntry,
  ReadingStats,
  BookmarkRequest,
  UpdateProgressRequest,
  CreateListRequest,
  UpdateListRequest,
  AddToListRequest,
} from '@/types/library';
import { apiClient } from '@/lib/api-client';

// ============================================================================
// API Functions
// ============================================================================

async function fetchLibraryData(filters: LibraryFilters, page: number): Promise<LibraryDataResponse> {
  const params = new URLSearchParams({
    tab: filters.tab,
    search: filters.search,
    sortBy: filters.sortBy,
    page: page.toString(),
    limit: '12',
  });

  if (filters.tags?.length) {
    params.append('tags', filters.tags.join(','));
  }
  if (filters.progress) {
    params.append('progress', filters.progress);
  }
  if (filters.dateRange) {
    params.append('from', filters.dateRange.from.toISOString());
    params.append('to', filters.dateRange.to.toISOString());
  }

  const response = await apiClient.get<LibraryDataResponse>(`/api/library?${params.toString()}`);
  return response.data;
}

async function bookmarkStory(request: BookmarkRequest): Promise<SavedStory> {
  const response = await apiClient.post<SavedStory>('/api/library/bookmark', request);
  return response.data;
}

async function removeBookmark(postId: string): Promise<void> {
  await apiClient.delete(`/api/library/bookmark/${postId}`);
}

async function updateProgress(request: UpdateProgressRequest): Promise<SavedStory> {
  const response = await apiClient.put<SavedStory>('/api/library/progress', request);
  return response.data;
}

async function createList(request: CreateListRequest): Promise<ReadingList> {
  const response = await apiClient.post<ReadingList>('/api/library/lists', request);
  return response.data;
}

async function updateList(request: UpdateListRequest): Promise<ReadingList> {
  const { id, ...data } = request;
  const response = await apiClient.put<ReadingList>(`/api/library/lists/${id}`, data);
  return response.data;
}

async function deleteList(listId: string): Promise<void> {
  await apiClient.delete(`/api/library/lists/${listId}`);
}

async function addToList(request: AddToListRequest): Promise<void> {
  await apiClient.post('/api/library/lists/items', request);
}

async function removeFromList(listId: string, postId: string): Promise<void> {
  await apiClient.delete(`/api/library/lists/${listId}/items/${postId}`);
}

async function archiveStory(postId: string): Promise<void> {
  await apiClient.post(`/api/library/archive/${postId}`);
}

async function unarchiveStory(postId: string): Promise<void> {
  await apiClient.delete(`/api/library/archive/${postId}`);
}

// ============================================================================
// Main Hook
// ============================================================================

const DEFAULT_FILTERS: LibraryFilters = {
  tab: 'saved',
  search: '',
  sortBy: 'recent',
  tags: [],
  progress: undefined,
  dateRange: undefined,
};

export function useLibrary(initialFilters?: Partial<LibraryFilters>): UseLibraryReturn {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  
  // State
  const [filters, setFiltersState] = useState<LibraryFilters>(() => ({
    ...DEFAULT_FILTERS,
    ...initialFilters,
    // Sync with URL params
    tab: (searchParams.get('tab') as LibraryTab) || DEFAULT_FILTERS.tab,
    search: searchParams.get('search') || DEFAULT_FILTERS.search,
    sortBy: (searchParams.get('sortBy') as LibrarySort) || DEFAULT_FILTERS.sortBy,
  }));
  
  const [page, setPage] = useState(1);
  
  // Merged data from all pages (for infinite scroll)
  const [allSavedStories, setAllSavedStories] = useState<SavedStory[]>([]);
  const [allHistory, setAllHistory] = useState<ReadingHistoryEntry[]>([]);

  // Fetch library data
  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['library', filters, page],
    queryFn: () => fetchLibraryData(filters, page),
    staleTime: 2 * 60 * 1000, // 2 minutes
    retry: 3,
  });

  // Merge paginated data
  const savedStories = page === 1 ? (data?.savedStories || []) : allSavedStories;
  const history = page === 1 ? (data?.history || []) : allHistory;
  const readingLists = data?.readingLists || [];
  const stats = data?.stats || null;
  const pagination = data?.pagination || { page: 1, hasMore: false, total: 0 };

  // Update merged data when new page loads (in useEffect to avoid infinite re-renders)
  useEffect(() => {
    if (data && page > 1) {
      if (filters.tab === 'saved' && data.savedStories.length > 0) {
        setAllSavedStories(prev => [...prev, ...data.savedStories]);
      }
      if (filters.tab === 'history' && data.history.length > 0) {
        setAllHistory(prev => [...prev, ...data.history]);
      }
    }
  }, [data, page, filters.tab]);

  // ============================================================================
  // Filter Actions
  // ============================================================================

  const setFilters = useCallback((newFilters: Partial<LibraryFilters>) => {
    setFiltersState(prev => {
      const updated = { ...prev, ...newFilters };
      
      // Update URL params
      const params = new URLSearchParams();
      if (updated.tab !== DEFAULT_FILTERS.tab) params.set('tab', updated.tab);
      if (updated.search) params.set('search', updated.search);
      if (updated.sortBy !== DEFAULT_FILTERS.sortBy) params.set('sortBy', updated.sortBy);
      
      setSearchParams(params);
      
      // Reset page when filters change
      setPage(1);
      setAllSavedStories([]);
      setAllHistory([]);
      
      return updated;
    });
  }, [setSearchParams]);

  const setTab = useCallback((tab: LibraryTab) => {
    setFilters({ tab });
  }, [setFilters]);

  const search = useCallback((query: string) => {
    setFilters({ search: query });
  }, [setFilters]);

  const sortBy = useCallback((sort: LibrarySort) => {
    setFilters({ sortBy: sort });
  }, [setFilters]);

  const filterByTags = useCallback((tags: string[]) => {
    setFilters({ tags });
  }, [setFilters]);

  const filterByProgress = useCallback((progress: 'not-started' | 'in-progress' | 'completed' | null) => {
    setFilters({ progress: progress || undefined });
  }, [setFilters]);

  const resetFilters = useCallback(() => {
    setFiltersState(DEFAULT_FILTERS);
    setSearchParams(new URLSearchParams());
    setPage(1);
    setAllSavedStories([]);
    setAllHistory([]);
  }, [setSearchParams]);

  // ============================================================================
  // Mutations
  // ============================================================================

  const bookmarkMutation = useMutation({
    mutationFn: bookmarkStory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library'] });
    },
  });

  const removeBookmarkMutation = useMutation({
    mutationFn: removeBookmark,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library'] });
    },
  });

  const updateProgressMutation = useMutation({
    mutationFn: updateProgress,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library'] });
    },
  });

  const createListMutation = useMutation({
    mutationFn: createList,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library'] });
    },
  });

  const updateListMutation = useMutation({
    mutationFn: updateList,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library'] });
    },
  });

  const deleteListMutation = useMutation({
    mutationFn: deleteList,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library'] });
    },
  });

  const addToListMutation = useMutation({
    mutationFn: addToList,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library'] });
    },
  });

  const removeFromListMutation = useMutation({
    mutationFn: ({ listId, postId }: { listId: string; postId: string }) => 
      removeFromList(listId, postId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library'] });
    },
  });

  const archiveMutation = useMutation({
    mutationFn: archiveStory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library'] });
    },
  });

  const unarchiveMutation = useMutation({
    mutationFn: unarchiveStory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library'] });
    },
  });

  // ============================================================================
  // Actions
  // ============================================================================

  const loadMore = useCallback(() => {
    if (pagination.hasMore && !isLoading) {
      setPage(prev => prev + 1);
    }
  }, [pagination.hasMore, isLoading]);

  const refresh = useCallback(() => {
    setPage(1);
    setAllSavedStories([]);
    setAllHistory([]);
    refetch();
  }, [refetch]);

  // ============================================================================
  // Return
  // ============================================================================

  return {
    // Data
    savedStories,
    readingLists,
    history,
    stats,
    
    // Filters
    filters,
    setFilters,
    setTab,
    search,
    sortBy,
    filterByTags,
    filterByProgress,
    resetFilters,
    
    // Actions
    bookmarkStory: async (request) => { await bookmarkMutation.mutateAsync(request); },
    removeBookmark: async (postId) => { await removeBookmarkMutation.mutateAsync(postId); },
    updateProgress: async (request) => { await updateProgressMutation.mutateAsync(request); },
    
    createList: async (request) => createListMutation.mutateAsync(request),
    updateList: async (request) => updateListMutation.mutateAsync(request),
    deleteList: async (listId) => { await deleteListMutation.mutateAsync(listId); },
    
    addToList: async (request) => { await addToListMutation.mutateAsync(request); },
    removeFromList: async (listId, postId) => { 
      await removeFromListMutation.mutateAsync({ listId, postId }); 
    },
    
    archiveStory: async (postId) => { await archiveMutation.mutateAsync(postId); },
    unarchiveStory: async (postId) => { await unarchiveMutation.mutateAsync(postId); },
    
    // Pagination
    loadMore,
    refresh,
    
    // Loading
    isLoading,
    isLoadingMore: page > 1 && isLoading,
    isError,
    error: error as Error | null,
    
    pagination: {
      page: pagination.page,
      hasMore: pagination.hasMore,
      total: pagination.total,
    },
  };
}
