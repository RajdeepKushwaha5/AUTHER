import { RequestHandler } from "express";
import prisma from "../lib/prisma";

/**
 * PATCH /api/users/me/username
 * Update current user's username with 14-day cooldown
 */
export const updateUsername: RequestHandler = async (req, res) => {
  try {
    const { userId } = req.auth;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { username } = req.body;

    if (!username || typeof username !== "string") {
      return res.status(400).json({ error: "Username is required" });
    }

    // Validate username format (alphanumeric and underscores only)
    const usernameRegex = /^[a-z0-9_]{3,20}$/;
    if (!usernameRegex.test(username)) {
      return res.status(400).json({
        error: "Invalid username format",
        message: "Username must be 3-20 characters long and contain only lowercase letters, numbers, and underscores",
      });
    }

    // Get current user
    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
      select: {
        id: true,
        username: true,
        lastUsernameChange: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Check if username is the same
    if (user.username === username) {
      return res.json({ message: "Username unchanged", username: user.username });
    }

    // Check username change cooldown (14 days)
    if (user.lastUsernameChange) {
      const daysSinceChange = Math.floor(
        (Date.now() - new Date(user.lastUsernameChange).getTime()) / (1000 * 60 * 60 * 24)
      );

      if (daysSinceChange < 14) {
        const daysRemaining = 14 - daysSinceChange;
        return res.status(429).json({
          error: "Username change cooldown active",
          message: `You can change your username again in ${daysRemaining} day${daysRemaining === 1 ? "" : "s"}`,
          daysRemaining,
        });
      }
    }

    // Check if username is already taken
    const existingUser = await prisma.user.findUnique({
      where: { username },
    });

    if (existingUser) {
      return res.status(409).json({
        error: "Username already taken",
        message: "This username is already in use. Please choose another one.",
      });
    }

    // Update username and set lastUsernameChange
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        username,
        lastUsernameChange: new Date(),
      },
      select: {
        id: true,
        username: true,
        name: true,
        lastUsernameChange: true,
      },
    });

    res.json({
      message: "Username updated successfully",
      username: updatedUser.username,
      lastUsernameChange: updatedUser.lastUsernameChange,
    });
  } catch (error) {
    console.error("Error updating username:", error);
    res.status(500).json({ error: "Failed to update username" });
  }
};
