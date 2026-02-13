/**
 * Library API Routes
 * Handles bookmarks, reading lists, reading history, and progress tracking
 */

import { Router, Request, Response } from 'express';
import prisma from '../lib/prisma';

const router = Router();

/**
 * GET /api/library
 * Get user's library data (bookmarks, lists, history, stats)
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const {
      tab = 'saved',
      search = '',
      sortBy = 'recent',
      tags,
      progress,
      from,
      to,
      page = '1',
      limit = '12',
    } = req.query;

    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const skip = (pageNum - 1) * limitNum;

    // Build where clause based on tab
    let savedWhere: any = { userId };
    let historyWhere: any = { userId };

    // Search filter
    if (search) {
      savedWhere.post = {
        OR: [
          { title: { contains: search as string, mode: 'insensitive' } },
          { content: { contains: search as string, mode: 'insensitive' } },
        ],
      };
    }

    // Progress filter
    if (progress === 'not-started') {
      savedWhere.progress = 0;
    } else if (progress === 'in-progress') {
      savedWhere.progress = { gt: 0, lt: 100 };
    } else if (progress === 'completed') {
      savedWhere.progress = 100;
    }

    // Date range filter
    if (from && to) {
      const fromDate = new Date(from as string);
      const toDate = new Date(to as string);
      savedWhere.createdAt = { gte: fromDate, lte: toDate };
      historyWhere.readAt = { gte: fromDate, lte: toDate };
    }

    // Tags filter
    if (tags) {
      const tagArray = (tags as string).split(',');
      savedWhere.post = {
        ...savedWhere.post,
        tags: {
          some: {
            tag: {
              slug: { in: tagArray },
            },
          },
        },
      };
    }

    // Build orderBy based on sortBy
    let orderBy: any = {};
    switch (sortBy) {
      case 'recent':
        orderBy = { createdAt: 'desc' };
        break;
      case 'oldest':
        orderBy = { createdAt: 'asc' };
        break;
      case 'title':
        orderBy = { post: { title: 'asc' } };
        break;
      case 'progress':
        orderBy = { progress: 'desc' };
        break;
      case 'readTime':
        orderBy = { post: { readTime: 'asc' } };
        break;
      default:
        orderBy = { createdAt: 'desc' };
    }

    // Fetch data based on tab
    let savedStories: any[] = [];
    let readingLists: any[] = [];
    let history: any[] = [];
    let total = 0;

    if (tab === 'saved') {
      // Fetch bookmarked stories
      [savedStories, total] = await Promise.all([
        prisma.bookmark.findMany({
          where: savedWhere,
          orderBy,
          skip,
          take: limitNum,
          include: {
            post: {
              include: {
                author: {
                  select: {
                    id: true,
                    name: true,
                    username: true,
                    avatar: true,
                    role: true,
                  },
                },
                tags: {
                  include: {
                    tag: true,
                  },
                },
                _count: {
                  select: {
                    claps: true,
                    comments: true,
                    bookmarks: true,
                  },
                },
              },
            },
          },
        }),
        prisma.bookmark.count({ where: savedWhere }),
      ]);

      // Transform to match SavedStory type
      savedStories = savedStories.map((bookmark: any) => ({
        id: bookmark.id,
        postId: bookmark.postId,
        userId: bookmark.userId,
        savedAt: bookmark.createdAt,
        progress: bookmark.progress || 0,
        lastReadAt: bookmark.lastReadAt,
        notes: bookmark.notes,
        post: {
          ...bookmark.post,
          author: {
            ...bookmark.post.author,
            verified: bookmark.post.author.role === 'ADMIN' || bookmark.post.author.role === 'MODERATOR',
          },
        },
      }));
    } else if (tab === 'lists') {
      // Fetch reading lists
      [readingLists, total] = await Promise.all([
        prisma.readingList.findMany({
          where: { userId },
          orderBy: { updatedAt: 'desc' },
          include: {
            _count: {
              select: {
                items: true,
              },
            },
          },
        }),
        prisma.readingList.count({ where: { userId } }),
      ]);
    } else if (tab === 'history') {
      // Fetch reading history
      [history, total] = await Promise.all([
        prisma.readingHistory.findMany({
          where: historyWhere,
          orderBy: { readAt: 'desc' },
          skip,
          take: limitNum,
          include: {
            post: {
              include: {
                author: {
                  select: {
                    id: true,
                    name: true,
                    username: true,
                    avatar: true,
                  },
                },
              },
            },
          },
        }),
        prisma.readingHistory.count({ where: historyWhere }),
      ]);
    } else if (tab === 'archived') {
      // Fetch archived stories (bookmarks with archived=true)
      savedWhere.archived = true;
      [savedStories, total] = await Promise.all([
        prisma.bookmark.findMany({
          where: savedWhere,
          orderBy,
          skip,
          take: limitNum,
          include: {
            post: {
              include: {
                author: {
                  select: {
                    id: true,
                    name: true,
                    username: true,
                    avatar: true,
                    role: true,
                  },
                },
                tags: {
                  include: {
                    tag: true,
                  },
                },
                _count: {
                  select: {
                    claps: true,
                    comments: true,
                    bookmarks: true,
                  },
                },
              },
            },
          },
        }),
        prisma.bookmark.count({ where: savedWhere }),
      ]);

      savedStories = savedStories.map((bookmark: any) => ({
        id: bookmark.id,
        postId: bookmark.postId,
        userId: bookmark.userId,
        savedAt: bookmark.createdAt,
        progress: bookmark.progress || 0,
        lastReadAt: bookmark.lastReadAt,
        notes: bookmark.notes,
        post: {
          ...bookmark.post,
          author: {
            ...bookmark.post.author,
            verified: bookmark.post.author.role === 'ADMIN' || bookmark.post.author.role === 'MODERATOR',
          },
        },
      }));
    }

    // Fetch reading statistics
    const [
      totalSaved,
      totalRead,
      totalInProgress,
      readingHistoryCount,
      completedCount,
    ] = await Promise.all([
      prisma.bookmark.count({ where: { userId } }),
      prisma.readingHistory.count({ where: { userId, completed: true } }),
      prisma.bookmark.count({ where: { userId, progress: { gt: 0, lt: 100 } } }),
      prisma.readingHistory.count({ where: { userId } }),
      prisma.readingHistory.count({ where: { userId, completed: true } }),
    ]);

    // Calculate reading streak (simplified - should use actual daily reading data)
    const recentHistory = await prisma.readingHistory.findMany({
      where: { userId },
      orderBy: { readAt: 'desc' },
      take: 30,
      select: { readAt: true },
    });

    let readingStreak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < recentHistory.length; i++) {
      const readDate = new Date(recentHistory[i].readAt);
      readDate.setHours(0, 0, 0, 0);
      const daysDiff = Math.floor((today.getTime() - readDate.getTime()) / (1000 * 60 * 60 * 24));

      if (daysDiff === i) {
        readingStreak++;
      } else {
        break;
      }
    }

    // Calculate total hours read
    const readingDurationSum = await prisma.readingHistory.aggregate({
      where: { userId },
      _sum: {
        readDuration: true,
      },
    });
    const hoursRead = Math.floor((readingDurationSum._sum.readDuration || 0) / 3600);

    // Calculate average rating
    const ratingAvg = await prisma.readingHistory.aggregate({
      where: { userId, rating: { not: null } },
      _avg: {
        rating: true,
      },
    });

    const stats = {
      totalSaved,
      totalRead: readingHistoryCount,
      totalInProgress,
      readingStreak,
      hoursRead,
      storiesCompleted: completedCount,
      averageRating: ratingAvg._avg.rating || 0,
      favoriteGenres: [], // TODO: Implement genre tracking
      readingGoal: undefined, // TODO: Implement reading goals
    };

    const response = {
      savedStories,
      readingLists,
      history,
      stats,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        hasMore: skip + limitNum < total,
      },
    };

    res.json(response);
  } catch (error) {
    console.error('Error in GET /api/library:', error);
    res.status(500).json({ error: 'Failed to fetch library data' });
  }
});

/**
 * POST /api/library/bookmark
 * Bookmark a story
 */
