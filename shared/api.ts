/**
 * Shared code between client and server
 * Useful to share types between client and server
 * and/or small pure JS functions that can be used on both client and server
 */

/**
 * Example response type for /api/demo
 */
export interface DemoResponse {
  message: string;
}

/**
 * User types
 */
export interface User {
  id: string;
  clerkId: string;
  email: string;
  username: string;
  name: string | null;
  bio: string | null;
  avatar: string | null;
  coverImage: string | null;
  website: string | null;
  twitter: string | null;
  github: string | null;
  linkedin: string | null;
  role: "USER" | "MODERATOR" | "ADMIN";
  createdAt: string;
  _count?: {
    posts: number;
    followers: number;
    following: number;
  };
  isFollowing?: boolean;
}

/**
 * Post types
 */
export interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  coverImage: string | null;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  publishedAt: string | null;
  viewCount: number;
  readTime: number;
  author: {
    id: string;
    username: string;
    name: string | null;
    avatar: string | null;
  };
  tags: Array<{
    tag: {
      id: string;
      name: string;
      slug: string;
    };
  }>;
  _count?: {
    claps: number;
    comments: number;
    bookmarks: number;
  };
  totalClaps?: number;
  userClaps?: number;
  isBookmarked?: boolean;
  engagementScore?: number;
  createdAt: string;
  updatedAt: string;
}

/**
 * Comment types
 */
export interface Comment {
  id: string;
  content: string;
  author: {
    id: string;
    username: string;
    name: string | null;
    avatar: string | null;
  };
  likeCount: number;
  createdAt: string;
  updatedAt: string;
  replies?: Comment[];
}

/**
 * Tag types
 */
export interface Tag {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  color: string | null;
  postCount: number;
  createdAt: string;
  updatedAt: string;
}

/**
 * Notification types
 */
export interface Notification {
  id: string;
  type: "CLAP" | "COMMENT" | "FOLLOW" | "MENTION" | "POST_PUBLISHED" | "REPLY";
  title: string;
  message: string;
  link: string | null;
  isRead: boolean;
  metadata: any;
  createdAt: string;
}

/**
 * API Response types
 */
export interface PaginatedResponse<T> {
  data?: T[];
  posts?: T[];
  users?: T[];
  notifications?: T[];
  followers?: T[];
  following?: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  unreadCount?: number;
}

export interface SearchResults {
  posts: Post[];
  users: User[];
  tags: Tag[];
}

/**
 * Request types
 */
export interface CreatePostRequest {
  title: string;
  content: string;
  excerpt?: string;
  coverImage?: string;
  tags?: string[];
  status?: "DRAFT" | "PUBLISHED";
}

export interface UpdatePostRequest {
  title?: string;
  content?: string;
  excerpt?: string;
  coverImage?: string;
  tags?: string[];
  status?: "DRAFT" | "PUBLISHED" | "ARCHIVED";
}

export interface UpdateUserRequest {
  name?: string;
  bio?: string;
  website?: string;
  twitter?: string;
  github?: string;
  linkedin?: string;
  coverImage?: string;
}

export interface CreateCommentRequest {
  content: string;
  parentId?: string;
}

export interface ClapRequest {
  count?: number;
}

