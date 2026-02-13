import { RequestHandler } from "express";
import prisma from "../lib/prisma";
import { socketHelpers } from "../lib/socket";

/**
 * POST /api/posts/:postId/clap
 * Add claps to a post (can clap multiple times, max 50)
 */
export const clapPost: RequestHandler = async (req, res) => {
  try {
    const { userId } = req.auth;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { postId } = req.params;
    const { count = 1 } = req.body; // Number of claps to add

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const post = await prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }

    // Find existing clap or create new one
    const existingClap = await prisma.clap.findUnique({
      where: {
        postId_userId: {
          postId,
          userId: user.id,
        },
      },
    });

    let clap;
    if (existingClap) {
      // Update existing clap (max 50 total)
      const newCount = Math.min(existingClap.count + count, 50);
      clap = await prisma.clap.update({
        where: { id: existingClap.id },
        data: { count: newCount },
      });
    } else {
      // Create new clap
      clap = await prisma.clap.create({
        data: {
          postId,
          userId: user.id,
          count: Math.min(count, 50),
        },
      });

      // Create notification for post author
      if (post.authorId !== user.id) {
        const notification = await prisma.notification.create({
          data: {
            type: "CLAP",
            title: "New clap on your post",
            message: `${user.name || user.username} clapped for "${post.title}"`,
            link: `/posts/${post.slug}`,
            recipientId: post.authorId,
            metadata: {
              postId: post.id,
              userId: user.id,
              clapCount: clap.count,
            },
          },
        });

        // Emit real-time notification via Socket.io
        socketHelpers.emitNotification(post.authorId, {
          id: notification.id,
          type: "CLAP",
          message: notification.message,
          actorId: user.id,
          actorName: user.username,
          actorAvatar: user.avatar || undefined,
          postId: post.id,
          postTitle: post.title,
          createdAt: notification.createdAt,
        });
      }
    }

    // Get total claps for the post
    const totalClaps = await prisma.clap.aggregate({
      where: { postId },
      _sum: { count: true },
    });

    res.json({
      clap,
      totalClaps: totalClaps._sum.count || 0,
    });
  } catch (error) {
    console.error("Error clapping post:", error);
    res.status(500).json({ error: "Failed to clap post" });
  }
};

/**
 * POST /api/posts/:postId/comments
 * Add a comment to a post
 */
export const createComment: RequestHandler = async (req, res) => {
  try {
    const { userId } = req.auth;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { postId } = req.params;
    const { content, parentId } = req.body;

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const post = await prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }

    const comment = await prisma.comment.create({
      data: {
        content,
        postId,
        authorId: user.id,
        parentId: parentId || null,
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

    // Create notification for post author
    if (post.authorId !== user.id) {
      const notification = await prisma.notification.create({
        data: {
          type: parentId ? "REPLY" : "COMMENT",
          title: parentId ? "New reply on your comment" : "New comment on your post",
          message: `${user.name || user.username} commented: "${content.slice(0, 50)}..."`,
          link: `/posts/${post.slug}#comment-${comment.id}`,
          recipientId: post.authorId,
          metadata: {
            postId: post.id,
            commentId: comment.id,
            userId: user.id,
          },
        },
      });

      // Emit real-time notification via Socket.io
      socketHelpers.emitNotification(post.authorId, {
        id: notification.id,
        type: "COMMENT",
        message: notification.message,
        actorId: user.id,
        actorName: user.username,
        actorAvatar: user.avatar || undefined,
        postId: post.id,
        postTitle: post.title,
        createdAt: notification.createdAt,
      });
    }

    // If it's a reply, notify the parent comment author
    if (parentId) {
      const parentComment = await prisma.comment.findUnique({
        where: { id: parentId },
      });

      if (parentComment && parentComment.authorId !== user.id) {
        const notification = await prisma.notification.create({
          data: {
            type: "REPLY",
            title: "New reply to your comment",
            message: `${user.name || user.username} replied: "${content.slice(0, 50)}..."`,
            link: `/posts/${post.slug}#comment-${comment.id}`,
            recipientId: parentComment.authorId,
            metadata: {
              postId: post.id,
              commentId: comment.id,
              parentCommentId: parentId,
              userId: user.id,
            },
          },
        });

        // Emit real-time notification for reply
        socketHelpers.emitNotification(parentComment.authorId, {
          id: notification.id,
          type: "COMMENT",
          message: notification.message,
          actorId: user.id,
          actorName: user.username,
          actorAvatar: user.avatar || undefined,
          postId: post.id,
          postTitle: post.title,
          createdAt: notification.createdAt,
        });
      }
    }

    res.status(201).json(comment);
  } catch (error) {
    console.error("Error creating comment:", error);
    res.status(500).json({ error: "Failed to create comment" });
  }
};

/**
 * GET /api/posts/:postId/comments
 * Get all comments for a post
 */
export const getComments: RequestHandler = async (req, res) => {
  try {
    const { postId } = req.params;

    const comments = await prisma.comment.findMany({
      where: {
        postId,
        parentId: null, // Only top-level comments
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
          },
          orderBy: {
            createdAt: "asc",
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.json(comments);
  } catch (error) {
    console.error("Error fetching comments:", error);
    res.status(500).json({ error: "Failed to fetch comments" });
  }
};

/**
 * DELETE /api/comments/:id
 * Delete a comment
 */
export const deleteComment: RequestHandler = async (req, res) => {
  try {
    const { userId } = req.auth;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const comment = await prisma.comment.findUnique({
      where: { id },
    });

    if (!comment) {
      return res.status(404).json({ error: "Comment not found" });
    }

    if (comment.authorId !== user.id) {
      return res.status(403).json({ error: "Not authorized to delete this comment" });
    }

    await prisma.comment.delete({
      where: { id },
    });

    res.json({ message: "Comment deleted successfully" });
  } catch (error) {
    console.error("Error deleting comment:", error);
    res.status(500).json({ error: "Failed to delete comment" });
  }
};

/**
 * POST /api/posts/:postId/bookmark
 * Bookmark a post
 */
export const bookmarkPost: RequestHandler = async (req, res) => {
  try {
    const { userId } = req.auth;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { postId } = req.params;

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const post = await prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }

    // Check if already bookmarked
    const existing = await prisma.bookmark.findUnique({
      where: {
        userId_postId: {
          userId: user.id,
          postId,
        },
      },
    });

    if (existing) {
      // Remove bookmark (toggle)
      await prisma.bookmark.delete({
        where: { id: existing.id },
      });
      return res.json({ bookmarked: false });
    } else {
      // Create bookmark
      await prisma.bookmark.create({
        data: {
          postId,
          userId: user.id,
        },
      });
      return res.json({ bookmarked: true });
    }
  } catch (error) {
    console.error("Error bookmarking post:", error);
    res.status(500).json({ error: "Failed to bookmark post" });
  }
};

/**
 * GET /api/bookmarks
 * Get current user's bookmarked posts
 */
export const getBookmarks: RequestHandler = async (req, res) => {
  try {
    const { userId } = req.auth;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const bookmarks = await prisma.bookmark.findMany({
      where: { userId: user.id },
      include: {
        post: {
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
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.json(bookmarks);
  } catch (error) {
    console.error("Error fetching bookmarks:", error);
    res.status(500).json({ error: "Failed to fetch bookmarks" });
  }
};
