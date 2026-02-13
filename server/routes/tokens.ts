import { RequestHandler } from "express";
import prisma from "../lib/prisma";

/**
 * POST /api/tokens/tip - Send AUTH token tip to an author
 */
export const sendTip: RequestHandler = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const { recipientId, amount, postId, message } = req.body;
    if (!recipientId || !amount) {
      return res.status(400).json({ error: "Recipient ID and amount are required" });
    }

    const recipient = await prisma.user.findUnique({
      where: { id: recipientId },
      include: { wallet: true },
    });
    if (!recipient || !recipient.wallet) {
      return res.status(404).json({ error: "Recipient wallet not found" });
    }

    const senderWallet = await prisma.wallet.findUnique({ where: { userId: user.id } });
    if (!senderWallet) {
      return res.status(400).json({ error: "Please connect your wallet first" });
    }

    res.json({
      success: true,
      tipData: {
        senderWalletId: senderWallet.id,
        recipientUserId: recipientId,
        recipientAddress: recipient.wallet.address,
        amount: amount.toString(),
        postId: postId || null,
        message: message || null,
      },
      message: "Please confirm the tip transaction in your wallet",
    });
  } catch (error) {
    console.error("Error sending tip:", error);
    res.status(500).json({ error: "Failed to send tip" });
  }
};

/**
 * POST /api/tokens/tip/confirm - Confirm tip transaction
 */
export const confirmTip: RequestHandler = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const { transactionHash, recipientId, amount, postId, message } = req.body;
    if (!transactionHash || !recipientId || !amount) {
      return res.status(400).json({ error: "Transaction hash, recipient ID, and amount are required" });
    }

    const senderWallet = await prisma.wallet.findUnique({ where: { userId: user.id } });
    if (!senderWallet) return res.status(400).json({ error: "Wallet not found" });

    // Create tip record
    const tip = await prisma.tip.create({
      data: {
        senderWalletId: senderWallet.id,
        recipientUserId: recipientId,
        amount: amount.toString(),
        currency: "AUTH",
        postId: postId || null,
        message: message || null,
        transactionHash,
      },
    });

    // Create transaction record
    await prisma.transaction.create({
      data: {
        walletId: senderWallet.id,
        type: "TIP",
        amount: amount.toString(),
        currency: "AUTH",
        transactionHash,
        description: `Tip to user ${recipientId}`,
        status: "CONFIRMED",
        confirmedAt: new Date(),
      },
    });

    res.json({ success: true, tip, message: "Tip sent successfully!" });
  } catch (error) {
    console.error("Error confirming tip:", error);
    res.status(500).json({ error: "Failed to confirm tip" });
  }
};

/**
 * GET /api/tokens/balance/:userId - Get user's token balance
 */
export const getTokenBalance: RequestHandler = async (req, res) => {
  try {
    const { userId } = req.params;

    const wallet = await prisma.wallet.findUnique({ where: { userId } });
    if (!wallet) {
      return res.json({ balance: "0", nativeBalance: "0" });
    }

    res.json({
      balance: wallet.authTokenBalance,
      nativeBalance: wallet.nativeBalance,
      address: wallet.address,
    });
  } catch (error) {
    console.error("Error fetching token balance:", error);
    res.status(500).json({ error: "Failed to fetch token balance" });
  }
};

/**
 * POST /api/tokens/stake - Stake tokens on an author
 */
export const stakeTokens: RequestHandler = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const { authorId, amount } = req.body;
    if (!authorId || !amount) {
      return res.status(400).json({ error: "Author ID and amount are required" });
    }

    const wallet = await prisma.wallet.findUnique({ where: { userId: user.id } });
    if (!wallet) return res.status(400).json({ error: "Please connect your wallet first" });

    const author = await prisma.user.findUnique({ where: { id: authorId } });
    if (!author) return res.status(404).json({ error: "Author not found" });

    res.json({
      success: true,
      stakeData: {
        walletId: wallet.id,
        targetUserId: authorId,
        amount: amount.toString(),
        stakerAddress: wallet.address,
      },
      message: "Please confirm the staking transaction in your wallet",
    });
  } catch (error) {
    console.error("Error staking tokens:", error);
    res.status(500).json({ error: "Failed to stake tokens" });
  }
};

/**
 * POST /api/tokens/stake/confirm - Confirm stake transaction
 */
export const confirmStake: RequestHandler = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const { transactionHash, authorId, amount } = req.body;
    if (!transactionHash || !authorId || !amount) {
      return res.status(400).json({ error: "Transaction hash, author ID, and amount are required" });
    }

    const wallet = await prisma.wallet.findUnique({ where: { userId: user.id } });
    if (!wallet) return res.status(400).json({ error: "Wallet not found" });

    const stake = await prisma.stake.create({
      data: {
        walletId: wallet.id,
        targetUserId: authorId,
        amount: amount.toString(),
        isActive: true,
      },
    });

    await prisma.transaction.create({
      data: {
        walletId: wallet.id,
        type: "STAKE",
        amount: amount.toString(),
        currency: "AUTH",
        transactionHash,
        description: `Staked on author ${authorId}`,
        status: "CONFIRMED",
        confirmedAt: new Date(),
      },
    });

    res.json({ success: true, stake, message: "Tokens staked successfully!" });
  } catch (error) {
    console.error("Error confirming stake:", error);
    res.status(500).json({ error: "Failed to confirm stake" });
  }
};

