import { RequestHandler } from "express";
import prisma from "../lib/prisma";
import { socketHelpers } from "../lib/socket";

/**
 * POST /api/users/:username/follow
 * Follow a user
 */
export const followUser: RequestHandler = async (req, res) => {
  try {
    const { userId } = req.auth;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { username } = req.params;

    const currentUser = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!currentUser) {
      return res.status(404).json({ error: "User not found" });
    }

    const targetUser = await prisma.user.findUnique({
      where: { username },
    });

    if (!targetUser) {
      return res.status(404).json({ error: "User not found" });
    }

    if (currentUser.id === targetUser.id) {
      return res.status(400).json({ error: "Cannot follow yourself" });
    }

    // Check if already following
    const existing = await prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: currentUser.id,
          followingId: targetUser.id,
        },
      },
    });

    if (existing) {
      // Unfollow (toggle)
      await prisma.follow.delete({
        where: { id: existing.id },
      });
      return res.json({ following: false });
    } else {
      // Follow
      await prisma.follow.create({
        data: {
          followerId: currentUser.id,
          followingId: targetUser.id,
        },
      });

      // Create notification
      const notification = await prisma.notification.create({
        data: {
          type: "FOLLOW",
          title: "New follower",
          message: `${currentUser.name || currentUser.username} started following you`,
          link: `/@${currentUser.username}`,
          recipientId: targetUser.id,
          metadata: {
            userId: currentUser.id,
          },
        },
      });

      // Emit real-time notification via Socket.io
      socketHelpers.emitNotification(targetUser.id, {
        id: notification.id,
        type: "FOLLOW",
        message: notification.message,
        actorId: currentUser.id,
        actorName: currentUser.username,
        actorAvatar: currentUser.avatar || undefined,
        createdAt: notification.createdAt,
      });

      return res.json({ following: true });
    }
  } catch (error) {
    console.error("Error following user:", error);
    res.status(500).json({ error: "Failed to follow user" });
  }
};

/**
 * GET /api/users/:username/followers
 * Get user's followers
 */
export const getFollowers: RequestHandler = async (req, res) => {
  try {
    const { username } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const [followers, total] = await Promise.all([
      prisma.follow.findMany({
        where: { followingId: user.id },
        include: {
          follower: {
            select: {
              id: true,
              username: true,
              name: true,
              avatar: true,
              bio: true,
              _count: {
                select: {
                  followers: true,
                  posts: { where: { status: "PUBLISHED" } },
                },
              },
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        skip,
        take: limit,
      }),
      prisma.follow.count({
        where: { followingId: user.id },
      }),
    ]);

    res.json({
      followers: followers.map((f) => f.follower),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching followers:", error);
    res.status(500).json({ error: "Failed to fetch followers" });
  }
};

/**
 * GET /api/users/:username/following
 * Get users that this user follows
 */
export const getFollowing: RequestHandler = async (req, res) => {
  try {
    const { username } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const [following, total] = await Promise.all([
      prisma.follow.findMany({
        where: { followerId: user.id },
        include: {
          following: {
            select: {
              id: true,
              username: true,
              name: true,
              avatar: true,
              bio: true,
              _count: {
                select: {
                  followers: true,
                  posts: { where: { status: "PUBLISHED" } },
                },
              },
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        skip,
        take: limit,
      }),
      prisma.follow.count({
        where: { followerId: user.id },
      }),
    ]);

    res.json({
      following: following.map((f) => f.following),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching following:", error);
    res.status(500).json({ error: "Failed to fetch following" });
  }
};

/**
 * POST /api/users/:username/block
 * Block a user
 */
export const blockUser: RequestHandler = async (req, res) => {
  try {
    const { userId } = req.auth;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { username } = req.params;

    const currentUser = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!currentUser) {
      return res.status(404).json({ error: "User not found" });
    }

    const targetUser = await prisma.user.findUnique({
      where: { username },
    });

    if (!targetUser) {
      return res.status(404).json({ error: "User not found" });
    }

    if (currentUser.id === targetUser.id) {
      return res.status(400).json({ error: "Cannot block yourself" });
    }

    // Check if already blocked
    const existing = await prisma.block.findUnique({
      where: {
        blockerId_blockedId: {
          blockerId: currentUser.id,
          blockedId: targetUser.id,
        },
      },
    });

    if (existing) {
      // Unblock (toggle)
      await prisma.block.delete({
        where: { id: existing.id },
      });
      return res.json({ blocked: false });
    } else {
      // Block user
      await prisma.block.create({
        data: {
          blockerId: currentUser.id,
          blockedId: targetUser.id,
        },
      });

      // Remove any existing follow relationships
      await prisma.follow.deleteMany({
        where: {
          OR: [
            {
              followerId: currentUser.id,
              followingId: targetUser.id,
            },
            {
              followerId: targetUser.id,
              followingId: currentUser.id,
            },
          ],
        },
      });

      return res.json({ blocked: true });
    }
  } catch (error) {
    console.error("Error blocking user:", error);
    res.status(500).json({ error: "Failed to block user" });
  }
};

/**
 * GET /api/users/me/blocked
 * Get list of blocked users
 */
export const getBlockedUsers: RequestHandler = async (req, res) => {
  try {
    const { userId } = req.auth;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const currentUser = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!currentUser) {
      return res.status(404).json({ error: "User not found" });
    }

    const blocked = await prisma.block.findMany({
      where: { blockerId: currentUser.id },
      include: {
        blocked: {
          select: {
            id: true,
            username: true,
            name: true,
            avatar: true,
            bio: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.json(blocked.map((b) => b.blocked));
  } catch (error) {
    console.error("Error fetching blocked users:", error);
    res.status(500).json({ error: "Failed to fetch blocked users" });
  }
};

/**
 * GET /api/feed
 * Get personalized feed based on followed users
 */
export const getPersonalizedFeed: RequestHandler = async (req, res) => {
  try {
    const { userId } = req.auth;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const currentUser = await prisma.user.findUnique({
      where: { clerkId: userId },
      include: {
        following: {
          select: {
            followingId: true,
          },
        },
      },
    });

    if (!currentUser) {
      return res.status(404).json({ error: "User not found" });
    }

    const followingIds = currentUser.following.map((f) => f.followingId);

    // If not following anyone, return trending posts
    const where = followingIds.length > 0
      ? {
          status: "PUBLISHED" as const,
          authorId: { in: followingIds },
        }
      : {
          status: "PUBLISHED" as const,
        };

    const [posts, total] = await Promise.all([
      prisma.post.findMany({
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
      prisma.post.count({ where }),
    ]);

    // Calculate total claps for each post
    const postsWithClaps = await Promise.all(
      posts.map(async (post) => {
        const clapsSum = await prisma.clap.aggregate({
          where: { postId: post.id },
          _sum: { count: true },
        });
        return {
          ...post,
          totalClaps: clapsSum._sum.count || 0,
        };
      })
    );

    res.json({
      posts: postsWithClaps,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching feed:", error);
    res.status(500).json({ error: "Failed to fetch feed" });
  }
};
