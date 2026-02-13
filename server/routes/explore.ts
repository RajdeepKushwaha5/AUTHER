/**
 * Explore API Routes
 * Handles content discovery with filters, search, and trending
 */

import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import type { ExploreDataResponse, GenreFilter, TrendingTag, ExploreStats } from '../../client/types/explore';

const router = Router();

/**
 * Calculate engagement score for posts
 * Formula: weighted sum with time decay
 */
function calculateEngagementScore(post: any): number {
  const now = new Date();
  const publishedAt = new Date(post.publishedAt || post.createdAt);
  const ageInDays = (now.getTime() - publishedAt.getTime()) / (1000 * 60 * 60 * 24);
  
  // Time decay factor (posts lose relevance over time)
  const timeDecay = Math.max(0, 1 - (ageInDays / 30)); // 30-day decay period
  
  // Weighted engagement metrics
  const viewScore = (post.viewCount || 0) * 0.1;
  const clapScore = (post._count?.claps || 0) * 2;
  const commentScore = (post._count?.comments || 0) * 3;
  const bookmarkScore = (post._count?.bookmarks || 0) * 5;
  
  const baseScore = viewScore + clapScore + commentScore + bookmarkScore;
  return baseScore * timeDecay;
}

/**
 * GET /api/explore
 * Main explore endpoint with filters
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const {
      query,
      genre,
      tags,
      sortBy = 'trending',
      timeframe = 'all',
      tab = 'trending',
      status = 'PUBLISHED',
      page = '1',
      limit = '12',
    } = req.query;

    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const skip = (pageNum - 1) * limitNum;

    // Build where clause
    const where: any = {
      status: status as string,
    };

    // Genre filter
    if (genre && genre !== 'all') {
      where.genre = genre as string;
    }

    // Tags filter
    if (tags) {
      const tagArray = Array.isArray(tags) ? tags : [tags];
      where.tags = {
        some: {
          tag: {
            slug: {
              in: tagArray as string[],
            },
          },
        },
      };
    }

    // Search query filter
    if (query && typeof query === 'string' && query.trim()) {
      where.OR = [
        { title: { contains: query, mode: 'insensitive' } },
        { excerpt: { contains: query, mode: 'insensitive' } },
        { content: { contains: query, mode: 'insensitive' } },
      ];
    }

    // Timeframe filter
    if (timeframe && timeframe !== 'all') {
      const now = new Date();
      const timeframeMap: Record<string, number> = {
        today: 1,
        week: 7,
        month: 30,
        year: 365,
      };
      const days = timeframeMap[timeframe as string];
      if (days) {
        const startDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
        where.publishedAt = {
          gte: startDate,
        };
      }
    }

    // Tab filter (trending/new/top)
    if (tab === 'trending') {
      where.isTrending = true;
    }

    // Order by clause
    let orderBy: any = {};
    switch (sortBy) {
      case 'trending':
        orderBy = { engagementScore: 'desc' };
        break;
      case 'recent':
        orderBy = { publishedAt: 'desc' };
        break;
      case 'popular':
        orderBy = { viewCount: 'desc' };
        break;
      case 'discussed':
        orderBy = { comments: { _count: 'desc' } };
        break;
      default:
        orderBy = { engagementScore: 'desc' };
    }

    // Fetch posts
    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where,
        orderBy,
        skip,
        take: limitNum,
        include: {
          author: {
            select: {
              id: true,
              username: true,
              name: true,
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
      }),
      prisma.post.count({ where }),
    ]);

    // Transform posts to DiscoveryPost format
    const discoveryPosts = posts.map((post) => ({
      ...post,
      tags: post.tags.map((pt) => pt.tag),
      stats: {
        views: post.viewCount,
        likes: post._count.claps,
        claps: post._count.claps,
        comments: post._count.comments,
        bookmarks: post._count.bookmarks,
        shares: 0, // TODO: Add shares tracking
      },
      author: {
        ...post.author,
        verified: post.author.role === 'ADMIN' || post.author.role === 'MODERATOR',
        isFollowing: false, // TODO: Check if current user follows this author
      },
    }));

    // Get featured post (highest engagement score or manually featured)
    const featuredPost = await prisma.post.findFirst({
      where: {
        ...where,
        OR: [{ isFeatured: true }, { engagementScore: { gt: 0 } }],
      },
      orderBy: [
        { isFeatured: 'desc' },
        { engagementScore: 'desc' },
        { publishedAt: 'desc' },
      ],
      include: {
        author: {
          select: {
            id: true,
            username: true,
            name: true,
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
    });

    // Get genre filters with counts
    const genreCounts = await prisma.post.groupBy({
      by: ['genre'],
      where: { status: 'PUBLISHED' },
      _count: true,
    });

    const genres: GenreFilter[] = [
      {
        value: 'all',
        label: 'All Stories',
        count: total,
        description: 'Explore all published stories',
        icon: 'BookOpen',
        color: 'blue',
      },
      ...genreCounts
        .filter((g) => g.genre)
        .map((g) => ({
          value: g.genre as string,
          label: (g.genre?.charAt(0).toUpperCase() || '') + (g.genre?.slice(1) || ''),
          count: g._count,
          description: `${g.genre} stories`,
          icon: 'BookOpen',
          color: 'purple',
        })),
    ];

    // Get trending tags
    const trendingTagsData = await prisma.tag.findMany({
      where: {
        trending: true,
        postCount: {
          gt: 0,
        },
      },
      orderBy: {
        growthRate: 'desc',
      },
      take: 10,
      select: {
        id: true,
        name: true,
        slug: true,
        color: true,
        postCount: true,
        // growthRate: true, // TODO: Add when field exists
        // trending: true, // TODO: Add when field exists
      },
    });

    const trendingTags: TrendingTag[] = trendingTagsData.map((tag) => ({
      id: tag.id,
      name: tag.name,
      slug: tag.slug,
      count: tag.postCount,
      growth: 0, // tag.growthRate, // TODO: Use actual growth
      trending: true, // tag.trending, // TODO: Use actual trending status
      posts: tag.postCount,
      color: tag.color || '#6366f1',
    }));

    // Get platform stats
    const [activeStories, activeWriters, totalReads, totalClaps] = await Promise.all([
      prisma.post.count({ where: { status: 'PUBLISHED' } }),
      prisma.user.count({ where: { isActive: true } }),
      prisma.post.aggregate({ _sum: { viewCount: true } }),
      prisma.clap.count(),
    ]);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [storiesPublishedToday, newWritersThisWeek] = await Promise.all([
      prisma.post.count({
        where: {
          status: 'PUBLISHED',
          publishedAt: {
            gte: today,
          },
        },
      }),
      prisma.user.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          },
        },
      }),
    ]);

    const stats: ExploreStats = {
      activeStories,
      activeWriters,
      totalReads: totalReads._sum.viewCount || 0,
      totalClaps,
      storiesPublishedToday,
      newWritersThisWeek,
    };

    // Get recommendations (similar posts)
    const recommendations = await prisma.post.findMany({
      where: {
        status: 'PUBLISHED',
        id: {
          notIn: discoveryPosts.map((p) => p.id),
        },
      },
      orderBy: {
        engagementScore: 'desc',
      },
      take: 5,
      include: {
        author: {
          select: {
            id: true,
            username: true,
            name: true,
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
    });

    const response: ExploreDataResponse = {
      posts: discoveryPosts as any,
      featuredPost: featuredPost ? {
        ...featuredPost,
        tags: featuredPost.tags.map((pt) => pt.tag),
        stats: {
          views: featuredPost.viewCount,
          likes: featuredPost._count.claps,
          claps: featuredPost._count.claps,
          comments: featuredPost._count.comments,
          bookmarks: featuredPost._count.bookmarks,
          shares: 0,
        },
        author: {
          ...featuredPost.author,
          verified: featuredPost.author.role === 'ADMIN' || featuredPost.author.role === 'MODERATOR',
          isFollowing: false,
        },
      } as any : undefined,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
        hasMore: skip + posts.length < total,
      },
      filters: {
        genres,
        trendingTags,
        activeFilters: {
          query: (query as string) || '',
          genre: (genre as string) || 'all',
          tags: Array.isArray(tags) ? (tags as string[]) : tags ? [tags as string] : [],
          sortBy: (sortBy as 'trending' | 'recent' | 'popular' | 'discussed') || 'trending',
          timeframe: (timeframe as 'all' | 'today' | 'week' | 'month' | 'year') || 'all',
          tab: (tab as 'trending' | 'new' | 'top' | 'following') || 'trending',
        },
      },
      stats,
      recommendations: recommendations.map((post) => ({
        ...post,
        tags: post.tags.map((pt) => pt.tag),
        stats: {
          views: post.viewCount,
          likes: post._count.claps,
          claps: post._count.claps,
          comments: post._count.comments,
          bookmarks: post._count.bookmarks,
          shares: 0,
        },
        author: {
          ...post.author,
          verified: post.author.role === 'ADMIN' || post.author.role === 'MODERATOR',
          isFollowing: false,
        },
      })) as any,
    };

    res.json(response);
  } catch (error) {
    console.error('Error in /api/explore:', error);
    res.status(500).json({ error: 'Failed to fetch explore data' });
  }
});

/**
 * GET /api/genres
 * Get all available genres with counts
 */
