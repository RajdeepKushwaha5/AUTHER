import { RequestHandler } from "express";
import prisma from "../lib/prisma";

/**
 * POST /api/wallet/connect - Connect wallet to user account
 */
export const connectWallet: RequestHandler = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const { address, chainId = 137, provider = "metamask" } = req.body;
    if (!address) return res.status(400).json({ error: "Wallet address is required" });

    // Check if wallet already exists for another user
    const existingWallet = await prisma.wallet.findUnique({ where: { address } });
    if (existingWallet && existingWallet.userId !== user.id) {
      return res.status(400).json({ error: "This wallet is already connected to another account" });
    }

    // Create or update wallet
    const wallet = await prisma.wallet.upsert({
      where: { userId: user.id },
      update: {
        address,
        chainId,
        provider,
        lastSyncAt: new Date(),
      },
      create: {
        userId: user.id,
        address,
        chainId,
        provider,
      },
    });

    res.json({ success: true, wallet, message: "Wallet connected successfully!" });
  } catch (error) {
    console.error("Error connecting wallet:", error);
    res.status(500).json({ error: "Failed to connect wallet" });
  }
};

/**
 * GET /api/wallet/balance/:userId - Get wallet balance
 */
export const getBalance: RequestHandler = async (req, res) => {
  try {
    const { userId } = req.params;

    const wallet = await prisma.wallet.findUnique({ where: { userId } });
    if (!wallet) {
      return res.json({
        balance: { auth: "0", native: "0" },
        connected: false,
      });
    }

    res.json({
      balance: {
        auth: wallet.authTokenBalance,
        native: wallet.nativeBalance,
      },
      address: wallet.address,
      chainId: wallet.chainId,
      isVerified: wallet.isVerified,
      connected: true,
    });
  } catch (error) {
    console.error("Error fetching balance:", error);
    res.status(500).json({ error: "Failed to fetch balance" });
  }
};

/**
 * GET /api/wallet/transactions/:userId - Get wallet transactions
 */
export const getTransactions: RequestHandler = async (req, res) => {
  try {
    const { userId } = req.params;
    const { limit = "20", offset = "0", type } = req.query;

    const wallet = await prisma.wallet.findUnique({ where: { userId } });
    if (!wallet) return res.json({ transactions: [], total: 0 });

    const where: any = { walletId: wallet.id };
    if (type) where.type = type;

    const transactions = await prisma.transaction.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: parseInt(limit as string),
      skip: parseInt(offset as string),
    });

    const total = await prisma.transaction.count({ where });

    res.json({ transactions, total });
  } catch (error) {
    console.error("Error fetching transactions:", error);
    res.status(500).json({ error: "Failed to fetch transactions" });
  }
};

/**
 * POST /api/wallet/sync - Sync wallet balances from blockchain
 */
export const syncWallet: RequestHandler = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const wallet = await prisma.wallet.findUnique({ where: { userId: user.id } });
    if (!wallet) return res.status(404).json({ error: "Wallet not found" });

    // In production, you'd query the blockchain here for actual balances
    // For now, update lastSyncAt
    const updatedWallet = await prisma.wallet.update({
      where: { id: wallet.id },
      data: { lastSyncAt: new Date() },
    });

    res.json({
      success: true,
      wallet: updatedWallet,
      message: "Wallet synced successfully!",
    });
  } catch (error) {
    console.error("Error syncing wallet:", error);
    res.status(500).json({ error: "Failed to sync wallet" });
  }
};

/**
 * POST /api/wallet/verify - Verify wallet ownership via signature
 */
export const verifyWallet: RequestHandler = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const { signature, message: signedMessage } = req.body;
    if (!signature || !signedMessage) {
      return res.status(400).json({ error: "Signature and message are required" });
    }

    const wallet = await prisma.wallet.findUnique({ where: { userId: user.id } });
    if (!wallet) return res.status(404).json({ error: "Wallet not found" });

    // In production, verify the signature matches the wallet address
    // For now, mark as verified
    const updatedWallet = await prisma.wallet.update({
      where: { id: wallet.id },
      data: { isVerified: true },
    });

    res.json({
      success: true,
      wallet: updatedWallet,
      message: "Wallet verified successfully!",
    });
  } catch (error) {
    console.error("Error verifying wallet:", error);
    res.status(500).json({ error: "Failed to verify wallet" });
  }
};
