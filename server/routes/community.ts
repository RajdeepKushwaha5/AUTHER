import { Router } from 'express';
import prisma from '../lib/prisma';
import type { Request, Response } from 'express';
import type {
  CreateGroupRequest,
  UpdateGroupRequest,
  CreateDiscussionRequest,
  UpdateDiscussionRequest,
  CreateReplyRequest,
  UpdateReplyRequest,
  CreateEventRequest,
  UpdateEventRequest,
  RsvpStatus,
  GroupRole,
  CommunityTab,
  CommunitySortBy,
} from '../../client/types/community';

const router = Router();

// ============================================
// MAIN COMMUNITY ENDPOINT
// ============================================

router.get('/community', async (req: Request, res: Response) => {
  try {
    const {
      tab = 'groups',
      search = '',
      category,
      sortBy = 'trending',
      from,
      to,
      page = '1',
      limit = '12',
    } = req.query;

    const currentPage = parseInt(page as string, 10);
    const pageSize = parseInt(limit as string, 10);
    const skip = (currentPage - 1) * pageSize;
    
    const userId = req.user?.id || null;

    let groups: any[] = [];
    let discussions: any[] = [];
    let events: any[] = [];
    let contributors: any[] = [];
    let total = 0;

    // Build search conditions
    const searchCondition = search ? {
      OR: [
        { name: { contains: search as string, mode: 'insensitive' as any } },
        { description: { contains: search as string, mode: 'insensitive' as any } },
      ],
    } : {};

    const categoryCondition = category ? { category: category as string } : {};
    const dateCondition = from && to ? {
      createdAt: {
        gte: new Date(from as string),
        lte: new Date(to as string),
      },
    } : {};

    // ============================================
    // GROUPS TAB
    // ============================================
    if (tab === 'groups') {
      const orderBy = (() => {
        switch (sortBy) {
          case 'trending':
            return [{ isTrending: 'desc' as any }, { trendingRank: 'asc' as any }];
          case 'popular':
            return { memberCount: 'desc' as any };
          case 'recent':
            return { createdAt: 'desc' as any };
          case 'active':
            return { discussionCount: 'desc' as any };
          case 'members':
            return { memberCount: 'desc' as any };
          case 'name':
            return { name: 'asc' as any };
          default:
            return { createdAt: 'desc' as any };
        }
      })();

      const where = {
        ...searchCondition,
        ...categoryCondition,
        ...dateCondition,
      };

      [groups, total] = await Promise.all([
        prisma.communityGroup.findMany({
          where,
          include: {
            createdBy: {
              select: {
                id: true,
                username: true,
                name: true,
                avatar: true,
              },
            },
            members: {
              where: { userId },
              select: {
                role: true,
              },
            },
            _count: {
              select: {
                members: true,
                discussions: true,
              },
            },
          },
          orderBy,
          skip,
          take: pageSize,
        }),
        prisma.communityGroup.count({ where }),
      ]);

      // Transform groups to include membership info
      groups = groups.map((group: any) => ({
        ...group,
        memberCount: group._count.members,
        discussionCount: group._count.discussions,
        isMember: group.members.length > 0,
        userRole: group.members[0]?.role || null,
        members: undefined,
        _count: undefined,
      }));
    }

    // ============================================
    // DISCUSSIONS TAB
    // ============================================
    if (tab === 'discussions') {
      const searchCond = search ? {
        OR: [
          { title: { contains: search as string, mode: 'insensitive' as any } },
          { content: { contains: search as string, mode: 'insensitive' as any } },
        ],
      } : {};

      const orderBy = (() => {
        switch (sortBy) {
          case 'trending':
            return [{ isPinned: 'desc' as any }, { viewCount: 'desc' as any }];
          case 'popular':
            return { viewCount: 'desc' as any };
          case 'recent':
            return { createdAt: 'desc' as any };
          case 'active':
            return { lastActiveAt: 'desc' as any };
          default:
            return { createdAt: 'desc' as any };
        }
      })();

      const where = {
        ...searchCond,
        ...dateCondition,
        ...(category ? { group: { category: category as string } } : {}),
      };

      [discussions, total] = await Promise.all([
        prisma.discussion.findMany({
          where,
          include: {
            author: {
              select: {
                id: true,
                username: true,
                name: true,
                avatar: true,
              },
            },
            group: {
              select: {
                id: true,
                name: true,
                slug: true,
                category: true,
              },
            },
            tags: true,
            replies: {
              take: 1,
              orderBy: { createdAt: 'desc' },
              include: {
                author: {
                  select: {
                    id: true,
                    username: true,
                    name: true,
                    avatar: true,
                  },
                },
              },
            },
          },
          orderBy,
          skip,
          take: pageSize,
        }),
        prisma.discussion.count({ where }),
      ]);

      // Transform discussions to include lastReply
      discussions = discussions.map((discussion: any) => ({
        ...discussion,
        lastReply: discussion.replies[0] || null,
        replies: undefined,
      }));
    }

    // ============================================
    // EVENTS TAB
    // ============================================
    if (tab === 'events') {
      const searchCond = search ? {
        OR: [
          { title: { contains: search as string, mode: 'insensitive' as any } },
          { description: { contains: search as string, mode: 'insensitive' as any } },
        ],
      } : {};

      const orderBy = (() => {
        switch (sortBy) {
          case 'trending':
            return { eventDate: 'asc' as any }; // Upcoming first
          case 'popular':
            return { maxParticipants: 'desc' as any };
          case 'recent':
            return { createdAt: 'desc' as any };
          default:
            return { eventDate: 'asc' as any };
        }
      })();

      const where = {
        ...searchCond,
        ...dateCondition,
        isCancelled: false,
        eventDate: { gte: new Date() }, // Only upcoming events
        ...(category ? { type: category as any } : {}),
      };

      [events, total] = await Promise.all([
        prisma.communityEvent.findMany({
          where,
          include: {
            createdBy: {
              select: {
                id: true,
                username: true,
                name: true,
                avatar: true,
              },
            },
            group: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
            participants: {
              where: { userId },
              select: {
                status: true,
              },
            },
            _count: {
              select: {
                participants: true,
              },
            },
          },
          orderBy,
          skip,
          take: pageSize,
        }),
        prisma.communityEvent.count({ where }),
      ]);

      // Transform events to include RSVP info
      events = events.map((event: any) => ({
        ...event,
        participantCount: event._count.participants,
        userRsvpStatus: event.participants[0]?.status || null,
        participants: undefined,
        _count: undefined,
      }));
    }

    // ============================================
    // CONTRIBUTORS TAB
    // ============================================
    if (tab === 'contributors') {
      // Calculate contributor points from various activities
      const users = await prisma.user.findMany({
        where: {
          isActive: true,
        },
        select: {
          id: true,
          username: true,
          name: true,
          avatar: true,
          _count: {
            select: {
              posts: true,
              discussions: true,
              discussionReplies: true,
              comments: true,
            },
          },
        },
        take: 50, // Get top 50 for filtering
      });

      // Calculate points (posts: 10pts, discussions: 15pts, replies: 5pts, comments: 3pts)
      contributors = users
        .map((user: any) => {
          const postsCount = user._count.posts;
          const discussionsCount = user._count.discussions;
          const repliesCount = user._count.discussionReplies;
          const commentsCount = user._count.comments;
          
          const points = 
            (postsCount * 10) + 
            (discussionsCount * 15) + 
            (repliesCount * 5) + 
            (commentsCount * 3);

          // Determine badge based on points
          let badge = 'Newcomer';
          if (points >= 5000) badge = 'Legend';
          else if (points >= 2000) badge = 'Expert';
          else if (points >= 1000) badge = 'Veteran';
          else if (points >= 500) badge = 'Contributor';

          return {
            userId: user.id,
            name: user.name || user.username,
            username: user.username,
            avatar: user.avatar,
            points,
            badge,
            postsCount,
            discussionsCount,
            repliesCount: repliesCount + commentsCount,
            helpfulRepliesCount: Math.floor(repliesCount * 0.3), // Mock helpful replies
            rank: 0, // Will be set after sorting
          };
        })
        .sort((a, b) => b.points - a.points)
        .slice(0, pageSize)
        .map((contributor, index) => ({
          ...contributor,
          rank: index + 1,
        }));

      total = users.length;
    }

    // ============================================
    // STATS
    // ============================================
    const [
      totalMembers,
      totalGroups,
      totalDiscussions,
      totalEvents,
      activeToday,
    ] = await Promise.all([
      prisma.groupMembership.count(),
      prisma.communityGroup.count(),
      prisma.discussion.count(),
      prisma.communityEvent.count({ where: { isCancelled: false } }),
      prisma.user.count({
        where: {
          lastLoginAt: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000),
          },
        },
      }),
    ]);

    const upcomingEventsCount = await prisma.communityEvent.count({
      where: {
        isCancelled: false,
        eventDate: { gte: new Date() },
      },
    });

    const stats = {
      totalMembers,
      totalGroups,
      totalDiscussions,
      totalEvents,
      activeToday,
      upcomingEventsCount,
    };

    // ============================================
    // RESPONSE
    // ============================================
    const hasMore = currentPage * pageSize < total;

    res.json({
      groups,
      discussions,
      events,
      contributors,
      stats,
      pagination: {
        total,
        page: currentPage,
        limit: pageSize,
        hasMore,
      },
    });

  } catch (error) {
    console.error('Error fetching community data:', error);
    res.status(500).json({ error: 'Failed to fetch community data' });
  }
});