router.post('/bookmark', async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { postId, notes } = req.body;

    if (!postId) {
      return res.status(400).json({ error: 'postId is required' });
    }

    // Check if already bookmarked
    const existing = await prisma.bookmark.findUnique({
      where: {
        userId_postId: { userId, postId },
      },
    });

    if (existing) {
      return res.status(400).json({ error: 'Story already bookmarked' });
    }

    const bookmark = await prisma.bookmark.create({
      data: {
        userId,
        postId,
        notes,
        progress: 0,
      },
      include: {
        post: {
          include: {
            author: true,
            tags: {
              include: {
                tag: true,
              },
            },
          },
        },
      },
    });

    res.json(bookmark);
  } catch (error) {
    console.error('Error in POST /api/library/bookmark:', error);
    res.status(500).json({ error: 'Failed to bookmark story' });
  }
});

/**
 * DELETE /api/library/bookmark/:postId
 * Remove bookmark
 */
router.delete('/bookmark/:postId', async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { postId } = req.params;

    await prisma.bookmark.delete({
      where: {
        userId_postId: { userId, postId },
      },
    });

    res.json({ success: true });
  } catch (error) {
    console.error('Error in DELETE /api/library/bookmark:', error);
    res.status(500).json({ error: 'Failed to remove bookmark' });
  }
});

/**
 * PUT /api/library/progress
 * Update reading progress
 */
