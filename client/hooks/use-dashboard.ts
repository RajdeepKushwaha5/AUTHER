/**
 * Dashboard data fetching hook with real-time updates via Socket.IO
 */

import { useQuery } from '@tanstack/react-query';
import { useEffect, useState, useCallback } from 'react';
import { useUser } from '@clerk/clerk-react';
import { useToast } from './use-toast';
import { apiClient } from '@/lib/api-client';
import type {
  DashboardDataResponse,
  DashboardStory,
  SuggestedCreator,
  UserStatistics,
  EarningsData,
  RecentActivity,
  UseDashboardReturn,
  StatsUpdatedEvent,
  PostPublishedEvent,
  NewFollowerEvent,
  NewClapEvent,
  EarningReceivedEvent,
} from '@/types/dashboard';

// TODO: Replace with actual Socket.IO import when ready
// import { io, Socket } from 'socket.io-client';

/**
 * Fetches complete dashboard data for authenticated user
 */
async function fetchDashboardData(): Promise<DashboardDataResponse> {
  const { data } = await apiClient.get('/api/users/me/dashboard');
  return data;
}

/**
 * Main dashboard hook with real-time updates
 */
export function useDashboard(): UseDashboardReturn {
  const { user, isLoaded } = useUser();
  const { toast } = useToast();
  
  // Local state for real-time updates
  const [liveStats, setLiveStats] = useState<Partial<UserStatistics> | null>(null);
  const [liveStories, setLiveStories] = useState<DashboardStory[]>([]);
  const [liveActivity, setLiveActivity] = useState<RecentActivity[]>([]);
  
  // Fetch dashboard data
  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery<DashboardDataResponse>({
    queryKey: ['dashboard', user?.id],
    queryFn: () => {
      if (!user?.id) throw new Error('User not authenticated');
      return fetchDashboardData();
    },
    enabled: isLoaded && !!user?.id,
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  // Socket.IO real-time updates
  useEffect(() => {
    if (!user?.id) return;

    // TODO: Implement Socket.IO connection when server is ready
    // const socket = io(import.meta.env.VITE_SOCKET_URL || '', {
    //   auth: { userId: user.id },
    // });

    // socket.on('connect', () => {
    //   console.log('Dashboard socket connected');
    //   socket.emit('join', `user:${user.id}`);
    // });

    // // Stats updated event
    // socket.on('stats:updated', (event: StatsUpdatedEvent) => {
    //   if (event.userId === user.id) {
    //     setLiveStats(prev => ({ ...prev, ...event.stats }));
    //     toast({
    //       title: '📊 Stats Updated',
    //       description: 'Your dashboard statistics have been refreshed',
    //     });
    //   }
    // });

    // // New post published
    // socket.on('post:published', (event: PostPublishedEvent) => {
    //   if (event.userId === user.id) {
    //     setLiveStories(prev => [event.story, ...prev]);
    //     toast({
    //       title: '🎉 Story Published',
    //       description: `"${event.story.title}" is now live!`,
    //     });
    //   }
    // });

    // // New follower
    // socket.on('follower:new', (event: NewFollowerEvent) => {
    //   if (event.followingId === user.id) {
    //     setLiveStats(prev => ({
    //       ...prev,
    //       followers: (prev?.followers || 0) + 1,
    //     }));
    //     setLiveActivity(prev => [{
    //       id: `activity-${Date.now()}`,
    //       type: 'follow',
    //       actor: event.follower,
    //       createdAt: new Date(),
    //     }, ...prev.slice(0, 9)]);
    //     toast({
    //       title: '👋 New Follower',
    //       description: `${event.follower.name} started following you`,
    //     });
    //   }
    // });

    // // New clap received
    // socket.on('clap:new', (event: NewClapEvent) => {
    //   if (event.authorId === user.id) {
    //     setLiveStats(prev => ({
    //       ...prev,
    //       totalClaps: (prev?.totalClaps || 0) + 1,
    //     }));
    //     setLiveActivity(prev => [{
    //       id: `activity-${Date.now()}`,
    //       type: 'clap',
    //       actor: event.clappedBy,
    //       target: { id: event.postId, type: 'post' },
    //       createdAt: new Date(),
    //     }, ...prev.slice(0, 9)]);
    //   }
    // });

    // // New earning received
    // socket.on('earning:new', (event: EarningReceivedEvent) => {
    //   if (event.userId === user.id) {
    //     setLiveStats(prev => ({
    //       ...prev,
    //       earnings: (prev?.earnings || 0) + event.amount,
    //     }));
    //     toast({
    //       title: '💰 Earning Received',
    //       description: `You received $${event.amount.toFixed(2)}`,
    //     });
    //   }
    // });

    // socket.on('disconnect', () => {
    //   console.log('Dashboard socket disconnected');
    // });

    // return () => {
    //   socket.emit('leave', `user:${user.id}`);
    //   socket.disconnect();
    // };
  }, [user?.id, toast]);

  // Refresh stats manually
  const refreshStats = useCallback(() => {
    setLiveStats(null);
    setLiveStories([]);
    setLiveActivity([]);
    refetch();
  }, [refetch]);

  // Merge server data with real-time updates
  const mergedStatistics: UserStatistics | undefined = data?.statistics
    ? { ...data.statistics, ...liveStats }
    : undefined;

  const mergedStories: DashboardStory[] = [
    ...liveStories,
    ...(data?.recentStories || []).filter(
      story => !liveStories.some(live => live.id === story.id)
    ),
  ];

  const mergedActivity: RecentActivity[] = [
    ...liveActivity,
    ...(data?.recentActivity || []).filter(
      activity => !liveActivity.some(live => live.id === activity.id)
    ),
  ].slice(0, 10); // Keep only 10 most recent

  return {
    data,
    statistics: mergedStatistics,
    recentStories: mergedStories,
    suggestedCreators: data?.suggestedCreators || [],
    earnings: data?.earnings,
    recentActivity: mergedActivity,
    isLoading,
    isError,
    error: error as Error | null,
    refetch,
    refreshStats,
  };
}

/**
 * Hook for fetching user's earnings history
 */
export function useEarnings(userId: string | undefined) {
  return useQuery<EarningsData>({
    queryKey: ['earnings', userId],
    queryFn: async () => {
      if (!userId) throw new Error('User ID required');
      
      const { data } = await apiClient.get(`/api/users/${userId}/earnings`);
      return data;
    },
    enabled: !!userId,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}

/**
 * Hook for fetching suggested creators
 */
export function useSuggestedCreators(limit: number = 3) {
  return useQuery<SuggestedCreator[]>({
    queryKey: ['suggested-creators', limit],
    queryFn: async () => {
      const { data } = await apiClient.get(`/api/discovery/creators?limit=${limit}&suggested=true`);
      return data;
    },
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}