// ============================================
// GROUP ENDPOINTS
// ============================================

// Get single group
router.get('/community/groups/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id || null;

    const group = await prisma.communityGroup.findUnique({
      where: { id },
      include: {
        createdBy: {
          select: {
            id: true,
            username: true,
            name: true,
            avatar: true,
          },
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                name: true,
                avatar: true,
              },
            },
          },
          orderBy: { joinedAt: 'asc' },
          take: 20,
        },
        discussions: {
          include: {
            author: {
              select: {
                id: true,
                username: true,
                name: true,
                avatar: true,
              },
            },
          },
          orderBy: { lastActiveAt: 'desc' },
          take: 5,
        },
        events: {
          where: {
            isCancelled: false,
            eventDate: { gte: new Date() },
          },
          include: {
            _count: {
              select: { participants: true },
            },
          },
          orderBy: { eventDate: 'asc' },
          take: 3,
        },
        _count: {
          select: {
            members: true,
            discussions: true,
            events: true,
          },
        },
      },
    });

    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    // Check if user is member
    const membership = group.members.find(m => m.userId === userId);
    const isMember = !!membership;
    const userRole = membership?.role || null;

    // Count active members (logged in last 7 days)
    const activeMembers = await prisma.groupMembership.count({
      where: {
        groupId: id,
        user: {
          lastLoginAt: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          },
        },
      },
    });

    const response = {
      group: {
        ...group,
        isMember,
        userRole,
        memberCount: group._count.members,
        discussionCount: group._count.discussions,
        _count: undefined,
      },
      members: group.members,
      recentDiscussions: group.discussions,
      upcomingEvents: group.events.map((event: any) => ({
        ...event,
        participantCount: event._count.participants,
        _count: undefined,
      })),
      stats: {
        totalMembers: group._count.members,
        totalDiscussions: group._count.discussions,
        totalEvents: group._count.events,
        activeMembers,
      },
    };

    res.json(response);

  } catch (error) {
    console.error('Error fetching group:', error);
    res.status(500).json({ error: 'Failed to fetch group' });
  }
});

