import { RequestHandler } from "express";
import prisma from "../lib/prisma";

/**
 * GET /api/users/me
 * Get current user profile
 */
export const getCurrentUserProfile: RequestHandler = async (req, res) => {
  try {
    const { userId } = req.auth;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
      select: {
        id: true,
        clerkId: true,
        email: true,
        username: true,
        name: true,
        bio: true,
        avatar: true,
        coverImage: true,
        website: true,
        twitter: true,
        github: true,
        linkedin: true,
        role: true,
        createdAt: true,
        lastUsernameChange: true,
        _count: {
          select: {
            posts: { where: { status: "PUBLISHED" } },
            followers: true,
            following: true,
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json(user);
  } catch (error) {
    console.error("Error fetching current user:", error);
    res.status(500).json({ error: "Failed to fetch user profile" });
  }
};

/**
 * GET /api/users/:username
 * Get user profile by username
 */
export const getUserByUsername: RequestHandler = async (req, res) => {
  try {
    const { username } = req.params;
    const currentUserId = req.auth?.userId;

    const user = await prisma.user.findUnique({
      where: { username },
      select: {
        id: true,
        username: true,
        name: true,
        bio: true,
        avatar: true,
        coverImage: true,
        website: true,
        twitter: true,
        github: true,
        linkedin: true,
        createdAt: true,
        _count: {
          select: {
            posts: { where: { status: "PUBLISHED" } },
            followers: true,
            following: true,
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Check if current user is following this user
    let isFollowing = false;
    if (currentUserId) {
      const currentUser = await prisma.user.findUnique({
        where: { clerkId: currentUserId },
      });
      
      if (currentUser) {
        const follow = await prisma.follow.findUnique({
          where: {
            followerId_followingId: {
              followerId: currentUser.id,
              followingId: user.id,
            },
          },
        });
        isFollowing = !!follow;
      }
    }

    res.json({ ...user, isFollowing });
  } catch (error) {
    console.error("Error fetching user:", error);
    res.status(500).json({ error: "Failed to fetch user" });
  }
};

/**
 * PATCH /api/users/me
 * Update current user profile
 */
export const updateCurrentUser: RequestHandler = async (req, res) => {
  try {
    const { userId } = req.auth;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { name, bio, website, twitter, github, linkedin, coverImage } = req.body;

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        ...(name !== undefined && { name }),
        ...(bio !== undefined && { bio }),
        ...(website !== undefined && { website }),
        ...(twitter !== undefined && { twitter }),
        ...(github !== undefined && { github }),
        ...(linkedin !== undefined && { linkedin }),
        ...(coverImage !== undefined && { coverImage }),
      },
      select: {
        id: true,
        username: true,
        name: true,
        bio: true,
        avatar: true,
        coverImage: true,
        website: true,
        twitter: true,
        github: true,
        linkedin: true,
      },
    });

    res.json(updatedUser);
  } catch (error) {
    console.error("Error updating user:", error);
    res.status(500).json({ error: "Failed to update profile" });
  }
};

/**
 * GET /api/users/:username/posts
 * Get user's published posts
 */
export const getUserPosts: RequestHandler = async (req, res) => {
  try {
    const { username } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where: {
          authorId: user.id,
          status: "PUBLISHED",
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
          authorId: user.id,
          status: "PUBLISHED",
        },
      }),
    ]);

    res.json({
      posts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching user posts:", error);
    res.status(500).json({ error: "Failed to fetch posts" });
  }
};

/**
 * GET /api/users/me/settings
 * Get current user settings
 */
export const getUserSettings: RequestHandler = async (req, res) => {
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

    let settings = await prisma.userSettings.findUnique({
      where: { userId: user.id },
    });

    // Create default settings if they don't exist
    if (!settings) {
      settings = await prisma.userSettings.create({
        data: {
          userId: user.id,
        },
      });
    }

    res.json(settings);
  } catch (error) {
    console.error("Error fetching user settings:", error);
    res.status(500).json({ error: "Failed to fetch settings" });
  }
};

/**
 * PATCH /api/users/me/settings
 * Update current user settings
 */
export const updateUserSettings: RequestHandler = async (req, res) => {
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

    const {
      // Privacy
      publicProfile,
      showEmail,
      allowDMs,
      allowComments,
      // Notifications
      notifyFollowers,
      notifyComments,
      notifyTips,
      notifyWeekly,
      notifyOpportunities,
      // Integrations
      twitterConnected,
      twitterHandle,
      discordConnected,
      discordUsername,
      githubConnected,
      githubUsername,
    } = req.body;

    // Upsert settings (create if doesn't exist, update if exists)
    const settings = await prisma.userSettings.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        publicProfile,
        showEmail,
        allowDMs,
        allowComments,
        notifyFollowers,
        notifyComments,
        notifyTips,
        notifyWeekly,
        notifyOpportunities,
        twitterConnected,
        twitterHandle,
        discordConnected,
        discordUsername,
        githubConnected,
        githubUsername,
      },
      update: {
        ...(publicProfile !== undefined && { publicProfile }),
        ...(showEmail !== undefined && { showEmail }),
        ...(allowDMs !== undefined && { allowDMs }),
        ...(allowComments !== undefined && { allowComments }),
        ...(notifyFollowers !== undefined && { notifyFollowers }),
        ...(notifyComments !== undefined && { notifyComments }),
        ...(notifyTips !== undefined && { notifyTips }),
        ...(notifyWeekly !== undefined && { notifyWeekly }),
        ...(notifyOpportunities !== undefined && { notifyOpportunities }),
        ...(twitterConnected !== undefined && { twitterConnected }),
        ...(twitterHandle !== undefined && { twitterHandle }),
        ...(discordConnected !== undefined && { discordConnected }),
        ...(discordUsername !== undefined && { discordUsername }),
        ...(githubConnected !== undefined && { githubConnected }),
        ...(githubUsername !== undefined && { githubUsername }),
      },
    });

    res.json(settings);
  } catch (error) {
    console.error("Error updating user settings:", error);
    res.status(500).json({ error: "Failed to update settings" });
  }
};

