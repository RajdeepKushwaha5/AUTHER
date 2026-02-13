import { RequestHandler } from "express";
import prisma from "../lib/prisma";
import { uploadStoryToIPFS } from "../utils/ipfs";
import crypto from "crypto";

/**
 * POST /api/nft/mint - Mint a Story NFT for a published post
 */
export const mintStoryNFT: RequestHandler = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const { postId, royaltyPercent = 10, collaborators = [] } = req.body;
    if (!postId) return res.status(400).json({ error: "Post ID is required" });

    const post = await prisma.post.findUnique({
      where: { id: postId },
      include: {
        author: { include: { wallet: true } },
        tags: { include: { tag: true } },
      },
    });

    if (!post) return res.status(404).json({ error: "Post not found" });
    if (post.authorId !== user.id) {
      return res.status(403).json({ error: "Not authorized to mint this post" });
    }
    if (!post.author.wallet) {
      return res.status(400).json({ error: "Please connect your wallet before minting NFTs" });
    }

    // Check if already minted
    const existingNFT = await prisma.storyNFT.findUnique({ where: { postId } });
    if (existingNFT) {
      return res.status(400).json({ error: "This story has already been minted as an NFT" });
    }

    // Upload to IPFS
    let ipfsResult;
    try {
      ipfsResult = await uploadStoryToIPFS(
        {
          title: post.title,
          excerpt: post.excerpt || undefined,
          content: post.content,
          coverImage: post.coverImage || undefined,
          slug: post.slug,
          publishedAt: post.publishedAt || undefined,
          readTime: post.readTime,
          tags: post.tags,
        },
        {
          name: post.author.name || undefined,
          username: post.author.username,
          wallet: post.author.wallet,
        }
      );
    } catch (ipfsError) {
      console.error("IPFS upload failed:", ipfsError);
      return res.status(500).json({ error: "Failed to upload to IPFS" });
    }

    // Generate a temporary tokenId (will be replaced after blockchain confirmation)
    const tempTokenId = `pending_${crypto.randomBytes(16).toString("hex")}`;

    const nft = await prisma.storyNFT.create({
      data: {
        tokenId: tempTokenId,
        contractAddress: process.env.VITE_STORY_NFT_ADDRESS || "0x0",
        postId,
        walletId: post.author.wallet.id,
        metadataUri: ipfsResult.metadataUrl,
        ipfsHash: ipfsResult.contentHash,
        name: post.title,
        description: post.excerpt || post.title,
        image: post.coverImage || "",
        royaltyPercent,
      },
    });

    // Add collaborators if any
    if (collaborators.length > 0) {
      for (const collab of collaborators) {
        await prisma.nFTCollaborator.create({
          data: {
            nftId: nft.id,
            userId: collab.userId,
            walletAddress: collab.walletAddress,
            sharePercent: collab.sharePercent,
            role: collab.role,
          },
        });
      }
    }

    res.json({
      success: true,
      nft,
      ipfs: ipfsResult,
      message: "NFT record created! Please confirm the mint transaction in your wallet.",
    });
  } catch (error) {
    console.error("Error minting NFT:", error);
    res.status(500).json({ error: "Failed to mint NFT" });
  }
};

/**
 * POST /api/nft/confirm-mint - Confirm NFT mint transaction
 */
export const confirmMint: RequestHandler = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const { nftId, transactionHash, tokenId } = req.body;
    if (!nftId || !transactionHash || !tokenId) {
      return res.status(400).json({ error: "NFT ID, transaction hash, and token ID are required" });
    }

    const nft = await prisma.storyNFT.findUnique({ where: { id: nftId } });
    if (!nft) return res.status(404).json({ error: "NFT not found" });

    // Update NFT with blockchain data
    const updatedNFT = await prisma.storyNFT.update({
      where: { id: nftId },
      data: { tokenId: tokenId.toString() },
    });

    // Create transaction record
    const wallet = await prisma.wallet.findUnique({ where: { userId: user.id } });
    if (wallet) {
      await prisma.transaction.create({
        data: {
          walletId: wallet.id,
          type: "MINT_NFT",
          amount: "0",
          currency: "MATIC",
          transactionHash,
          description: `Minted Story NFT: ${nft.name}`,
          status: "CONFIRMED",
          confirmedAt: new Date(),
        },
      });
    }

    res.json({ success: true, nft: updatedNFT, message: "NFT minted successfully!" });
  } catch (error) {
    console.error("Error confirming mint:", error);
    res.status(500).json({ error: "Failed to confirm mint" });
  }
};

/**
 * GET /api/nft/:tokenId - Get NFT by token ID
 */
export const getNFTByTokenId: RequestHandler = async (req, res) => {
  try {
    const { tokenId } = req.params;

    const nft = await prisma.storyNFT.findUnique({
      where: { tokenId: tokenId.toString() },
      include: {
        post: {
          select: {
            id: true,
            title: true,
            slug: true,
            excerpt: true,
            coverImage: true,
            author: {
              select: { id: true, username: true, name: true, avatar: true },
            },
          },
        },
        collaborators: true,
      },
    });

    if (!nft) return res.status(404).json({ error: "NFT not found" });

    res.json({ nft });
  } catch (error) {
    console.error("Error fetching NFT:", error);
    res.status(500).json({ error: "Failed to fetch NFT" });
  }
};

/**
 * GET /api/nft/user/:userId - Get user's NFTs
 */
export const getUserNFTs: RequestHandler = async (req, res) => {
  try {
    const { userId } = req.params;

    // Find the user's wallet
    const wallet = await prisma.wallet.findUnique({ where: { userId } });

    if (!wallet) {
      return res.json({ nfts: [], total: 0 });
    }

    const nfts = await prisma.storyNFT.findMany({
      where: { walletId: wallet.id },
      include: {
        post: {
          select: {
            id: true,
            title: true,
            slug: true,
            excerpt: true,
            coverImage: true,
          },
        },
        collaborators: true,
      },
      orderBy: { mintedAt: "desc" },
    });

    res.json({ nfts, total: nfts.length });
  } catch (error) {
    console.error("Error fetching user NFTs:", error);
    res.status(500).json({ error: "Failed to fetch user NFTs" });
  }
};

/**
 * POST /api/nft/:nftId/collaborator - Add collaborator to NFT
 */
export const addCollaborator: RequestHandler = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const { nftId } = req.params;
    const { userId: collabUserId, walletAddress, sharePercent, role } = req.body;

    if (!collabUserId || !walletAddress || !sharePercent) {
      return res.status(400).json({ error: "User ID, wallet address, and share percent are required" });
    }

    const nft = await prisma.storyNFT.findUnique({
      where: { id: nftId },
      include: { wallet: true },
    });

    if (!nft) return res.status(404).json({ error: "NFT not found" });

    // Check ownership via wallet
    const userWallet = await prisma.wallet.findUnique({ where: { userId: user.id } });
    if (!userWallet || nft.walletId !== userWallet.id) {
      return res.status(403).json({ error: "Only the NFT owner can add collaborators" });
    }

    const collaborator = await prisma.nFTCollaborator.create({
      data: {
        nftId,
        userId: collabUserId,
        walletAddress,
        sharePercent,
        role,
      },
    });

    res.json({ success: true, collaborator, message: "Collaborator added successfully!" });
  } catch (error) {
    console.error("Error adding collaborator:", error);
    res.status(500).json({ error: "Failed to add collaborator" });
  }
};
