import { RequestHandler } from "express";
import prisma from "../lib/prisma";

/**
 * GET /api/tags
 * Get all tags with post counts
 */
export const getTags: RequestHandler = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 50;
    const sortBy = (req.query.sortBy as string) || "popular"; // popular, recent, alphabetical

    let orderBy: any = { postCount: "desc" };

    if (sortBy === "recent") {
      orderBy = { createdAt: "desc" };
    } else if (sortBy === "alphabetical") {
      orderBy = { name: "asc" };
    }

    const tags = await prisma.tag.findMany({
      where: {
        postCount: {
          gt: 0,
        },
      },
      orderBy,
      take: limit,
    });

    res.json(tags);
  } catch (error) {
    console.error("Error fetching tags:", error);
    res.status(500).json({ error: "Failed to fetch tags" });
  }
};

/**
 * GET /api/tags/:slug
 * Get a single tag with its posts
 */
export const getTagBySlug: RequestHandler = async (req, res) => {
  try {
    const { slug } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const tag = await prisma.tag.findUnique({
      where: { slug },
    });

    if (!tag) {
      return res.status(404).json({ error: "Tag not found" });
    }

    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where: {
          status: "PUBLISHED",
          tags: {
            some: {
              tagId: tag.id,
            },
          },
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
        orderBy: {
          publishedAt: "desc",
        },
        skip,
        take: limit,
      }),
      prisma.post.count({
        where: {
          status: "PUBLISHED",
          tags: {
            some: {
              tagId: tag.id,
            },
          },
        },
      }),
    ]);

    res.json({
      tag,
      posts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching tag:", error);
    res.status(500).json({ error: "Failed to fetch tag" });
  }
};

/**
 * GET /api/search
 * Global search for posts, users, and tags
 */
export const search: RequestHandler = async (req, res) => {
  try {
    const query = req.query.q as string;
    const type = (req.query.type as string) || "all"; // all, posts, users, tags
    const limit = parseInt(req.query.limit as string) || 10;

    if (!query || query.trim().length < 2) {
      return res.status(400).json({ error: "Search query must be at least 2 characters" });
    }

    const results: any = {
      posts: [],
      users: [],
      tags: [],
    };

    // Search posts
    if (type === "all" || type === "posts") {
      results.posts = await prisma.post.findMany({
        where: {
          status: "PUBLISHED",
          OR: [
            { title: { contains: query, mode: "insensitive" } },
            { excerpt: { contains: query, mode: "insensitive" } },
            { content: { contains: query, mode: "insensitive" } },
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
          tags: {
            include: {
              tag: true,
            },
          },
          _count: {
            select: {
              claps: true,
              comments: true,
            },
          },
        },
        orderBy: {
          publishedAt: "desc",
        },
        take: limit,
      });
    }

    // Search users
    if (type === "all" || type === "users") {
      results.users = await prisma.user.findMany({
        where: {
          isActive: true,
          OR: [
            { username: { contains: query, mode: "insensitive" } },
            { name: { contains: query, mode: "insensitive" } },
            { bio: { contains: query, mode: "insensitive" } },
          ],
        },
        select: {
          id: true,
          username: true,
          name: true,
          avatar: true,
          bio: true,
          _count: {
            select: {
              posts: { where: { status: "PUBLISHED" } },
              followers: true,
            },
          },
        },
        take: limit,
      });
    }

    // Search tags
    if (type === "all" || type === "tags") {
      results.tags = await prisma.tag.findMany({
        where: {
          OR: [
            { name: { contains: query, mode: "insensitive" } },
            { description: { contains: query, mode: "insensitive" } },
          ],
        },
        orderBy: {
          postCount: "desc",
        },
        take: limit,
      });
    }

    res.json(results);
  } catch (error) {
    console.error("Error searching:", error);
    res.status(500).json({ error: "Search failed" });
  }
};

/**
 * GET /api/trending
 * Get trending posts (based on recent engagement)
 */
export const getTrending: RequestHandler = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    const timeframe = (req.query.timeframe as string) || "week"; // day, week, month

    let publishedAfter = new Date();
    if (timeframe === "day") {
      publishedAfter.setDate(publishedAfter.getDate() - 1);
    } else if (timeframe === "week") {
      publishedAfter.setDate(publishedAfter.getDate() - 7);
    } else if (timeframe === "month") {
      publishedAfter.setMonth(publishedAfter.getMonth() - 1);
    }

    const posts = await prisma.post.findMany({
      where: {
        status: "PUBLISHED",
        publishedAt: {
          gte: publishedAfter,
        },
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
      take: limit * 3, // Get more to sort by engagement
    });

    // Calculate engagement score and sort
    const postsWithScore = await Promise.all(
      posts.map(async (post) => {
        const clapsSum = await prisma.clap.aggregate({
          where: { postId: post.id },
          _sum: { count: true },
        });

        // Engagement score: claps * 2 + comments * 3 + views * 0.1
        const score =
          (clapsSum._sum.count || 0) * 2 +
          post._count.comments * 3 +
          post.viewCount * 0.1;

        return {
          ...post,
          totalClaps: clapsSum._sum.count || 0,
          engagementScore: score,
        };
      })
    );

    // Sort by engagement score and limit
    const trending = postsWithScore
      .sort((a, b) => b.engagementScore - a.engagementScore)
      .slice(0, limit);

    res.json(trending);
  } catch (error) {
    console.error("Error fetching trending posts:", error);
    res.status(500).json({ error: "Failed to fetch trending posts" });
  }
};