router.get('/genres', async (req: Request, res: Response) => {
  try {
    const genreCounts = await prisma.post.groupBy({
      by: ['genre'],
      where: { status: 'PUBLISHED' },
      _count: true,
    });

    const total = await prisma.post.count({ where: { status: 'PUBLISHED' } });

    const genres: GenreFilter[] = [
      {
        value: 'all',
        label: 'All Stories',
        count: total,
        description: 'Explore all published stories',
        icon: 'BookOpen',
        color: 'blue',
      },
      ...genreCounts
        .filter((g) => g.genre)
        .map((g) => ({
          value: g.genre as string,
          label: (g.genre?.charAt(0).toUpperCase() || '') + (g.genre?.slice(1) || ''),
          count: g._count,
          description: `${g.genre} stories`,
          icon: 'BookOpen',
          color: 'purple',
        })),
    ];

    res.json(genres);
  } catch (error) {
    console.error('Error in /api/genres:', error);
    res.status(500).json({ error: 'Failed to fetch genres' });
  }
});

/**
 * GET /api/trending-tags
 * Get trending tags
 */
router.get('/trending-tags', async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string || '10', 10);

    const trendingTagsData = await prisma.tag.findMany({
      where: {
        trending: true,
        postCount: {
          gt: 0,
        },
      },
      orderBy: {
        growthRate: 'desc',
      },
      take: limit,
      select: {
        id: true,
        name: true,
        slug: true,
        color: true,
        postCount: true,
        // growthRate: true, // TODO: Add when field exists
        // trending: true, // TODO: Add when field exists
      },
    });

    const trendingTags: TrendingTag[] = trendingTagsData.map((tag) => ({
      id: tag.id,
      name: tag.name,
      slug: tag.slug,
      count: tag.postCount,
      growth: 0, // tag.growthRate, // TODO: Use actual growth
      trending: true, // tag.trending, // TODO: Use actual trending status
      posts: tag.postCount,
      color: tag.color || '#6366f1',
    }));

    res.json(trendingTags);
  } catch (error) {
    console.error('Error in /api/trending-tags:', error);
    res.status(500).json({ error: 'Failed to fetch trending tags' });
  }
});

/**
 * GET /api/stats
 * Get platform statistics
 */
router.get('/stats', async (req: Request, res: Response) => {
  try {
    const [activeStories, activeWriters, totalReads, totalClaps] = await Promise.all([
      prisma.post.count({ where: { status: 'PUBLISHED' } }),
      prisma.user.count({ where: { isActive: true } }),
      prisma.post.aggregate({ _sum: { viewCount: true } }),
      prisma.clap.count(),
    ]);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [storiesPublishedToday, newWritersThisWeek] = await Promise.all([
      prisma.post.count({
        where: {
          status: 'PUBLISHED',
          publishedAt: {
            gte: today,
          },
        },
      }),
      prisma.user.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          },
        },
      }),
    ]);

    const stats: ExploreStats = {
      activeStories,
      activeWriters,
      totalReads: totalReads._sum.viewCount || 0,
      totalClaps,
      storiesPublishedToday,
      newWritersThisWeek,
    };

    res.json(stats);
  } catch (error) {
    console.error('Error in /api/stats:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

export default router;
