/**
 * TypeScript type definitions for Explore/Discovery page
 * Covers filters, stories, tags, genres, and search functionality
 */

import type { Post, Tag, User } from '@shared/api';

/**
 * Explore filter options
 */
export interface ExploreFilters {
  query?: string;
  genre?: string;
  tags?: string[];
  sortBy?: 'trending' | 'recent' | 'popular' | 'discussed';
  timeframe?: 'today' | 'week' | 'month' | 'year' | 'all';
  tab?: 'trending' | 'new' | 'top' | 'following';
  status?: 'PUBLISHED';
  page?: number;
  limit?: number;
}

/**
 * Extended Post type for Explore view with engagement metrics
 */
export interface DiscoveryPost extends Post {
  genre?: string;
  isTrending?: boolean;
  isFeatured?: boolean;
  trendingRank?: number;
  engagementScore: number;
  stats: {
    views: number;
    likes: number;
    claps: number;
    comments: number;
    bookmarks: number;
    shares: number;
  };
  author: {
    id: string;
    username: string;
    name: string | null;
    avatar: string | null;
    verified?: boolean;
    isFollowing?: boolean;
  };
  publishedAt: string;
}

/**
 * Genre filter option with metadata
 */
export interface GenreFilter {
  value: string;
  label: string;
  count: number;
  description?: string;
  icon?: string;
  color?: string;
}

/**
 * Trending tag with engagement metrics
 */
export interface TrendingTag {
  id: string;
  name: string;
  slug: string;
  count: number;
  growth?: number; // percentage growth
  trending?: boolean;
  posts?: number;
  color?: string;
}

/**
 * Platform statistics for Explore sidebar
 */
export interface ExploreStats {
  activeStories: number;
  activeWriters: number;
  totalReads: number;
  totalClaps?: number;
  storiesPublishedToday?: number;
  newWritersThisWeek?: number;
}

/**
 * Search suggestion result
 */
export interface SearchSuggestion {
  type: 'story' | 'author' | 'tag';
  id: string;
  title: string;
  subtitle?: string;
  image?: string;
  url: string;
  relevance?: number;
}

/**
 * Explore API response shape
 */
export interface ExploreDataResponse {
  posts: DiscoveryPost[];
  featuredPost?: DiscoveryPost;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasMore: boolean;
  };
  filters: {
    genres: GenreFilter[];
    trendingTags: TrendingTag[];
    activeFilters: Partial<ExploreFilters>;
  };
  stats: ExploreStats;
  recommendations?: DiscoveryPost[];
}

/**
 * Search API response shape
 */
export interface SearchResponse {
  query: string;
  results: {
    posts: DiscoveryPost[];
    users: User[];
    tags: TrendingTag[];
  };
  suggestions: SearchSuggestion[];
  total: number;
  took?: number; // ms
}

/**
 * Infinite scroll state
 */
export interface InfiniteScrollState {
  page: number;
  hasMore: boolean;
  isLoading: boolean;
  isLoadingMore: boolean;
}

/**
 * Socket.IO events for real-time Explore updates
 */

// Post published event - add new post to feed
export interface PostPublishedEvent {
  post: DiscoveryPost;
  matchesFilters: boolean; // whether it matches current user filters
}

// Post trending event - update trending status
export interface PostTrendingEvent {
  postId: string;
  isTrending: boolean;
  trendingRank?: number;
  engagementScore: number;
}

// Tag trending event - update trending tags
export interface TagTrendingEvent {
  tag: TrendingTag;
  action: 'added' | 'removed' | 'updated';
}

// Stats updated event - update platform stats
export interface ExploreStatsUpdatedEvent {
  stats: Partial<ExploreStats>;
}

/**
 * Hook return type for useExplore
 */
export interface UseExploreReturn {
  // Data
  posts: DiscoveryPost[];
  featuredPost?: DiscoveryPost;
  genres: GenreFilter[];
  trendingTags: TrendingTag[];
  stats: ExploreStats;
  recommendations: DiscoveryPost[];
  
  // Pagination
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasMore: boolean;
  };
  
  // Filters
  filters: ExploreFilters;
  setFilters: (filters: Partial<ExploreFilters>) => void;
  resetFilters: () => void;
  
  // Actions
  loadMore: () => Promise<void>;
  search: (query: string) => Promise<void>;
  filterByGenre: (genre: string) => void;
  filterByTag: (tag: string) => void;
  sortBy: (sort: ExploreFilters['sortBy']) => void;
  setTimeframe: (timeframe: ExploreFilters['timeframe']) => void;
  setTab: (tab: ExploreFilters['tab']) => void;
  
  // State
  isLoading: boolean;
  isLoadingMore: boolean;
  isError: boolean;
  error: Error | null;
  
  // Refetch
  refetch: () => Promise<void>;
  refresh: () => void;
}

/**
 * Hook return type for useSearch
 */
export interface UseSearchReturn {
  // Results
  results: SearchResponse | null;
  posts: DiscoveryPost[];
  users: User[];
  tags: TrendingTag[];
  suggestions: SearchSuggestion[];
  
  // Query
  query: string;
  setQuery: (query: string) => void;
  
  // Actions
  search: (q: string) => Promise<void>;
  clearSearch: () => void;
  
  // State
  isSearching: boolean;
  isError: boolean;
  error: Error | null;
  
  // Metadata
  total: number;
  took: number | null;
}

/**
 * Story interaction actions
 */
export interface StoryInteractions {
  onLike?: (postId: string) => Promise<void>;
  onBookmark?: (postId: string) => Promise<void>;
  onShare?: (postId: string) => Promise<void>;
  onFollow?: (userId: string) => Promise<void>;
  onRead?: (postId: string, slug: string) => void;
}

/**
 * Genre categories for organization
 */
export const GENRE_CATEGORIES = {
  FICTION: ['Fantasy', 'Sci-Fi', 'Mystery', 'Romance', 'Horror', 'Thriller'],
  NON_FICTION: ['Essay', 'Memoir', 'Biography', 'Travel', 'History', 'Science'],
  CREATIVE: ['Poetry', 'Short Story', 'Flash Fiction', 'Experimental'],
  TECHNICAL: ['Technology', 'Programming', 'Design', 'Business', 'Productivity'],
} as const;

/**
 * Sort options metadata
 */
export const SORT_OPTIONS = [
  { value: 'trending', label: 'Trending', description: 'Hottest stories right now' },
  { value: 'recent', label: 'Most Recent', description: 'Latest published stories' },
  { value: 'popular', label: 'Most Popular', description: 'All-time most liked' },
  { value: 'discussed', label: 'Most Discussed', description: 'Most commented stories' },
] as const;

/**
 * Timeframe options metadata
 */
export const TIMEFRAME_OPTIONS = [
  { value: 'today', label: 'Today', description: 'Published in the last 24 hours' },
  { value: 'week', label: 'This Week', description: 'Published in the last 7 days' },
  { value: 'month', label: 'This Month', description: 'Published in the last 30 days' },
  { value: 'year', label: 'This Year', description: 'Published this year' },
  { value: 'all', label: 'All Time', description: 'All published stories' },
] as const;