// Create group
router.post('/community/groups', async (req: Request, res: Response) => {
  try {
    if (!req.user?.id) { return res.status(401).json({ error: 'Authentication required' }); }
    const userId = req.user.id;
    const data: CreateGroupRequest = req.body;

    // Generate slug from name
    const slug = data.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    // Create group with creator as OWNER
    const group = await prisma.communityGroup.create({
      data: {
        ...data,
        slug,
        createdById: userId,
        memberCount: 1,
        members: {
          create: {
            userId,
            role: 'OWNER',
          },
        },
      },
      include: {
        createdBy: {
          select: {
            id: true,
            username: true,
            name: true,
            avatar: true,
          },
        },
      },
    });

    res.status(201).json(group);

  } catch (error) {
    console.error('Error creating group:', error);
    res.status(500).json({ error: 'Failed to create group' });
  }
});

// Update group
router.put('/community/groups/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!req.user?.id) { return res.status(401).json({ error: 'Authentication required' }); }
    const userId = req.user.id;
    const data: UpdateGroupRequest = req.body;

    // Check if user is OWNER or ADMIN
    const membership = await prisma.groupMembership.findFirst({
      where: {
        groupId: id,
        userId,
        role: { in: ['OWNER', 'ADMIN'] },
      },
    });

    if (!membership) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const group = await prisma.communityGroup.update({
      where: { id },
      data,
      include: {
        createdBy: {
          select: {
            id: true,
            username: true,
            name: true,
            avatar: true,
          },
        },
      },
    });

    res.json(group);

  } catch (error) {
    console.error('Error updating group:', error);
    res.status(500).json({ error: 'Failed to update group' });
  }
});