/**
 * POST /api/tokens/unstake - Unstake tokens
 */
export const unstakeTokens: RequestHandler = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const { stakeId } = req.body;
    if (!stakeId) return res.status(400).json({ error: "Stake ID is required" });

    const wallet = await prisma.wallet.findUnique({ where: { userId: user.id } });
    if (!wallet) return res.status(400).json({ error: "Wallet not found" });

    const stake = await prisma.stake.findUnique({ where: { id: stakeId } });
    if (!stake) return res.status(404).json({ error: "Stake not found" });
    if (stake.walletId !== wallet.id) {
      return res.status(403).json({ error: "Not authorized to unstake this" });
    }
    if (!stake.isActive) {
      return res.status(400).json({ error: "Stake is already inactive" });
    }

    await prisma.stake.update({
      where: { id: stakeId },
      data: { isActive: false, unstakedAt: new Date() },
    });

    res.json({ success: true, message: "Tokens unstaked successfully!" });
  } catch (error) {
    console.error("Error unstaking tokens:", error);
    res.status(500).json({ error: "Failed to unstake tokens" });
  }
};

/**
 * GET /api/rewards/:userId - Get pending rewards
 */
export const getPendingRewards: RequestHandler = async (req, res) => {
  try {
    const { userId } = req.params;

    const rewards = await prisma.rewardDistribution.findMany({
      where: { userId, isPaid: false },
      orderBy: { earnedAt: "desc" },
    });

    const totalPending = rewards.reduce(
      (sum, r) => sum + parseFloat(r.amount),
      0
    );

    res.json({ rewards, totalPending: totalPending.toString() });
  } catch (error) {
    console.error("Error fetching rewards:", error);
    res.status(500).json({ error: "Failed to fetch rewards" });
  }
};

/**
 * POST /api/rewards/claim - Claim rewards
 */
export const claimRewards: RequestHandler = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const wallet = await prisma.wallet.findUnique({ where: { userId: user.id } });
    if (!wallet) return res.status(400).json({ error: "Please connect your wallet" });

    const pendingRewards = await prisma.rewardDistribution.findMany({
      where: { userId: user.id, isPaid: false },
    });

    if (pendingRewards.length === 0) {
      return res.status(400).json({ error: "No pending rewards to claim" });
    }

    const totalAmount = pendingRewards.reduce(
      (sum, r) => sum + parseFloat(r.amount),
      0
    );

    res.json({
      success: true,
      claimData: {
        rewardIds: pendingRewards.map((r) => r.id),
        totalAmount: totalAmount.toString(),
        recipientAddress: wallet.address,
      },
      message: "Please confirm the claim transaction in your wallet",
    });
  } catch (error) {
    console.error("Error claiming rewards:", error);
    res.status(500).json({ error: "Failed to claim rewards" });
  }
};

/**
 * POST /api/rewards/claim/confirm - Confirm reward claim
 */
export const confirmClaimRewards: RequestHandler = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const { transactionHash, rewardIds } = req.body;
    if (!transactionHash || !rewardIds?.length) {
      return res.status(400).json({ error: "Transaction hash and reward IDs are required" });
    }

    const wallet = await prisma.wallet.findUnique({ where: { userId: user.id } });
    if (!wallet) return res.status(400).json({ error: "Wallet not found" });

    // Mark rewards as paid
    await prisma.rewardDistribution.updateMany({
      where: { id: { in: rewardIds }, userId: user.id },
      data: { isPaid: true, paidAt: new Date(), transactionHash },
    });

    const rewards = await prisma.rewardDistribution.findMany({
      where: { id: { in: rewardIds } },
    });

    const totalClaimed = rewards.reduce(
      (sum, r) => sum + parseFloat(r.amount),
      0
    );

    // Record transaction
    await prisma.transaction.create({
      data: {
        walletId: wallet.id,
        type: "REWARD",
        amount: totalClaimed.toString(),
        currency: "AUTH",
        transactionHash,
        description: `Claimed ${rewards.length} rewards`,
        status: "CONFIRMED",
        confirmedAt: new Date(),
      },
    });

    res.json({
      success: true,
      totalClaimed: totalClaimed.toString(),
      message: "Rewards claimed successfully!",
    });
  } catch (error) {
    console.error("Error confirming reward claim:", error);
    res.status(500).json({ error: "Failed to confirm reward claim" });
  }
};
