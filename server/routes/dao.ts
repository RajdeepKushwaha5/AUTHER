import { RequestHandler } from "express";
import prisma from "../lib/prisma";

const MIN_PROPOSAL_TOKENS = "10000";

const categoryMap: Record<string, string> = {
  FEATURE: "FEATURE",
  POLICY: "POLICY",
  TREASURY: "TREASURY",
  GOVERNANCE: "GOVERNANCE",
  CONTENT_MODERATION: "CONTENT_MODERATION",
  FEATURED_STORY: "FEATURED_STORY",
  GENERAL: "GOVERNANCE",
};

/**
 * POST /api/dao/proposals - Create a governance proposal
 */
export const createProposal: RequestHandler = async (req, res) => {
  try {
    const clerkId = req.auth?.userId;
    if (!clerkId) return res.status(401).json({ error: "Unauthorized" });

    const user = await prisma.user.findUnique({ where: { clerkId } });
    if (!user) return res.status(404).json({ error: "User not found" });

    const { title, description, type, actionData } = req.body;
    if (!title || !description) {
      return res.status(400).json({ error: "Title and description are required" });
    }

    const wallet = await prisma.wallet.findUnique({ where: { userId: user.id } });
    if (!wallet) {
      return res.status(400).json({ error: "Please connect your wallet before creating proposals" });
    }

    const tokenBalance = parseFloat(wallet.authTokenBalance);
    if (tokenBalance < parseFloat(MIN_PROPOSAL_TOKENS)) {
      return res.status(400).json({
        error: `You need at least ${MIN_PROPOSAL_TOKENS} AUTH tokens to create a proposal`,
        required: MIN_PROPOSAL_TOKENS,
        current: wallet.authTokenBalance,
      });
    }

    const votingStartsAt = new Date();
    const votingEndsAt = new Date();
    votingEndsAt.setDate(votingEndsAt.getDate() + 7);

    const category = categoryMap[type?.toUpperCase()] || "GOVERNANCE";

    const proposal = await prisma.dAOProposal.create({
      data: {
        proposerUserId: user.id,
        proposerWallet: wallet.address,
        title,
        description,
        category: category as any,
        executionData: actionData || undefined,
        quorum: MIN_PROPOSAL_TOKENS,
        votingStartsAt,
        votingEndsAt,
      },
    });

    res.json({ success: true, proposal, message: "Proposal created successfully!" });
  } catch (error) {
    console.error("Error creating proposal:", error);
    res.status(500).json({ error: "Failed to create proposal" });
  }
};

/**
 * GET /api/dao/proposals - List governance proposals
 */
export const getProposals: RequestHandler = async (req, res) => {
  try {
    const { status, sort = "recent", limit = "20", offset = "0" } = req.query;

    const where: any = {};
    if (status) where.status = status;

    let orderBy: any = { createdAt: "desc" };
    if (sort === "votes") orderBy = { votesFor: "desc" };
    if (sort === "active") {
      where.status = "ACTIVE";
      orderBy = { votingEndsAt: "asc" };
    }

    const proposals = await prisma.dAOProposal.findMany({
      where,
      orderBy,
      take: parseInt(limit as string),
      skip: parseInt(offset as string),
      include: {
        votes: { take: 5, orderBy: { votingPower: "desc" } },
        _count: { select: { votes: true } },
      },
    });

    const total = await prisma.dAOProposal.count({ where });

    res.json({
      proposals,
      total,
      hasMore: total > parseInt(offset as string) + proposals.length,
    });
  } catch (error) {
    console.error("Error fetching proposals:", error);
    res.status(500).json({ error: "Failed to fetch proposals" });
  }
};

/**
 * GET /api/dao/proposals/:id - Get proposal details
 */
export const getProposalDetails: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;

    const proposal = await prisma.dAOProposal.findUnique({
      where: { id },
      include: {
        votes: { orderBy: { votingPower: "desc" } },
        _count: { select: { votes: true } },
      },
    });

    if (!proposal) return res.status(404).json({ error: "Proposal not found" });

    const totalVotes = parseFloat(proposal.votesFor) + parseFloat(proposal.votesAgainst);
    const quorumProgress = (totalVotes / parseFloat(proposal.quorum)) * 100;
    const passRate = totalVotes > 0 ? (parseFloat(proposal.votesFor) / totalVotes) * 100 : 0;

    res.json({
      proposal,
      stats: {
        totalVotes: totalVotes.toString(),
        quorumProgress: quorumProgress.toFixed(2),
        passRate: passRate.toFixed(2),
        timeRemaining: Math.max(0, Math.floor((proposal.votingEndsAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24))),
      },
    });
  } catch (error) {
    console.error("Error fetching proposal:", error);
    res.status(500).json({ error: "Failed to fetch proposal" });
  }
};

/**
 * POST /api/dao/proposals/:id/vote - Vote on a proposal
 */