// Delete group
router.delete('/community/groups/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!req.user?.id) { return res.status(401).json({ error: 'Authentication required' }); }
    const userId = req.user.id;

    // Check if user is OWNER
    const membership = await prisma.groupMembership.findFirst({
      where: {
        groupId: id,
        userId,
        role: 'OWNER',
      },
    });

    if (!membership) {
      return res.status(403).json({ error: 'Only group owner can delete the group' });
    }

    await prisma.communityGroup.delete({
      where: { id },
    });

    res.json({ success: true });

  } catch (error) {
    console.error('Error deleting group:', error);
    res.status(500).json({ error: 'Failed to delete group' });
  }
});

// Join group
router.post('/community/groups/:id/join', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!req.user?.id) { return res.status(401).json({ error: 'Authentication required' }); }
    const userId = req.user.id;

    // Check if already a member
    const existing = await prisma.groupMembership.findUnique({
      where: {
        groupId_userId: {
          groupId: id,
          userId,
        },
      },
    });

    if (existing) {
      return res.status(400).json({ error: 'Already a member' });
    }

    // Create membership
    await prisma.groupMembership.create({
      data: {
        groupId: id,
        userId,
        role: 'MEMBER',
      },
    });

    // Update member count
    await prisma.communityGroup.update({
      where: { id },
      data: {
        memberCount: { increment: 1 },
      },
    });

    res.json({ success: true });

  } catch (error) {
    console.error('Error joining group:', error);
    res.status(500).json({ error: 'Failed to join group' });
  }
});

// Leave group
router.post('/community/groups/:id/leave', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!req.user?.id) { return res.status(401).json({ error: 'Authentication required' }); }
    const userId = req.user.id;

    // Check membership
    const membership = await prisma.groupMembership.findUnique({
      where: {
        groupId_userId: {
          groupId: id,
          userId,
        },
      },
    });

    if (!membership) {
      return res.status(400).json({ error: 'Not a member' });
    }

    // Prevent owner from leaving
    if (membership.role === 'OWNER') {
      return res.status(400).json({ error: 'Owner cannot leave the group. Transfer ownership or delete the group.' });
    }

    // Delete membership
    await prisma.groupMembership.delete({
      where: {
        groupId_userId: {
          groupId: id,
          userId,
        },
      },
    });

    // Update member count
    await prisma.communityGroup.update({
      where: { id },
      data: {
        memberCount: { decrement: 1 },
      },
    });

    res.json({ success: true });

  } catch (error) {
    console.error('Error leaving group:', error);
    res.status(500).json({ error: 'Failed to leave group' });
  }
});

