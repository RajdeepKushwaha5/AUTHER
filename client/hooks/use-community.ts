import { useState, useCallback, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { apiClient } from '../lib/api-client';
import type {
  CommunityDataResponse,
  CommunityFilters,
  CommunityTab,
  CommunitySortBy,
  CreateGroupRequest,
  UpdateGroupRequest,
  CreateDiscussionRequest,
  UpdateDiscussionRequest,
  CreateReplyRequest,
  UpdateReplyRequest,
  CreateEventRequest,
  UpdateEventRequest,
  RsvpStatus,
  CommunityGroup,
  Discussion,
  DiscussionReply,
  CommunityEvent,
  GroupDetailsResponse,
  DiscussionDetailsResponse,
  EventDetailsResponse,
  UseCommunityReturn,
} from '../types/community';

// ============================================
// API FUNCTIONS
// ============================================

async function fetchCommunityData(
  filters: CommunityFilters,
  page: number = 1,
  limit: number = 12
): Promise<CommunityDataResponse> {
  const params = new URLSearchParams({
    tab: filters.tab,
    page: page.toString(),
    limit: limit.toString(),
  });

  if (filters.search) params.append('search', filters.search);
  if (filters.category) params.append('category', filters.category);
  if (filters.sortBy) params.append('sortBy', filters.sortBy);
  if (filters.dateRange?.from) params.append('from', filters.dateRange.from.toISOString());
  if (filters.dateRange?.to) params.append('to', filters.dateRange.to.toISOString());

  const response = await apiClient.get(`/api/community?${params.toString()}`);
  return response.data;
}

// Group APIs
async function createGroup(data: CreateGroupRequest): Promise<CommunityGroup> {
  const response = await apiClient.post('/api/community/groups', data);
  return response.data;
}

async function updateGroup(groupId: string, data: UpdateGroupRequest): Promise<CommunityGroup> {
  const response = await apiClient.put(`/api/community/groups/${groupId}`, data);
  return response.data;
}

async function deleteGroup(groupId: string): Promise<void> {
  await apiClient.delete(`/api/community/groups/${groupId}`);
}

async function joinGroup(groupId: string): Promise<void> {
  await apiClient.post(`/api/community/groups/${groupId}/join`);
}

async function leaveGroup(groupId: string): Promise<void> {
  await apiClient.post(`/api/community/groups/${groupId}/leave`);
}

async function fetchGroupDetails(groupId: string): Promise<GroupDetailsResponse> {
  const response = await apiClient.get(`/api/community/groups/${groupId}`);
  return response.data;
}

// Discussion APIs
async function createDiscussion(data: CreateDiscussionRequest): Promise<Discussion> {
  const response = await apiClient.post('/api/community/discussions', data);
  return response.data;
}

async function updateDiscussion(discussionId: string, data: UpdateDiscussionRequest): Promise<Discussion> {
  const response = await apiClient.put(`/api/community/discussions/${discussionId}`, data);
  return response.data;
}

async function deleteDiscussion(discussionId: string): Promise<void> {
  await apiClient.delete(`/api/community/discussions/${discussionId}`);
}

async function replyToDiscussion(data: CreateReplyRequest): Promise<DiscussionReply> {
  const response = await apiClient.post(`/api/community/discussions/${data.discussionId}/reply`, data);
  return response.data;
}

async function updateReply(replyId: string, data: UpdateReplyRequest): Promise<DiscussionReply> {
  const response = await apiClient.put(`/api/community/replies/${replyId}`, data);
  return response.data;
}

async function deleteReply(replyId: string): Promise<void> {
  await apiClient.delete(`/api/community/replies/${replyId}`);
}

async function fetchDiscussionDetails(discussionId: string): Promise<DiscussionDetailsResponse> {
  const response = await apiClient.get(`/api/community/discussions/${discussionId}`);
  return response.data;
}

// Event APIs
async function createEvent(data: CreateEventRequest): Promise<CommunityEvent> {
  const response = await apiClient.post('/api/community/events', data);
  return response.data;
}

async function updateEvent(eventId: string, data: UpdateEventRequest): Promise<CommunityEvent> {
  const response = await apiClient.put(`/api/community/events/${eventId}`, data);
  return response.data;
}

async function deleteEvent(eventId: string): Promise<void> {
  await apiClient.delete(`/api/community/events/${eventId}`);
}

async function rsvpEvent(eventId: string, status: RsvpStatus): Promise<void> {
  await apiClient.post(`/api/community/events/${eventId}/rsvp`, { status });
}

async function fetchEventDetails(eventId: string): Promise<EventDetailsResponse> {
  const response = await apiClient.get(`/api/community/events/${eventId}`);
  return response.data;
}

// ============================================
// MAIN HOOK
// ============================================

export function useCommunity(initialFilters?: Partial<CommunityFilters>): UseCommunityReturn {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  // Initialize filters from URL or defaults
  const [filters, setFiltersState] = useState<CommunityFilters>(() => ({
    tab: (searchParams.get('tab') as CommunityTab) || initialFilters?.tab || 'groups',
    search: searchParams.get('q') || initialFilters?.search || '',
    category: searchParams.get('category') || initialFilters?.category,
    sortBy: (searchParams.get('sort') as CommunitySortBy) || initialFilters?.sortBy || 'trending',
    dateRange: initialFilters?.dateRange,
  }));

  const [page, setPage] = useState(1);

  // For infinite scroll
  const [allGroups, setAllGroups] = useState<CommunityGroup[]>([]);
  const [allDiscussions, setAllDiscussions] = useState<Discussion[]>([]);
  const [allEvents, setAllEvents] = useState<CommunityEvent[]>([]);

  // Fetch community data
  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['community', filters, page],
    queryFn: () => fetchCommunityData(filters, page),
    staleTime: 2 * 60 * 1000, // 2 minutes
    retry: 3,
  });

  // Merge paginated data for infinite scroll
  const groups = page === 1 ? (data?.groups || []) : allGroups;
  const discussions = page === 1 ? (data?.discussions || []) : allDiscussions;
  const events = page === 1 ? (data?.events || []) : allEvents;
  const contributors = data?.contributors || [];
  const stats = data?.stats || null;
  const pagination = data?.pagination || {
    total: 0,
    page: 1,
    limit: 12,
    hasMore: false,
  };

  // Update accumulated data when data changes (in useEffect to avoid infinite re-renders)
  useEffect(() => {
    if (!data) return;
    if (page > 1) {
      if (filters.tab === 'groups' && data.groups.length > 0) {
        setAllGroups(prev => [...prev, ...data.groups]);
      } else if (filters.tab === 'discussions' && data.discussions.length > 0) {
        setAllDiscussions(prev => [...prev, ...data.discussions]);
      } else if (filters.tab === 'events' && data.events.length > 0) {
        setAllEvents(prev => [...prev, ...data.events]);
      }
    } else {
      if (filters.tab === 'groups') setAllGroups(data.groups);
      if (filters.tab === 'discussions') setAllDiscussions(data.discussions);
      if (filters.tab === 'events') setAllEvents(data.events);
    }
  }, [data, page, filters.tab]);

  // ============================================
  // FILTER ACTIONS
  // ============================================

  const setFilters = useCallback((newFilters: Partial<CommunityFilters>) => {
    setFiltersState(prev => ({ ...prev, ...newFilters }));
    setPage(1);
    setAllGroups([]);
    setAllDiscussions([]);
    setAllEvents([]);

    // Update URL params
    const params = new URLSearchParams(searchParams);
    if (newFilters.tab) params.set('tab', newFilters.tab);
    if (newFilters.search !== undefined) {
      if (newFilters.search) params.set('q', newFilters.search);
      else params.delete('q');
    }
    if (newFilters.category !== undefined) {
      if (newFilters.category) params.set('category', newFilters.category);
      else params.delete('category');
    }
    if (newFilters.sortBy) params.set('sort', newFilters.sortBy);
    setSearchParams(params);
  }, [searchParams, setSearchParams]);

  const setTab = useCallback((tab: CommunityTab) => {
    setFilters({ tab });
  }, [setFilters]);

  const search = useCallback((query: string) => {
    setFilters({ search: query });
  }, [setFilters]);

  const sortBy = useCallback((sort: CommunitySortBy) => {
    setFilters({ sortBy: sort });
  }, [setFilters]);

  const filterByCategory = useCallback((category: string | undefined) => {
    setFilters({ category });
  }, [setFilters]);

  const resetFilters = useCallback(() => {
    setFilters({
      tab: 'groups',
      search: '',
      category: undefined,
      sortBy: 'trending',
      dateRange: undefined,
    });
  }, [setFilters]);

  // ============================================
  // GROUP MUTATIONS
  // ============================================

  const createGroupMutation = useMutation({
    mutationFn: createGroup,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community'] });
    },
  });

  const updateGroupMutation = useMutation({
    mutationFn: ({ groupId, data }: { groupId: string; data: UpdateGroupRequest }) =>
      updateGroup(groupId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community'] });
    },
  });

  const deleteGroupMutation = useMutation({
    mutationFn: deleteGroup,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community'] });
    },
  });

  const joinGroupMutation = useMutation({
    mutationFn: joinGroup,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community'] });
    },
  });

  const leaveGroupMutation = useMutation({
    mutationFn: leaveGroup,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community'] });
    },
  });

  // ============================================
  // DISCUSSION MUTATIONS
  // ============================================

  const createDiscussionMutation = useMutation({
    mutationFn: createDiscussion,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community'] });
    },
  });

  const updateDiscussionMutation = useMutation({
    mutationFn: ({ discussionId, data }: { discussionId: string; data: UpdateDiscussionRequest }) =>
      updateDiscussion(discussionId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community'] });
    },
  });

  const deleteDiscussionMutation = useMutation({
    mutationFn: deleteDiscussion,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community'] });
    },
  });

  const replyToDiscussionMutation = useMutation({
    mutationFn: replyToDiscussion,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community'] });
    },
  });

  const updateReplyMutation = useMutation({
    mutationFn: ({ replyId, data }: { replyId: string; data: UpdateReplyRequest }) =>
      updateReply(replyId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community'] });
    },
  });

  const deleteReplyMutation = useMutation({
    mutationFn: deleteReply,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community'] });
    },
  });

  // ============================================
  // EVENT MUTATIONS
  // ============================================

  const createEventMutation = useMutation({
    mutationFn: createEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community'] });
    },
  });

  const updateEventMutation = useMutation({
    mutationFn: ({ eventId, data }: { eventId: string; data: UpdateEventRequest }) =>
      updateEvent(eventId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community'] });
    },
  });

  const deleteEventMutation = useMutation({
    mutationFn: deleteEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community'] });
    },
  });

  const rsvpEventMutation = useMutation({
    mutationFn: ({ eventId, status }: { eventId: string; status: RsvpStatus }) =>
      rsvpEvent(eventId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community'] });
    },
  });

  // ============================================
  // PAGINATION
  // ============================================

  const loadMore = useCallback(() => {
    if (pagination.hasMore && !isLoading) {
      setPage(prev => prev + 1);
    }
  }, [pagination.hasMore, isLoading]);

  const refresh = useCallback(() => {
    setPage(1);
    setAllGroups([]);
    setAllDiscussions([]);
    setAllEvents([]);
    refetch();
  }, [refetch]);

  // ============================================
  // RETURN
  // ============================================

  return {
    // Data
    groups,
    discussions,
    events,
    contributors,
    stats,

    // Filters
    filters,
    setFilters,
    setTab,
    search,
    sortBy,
    filterByCategory,
    resetFilters,

    // Group Actions
    createGroup: createGroupMutation.mutateAsync,
    updateGroup: (groupId, data) => updateGroupMutation.mutateAsync({ groupId, data }),
    deleteGroup: deleteGroupMutation.mutateAsync,
    joinGroup: joinGroupMutation.mutateAsync,
    leaveGroup: leaveGroupMutation.mutateAsync,

    // Discussion Actions
    createDiscussion: createDiscussionMutation.mutateAsync,
    updateDiscussion: (discussionId, data) => updateDiscussionMutation.mutateAsync({ discussionId, data }),
    deleteDiscussion: deleteDiscussionMutation.mutateAsync,
    replyToDiscussion: replyToDiscussionMutation.mutateAsync,
    updateReply: (replyId, data) => updateReplyMutation.mutateAsync({ replyId, data }),
    deleteReply: deleteReplyMutation.mutateAsync,

    // Event Actions
    createEvent: createEventMutation.mutateAsync,
    updateEvent: (eventId, data) => updateEventMutation.mutateAsync({ eventId, data }),
    deleteEvent: deleteEventMutation.mutateAsync,
    rsvpEvent: (eventId, status) => rsvpEventMutation.mutateAsync({ eventId, status }),

    // Pagination
    loadMore,
    refresh,

    // Loading States
    isLoading,
    isLoadingMore: page > 1 && isLoading,
    isError,
    error: error as Error | null,
    pagination,
  };
}

// ============================================
// DETAIL HOOKS
// ============================================

export function useGroupDetails(groupId: string) {
  return useQuery({
    queryKey: ['group', groupId],
    queryFn: () => fetchGroupDetails(groupId),
    enabled: !!groupId,
    staleTime: 2 * 60 * 1000,
  });
}

export function useDiscussionDetails(discussionId: string) {
  return useQuery({
    queryKey: ['discussion', discussionId],
    queryFn: () => fetchDiscussionDetails(discussionId),
    enabled: !!discussionId,
    staleTime: 2 * 60 * 1000,
  });
}

export function useEventDetails(eventId: string) {
  return useQuery({
    queryKey: ['event', eventId],
    queryFn: () => fetchEventDetails(eventId),
    enabled: !!eventId,
    staleTime: 2 * 60 * 1000,
  });
}
