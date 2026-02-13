import "dotenv/config";
import express from "express";
import { createServer as createHTTPServer } from "http";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";
import { handleDemo } from "./routes/demo";
import { authMiddleware, protectRoute, syncUserToDatabase } from "./middleware/auth";
import { initializeSocketIO } from "./lib/socket";
import { handleAIChat } from "./routes/ai";

// User routes
import {
  getCurrentUserProfile,
  updateCurrentUser,
  getUserSettings,
  updateUserSettings,
  getAllUsers,
  checkUsername,
  completeOnboarding,
  getUserByUsername,
  getUserPosts,
  getUserDashboard,
  changePassword,
  enable2FA,
  disable2FA,
  connectWallet as connectUserWallet,
  disconnectWallet,
} from "./routes/users";

// Username change route
import { updateUsername } from "./routes/username";

// Post routes
import {
  createPost,
  getPosts,
  getPostBySlug,
  updatePost,
  deletePost,
  getMyDrafts,
} from "./routes/posts";

// Engagement routes
import {
  clapPost,
  createComment,
  getComments,
  deleteComment,
  bookmarkPost,
  getBookmarks,
} from "./routes/engagement";

// Social routes
import {
  followUser,
  getFollowers,
  getFollowing,
  blockUser,
  getBlockedUsers,
  getPersonalizedFeed,
} from "./routes/social";

// Notification routes
import {
  getNotifications,
  markNotificationAsRead,
  markAllAsRead,
  deleteNotification,
} from "./routes/notifications";

// Discovery routes
import { getTags, getTagBySlug, search, getTrending } from "./routes/discovery";

// Explore routes
import exploreRouter from "./routes/explore";

// Library routes
import libraryRouter from "./routes/library";

// Community routes
import communityRouter from "./routes/community";

// Web3 NFT routes
import {
  mintStoryNFT,
  confirmMint,
  getNFTByTokenId,
  getUserNFTs,
  addCollaborator,
} from "./routes/nft";

// Web3 Wallet routes
import {
  connectWallet,
  getBalance,
  getTransactions,
  syncWallet,
  verifyWallet,
} from "./routes/wallet";

// Web3 Token routes
import {
  sendTip,
  confirmTip,
  getTokenBalance,
  stakeTokens,
  confirmStake,
  unstakeTokens,
  getPendingRewards,
  claimRewards,
  confirmClaimRewards,
} from "./routes/tokens";

// Web3 Marketplace routes
import {
  listNFT,
  getListings,
  getListingDetails,
  buyNFT,
  confirmPurchase,
  placeBid,
  acceptBid,
  cancelListing,
} from "./routes/marketplace";

// Web3 DAO routes
import {
  createProposal,
  getProposals,
  getProposalDetails,
  voteOnProposal,
  executeProposal,
  getUserVotes,
} from "./routes/dao";

// Report routes
import {
  createReport,
  getReports,
  getReport,
  updateReport,
  getMyReports,
} from "./routes/reports";