// ============================================
// DISCUSSION ENDPOINTS
// ============================================

// Get single discussion
router.get('/community/discussions/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const discussion = await prisma.discussion.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            name: true,
            avatar: true,
          },
        },
        group: {
          select: {
            id: true,
            name: true,
            slug: true,
            category: true,
          },
        },
        tags: true,
        replies: {
          include: {
            author: {
              select: {
                id: true,
                username: true,
                name: true,
                avatar: true,
              },
            },
            childReplies: {
              include: {
                author: {
                  select: {
                    id: true,
                    username: true,
                    name: true,
                    avatar: true,
                  },
                },
              },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!discussion) {
      return res.status(404).json({ error: 'Discussion not found' });
    }

    // Increment view count
    await prisma.discussion.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
    });

    // Get related discussions
    const relatedDiscussions = await prisma.discussion.findMany({
      where: {
        AND: [
          { id: { not: id } },
          {
            OR: [
              { groupId: discussion.groupId },
              {
                tags: {
                  some: {
                    name: {
                      in: discussion.tags.map(t => t.name),
                    },
                  },
                },
              },
            ],
          },
        ],
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            name: true,
            avatar: true,
          },
        },
        group: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
      take: 5,
      orderBy: { viewCount: 'desc' },
    });

    res.json({
      discussion,
      replies: discussion.replies,
      relatedDiscussions,
    });

  } catch (error) {
    console.error('Error fetching discussion:', error);
    res.status(500).json({ error: 'Failed to fetch discussion' });
  }
});

// Create discussion
router.post('/community/discussions', async (req: Request, res: Response) => {
  try {
    if (!req.user?.id) { return res.status(401).json({ error: 'Authentication required' }); }
    const userId = req.user.id;
    const data: CreateDiscussionRequest = req.body;

    const discussion = await prisma.discussion.create({
      data: {
        title: data.title,
        content: data.content,
        groupId: data.groupId,
        authorId: userId,
        tags: data.tags ? {
          create: data.tags.map(name => ({ name })),
        } : undefined,
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            name: true,
            avatar: true,
          },
        },
        group: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        tags: true,
      },
    });

    // Update group discussion count
    if (data.groupId) {
      await prisma.communityGroup.update({
        where: { id: data.groupId },
        data: { discussionCount: { increment: 1 } },
      });
    }

    res.status(201).json(discussion);

  } catch (error) {
    console.error('Error creating discussion:', error);
    res.status(500).json({ error: 'Failed to create discussion' });
  }
});

// Update discussion
router.put('/community/discussions/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!req.user?.id) { return res.status(401).json({ error: 'Authentication required' }); }
    const userId = req.user.id;
    const data: UpdateDiscussionRequest = req.body;

    // Check if user is author or group admin
    const discussion = await prisma.discussion.findUnique({
      where: { id },
      include: {
        group: {
          include: {
            members: {
              where: {
                userId,
                role: { in: ['OWNER', 'ADMIN', 'MODERATOR'] },
              },
            },
          },
        },
      },
    });

    if (!discussion) {
      return res.status(404).json({ error: 'Discussion not found' });
    }

    const isAuthor = discussion.authorId === userId;
    const isGroupMod = discussion.group?.members.length > 0;

    if (!isAuthor && !isGroupMod) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const updated = await prisma.discussion.update({
      where: { id },
      data,
      include: {
        author: {
          select: {
            id: true,
            username: true,
            name: true,
            avatar: true,
          },
        },
        tags: true,
      },
    });

    res.json(updated);

  } catch (error) {
    console.error('Error updating discussion:', error);
    res.status(500).json({ error: 'Failed to update discussion' });
  }
});

