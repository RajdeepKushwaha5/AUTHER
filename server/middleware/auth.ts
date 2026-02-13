import { clerkMiddleware, requireAuth } from '@clerk/express';
import { Request, Response, NextFunction } from 'express';
import prisma from '../lib/prisma';

/**
 * Clerk authentication middleware
 * Validates JWT tokens and adds auth context to request
 */
export const authMiddleware = clerkMiddleware({
  publishableKey: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
  secretKey: process.env.CLERK_SECRET_KEY,
});

/**
 * Require authentication middleware
 * Protects routes that need authenticated users
 */
export const protectRoute = requireAuth({
  publishableKey: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
  secretKey: process.env.CLERK_SECRET_KEY,
});

/**
 * Sync Clerk user to database
 * Creates or updates user in our database when they authenticate
 */
export async function syncUserToDatabase(req: Request, res: Response, next: NextFunction) {
  try {
    const { userId } = req.auth;
    
    if (!userId) {
      return next();
    }

    // Check if user exists in our database
    let user = await prisma.user.findUnique({
      where: { clerkId: userId }
    });

    // If user doesn't exist, create them
    if (!user) {
      // Try to get more info from Clerk
      const { clerkClient } = await import('@clerk/express');
      
      try {
        const clerkUser = await clerkClient.users.getUser(userId);
        
        // Generate username from Clerk data
        const username = clerkUser.username || 
                        clerkUser.emailAddresses[0]?.emailAddress.split('@')[0] ||
                        `user_${userId.slice(0, 8)}`;
        
        const email = clerkUser.emailAddresses[0]?.emailAddress || 
                     `user_${userId.slice(0, 8)}@temp.com`;
        
        user = await prisma.user.create({
          data: {
            clerkId: userId,
            email: email,
            username: username,
            name: `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`.trim() || null,
            avatar: clerkUser.imageUrl || null,
            lastLoginAt: new Date(),
          }
        });
      } catch (clerkError) {
        console.error('Error fetching Clerk user data:', clerkError);
        // Fallback to basic user creation
        user = await prisma.user.create({
          data: {
            clerkId: userId,
            email: `user_${userId.slice(0, 8)}@temp.com`,
            username: `user_${userId.slice(0, 8)}`,
            lastLoginAt: new Date(),
          }
        });
      }
    } else {
      // Update last login time
      await prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() }
      });
    }

    // Attach user to request
    req.user = user;
    next();
  } catch (error) {
    console.error('Error syncing user to database:', error);
    next(error);
  }
}

/**
 * Get current user from database
 * Adds the full user object from our database to the request
 */
export async function getCurrentUser(req: Request, res: Response, next: NextFunction) {
  try {
    const { userId } = req.auth;
    
    if (!userId) {
      return next();
    }

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
      include: {
        _count: {
          select: {
            posts: true,
            followers: true,
            following: true,
          }
        }
      }
    });

    if (user) {
      req.user = user;
    }

    next();
  } catch (error) {
    console.error('Error getting current user:', error);
    next(error);
  }
}

// Extend Express Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}
