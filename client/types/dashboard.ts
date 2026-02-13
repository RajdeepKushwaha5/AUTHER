/**
 * Type definitions for Dashboard page
 */

// Stats displayed in analytics cards
export interface DashboardStat {
  title: string;
  value: number;
  change: number;
  trend: 'up' | 'down' | 'neutral';
  icon: string;
  description: string;
  prefix?: string;
  suffix?: string;
  decimals?: number;
}

// Aggregated user statistics
export interface UserStatistics {
  totalReads: number;
  totalClaps: number;
  followers: number;
  earnings: number;
  averageReadTime: number;
  publishedStories: number;
  engagementRate: number;
  readChange: number;
  clapChange: number;
  followerChange: number;
  earningChange: number;
}

// User's story with stats for dashboard
export interface DashboardStory {
  id: string;
  title: string;
  excerpt: string | null;
  coverImage: string | null;
  publishedAt: Date;
  readTime: number | null;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  featured: boolean;
  stats: {
    reads: number;
    claps: number;
    comments: number;
  };
  tags: string[];
  author: {
    name: string;
    username: string;
    avatar: string | null;
  };
}

// Creator suggestion for discovery
export interface SuggestedCreator {
  id: string;
  name: string;
  username: string;
  avatar: string | null;
  bio: string | null;
  verified: boolean;
  isFollowing: boolean;
  stats: {
    followers: number;
    stories: number;
    totalClaps: number;
  };
  badges: Array<{
    label: string;
    variant: 'default' | 'secondary' | 'outline';
  }>;
}

// Performance metrics over time
export interface PerformanceMetrics {
  period: 'day' | 'week' | 'month' | 'year';
  data: Array<{
    date: string;
    reads: number;
    claps: number;
    earnings: number;
  }>;
}

// Earnings breakdown
export interface EarningsData {
  total: number;
  breakdown: {
    tips: number;
    nftSales: number;
    stakes: number;
    rewards: number;
  };
  recent: Array<{
    id: string;
    type: 'tip' | 'nft_sale' | 'stake' | 'reward';
    amount: number;
    from: string;
    postId?: string;
    createdAt: Date;
  }>;
}

// Recent activity for activity feed
export interface RecentActivity {
  id: string;
  type: 'clap' | 'comment' | 'follow' | 'tip' | 'nft_mint' | 'nft_sale';
  actor: {
    id: string;
    name: string;
    username: string;
    avatar: string | null;
  };
  target?: {
    id: string;
    title?: string;
    type: 'post' | 'comment' | 'user';
  };
  amount?: number;
  createdAt: Date;
}

// API Response types
export interface DashboardDataResponse {
  statistics: UserStatistics;
  recentStories: DashboardStory[];
  suggestedCreators: SuggestedCreator[];
  earnings: EarningsData;
  recentActivity: RecentActivity[];
  performanceMetrics: PerformanceMetrics;
}

// Socket.IO event payloads
export interface StatsUpdatedEvent {
  userId: string;
  stats: Partial<UserStatistics>;
}

export interface PostPublishedEvent {
  postId: string;
  userId: string;
  story: DashboardStory;
}

export interface NewFollowerEvent {
  followerId: string;
  followingId: string;
  follower: {
    id: string;
    name: string;
    username: string;
    avatar: string | null;
  };
}

export interface NewClapEvent {
  postId: string;
  authorId: string;
  clappedBy: {
    id: string;
    name: string;
    username: string;
  };
  totalClaps: number;
}

export interface EarningReceivedEvent {
  userId: string;
  type: 'tip' | 'nft_sale' | 'reward';
  amount: number;
  from: string;
  postId?: string;
}

// Hook return type
export interface UseDashboardReturn {
  data: DashboardDataResponse | undefined;
  statistics: UserStatistics | undefined;
  recentStories: DashboardStory[];
  suggestedCreators: SuggestedCreator[];
  earnings: EarningsData | undefined;
  recentActivity: RecentActivity[];
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  refetch: () => void;
  refreshStats: () => void;
}