export const voteOnProposal: RequestHandler = async (req, res) => {
  try {
    const clerkId = req.auth?.userId;
    if (!clerkId) return res.status(401).json({ error: "Unauthorized" });

    const user = await prisma.user.findUnique({ where: { clerkId } });
    if (!user) return res.status(404).json({ error: "User not found" });

    const { id } = req.params;
    const { support, transactionHash } = req.body;

    if (typeof support !== "boolean") {
      return res.status(400).json({ error: "Vote support (true/false) is required" });
    }
    if (!transactionHash) {
      return res.status(400).json({ error: "Transaction hash is required" });
    }

    const proposal = await prisma.dAOProposal.findUnique({ where: { id } });
    if (!proposal) return res.status(404).json({ error: "Proposal not found" });
    if (proposal.status !== "ACTIVE") {
      return res.status(400).json({ error: "Voting is not active for this proposal" });
    }

    const now = new Date();
    if (now < proposal.votingStartsAt || now > proposal.votingEndsAt) {
      return res.status(400).json({ error: "Voting period has not started or has ended" });
    }

    const existingVote = await prisma.dAOVote.findFirst({
      where: { proposalId: id, voterUserId: user.id },
    });
    if (existingVote) {
      return res.status(400).json({ error: "You have already voted on this proposal" });
    }

    const wallet = await prisma.wallet.findUnique({ where: { userId: user.id } });
    if (!wallet) {
      return res.status(400).json({ error: "Please connect your wallet before voting" });
    }

    const votingPower = wallet.authTokenBalance;

    const vote = await prisma.dAOVote.create({
      data: {
        proposalId: id,
        voterUserId: user.id,
        voterWallet: wallet.address,
        support,
        votingPower,
        transactionHash,
      },
    });

    const updateField = support ? "votesFor" : "votesAgainst";
    const currentVotes = parseFloat(support ? proposal.votesFor : proposal.votesAgainst);
    const newVotes = (currentVotes + parseFloat(votingPower)).toString();

    await prisma.dAOProposal.update({
      where: { id },
      data: { [updateField]: newVotes },
    });

    res.json({ success: true, vote, votingPower, message: "Vote recorded successfully!" });
  } catch (error) {
    console.error("Error voting on proposal:", error);
    res.status(500).json({ error: "Failed to vote on proposal" });
  }
};

/**
 * POST /api/dao/proposals/:id/execute - Execute a passed proposal
 */
export const executeProposal: RequestHandler = async (req, res) => {
  try {
    const clerkId = req.auth?.userId;
    if (!clerkId) return res.status(401).json({ error: "Unauthorized" });

    const { id } = req.params;
    const proposal = await prisma.dAOProposal.findUnique({ where: { id } });
    if (!proposal) return res.status(404).json({ error: "Proposal not found" });

    if (proposal.status !== "ACTIVE") {
      return res.status(400).json({ error: "Only active proposals can be executed" });
    }
    if (new Date() < proposal.votingEndsAt) {
      return res.status(400).json({ error: "Voting period has not ended yet" });
    }

    const totalVotes = parseFloat(proposal.votesFor) + parseFloat(proposal.votesAgainst);
    const quorumMet = totalVotes >= parseFloat(proposal.quorum);
    const majorityPassed = parseFloat(proposal.votesFor) > parseFloat(proposal.votesAgainst);

    if (!quorumMet) {
      await prisma.dAOProposal.update({ where: { id }, data: { status: "REJECTED" } });
      return res.status(400).json({
        error: "Proposal did not meet quorum requirement",
        quorumRequired: proposal.quorum,
        votesReceived: totalVotes.toString(),
      });
    }

    if (!majorityPassed) {
      await prisma.dAOProposal.update({ where: { id }, data: { status: "REJECTED" } });
      return res.status(400).json({ error: "Proposal did not pass (majority voted against)" });
    }

    await prisma.dAOProposal.update({
      where: { id },
      data: { status: "PASSED", executedAt: new Date() },
    });

    res.json({
      success: true,
      message: "Proposal passed and ready for execution!",
      votesFor: proposal.votesFor,
      votesAgainst: proposal.votesAgainst,
    });
  } catch (error) {
    console.error("Error executing proposal:", error);
    res.status(500).json({ error: "Failed to execute proposal" });
  }
};

/**
 * GET /api/dao/user/:userId/votes - Get user's voting history
 */
export const getUserVotes: RequestHandler = async (req, res) => {
  try {
    const { userId } = req.params;

    const votes = await prisma.dAOVote.findMany({
      where: { voterUserId: userId },
      orderBy: { votedAt: "desc" },
      include: {
        proposal: {
          select: { id: true, title: true, status: true, votingEndsAt: true },
        },
      },
    });

    res.json({ votes });
  } catch (error) {
    console.error("Error fetching user votes:", error);
    res.status(500).json({ error: "Failed to fetch user votes" });
  }
};
