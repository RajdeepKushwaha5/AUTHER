import { RequestHandler } from "express";
import prisma from "../lib/prisma";

/**
 * POST /api/marketplace/list - List an NFT for sale
 */
export const listNFT: RequestHandler = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const { nftId, price, currency = "AUTH", duration = 30 } = req.body;
    if (!nftId || !price) {
      return res.status(400).json({ error: "NFT ID and price are required" });
    }

    const nft = await prisma.storyNFT.findUnique({ where: { id: nftId } });
    if (!nft) return res.status(404).json({ error: "NFT not found" });

    // Check ownership via wallet
    const wallet = await prisma.wallet.findUnique({ where: { userId: user.id } });
    if (!wallet || nft.walletId !== wallet.id) {
      return res.status(403).json({ error: "You do not own this NFT" });
    }

    // Check if already listed
    const existingListing = await prisma.marketplaceListing.findFirst({
      where: { nftId, isActive: true },
    });
    if (existingListing) {
      return res.status(400).json({ error: "This NFT is already listed for sale" });
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + duration);

    const listing = await prisma.marketplaceListing.create({
      data: {
        nftId,
        sellerWalletId: wallet.id,
        price: price.toString(),
        currency,
        expiresAt,
      },
      include: {
        nft: {
          include: {
            post: { select: { title: true, excerpt: true, coverImage: true } },
          },
        },
      },
    });

    await prisma.storyNFT.update({
      where: { id: nftId },
      data: { isListed: true },
    });

    res.json({
      success: true,
      listing,
      message: "NFT listed successfully!",
    });
  } catch (error) {
    console.error("Error listing NFT:", error);
    res.status(500).json({ error: "Failed to list NFT" });
  }
};

/**
 * GET /api/marketplace - Get marketplace listings
 */
export const getListings: RequestHandler = async (req, res) => {
  try {
    const { sort = "recent", limit = "20", offset = "0", currency } = req.query;

    const where: any = { isActive: true };
    if (currency) where.currency = currency;

    let orderBy: any = { listedAt: "desc" };
    if (sort === "price_asc") orderBy = { price: "asc" };
    if (sort === "price_desc") orderBy = { price: "desc" };

    const listings = await prisma.marketplaceListing.findMany({
      where,
      orderBy,
      take: parseInt(limit as string),
      skip: parseInt(offset as string),
      include: {
        nft: {
          include: {
            post: { select: { title: true, excerpt: true, coverImage: true, slug: true } },
          },
        },
        bids: {
          where: { isActive: true },
          orderBy: { amount: "desc" },
          take: 1,
        },
        _count: { select: { bids: true } },
      },
    });

    const total = await prisma.marketplaceListing.count({ where });

    res.json({
      listings,
      total,
      hasMore: total > parseInt(offset as string) + listings.length,
    });
  } catch (error) {
    console.error("Error fetching listings:", error);
    res.status(500).json({ error: "Failed to fetch listings" });
  }
};

/**
 * GET /api/marketplace/:id - Get listing details
 */
export const getListingDetails: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;

    const listing = await prisma.marketplaceListing.findUnique({
      where: { id },
      include: {
        nft: {
          include: {
            post: { select: { id: true, title: true, slug: true, excerpt: true, coverImage: true } },
            collaborators: true,
          },
        },
        bids: {
          where: { isActive: true },
          orderBy: { amount: "desc" },
        },
        _count: { select: { bids: true } },
      },
    });

    if (!listing) return res.status(404).json({ error: "Listing not found" });

    res.json({ listing });
  } catch (error) {
    console.error("Error fetching listing:", error);
    res.status(500).json({ error: "Failed to fetch listing" });
  }
};

/**
 * POST /api/marketplace/:id/buy - Buy an NFT
 */
export const buyNFT: RequestHandler = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const { id } = req.params;
    const listing = await prisma.marketplaceListing.findUnique({
      where: { id },
      include: { nft: true },
    });

    if (!listing) return res.status(404).json({ error: "Listing not found" });
    if (!listing.isActive) return res.status(400).json({ error: "Listing is no longer active" });

    const buyerWallet = await prisma.wallet.findUnique({ where: { userId: user.id } });
    if (!buyerWallet) {
      return res.status(400).json({ error: "Please connect your wallet first" });
    }

    if (listing.sellerWalletId === buyerWallet.id) {
      return res.status(400).json({ error: "You cannot buy your own NFT" });
    }

    res.json({
      success: true,
      listing,
      buyerAddress: buyerWallet.address,
      message: "Please confirm the purchase transaction in your wallet",
    });
  } catch (error) {
    console.error("Error buying NFT:", error);
    res.status(500).json({ error: "Failed to buy NFT" });
  }
};

/**
 * POST /api/marketplace/:id/buy/confirm - Confirm NFT purchase
 */
