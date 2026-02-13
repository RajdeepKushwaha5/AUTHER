// ============================================
// COMMUNITY TYPES
// ============================================

import type { User, Post } from './index';

// ============================================
// COMMUNITY GROUP TYPES
// ============================================

export interface CommunityGroup {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  coverImage: string | null;
  category: string | null;
  isPublic: boolean;
  isVerified: boolean;
  isTrending: boolean;
  trendingRank: number | null;
  memberCount: number;
  discussionCount: number;
  createdById: string;
  createdAt: Date;
  updatedAt: Date;

  // Populated relations
  createdBy?: User;
  isMember?: boolean; // For current user
  userRole?: GroupRole | null; // For current user
  members?: GroupMembership[];
  recentDiscussions?: Discussion[];
  upcomingEvents?: CommunityEvent[];
}

export interface GroupMembership {
  id: string;
  groupId: string;
  userId: string;
  role: GroupRole;
  joinedAt: Date;

  // Populated relations
  group?: CommunityGroup;
  user?: User;
}

export enum GroupRole {
  OWNER = 'OWNER',
  ADMIN = 'ADMIN',
  MODERATOR = 'MODERATOR',
  MEMBER = 'MEMBER',
}

// ============================================
// DISCUSSION TYPES
// ============================================

export interface Discussion {
  id: string;
  title: string;
  content: string | null;
  groupId: string | null;
  authorId: string;
  viewCount: number;
  replyCount: number;
  isPinned: boolean;
  isLocked: boolean;
  createdAt: Date;
  updatedAt: Date;
  lastActiveAt: Date | null;

  // Populated relations
  group?: CommunityGroup | null;
  author?: User;
  replies?: DiscussionReply[];
  tags?: DiscussionTag[];
  lastReply?: DiscussionReply | null;
}

export interface DiscussionReply {
  id: string;
  content: string;
  discussionId: string;
  parentReplyId: string | null;
  authorId: string;
  likeCount: number;
  createdAt: Date;
  updatedAt: Date;

  // Populated relations
  discussion?: Discussion;
  author?: User;
  parentReply?: DiscussionReply | null;
  childReplies?: DiscussionReply[];
}

export interface DiscussionTag {
  id: string;
  discussionId: string;
  name: string;
}

// ============================================
// EVENT TYPES
// ============================================

export interface CommunityEvent {
  id: string;
  title: string;
  description: string | null;
  image: string | null;
  eventDate: Date;
  eventTime: string | null;
  timezone: string;
  duration: number | null;
  type: EventType;
  location: string | null;
  meetLink: string | null;
  maxParticipants: number | null;
  groupId: string | null;
  createdById: string;
  isCancelled: boolean;
  createdAt: Date;
  updatedAt: Date;

  // Populated relations
  group?: CommunityGroup | null;
  createdBy?: User;
  participants?: EventParticipant[];
  participantCount?: number;
  userRsvpStatus?: RsvpStatus | null; // For current user
}

export interface EventParticipant {
  id: string;
  eventId: string;
  userId: string;
  status: RsvpStatus;
  rsvpAt: Date;
  updatedAt: Date;

  // Populated relations
  event?: CommunityEvent;
  user?: User;
}

export enum EventType {
  VIRTUAL = 'VIRTUAL',
  IN_PERSON = 'IN_PERSON',
  HYBRID = 'HYBRID',
  COMMUNITY = 'COMMUNITY',
  SPECIAL = 'SPECIAL',
}

export enum RsvpStatus {
  GOING = 'GOING',
  INTERESTED = 'INTERESTED',
  NOT_GOING = 'NOT_GOING',
}

// ============================================
// CONTRIBUTOR TYPES
// ============================================

export interface TopContributor {
  userId: string;
  name: string;
  username: string;
  avatar: string | null;
  points: number;
  badge: ContributorBadge;
  rank: number;

  // Breakdown
  postsCount: number;
  discussionsCount: number;
  repliesCount: number;
  helpfulRepliesCount: number;
}

export enum ContributorBadge {
  LEGEND = 'Legend',
  EXPERT = 'Expert',
  VETERAN = 'Veteran',
  CONTRIBUTOR = 'Contributor',
  NEWCOMER = 'Newcomer',
}

// ============================================
// STATS & FILTERS
// ============================================

export interface CommunityStats {
  totalMembers: number;
  totalGroups: number;
  totalDiscussions: number;
  totalEvents: number;
  activeToday: number;
  upcomingEventsCount: number;
}

export interface CommunityFilters {
  tab: CommunityTab;
  search: string;
  category?: string;
  sortBy: CommunitySortBy;
  dateRange?: {
    from: Date;
    to: Date;
  };
}

export type CommunityTab = 'groups' | 'discussions' | 'events' | 'contributors';

export type CommunitySortBy = 
  | 'trending' 
  | 'popular' 
  | 'recent' 
  | 'active' 
  | 'members' 
  | 'name';

