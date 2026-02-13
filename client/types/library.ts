/**
 * Type definitions for Library page
 * Covers bookmarks, reading lists, reading history, and reading statistics
 */

import { Post, User, Tag } from './index';

// ============================================================================
// Core Library Types
// ============================================================================

/**
 * Saved/bookmarked story with reading progress
 */
export interface SavedStory {
  id: string;
  postId: string;
  userId: string;
  savedAt: Date;
  progress: number; // 0-100 percentage of story read
  lastReadAt: Date | null;
  notes: string | null;
  
  // Populated relations
  post: {
    id: string;
    title: string;
    slug: string;
    excerpt: string;
    coverImage: string | null;
    readTime: number;
    publishedAt: Date;
    status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
    tags: Array<{ tag: Tag }>;
    author: {
      id: string;
      name: string;
      username: string;
      avatar: string | null;
      verified: boolean;
    };
    _count: {
      likes: number;
      comments: number;
      views: number;
    };
  };
}

/**
 * Custom reading list/collection created by user
 */
export interface ReadingList {
  id: string;
  name: string;
  description: string | null;
  userId: string;
  isPublic: boolean;
  color: string; // hex color or tailwind class
  icon: string | null;
  createdAt: Date;
  updatedAt: Date;
  
  _count: {
    items: number;
  };
  
  // Optional populated items
  items?: ReadingListItem[];
}

/**
 * Item in a reading list
 */
export interface ReadingListItem {
  id: string;
  listId: string;
  postId: string;
  addedAt: Date;
  order: number;
  notes: string | null;
  
  post: {
    id: string;
    title: string;
    slug: string;
    excerpt: string;
    coverImage: string | null;
    readTime: number;
    author: {
      id: string;
      name: string;
      username: string;
      avatar: string | null;
    };
  };
}

/**
 * Reading history entry
 */
export interface ReadingHistoryEntry {
  id: string;
  userId: string;
  postId: string;
  readAt: Date;
  readDuration: number; // seconds spent reading
  progress: number; // 0-100
  completed: boolean;
  rating: number | null; // 1-5 stars
  
  post: {
    id: string;
    title: string;
    slug: string;
    readTime: number;
    author: {
      id: string;
      name: string;
      username: string;
      avatar: string | null;
    };
  };
}

/**
 * User's reading statistics
 */
export interface ReadingStats {
  totalSaved: number;
  totalRead: number;
  totalInProgress: number;
  readingStreak: number; // consecutive days
  hoursRead: number;
  storiesCompleted: number;
  averageRating: number;
  favoriteGenres: Array<{
    genre: string;
    count: number;
  }>;
  readingGoal?: {
    target: number; // stories per month
    current: number;
    progress: number; // 0-100
  };
}

// ============================================================================
// Filter & Sort Types
// ============================================================================

export type LibraryTab = 'saved' | 'lists' | 'history' | 'archived';

export type LibrarySort = 
  | 'recent'        // Recently saved/added
  | 'oldest'        // Oldest first
  | 'title'         // Alphabetical by title
  | 'author'        // Alphabetical by author
  | 'progress'      // By reading progress
  | 'readTime';     // By estimated read time

export interface LibraryFilters {
  tab: LibraryTab;
  search: string;
  sortBy: LibrarySort;
  tags?: string[];
  progress?: 'not-started' | 'in-progress' | 'completed';
  dateRange?: {
    from: Date;
    to: Date;
  };
}

// ============================================================================
// API Response Types
// ============================================================================

export interface LibraryDataResponse {
  savedStories: SavedStory[];
  readingLists: ReadingList[];
  history: ReadingHistoryEntry[];
  stats: ReadingStats;
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}

export interface CreateListRequest {
  name: string;
  description?: string;
  isPublic: boolean;
  color?: string;
  icon?: string;
}

export interface UpdateListRequest extends Partial<CreateListRequest> {
  id: string;
}

export interface AddToListRequest {
  listId: string;
  postId: string;
  notes?: string;
}

export interface BookmarkRequest {
  postId: string;
  notes?: string;
}

export interface UpdateProgressRequest {
  postId: string;
  progress: number; // 0-100
  completed?: boolean;
  rating?: number; // 1-5
}

// ============================================================================
// React Query Types
// ============================================================================

export interface UseLibraryReturn {
  // Data
  savedStories: SavedStory[];
  readingLists: ReadingList[];
  history: ReadingHistoryEntry[];
  stats: ReadingStats | null;
  
  // Filters & State
  filters: LibraryFilters;
  setFilters: (filters: Partial<LibraryFilters>) => void;
  setTab: (tab: LibraryTab) => void;
  search: (query: string) => void;
  sortBy: (sort: LibrarySort) => void;
  filterByTags: (tags: string[]) => void;
  filterByProgress: (progress: 'not-started' | 'in-progress' | 'completed' | null) => void;
  resetFilters: () => void;
  
  // Actions
  bookmarkStory: (request: BookmarkRequest) => Promise<void>;
  removeBookmark: (postId: string) => Promise<void>;
  updateProgress: (request: UpdateProgressRequest) => Promise<void>;
  
  createList: (request: CreateListRequest) => Promise<ReadingList>;
  updateList: (request: UpdateListRequest) => Promise<ReadingList>;
  deleteList: (listId: string) => Promise<void>;
  
  addToList: (request: AddToListRequest) => Promise<void>;
  removeFromList: (listId: string, postId: string) => Promise<void>;
  
  archiveStory: (postId: string) => Promise<void>;
  unarchiveStory: (postId: string) => Promise<void>;
  
  // Pagination
  loadMore: () => void;
  refresh: () => void;
  
  // Loading States
  isLoading: boolean;
  isLoadingMore: boolean;
  isError: boolean;
  error: Error | null;
  
  pagination: {
    page: number;
    hasMore: boolean;
    total: number;
  };
}

// ============================================================================
// Socket.IO Events
// ============================================================================

export interface StoryReadEvent {
  userId: string;
  postId: string;
  progress: number;
  timestamp: Date;
}

export interface ListUpdatedEvent {
  listId: string;
  action: 'created' | 'updated' | 'deleted';
  list?: ReadingList;
}

export interface BookmarkAddedEvent {
  userId: string;
  postId: string;
  savedStory: SavedStory;
}