// Upload routes
import { uploadImage } from "./routes/upload";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json({ limit: '50mb' })); // Increased limit for large post content
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));
  app.use(cookieParser());
  
  // Clerk authentication middleware
  app.use(authMiddleware);

  // Health check
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  // ============================================
  // PUBLIC ROUTES (No authentication required)
  // ============================================

  // Posts (public)
  app.get("/api/posts", getPosts);
  app.get("/api/posts/:slug", getPostBySlug);

  // Comments (public)
  app.get("/api/posts/:postId/comments", getComments);

  // Discovery
  app.get("/api/tags", getTags);
  app.get("/api/tags/:slug", getTagBySlug);
  app.get("/api/search", search);
  app.get("/api/trending", getTrending);

  // Explore
  app.use("/api/explore", exploreRouter);

  // Library (Protected - requires auth)
  app.use("/api/library", protectRoute, syncUserToDatabase, libraryRouter);

  // Community (Protected - requires auth)
  app.use("/api", protectRoute, syncUserToDatabase, communityRouter);

  // ============================================
  // PROTECTED ROUTES (Require authentication)
  // ============================================

  // User sync and protection
  app.use("/api/users/me", protectRoute, syncUserToDatabase);
  app.use("/api/posts", protectRoute, syncUserToDatabase);
  app.use("/api/feed", protectRoute, syncUserToDatabase);
  app.use("/api/notifications", protectRoute, syncUserToDatabase);
  app.use("/api/bookmarks", protectRoute, syncUserToDatabase);
  app.use("/api/ai", protectRoute, syncUserToDatabase);

  // AI Assistant
  app.post("/api/ai/chat", handleAIChat);

  // Upload
  app.post("/api/upload", uploadImage);

  // Username check (public)
  app.get("/api/users/check-username", checkUsername);

  // Current user (MUST come before /api/users/:username)
  app.get("/api/users/me", getCurrentUserProfile);
  app.patch("/api/users/me", updateCurrentUser);
  app.patch("/api/users/me/username", updateUsername);
  app.get("/api/users/me/blocked", getBlockedUsers);
  app.get("/api/users/me/settings", getUserSettings);
  app.patch("/api/users/me/settings", updateUserSettings);
  app.post("/api/users/me/onboarding", completeOnboarding);
  app.get("/api/users/me/dashboard", getUserDashboard);
  
  // Security routes
  app.post("/api/users/me/change-password", changePassword);
  app.post("/api/users/me/2fa/enable", enable2FA);
  app.post("/api/users/me/2fa/disable", disable2FA);
  
  // Wallet routes
  app.post("/api/users/me/wallet/connect", connectUserWallet);
  app.post("/api/users/me/wallet/disconnect", disconnectWallet);

  // All users (featured creators)
  app.get("/api/users", getAllUsers);

  // Users (public - MUST come after /api/users/me and /api/users)
  app.get("/api/users/:username", getUserByUsername);
  app.get("/api/users/:username/posts", getUserPosts);
  app.get("/api/users/:username/followers", getFollowers);
  app.get("/api/users/:username/following", getFollowing);

  // Posts (authenticated)
  app.post("/api/posts", createPost);
  app.patch("/api/posts/:id", updatePost);
  app.delete("/api/posts/:id", deletePost);
  app.get("/api/posts/me/drafts", getMyDrafts);

  // Engagement
  app.post("/api/posts/:postId/clap", clapPost);
  app.post("/api/posts/:postId/comments", createComment);
  app.delete("/api/comments/:id", deleteComment);
  app.post("/api/posts/:postId/bookmark", bookmarkPost);
  app.get("/api/bookmarks", getBookmarks);

  // Social
  app.post("/api/users/:username/follow", followUser);
  app.post("/api/users/:username/block", blockUser);
  app.get("/api/feed", getPersonalizedFeed);

  // Notifications
  app.get("/api/notifications", getNotifications);
  app.patch("/api/notifications/:id/read", markNotificationAsRead);
  app.patch("/api/notifications/read-all", markAllAsRead);
  app.delete("/api/notifications/:id", deleteNotification);

  // ============================================
  // WEB3 ROUTES (Protected - require wallet connection)
  // ============================================

  // Wallet management
  app.post("/api/wallet/connect", protectRoute, syncUserToDatabase, connectWallet);
  app.get("/api/wallet/balance/:userId", getBalance);
  app.get("/api/wallet/transactions/:userId", getTransactions);
  app.post("/api/wallet/sync", protectRoute, syncUserToDatabase, syncWallet);
  app.post("/api/wallet/verify", protectRoute, syncUserToDatabase, verifyWallet);

  // NFT operations
  app.post("/api/nft/mint", protectRoute, syncUserToDatabase, mintStoryNFT);
  app.post("/api/nft/confirm-mint", protectRoute, syncUserToDatabase, confirmMint);
  app.get("/api/nft/:tokenId", getNFTByTokenId);
  app.get("/api/nft/user/:userId", getUserNFTs);
  app.post("/api/nft/:nftId/collaborator", protectRoute, syncUserToDatabase, addCollaborator);

  // Token operations
  app.post("/api/tokens/tip", protectRoute, syncUserToDatabase, sendTip);
  app.post("/api/tokens/tip/confirm", protectRoute, syncUserToDatabase, confirmTip);
  app.get("/api/tokens/balance/:userId", getTokenBalance);
  app.post("/api/tokens/stake", protectRoute, syncUserToDatabase, stakeTokens);
  app.post("/api/tokens/stake/confirm", protectRoute, syncUserToDatabase, confirmStake);
  app.post("/api/tokens/unstake", protectRoute, syncUserToDatabase, unstakeTokens);
  app.get("/api/rewards/:userId", getPendingRewards);
  app.post("/api/rewards/claim", protectRoute, syncUserToDatabase, claimRewards);
  app.post("/api/rewards/claim/confirm", protectRoute, syncUserToDatabase, confirmClaimRewards);

  // Marketplace
  app.post("/api/marketplace/list", protectRoute, syncUserToDatabase, listNFT);
  app.get("/api/marketplace", getListings);
  app.get("/api/marketplace/:id", getListingDetails);
  app.post("/api/marketplace/:id/buy", protectRoute, syncUserToDatabase, buyNFT);
  app.post("/api/marketplace/:id/buy/confirm", protectRoute, syncUserToDatabase, confirmPurchase);
  app.post("/api/marketplace/:id/bid", protectRoute, syncUserToDatabase, placeBid);
  app.post("/api/marketplace/:listingId/bid/:bidId/accept", protectRoute, syncUserToDatabase, acceptBid);
  app.delete("/api/marketplace/:id", protectRoute, syncUserToDatabase, cancelListing);

  // DAO Governance
  app.post("/api/dao/proposals", protectRoute, syncUserToDatabase, createProposal);
  app.get("/api/dao/proposals", getProposals);
  app.get("/api/dao/proposals/:id", getProposalDetails);
  app.post("/api/dao/proposals/:id/vote", protectRoute, syncUserToDatabase, voteOnProposal);
  app.post("/api/dao/proposals/:id/execute", protectRoute, syncUserToDatabase, executeProposal);
  app.get("/api/dao/user/:userId/votes", getUserVotes);

  // Reports & Moderation
  app.post("/api/reports", protectRoute, syncUserToDatabase, createReport);
  app.get("/api/reports", protectRoute, syncUserToDatabase, getReports);
  app.get("/api/reports/my-reports", protectRoute, syncUserToDatabase, getMyReports);
  app.get("/api/reports/:id", protectRoute, syncUserToDatabase, getReport);
  app.patch("/api/reports/:id", protectRoute, syncUserToDatabase, updateReport);

  // Create HTTP server and initialize Socket.io
  const httpServer = createHTTPServer(app);
  initializeSocketIO(httpServer);

  return { httpServer, app };
}