export const confirmPurchase: RequestHandler = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const { id } = req.params;
    const { transactionHash } = req.body;
    if (!transactionHash) {
      return res.status(400).json({ error: "Transaction hash is required" });
    }

    const listing = await prisma.marketplaceListing.findUnique({
      where: { id },
      include: { nft: true },
    });
    if (!listing || !listing.isActive) {
      return res.status(400).json({ error: "Invalid or inactive listing" });
    }

    const buyerWallet = await prisma.wallet.findUnique({ where: { userId: user.id } });
    if (!buyerWallet) return res.status(400).json({ error: "Wallet not found" });

    const price = parseFloat(listing.price);
    const royaltyPercent = listing.nft.royaltyPercent;
    const platformFeePercent = 2.5;
    const royaltyAmount = (price * royaltyPercent / 100).toString();
    const platformFee = (price * platformFeePercent / 100).toString();
    const sellerAmount = (price - parseFloat(royaltyAmount) - parseFloat(platformFee)).toString();

    // Close listing
    await prisma.marketplaceListing.update({
      where: { id },
      data: { isActive: false, soldAt: new Date() },
    });

    // Record sale
    await prisma.nFTSale.create({
      data: {
        nftId: listing.nftId,
        listingId: listing.id,
        sellerWalletId: listing.sellerWalletId,
        buyerWalletId: buyerWallet.id,
        price: listing.price,
        currency: listing.currency,
        royaltyAmount,
        platformFee,
        sellerAmount,
        transactionHash,
      },
    });

    // Transfer NFT ownership
    await prisma.storyNFT.update({
      where: { id: listing.nftId },
      data: { walletId: buyerWallet.id, isListed: false },
    });

    // Cancel other active bids
    await prisma.marketplaceBid.updateMany({
      where: { listingId: id, isActive: true },
      data: { isActive: false },
    });

    res.json({ success: true, message: "NFT purchased successfully!" });
  } catch (error) {
    console.error("Error confirming purchase:", error);
    res.status(500).json({ error: "Failed to confirm purchase" });
  }
};

/**
 * POST /api/marketplace/:id/bid - Place a bid
 */
export const placeBid: RequestHandler = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const { id } = req.params;
    const { amount, currency = "AUTH" } = req.body;
    if (!amount) return res.status(400).json({ error: "Bid amount is required" });

    const listing = await prisma.marketplaceListing.findUnique({ where: { id } });
    if (!listing || !listing.isActive) {
      return res.status(400).json({ error: "Listing not found or inactive" });
    }

    const wallet = await prisma.wallet.findUnique({ where: { userId: user.id } });
    if (!wallet) return res.status(400).json({ error: "Please connect your wallet" });

    if (listing.sellerWalletId === wallet.id) {
      return res.status(400).json({ error: "Cannot bid on your own listing" });
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 3);

    const bid = await prisma.marketplaceBid.create({
      data: {
        listingId: id,
        bidderWalletId: wallet.id,
        amount: amount.toString(),
        currency,
        expiresAt,
      },
    });

    res.json({ success: true, bid, message: "Bid placed successfully!" });
  } catch (error) {
    console.error("Error placing bid:", error);
    res.status(500).json({ error: "Failed to place bid" });
  }
};

/**
 * POST /api/marketplace/:listingId/bid/:bidId/accept - Accept a bid
 */
export const acceptBid: RequestHandler = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const { listingId, bidId } = req.params;

    const listing = await prisma.marketplaceListing.findUnique({ where: { id: listingId } });
    if (!listing || !listing.isActive) {
      return res.status(400).json({ error: "Listing not found or inactive" });
    }

    const sellerWallet = await prisma.wallet.findUnique({ where: { userId: user.id } });
    if (!sellerWallet || listing.sellerWalletId !== sellerWallet.id) {
      return res.status(403).json({ error: "Only the seller can accept bids" });
    }

    const bid = await prisma.marketplaceBid.findUnique({ where: { id: bidId } });
    if (!bid || !bid.isActive) {
      return res.status(400).json({ error: "Bid not found or inactive" });
    }

    // Accept bid
    await prisma.marketplaceBid.update({
      where: { id: bidId },
      data: { isAccepted: true, isActive: false },
    });

    // Cancel other bids
    await prisma.marketplaceBid.updateMany({
      where: { listingId, isActive: true, id: { not: bidId } },
      data: { isActive: false },
    });

    res.json({
      success: true,
      message: "Bid accepted! Awaiting buyer's confirmation transaction.",
    });
  } catch (error) {
    console.error("Error accepting bid:", error);
    res.status(500).json({ error: "Failed to accept bid" });
  }
};

/**
 * DELETE /api/marketplace/:id - Cancel a listing
 */
export const cancelListing: RequestHandler = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const { id } = req.params;
    const listing = await prisma.marketplaceListing.findUnique({ where: { id } });
    if (!listing) return res.status(404).json({ error: "Listing not found" });

    const wallet = await prisma.wallet.findUnique({ where: { userId: user.id } });
    if (!wallet || listing.sellerWalletId !== wallet.id) {
      return res.status(403).json({ error: "Only the seller can cancel this listing" });
    }

    await prisma.marketplaceListing.update({
      where: { id },
      data: { isActive: false },
    });

    await prisma.storyNFT.update({
      where: { id: listing.nftId },
      data: { isListed: false },
    });

    // Cancel all active bids
    await prisma.marketplaceBid.updateMany({
      where: { listingId: id, isActive: true },
      data: { isActive: false },
    });

    res.json({ success: true, message: "Listing cancelled successfully" });
  } catch (error) {
    console.error("Error cancelling listing:", error);
    res.status(500).json({ error: "Failed to cancel listing" });
  }
};