// Delete discussion
router.delete('/community/discussions/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!req.user?.id) { return res.status(401).json({ error: 'Authentication required' }); }
    const userId = req.user.id;

    // Check if user is author or group admin
    const discussion = await prisma.discussion.findUnique({
      where: { id },
      include: {
        group: {
          include: {
            members: {
              where: {
                userId,
                role: { in: ['OWNER', 'ADMIN', 'MODERATOR'] },
              },
            },
          },
        },
      },
    });

    if (!discussion) {
      return res.status(404).json({ error: 'Discussion not found' });
    }

    const isAuthor = discussion.authorId === userId;
    const isGroupMod = discussion.group?.members.length > 0;

    if (!isAuthor && !isGroupMod) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    await prisma.discussion.delete({
      where: { id },
    });

    // Update group discussion count
    if (discussion.groupId) {
      await prisma.communityGroup.update({
        where: { id: discussion.groupId },
        data: { discussionCount: { decrement: 1 } },
      });
    }

    res.json({ success: true });

  } catch (error) {
    console.error('Error deleting discussion:', error);
    res.status(500).json({ error: 'Failed to delete discussion' });
  }
});

// Reply to discussion
router.post('/community/discussions/:id/reply', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!req.user?.id) { return res.status(401).json({ error: 'Authentication required' }); }
    const userId = req.user.id;
    const data: CreateReplyRequest = req.body;

    const reply = await prisma.discussionReply.create({
      data: {
        content: data.content,
        discussionId: id,
        authorId: userId,
        parentReplyId: data.parentReplyId,
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            name: true,
            avatar: true,
          },
        },
      },
    });

    // Update discussion reply count and lastActiveAt
    await prisma.discussion.update({
      where: { id },
      data: {
        replyCount: { increment: 1 },
        lastActiveAt: new Date(),
      },
    });

    res.status(201).json(reply);

  } catch (error) {
    console.error('Error creating reply:', error);
    res.status(500).json({ error: 'Failed to create reply' });
  }
});

// Update reply
router.put('/community/replies/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!req.user?.id) { return res.status(401).json({ error: 'Authentication required' }); }
    const userId = req.user.id;
    const data: UpdateReplyRequest = req.body;

    // Check if user is author
    const reply = await prisma.discussionReply.findUnique({
      where: { id },
    });

    if (!reply) {
      return res.status(404).json({ error: 'Reply not found' });
    }

    if (reply.authorId !== userId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const updated = await prisma.discussionReply.update({
      where: { id },
      data: { content: data.content },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            name: true,
            avatar: true,
          },
        },
      },
    });

    res.json(updated);

  } catch (error) {
    console.error('Error updating reply:', error);
    res.status(500).json({ error: 'Failed to update reply' });
  }
});

// Delete reply
router.delete('/community/replies/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!req.user?.id) { return res.status(401).json({ error: 'Authentication required' }); }
    const userId = req.user.id;

    const reply = await prisma.discussionReply.findUnique({
      where: { id },
    });

    if (!reply) {
      return res.status(404).json({ error: 'Reply not found' });
    }

    if (reply.authorId !== userId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    await prisma.discussionReply.delete({
      where: { id },
    });

    // Update discussion reply count
    await prisma.discussion.update({
      where: { id: reply.discussionId },
      data: { replyCount: { decrement: 1 } },
    });

    res.json({ success: true });

  } catch (error) {
    console.error('Error deleting reply:', error);
    res.status(500).json({ error: 'Failed to delete reply' });
  }
});

// ============================================
// EVENT ENDPOINTS
// ============================================

