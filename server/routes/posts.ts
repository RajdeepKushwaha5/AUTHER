import { RequestHandler } from "express";
import prisma from "../lib/prisma";
import { socketHelpers } from "../lib/socket";

/**
 * POST /api/posts
 * Create a new post (draft or published)
 */
export const createPost: RequestHandler = async (req, res) => {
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

    const { title, content, excerpt, coverImage, tags, status = "DRAFT" } = req.body;

    // Generate slug from title
    const baseSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    
    // Ensure unique slug
    let slug = baseSlug;
    let counter = 1;
    while (await prisma.post.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    // Calculate read time (200 words per minute)
    const wordCount = content.split(/\s+/).length;
    const readTime = Math.ceil(wordCount / 200);

    const post = await prisma.post.create({
      data: {
        title,
        slug,
        content,
        excerpt,
        coverImage,
        status,
        authorId: user.id,
        readTime,
        publishedAt: status === "PUBLISHED" ? new Date() : null,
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

    // Handle tags if provided
    if (tags && Array.isArray(tags) && tags.length > 0) {
      for (const tagName of tags) {
        const tagSlug = tagName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        
        // Find or create tag
        let tag = await prisma.tag.findUnique({ where: { slug: tagSlug } });
        if (!tag) {
          tag = await prisma.tag.create({
            data: {
              name: tagName,
              slug: tagSlug,
            },
          });
        }

        // Create post-tag relationship
        await prisma.postTag.create({
          data: {
            postId: post.id,
            tagId: tag.id,
          },
        });

        // Update tag post count
        await prisma.tag.update({
          where: { id: tag.id },
          data: { postCount: { increment: 1 } },
        });
      }
    }

    // Emit real-time event if post is published
    if (status === "PUBLISHED") {
      socketHelpers.emitNewPost({
        id: post.id,
        title: post.title,
        authorId: user.id,
        authorUsername: user.username,
        authorAvatar: user.avatar || undefined,
        createdAt: post.createdAt,
      });
    }

    res.status(201).json(post);
  } catch (error) {
    console.error("❌ Error creating post:", error);
    console.error("Error stack:", error instanceof Error ? error.stack : 'No stack trace');
    res.status(500).json({ 
      error: "Failed to create post",
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * GET /api/posts
 * Get all published posts (feed)
 */
export const getPosts: RequestHandler = async (req, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;
    const tag = req.query.tag as string;
    const search = req.query.search as string;

    const where: any = {
      status: "PUBLISHED",
    };

    if (tag) {
      where.tags = {
        some: {
          tag: {
            slug: tag,
          },
        },
      };
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { excerpt: { contains: search, mode: "insensitive" } },
        { content: { contains: search, mode: "insensitive" } },
      ];
    }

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
    console.error("Error fetching posts:", error);
    res.status(500).json({ error: "Failed to fetch posts" });
  }
};

/**
 * GET /api/posts/:slug
 * Get a single post by slug
 */
export const getPostBySlug: RequestHandler = async (req, res) => {
  try {
    const { slug } = req.params;
    
    // Handle both old and new Clerk middleware patterns
    let currentUserId: string | undefined;
    try {
      currentUserId = req.auth?.userId;
    } catch (error) {
      // Auth is optional for viewing posts
      currentUserId = undefined;
    }

    const post = await prisma.post.findUnique({
      where: { slug },
      include: {
        author: {
          select: {
            id: true,
            clerkId: true,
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

    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }

    // Increment view count
    await prisma.post.update({
      where: { id: post.id },
      data: { viewCount: { increment: 1 } },
    });

    // Calculate total claps
    const clapsSum = await prisma.clap.aggregate({
      where: { postId: post.id },
      _sum: { count: true },
    });

    // Check if current user has clapped, bookmarked
    let userClaps = 0;
    let isBookmarked = false;

    if (currentUserId) {
      const currentUser = await prisma.user.findUnique({
        where: { clerkId: currentUserId },
      });

      if (currentUser) {
        const clap = await prisma.clap.findUnique({
          where: {
            postId_userId: {
              postId: post.id,
              userId: currentUser.id,
            },
          },
        });
        userClaps = clap?.count || 0;

        const bookmark = await prisma.bookmark.findUnique({
          where: {
            userId_postId: {
              userId: currentUser.id,
              postId: post.id,
            },
          },
        });
        isBookmarked = !!bookmark;
      }
    }

    res.json({
      ...post,
      totalClaps: clapsSum._sum.count || 0,
      userClaps,
      isBookmarked,
      viewCount: post.viewCount + 1,
    });
  } catch (error) {
    console.error("❌ Error fetching post by slug:", error);
    console.error("Error details:", {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
    });
    res.status(500).json({ 
      error: "Failed to fetch post",
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * PATCH /api/posts/:id
 * Update a post
 */
export const updatePost: RequestHandler = async (req, res) => {
  try {
    const { userId } = req.auth;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { id } = req.params;
    const { title, content, excerpt, coverImage, tags, status } = req.body;

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const post = await prisma.post.findUnique({
      where: { id },
    });

    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }

    if (post.authorId !== user.id) {
      return res.status(403).json({ error: "Not authorized to update this post" });
    }

    // Calculate read time if content is being updated
    let readTime = post.readTime;
    if (content) {
      const wordCount = content.split(/\s+/).length;
      readTime = Math.ceil(wordCount / 200);
    }

    const updatedPost = await prisma.post.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(content !== undefined && { content, readTime }),
        ...(excerpt !== undefined && { excerpt }),
        ...(coverImage !== undefined && { coverImage }),
        ...(status !== undefined && {
          status,
          publishedAt: status === "PUBLISHED" && !post.publishedAt ? new Date() : post.publishedAt,
        }),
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
      },
    });

    // Handle tag updates if provided
    if (tags && Array.isArray(tags)) {
      // Remove existing tags
      await prisma.postTag.deleteMany({
        where: { postId: id },
      });

      // Add new tags
      for (const tagName of tags) {
        const tagSlug = tagName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        
        let tag = await prisma.tag.findUnique({ where: { slug: tagSlug } });
        if (!tag) {
          tag = await prisma.tag.create({
            data: {
              name: tagName,
              slug: tagSlug,
            },
          });
        }

        await prisma.postTag.create({
          data: {
            postId: id,
            tagId: tag.id,
          },
        });
      }
    }

    res.json(updatedPost);
  } catch (error) {
    console.error("Error updating post:", error);
    res.status(500).json({ error: "Failed to update post" });
  }
};

/**
 * DELETE /api/posts/:id
 * Delete a post
 */
export const deletePost: RequestHandler = async (req, res) => {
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

    const post = await prisma.post.findUnique({
      where: { id },
    });

    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }

    if (post.authorId !== user.id) {
      return res.status(403).json({ error: "Not authorized to delete this post" });
    }

    await prisma.post.delete({
      where: { id },
    });

    res.json({ message: "Post deleted successfully" });
  } catch (error) {
    console.error("Error deleting post:", error);
    res.status(500).json({ error: "Failed to delete post" });
  }
};

/**
 * GET /api/posts/me/drafts
 * Get current user's draft posts
 */
export const getMyDrafts: RequestHandler = async (req, res) => {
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

    const drafts = await prisma.post.findMany({
      where: {
        authorId: user.id,
        status: "DRAFT",
      },
      include: {
        tags: {
          include: {
            tag: true,
          },
        },
      },
      orderBy: {
        updatedAt: "desc",
      },
    });

    res.json(drafts);
  } catch (error) {
    console.error("Error fetching drafts:", error);
    res.status(500).json({ error: "Failed to fetch drafts" });
  }
};