router.put('/progress', async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { postId, progress, completed, rating } = req.body;

    if (!postId || progress === undefined) {
      return res.status(400).json({ error: 'postId and progress are required' });
    }

    // Update bookmark progress
    const bookmark = await prisma.bookmark.update({
      where: {
        userId_postId: { userId, postId },
      },
      data: {
        progress: Math.min(100, Math.max(0, progress)),
        lastReadAt: new Date(),
      },
    });

    // Create/update reading history entry
    await prisma.readingHistory.upsert({
      where: {
        userId_postId: { userId, postId },
      },
      create: {
        userId,
        postId,
        progress,
        completed: completed || false,
        rating: rating || null,
        readDuration: 0,
      },
      update: {
        progress,
        completed: completed || undefined,
        rating: rating || undefined,
        readAt: new Date(),
      },
    });

    res.json(bookmark);
  } catch (error) {
    console.error('Error in PUT /api/library/progress:', error);
    res.status(500).json({ error: 'Failed to update progress' });
  }
});

/**
 * POST /api/library/lists
 * Create a new reading list
 */
router.post('/lists', async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { name, description, isPublic, color, icon } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'name is required' });
    }

    const list = await prisma.readingList.create({
      data: {
        userId,
        name,
        description,
        isPublic: isPublic || false,
        color: color || 'bg-blue-500',
        icon,
      },
      include: {
        _count: {
          select: {
            items: true,
          },
        },
      },
    });

    res.json(list);
  } catch (error) {
    console.error('Error in POST /api/library/lists:', error);
    res.status(500).json({ error: 'Failed to create reading list' });
  }
});

/**
 * PUT /api/library/lists/:id
 * Update a reading list
 */
router.put('/lists/:id', async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { id } = req.params;
    const { name, description, isPublic, color, icon } = req.body;

    const list = await prisma.readingList.update({
      where: { id, userId },
      data: {
        name,
        description,
        isPublic,
        color,
        icon,
      },
      include: {
        _count: {
          select: {
            items: true,
          },
        },
      },
    });

    res.json(list);
  } catch (error) {
    console.error('Error in PUT /api/library/lists:', error);
    res.status(500).json({ error: 'Failed to update reading list' });
  }
});

/**
 * DELETE /api/library/lists/:id
 * Delete a reading list
 */
router.delete('/lists/:id', async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { id } = req.params;

    await prisma.readingList.delete({
      where: { id, userId },
    });

    res.json({ success: true });
  } catch (error) {
    console.error('Error in DELETE /api/library/lists:', error);
    res.status(500).json({ error: 'Failed to delete reading list' });
  }
});

/**
 * POST /api/library/lists/items
 * Add story to reading list
 */
router.post('/lists/items', async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { listId, postId, notes } = req.body;

    if (!listId || !postId) {
      return res.status(400).json({ error: 'listId and postId are required' });
    }

    // Verify list ownership
    const list = await prisma.readingList.findUnique({
      where: { id: listId, userId },
    });

    if (!list) {
      return res.status(404).json({ error: 'Reading list not found' });
    }

    // Get current max order
    const maxOrder = await prisma.readingListItem.findFirst({
      where: { listId },
      orderBy: { order: 'desc' },
      select: { order: true },
    });

    const item = await prisma.readingListItem.create({
      data: {
        listId,
        postId,
        notes,
        order: (maxOrder?.order || 0) + 1,
      },
    });

    res.json(item);
  } catch (error) {
    console.error('Error in POST /api/library/lists/items:', error);
    res.status(500).json({ error: 'Failed to add item to list' });
  }
});

/**
 * DELETE /api/library/lists/:listId/items/:postId
 * Remove story from reading list
 */
router.delete('/lists/:listId/items/:postId', async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { listId, postId } = req.params;

    // Verify list ownership
    const list = await prisma.readingList.findUnique({
      where: { id: listId, userId },
    });

    if (!list) {
      return res.status(404).json({ error: 'Reading list not found' });
    }

    await prisma.readingListItem.delete({
      where: {
        listId_postId: { listId, postId },
      },
    });

    res.json({ success: true });
  } catch (error) {
    console.error('Error in DELETE /api/library/lists/items:', error);
    res.status(500).json({ error: 'Failed to remove item from list' });
  }
});

/**
 * POST /api/library/archive/:postId
 * Archive a bookmarked story
 */
router.post('/archive/:postId', async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { postId } = req.params;

    await prisma.bookmark.update({
      where: {
        userId_postId: { userId, postId },
      },
      data: {
        archived: true,
      },
    });

    res.json({ success: true });
  } catch (error) {
    console.error('Error in POST /api/library/archive:', error);
    res.status(500).json({ error: 'Failed to archive story' });
  }
});

/**
 * DELETE /api/library/archive/:postId
 * Unarchive a bookmarked story
 */
router.delete('/archive/:postId', async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { postId } = req.params;

    await prisma.bookmark.update({
      where: {
        userId_postId: { userId, postId },
      },
      data: {
        archived: false,
      },
    });

    res.json({ success: true });
  } catch (error) {
    console.error('Error in DELETE /api/library/archive:', error);
    res.status(500).json({ error: 'Failed to unarchive story' });
  }
});

export default router;