// ============================================
// API REQUEST TYPES
// ============================================

export interface CreateGroupRequest {
  name: string;
  description?: string;
  image?: string;
  coverImage?: string;
  category?: string;
  isPublic?: boolean;
}

export interface UpdateGroupRequest {
  name?: string;
  description?: string;
  image?: string;
  coverImage?: string;
  category?: string;
  isPublic?: boolean;
}

export interface JoinGroupRequest {
  groupId: string;
}

export interface LeaveGroupRequest {
  groupId: string;
}

export interface CreateDiscussionRequest {
  title: string;
  content?: string;
  groupId?: string;
  tags?: string[];
}

export interface UpdateDiscussionRequest {
  title?: string;
  content?: string;
  isPinned?: boolean;
  isLocked?: boolean;
}

export interface CreateReplyRequest {
  discussionId: string;
  content: string;
  parentReplyId?: string;
}

export interface UpdateReplyRequest {
  content: string;
}

export interface CreateEventRequest {
  title: string;
  description?: string;
  image?: string;
  eventDate: Date;
  eventTime?: string;
  timezone?: string;
  duration?: number;
  type: EventType;
  location?: string;
  meetLink?: string;
  maxParticipants?: number;
  groupId?: string;
}

export interface UpdateEventRequest {
  title?: string;
  description?: string;
  image?: string;
  eventDate?: Date;
  eventTime?: string;
  timezone?: string;
  duration?: number;
  type?: EventType;
  location?: string;
  meetLink?: string;
  maxParticipants?: number;
  isCancelled?: boolean;
}

export interface RsvpEventRequest {
  eventId: string;
  status: RsvpStatus;
}

// ============================================
// API RESPONSE TYPES
// ============================================

export interface CommunityDataResponse {
  groups: CommunityGroup[];
  discussions: Discussion[];
  events: CommunityEvent[];
  contributors: TopContributor[];
  stats: CommunityStats;
  pagination: {
    total: number;
    page: number;
    limit: number;
    hasMore: boolean;
  };
}

export interface GroupDetailsResponse {
  group: CommunityGroup;
  members: GroupMembership[];
  recentDiscussions: Discussion[];
  upcomingEvents: CommunityEvent[];
  stats: {
    totalMembers: number;
    totalDiscussions: number;
    totalEvents: number;
    activeMembers: number;
  };
}

export interface DiscussionDetailsResponse {
  discussion: Discussion;
  replies: DiscussionReply[];
  relatedDiscussions: Discussion[];
}

export interface EventDetailsResponse {
  event: CommunityEvent;
  participants: EventParticipant[];
  relatedEvents: CommunityEvent[];
}

// ============================================
// HOOK RETURN TYPES
// ============================================

export interface UseCommunityReturn {
  // Data
  groups: CommunityGroup[];
  discussions: Discussion[];
  events: CommunityEvent[];
  contributors: TopContributor[];
  stats: CommunityStats | null;

  // Filters
  filters: CommunityFilters;
  setFilters: (filters: Partial<CommunityFilters>) => void;
  setTab: (tab: CommunityTab) => void;
  search: (query: string) => void;
  sortBy: (sort: CommunitySortBy) => void;
  filterByCategory: (category: string | undefined) => void;
  resetFilters: () => void;

  // Group Actions
  createGroup: (data: CreateGroupRequest) => Promise<CommunityGroup>;
  updateGroup: (groupId: string, data: UpdateGroupRequest) => Promise<CommunityGroup>;
  deleteGroup: (groupId: string) => Promise<void>;
  joinGroup: (groupId: string) => Promise<void>;
  leaveGroup: (groupId: string) => Promise<void>;

  // Discussion Actions
  createDiscussion: (data: CreateDiscussionRequest) => Promise<Discussion>;
  updateDiscussion: (discussionId: string, data: UpdateDiscussionRequest) => Promise<Discussion>;
  deleteDiscussion: (discussionId: string) => Promise<void>;
  replyToDiscussion: (data: CreateReplyRequest) => Promise<DiscussionReply>;
  updateReply: (replyId: string, data: UpdateReplyRequest) => Promise<DiscussionReply>;
  deleteReply: (replyId: string) => Promise<void>;

  // Event Actions
  createEvent: (data: CreateEventRequest) => Promise<CommunityEvent>;
  updateEvent: (eventId: string, data: UpdateEventRequest) => Promise<CommunityEvent>;
  deleteEvent: (eventId: string) => Promise<void>;
  rsvpEvent: (eventId: string, status: RsvpStatus) => Promise<void>;

  // Pagination
  loadMore: () => void;
  refresh: () => void;

  // Loading States
  isLoading: boolean;
  isLoadingMore: boolean;
  isError: boolean;
  error: Error | null;
  pagination: {
    total: number;
    page: number;
    limit: number;
    hasMore: boolean;
  };
}
