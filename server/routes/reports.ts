import { RequestHandler } from "express";
import prisma from "../lib/prisma";

/**
 * POST /api/reports
 * Create a new report
 */
export const createReport: RequestHandler = async (req, res) => {
  try {
    const { userId } = req.auth;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { targetType, targetId, reason, description } = req.body;

    // Validate required fields
    if (!targetType || !targetId || !reason) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Verify target exists
    if (targetType === "POST") {
      const post = await prisma.post.findUnique({ where: { id: targetId } });
      if (!post) {
        return res.status(404).json({ error: "Post not found" });
      }
    } else if (targetType === "COMMENT") {
      const comment = await prisma.comment.findUnique({ where: { id: targetId } });
      if (!comment) {
        return res.status(404).json({ error: "Comment not found" });
      }
    } else if (targetType === "USER") {
      const targetUser = await prisma.user.findUnique({ where: { id: targetId } });
      if (!targetUser) {
        return res.status(404).json({ error: "User not found" });
      }
      if (targetUser.id === user.id) {
        return res.status(400).json({ error: "Cannot report yourself" });
      }
    }

    // Check for duplicate report
    const existingReport = await prisma.report.findFirst({
      where: {
        reporterId: user.id,
        targetType,
        targetId,
        status: { in: ["PENDING", "UNDER_REVIEW"] },
      },
    });

    if (existingReport) {
      return res.status(400).json({ 
        error: "You have already reported this content",
        reportId: existingReport.id,
      });
    }

    // Create report
    const report = await prisma.report.create({
      data: {
        reporterId: user.id,
        targetType,
        targetId,
        reason,
        description: description || null,
      },
      include: {
        reporter: {
          select: {
            id: true,
            username: true,
            name: true,
            avatar: true,
          },
        },
      },
    });

    res.status(201).json(report);
  } catch (error) {
    console.error("Error creating report:", error);
    res.status(500).json({ error: "Failed to create report" });
  }
};

/**
 * GET /api/reports
 * Get all reports (admin/moderator only)
 */
export const getReports: RequestHandler = async (req, res) => {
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

    // Check if user is admin or moderator
    if (user.role !== "ADMIN" && user.role !== "MODERATOR") {
      return res.status(403).json({ error: "Forbidden: Moderator access required" });
    }

    const { status, targetType, page = 1, limit = 20 } = req.query;

    const where: any = {};
    if (status) where.status = status;
    if (targetType) where.targetType = targetType;

    const skip = (Number(page) - 1) * Number(limit);

    const [reports, total] = await Promise.all([
      prisma.report.findMany({
        where,
        include: {
          reporter: {
            select: {
              id: true,
              username: true,
              name: true,
              avatar: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: Number(limit),
      }),
      prisma.report.count({ where }),
    ]);

    res.json({
      data: reports,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    console.error("Error fetching reports:", error);
    res.status(500).json({ error: "Failed to fetch reports" });
  }
};

/**
 * GET /api/reports/:id
 * Get a specific report (admin/moderator only)
 */
export const getReport: RequestHandler = async (req, res) => {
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

    // Check if user is admin or moderator
    if (user.role !== "ADMIN" && user.role !== "MODERATOR") {
      return res.status(403).json({ error: "Forbidden: Moderator access required" });
    }

    const { id } = req.params;

    const report = await prisma.report.findUnique({
      where: { id },
      include: {
        reporter: {
          select: {
            id: true,
            username: true,
            name: true,
            avatar: true,
            email: true,
          },
        },
      },
    });

    if (!report) {
      return res.status(404).json({ error: "Report not found" });
    }

    // Fetch the reported content details
    let targetDetails = null;
    if (report.targetType === "POST") {
      targetDetails = await prisma.post.findUnique({
        where: { id: report.targetId },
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
    } else if (report.targetType === "COMMENT") {
      targetDetails = await prisma.comment.findUnique({
        where: { id: report.targetId },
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
    } else if (report.targetType === "USER") {
      targetDetails = await prisma.user.findUnique({
        where: { id: report.targetId },
        select: {
          id: true,
          username: true,
          name: true,
          avatar: true,
          bio: true,
          createdAt: true,
        },
      });
    }

    res.json({
      ...report,
      targetDetails,
    });
  } catch (error) {
    console.error("Error fetching report:", error);
    res.status(500).json({ error: "Failed to fetch report" });
  }
};

/**
 * PATCH /api/reports/:id
 * Update report status (admin/moderator only)
 */
export const updateReport: RequestHandler = async (req, res) => {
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

    // Check if user is admin or moderator
    if (user.role !== "ADMIN" && user.role !== "MODERATOR") {
      return res.status(403).json({ error: "Forbidden: Moderator access required" });
    }

    const { id } = req.params;
    const { status, notes } = req.body;

    if (!status) {
      return res.status(400).json({ error: "Status is required" });
    }

    const report = await prisma.report.update({
      where: { id },
      data: {
        status,
        notes: notes || undefined,
        reviewedBy: user.id,
        reviewedAt: new Date(),
      },
      include: {
        reporter: {
          select: {
            id: true,
            username: true,
            name: true,
            avatar: true,
          },
        },
      },
    });

    res.json(report);
  } catch (error) {
    console.error("Error updating report:", error);
    res.status(500).json({ error: "Failed to update report" });
  }
};

/**
 * GET /api/reports/my-reports
 * Get current user's reports
 */
export const getMyReports: RequestHandler = async (req, res) => {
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

    const { page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const [reports, total] = await Promise.all([
      prisma.report.findMany({
        where: { reporterId: user.id },
        orderBy: { createdAt: "desc" },
        skip,
        take: Number(limit),
      }),
      prisma.report.count({ where: { reporterId: user.id } }),
    ]);

    res.json({
      data: reports,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    console.error("Error fetching user reports:", error);
    res.status(500).json({ error: "Failed to fetch reports" });
  }
};
