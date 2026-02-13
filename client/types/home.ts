/**
 * Type definitions for Home page (Index.tsx)
 */

// Featured Creator type
export interface FeaturedCreator {
  id: string;
  username: string;
  name: string;
  avatar: string;
  bio: string;
  followers: number;
  totalStories: number;
  verified: boolean;
  tags: string[];
}

// Testimonial type
export interface Testimonial {
  name: string;
  role: string;
  avatar: string;
  content: string;
  rating: number;
  verified: boolean;
}

// API Response types
export interface TrendingPostAuthor {
  id: string;
  username: string;
  name: string | null;
  avatar: string | null;
}

export interface TrendingPostTag {
  tag: {
    name: string;
  };
}

export interface TrendingPost {
  id: string;
  title: string;
  excerpt: string | null;
  content: string;
  coverImage: string | null;
  author: TrendingPostAuthor;
  tags: TrendingPostTag[];
  totalClaps: number | null;
  _count?: {
    comments: number;
  };
  readTime: number | null;
  publishedAt: Date | null;
  createdAt: Date;
}

// Hook return types
export interface UseInfinitePostsReturn {
  data: {
    pages: Array<{
      posts: TrendingPost[];
      nextCursor: string | null;
    }>;
  } | undefined;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  fetchNextPage: () => void;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
}

export interface UseTrendingReturn {
  data: TrendingPost[] | undefined;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  refetch: () => void;
}