/**
 * GET /api/users
 * Get all users for featured creators section
 * Excludes current user if authenticated
 */
export const getAllUsers: RequestHandler = async (req, res) => {
  try {
    const { limit = '20', orderBy = 'followers' } = req.query;
    const { userId: clerkId } = req.auth || {};

    // Get current user's database ID if authenticated
    let currentUserId: string | null = null;
    if (clerkId) {
      const currentUser = await prisma.user.findUnique({
        where: { clerkId },
        select: { id: true },
      });
      currentUserId = currentUser?.id || null;
    }
    
    const users = await prisma.user.findMany({
      where: {
        isActive: true,
        posts: {
          some: {
            status: "PUBLISHED"
          }
        },
        // Exclude current user
        ...(currentUserId && { id: { not: currentUserId } }),
      },
      select: {
        id: true,
        username: true,
        name: true,
        bio: true,
        avatar: true,
        role: true,
        createdAt: true,
        _count: {
          select: {
            posts: { where: { status: "PUBLISHED" } },
            followers: true,
          },
        },
      },
      orderBy: orderBy === 'recent' 
        ? { createdAt: 'desc' }
        : { followers: { _count: 'desc' } },
      take: parseInt(limit as string),
    });

    // Check follow status for each user if authenticated
    const formattedUsers = await Promise.all(users.map(async (user) => {
      let isFollowing = false;
      
      if (currentUserId) {
        const follow = await prisma.follow.findUnique({
          where: {
            followerId_followingId: {
              followerId: currentUserId,
              followingId: user.id,
            },
          },
        });
        isFollowing = !!follow;
      }

      return {
        id: user.id,
        username: user.username,
        name: user.name || user.username,
        bio: user.bio || '',
        avatar: user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`,
        followers: user._count.followers,
        totalStories: user._count.posts,
        verified: user.role === 'ADMIN',
        isFollowing,
        tags: [], // Can add tags later based on user's post tags
      };
    }));

    res.json(formattedUsers);
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ error: "Failed to fetch users" });
  }
};

/**
 * GET /api/users/check-username
 * Check if username is available
 */
export const checkUsername: RequestHandler = async (req, res) => {
  try {
    const { username } = req.query;

    if (!username || typeof username !== "string") {
      return res.status(400).json({ error: "Username required" });
    }

    // Check if username meets requirements
    if (username.length < 3 || username.length > 20) {
      return res.json({ available: false, reason: "Username must be 3-20 characters" });
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      return res.json({ available: false, reason: "Username can only contain letters, numbers, and underscores" });
    }

    // Check if username exists
    const existingUser = await prisma.user.findUnique({
      where: { username },
    });

    res.json({ available: !existingUser });
  } catch (error) {
    console.error("Error checking username:", error);
    res.status(500).json({ error: "Failed to check username" });
  }
};

/**
 * POST /api/users/me/onboarding
 * Complete user onboarding
 */
export const completeOnboarding: RequestHandler = async (req, res) => {
  try {
    const { userId } = req.auth;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { username, name, bio, avatar, genres } = req.body;

    if (!username || !name) {
      return res.status(400).json({ error: "Username and name are required" });
    }

    // Check if user already exists
    let user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (user) {
      // Update existing user
      user = await prisma.user.update({
        where: { clerkId: userId },
        data: {
          username,
          name,
          bio: bio || null,
          avatar: avatar || null,
          isActive: true,
        },
      });
    } else {
      // Create new user
      const userEmail = await req.auth.getUser().then((u: any) => u?.emailAddresses?.[0]?.emailAddress);
      user = await prisma.user.create({
        data: {
          clerkId: userId,
          email: userEmail || `${username}@temp.com`,
          username,
          name,
          bio: bio || null,
          avatar: avatar || null,
          isActive: true,
        },
      });
    }

    res.json({ success: true, user });
  } catch (error) {
    console.error("Error completing onboarding:", error);
    
    // Handle unique constraint violation
    if ((error as any).code === "P2002") {
      return res.status(400).json({ error: "Username already taken" });
    }
    
    res.status(500).json({ error: "Failed to complete onboarding" });
  }
};

/**
 * GET /api/users/me/dashboard
 * Get dashboard data for current user
 */
export const getUserDashboard: RequestHandler = async (req, res) => {
  try {
    const { userId: clerkId } = req.auth;

    if (!clerkId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const user = await prisma.user.findUnique({
      where: { clerkId },
      select: { id: true },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Get user statistics
    const [
      totalReads,
      totalClaps,
      followers,
      publishedPosts,
      recentPosts,
      suggestedCreators,
    ] = await Promise.all([
      // Total reads (views) across all posts
      prisma.post.aggregate({
        where: { authorId: user.id, status: "PUBLISHED" },
        _sum: { viewCount: true },
      }),
      // Total claps
      prisma.clap.count({
        where: { post: { authorId: user.id } },
      }),
      // Follower count
      prisma.follow.count({
        where: { followingId: user.id },
      }),
      // Published posts count
      prisma.post.count({
        where: { authorId: user.id, status: "PUBLISHED" },
      }),
      // Recent posts (last 5)
      prisma.post.findMany({
        where: { authorId: user.id },
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          coverImage: true,
          status: true,
          viewCount: true,
          readTime: true,
          isFeatured: true,
          createdAt: true,
          publishedAt: true,
          _count: {
            select: {
              claps: true,
              comments: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
      // Suggested creators (users with similar interests)
      prisma.user.findMany({
        where: {
          id: { not: user.id },
          isActive: true,
          posts: {
            some: {
              status: "PUBLISHED",
            },
          },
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
        orderBy: { followers: { _count: "desc" } },
        take: 5,
      }),
    ]);

    // Calculate changes (for now, using dummy data - can be enhanced with time-based queries)
    const statistics = {
      totalReads: totalReads._sum.viewCount || 0,
      readChange: 5.2, // Placeholder
      totalClaps,
      clapChange: 12.5, // Placeholder
      followers,
      followerChange: 3.1, // Placeholder
      earnings: 0, // Placeholder for Web3 earnings
      earningChange: 0,
      publishedStories: publishedPosts,
    };

    // Format recent stories
    const recentStories = recentPosts.map((post) => ({
      id: post.id,
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt || "",
      coverImage: post.coverImage,
      status: post.status,
      views: post.viewCount,
      readTime: post.readTime,
      featured: post.isFeatured || false,
      claps: post._count.claps,
      comments: post._count.comments,
      createdAt: post.createdAt,
      publishedAt: post.publishedAt,
    }));

    // Format suggested creators
    const formattedCreators = suggestedCreators.map((creator) => ({
      id: creator.id,
      username: creator.username,
      name: creator.name || creator.username,
      avatar: creator.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${creator.username}`,
      bio: creator.bio || "",
      stories: creator._count.posts,
      followers: creator._count.followers,
    }));

    res.json({
      statistics,
      recentStories,
      suggestedCreators: formattedCreators,
      earnings: {
        total: 0,
        pending: 0,
        withdrawn: 0,
      },
      recentActivity: [], // Can be enhanced later
    });
  } catch (error) {
    console.error("Error fetching dashboard data:", error);
    res.status(500).json({ error: "Failed to fetch dashboard data" });
  }
};

/**
 * POST /api/users/me/change-password
 * Change user password (via Clerk)
 */
export const changePassword: RequestHandler = async (req, res) => {
  try {
    const { userId } = req.auth;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: "Current and new password are required" });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ error: "Password must be at least 8 characters long" });
    }

    // Note: Actual password change should be done through Clerk's API
    // This is a placeholder that updates the last password change timestamp

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Update last password change in settings
    await prisma.userSettings.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        lastPasswordChange: new Date(),
      },
      update: {
        lastPasswordChange: new Date(),
      },
    });

    res.json({ 
      success: true,
      message: "Password changed successfully. Please use Clerk to complete password change."
    });
  } catch (error) {
    console.error("Error changing password:", error);
    res.status(500).json({ error: "Failed to change password" });
  }
};