// Get single event
router.get('/community/events/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id || null;

    const event = await prisma.communityEvent.findUnique({
      where: { id },
      include: {
        createdBy: {
          select: {
            id: true,
            username: true,
            name: true,
            avatar: true,
          },
        },
        group: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        participants: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                name: true,
                avatar: true,
              },
            },
          },
        },
      },
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Get related events
    const relatedEvents = await prisma.communityEvent.findMany({
      where: {
        AND: [
          { id: { not: id } },
          { isCancelled: false },
          { eventDate: { gte: new Date() } },
          {
            OR: [
              { groupId: event.groupId },
              { type: event.type },
            ],
          },
        ],
      },
      include: {
        _count: {
          select: { participants: true },
        },
      },
      take: 3,
      orderBy: { eventDate: 'asc' },
    });

    res.json({
      event: {
        ...event,
        participantCount: event.participants.length,
        userRsvpStatus: event.participants.find(p => p.userId === userId)?.status || null,
      },
      participants: event.participants,
      relatedEvents: relatedEvents.map((e: any) => ({
        ...e,
        participantCount: e._count.participants,
        _count: undefined,
      })),
    });

  } catch (error) {
    console.error('Error fetching event:', error);
    res.status(500).json({ error: 'Failed to fetch event' });
  }
});

// Create event
router.post('/community/events', async (req: Request, res: Response) => {
  try {
    if (!req.user?.id) { return res.status(401).json({ error: 'Authentication required' }); }
    const userId = req.user.id;
    const data: CreateEventRequest = req.body;

    const event = await prisma.communityEvent.create({
      data: {
        ...data,
        createdById: userId,
      },
      include: {
        createdBy: {
          select: {
            id: true,
            username: true,
            name: true,
            avatar: true,
          },
        },
        group: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
    });

    res.status(201).json(event);

  } catch (error) {
    console.error('Error creating event:', error);
    res.status(500).json({ error: 'Failed to create event' });
  }
});

// Update event
router.put('/community/events/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!req.user?.id) { return res.status(401).json({ error: 'Authentication required' }); }
    const userId = req.user.id;
    const data: UpdateEventRequest = req.body;

    // Check if user is creator or group admin
    const event = await prisma.communityEvent.findUnique({
      where: { id },
      include: {
        group: {
          include: {
            members: {
              where: {
                userId,
                role: { in: ['OWNER', 'ADMIN', 'MODERATOR'] },
              },
            },
          },
        },
      },
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const isCreator = event.createdById === userId;
    const isGroupMod = event.group?.members.length > 0;

    if (!isCreator && !isGroupMod) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const updated = await prisma.communityEvent.update({
      where: { id },
      data,
      include: {
        createdBy: {
          select: {
            id: true,
            username: true,
            name: true,
            avatar: true,
          },
        },
      },
    });

    res.json(updated);

  } catch (error) {
    console.error('Error updating event:', error);
    res.status(500).json({ error: 'Failed to update event' });
  }
});

// Delete event
router.delete('/community/events/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!req.user?.id) { return res.status(401).json({ error: 'Authentication required' }); }
    const userId = req.user.id;

    const event = await prisma.communityEvent.findUnique({
      where: { id },
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (event.createdById !== userId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    await prisma.communityEvent.delete({
      where: { id },
    });

    res.json({ success: true });

  } catch (error) {
    console.error('Error deleting event:', error);
    res.status(500).json({ error: 'Failed to delete event' });
  }
});

// RSVP to event
router.post('/community/events/:id/rsvp', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!req.user?.id) { return res.status(401).json({ error: 'Authentication required' }); }
    const userId = req.user.id;
    const { status }: { status: RsvpStatus } = req.body;

    // Check if already RSVP'd
    const existing = await prisma.eventParticipant.findUnique({
      where: {
        eventId_userId: {
          eventId: id,
          userId,
        },
      },
    });

    if (existing) {
      // Update RSVP
      await prisma.eventParticipant.update({
        where: {
          eventId_userId: {
            eventId: id,
            userId,
          },
        },
        data: { status },
      });
    } else {
      // Create RSVP
      await prisma.eventParticipant.create({
        data: {
          eventId: id,
          userId,
          status,
        },
      });
    }

    res.json({ success: true });

  } catch (error) {
    console.error('Error RSVP to event:', error);
    res.status(500).json({ error: 'Failed to RSVP to event' });
  }
});

export default router;