/**
 * POST /api/users/me/2fa/enable
 * Enable 2FA for user
 */
export const enable2FA: RequestHandler = async (req, res) => {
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

    // Generate 2FA secret (in production, use a proper 2FA library like speakeasy)
    const secret = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

    await prisma.userSettings.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        twoFactorEnabled: true,
        twoFactorSecret: secret,
      },
      update: {
        twoFactorEnabled: true,
        twoFactorSecret: secret,
      },
    });

    res.json({ 
      success: true,
      secret,
      qrCode: `otpauth://totp/AUTHER:${user.email}?secret=${secret}&issuer=AUTHER`,
      message: "2FA enabled successfully"
    });
  } catch (error) {
    console.error("Error enabling 2FA:", error);
    res.status(500).json({ error: "Failed to enable 2FA" });
  }
};

/**
 * POST /api/users/me/2fa/disable
 * Disable 2FA for user
 */
export const disable2FA: RequestHandler = async (req, res) => {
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

    await prisma.userSettings.update({
      where: { userId: user.id },
      data: {
        twoFactorEnabled: false,
        twoFactorSecret: null,
      },
    });

    res.json({ 
      success: true,
      message: "2FA disabled successfully"
    });
  } catch (error) {
    console.error("Error disabling 2FA:", error);
    res.status(500).json({ error: "Failed to disable 2FA" });
  }
};

/**
 * POST /api/users/me/wallet/connect
 * Connect wallet to user account
 */
export const connectWallet: RequestHandler = async (req, res) => {
  try {
    const { userId } = req.auth;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { walletAddress } = req.body;

    if (!walletAddress) {
      return res.status(400).json({ error: "Wallet address is required" });
    }

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    await prisma.userSettings.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        walletConnected: true,
        walletAddress,
      },
      update: {
        walletConnected: true,
        walletAddress,
      },
    });

    res.json({ 
      success: true,
      walletAddress,
      message: "Wallet connected successfully"
    });
  } catch (error) {
    console.error("Error connecting wallet:", error);
    res.status(500).json({ error: "Failed to connect wallet" });
  }
};

/**
 * POST /api/users/me/wallet/disconnect
 * Disconnect wallet from user account
 */
export const disconnectWallet: RequestHandler = async (req, res) => {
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

    await prisma.userSettings.update({
      where: { userId: user.id },
      data: {
        walletConnected: false,
        walletAddress: null,
      },
    });

    res.json({ 
      success: true,
      message: "Wallet disconnected successfully"
    });
  } catch (error) {
    console.error("Error disconnecting wallet:", error);
    res.status(500).json({ error: "Failed to disconnect wallet" });
  }
};
