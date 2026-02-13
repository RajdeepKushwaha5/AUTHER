import { useState, useCallback } from 'react';
import { useAccount } from 'wagmi';
import { apiClient } from '@/lib/api-client';
import { useStoryNFT } from './use-contract';
import { parseEther } from 'viem';

/**
 * Hook for NFT minting and management
 * 
 * Provides:
 * - NFT minting workflow (IPFS upload + blockchain mint)
 * - NFT fetching and display
 * - Collaborator management
 * - Transaction tracking
 */

export interface MintNFTParams {
  postId: string;
  title: string;
  description: string;
  content: string;
  coverImage?: File;
  royaltyPercent: number; // 0-25
  collaborators?: {
    userId: string;
    sharePercent: number;
    role: string;
  }[];
}

export interface NFTMetadata {
  name: string;
  description: string;
  image: string;
  attributes: {
    trait_type: string;
    value: string | number;
  }[];
  properties: {
    contentHash: string;
    author: string;
    mintedAt: string;
  };
}

export function useNFT() {
  const { address } = useAccount();
  const { mintNFT, isMinting, isMinted, mintHash } = useStoryNFT();

  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [mintedTokenId, setMintedTokenId] = useState<string | null>(null);

  /**
   * Complete NFT minting workflow
   * 1. Upload content and metadata to IPFS via backend
   * 2. Mint NFT on blockchain
   * 3. Confirm minting on backend (save tokenId to database)
   */
  const mint = useCallback(async (params: MintNFTParams) => {
    if (!address) {
      setError('Wallet not connected');
      return;
    }

    setError(null);
    setIsUploading(true);
    setUploadProgress(10);

    try {
      // Step 1: Upload to IPFS via backend API
      setUploadProgress(20);
      const formData = new FormData();
      formData.append('postId', params.postId);
      formData.append('title', params.title);
      formData.append('description', params.description);
      formData.append('content', params.content);
      formData.append('royaltyPercent', params.royaltyPercent.toString());
      
      if (params.coverImage) {
        formData.append('coverImage', params.coverImage);
      }

      if (params.collaborators) {
        formData.append('collaborators', JSON.stringify(params.collaborators));
      }

      setUploadProgress(40);
      const { data: uploadData } = await apiClient.post('/api/nft/mint', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const { mintParams, nftId } = uploadData;
      setUploadProgress(60);

      // Step 2: Mint NFT on blockchain
      setIsUploading(false);
      const royaltyBasisPoints = BigInt(params.royaltyPercent * 100); // Convert to basis points
      
      const txHash = await mintNFT(
        mintParams.contentHash,
        mintParams.metadataURI,
        royaltyBasisPoints
      );

      setUploadProgress(80);

      // Step 3: Confirm minting on backend
      const { data: confirmData } = await apiClient.post('/api/nft/confirm-mint', {
        nftId,
        transactionHash: txHash,
        // tokenId will be extracted from blockchain event
      });

      const { tokenId } = confirmData;
      setMintedTokenId(tokenId);
      setUploadProgress(100);

      return {
        tokenId,
        transactionHash: txHash,
        nftId,
      };
    } catch (err) {
      console.error('NFT minting error:', err);
      setError(err instanceof Error ? err.message : 'Failed to mint NFT');
      throw err;
    } finally {
      setIsUploading(false);
    }
  }, [address, mintNFT]);

  /**
   * Fetch NFT details by token ID
   */
  const fetchNFT = useCallback(async (tokenId: string) => {
    try {
      const { data } = await apiClient.get(`/api/nft/${tokenId}`);
      return data;
    } catch (err) {
      console.error('Error fetching NFT:', err);
      throw err;
    }
  }, []);

  /**
   * Fetch user's NFT collection
   */
  const fetchUserNFTs = useCallback(async (userId: string) => {
    try {
      const { data } = await apiClient.get(`/api/nft/user/${userId}`);
      return data;
    } catch (err) {
      console.error('Error fetching user NFTs:', err);
      throw err;
    }
  }, []);

  /**
   * Add collaborator to NFT
   */
  const addCollaborator = useCallback(async (
    nftId: string,
    collaborator: {
      userId: string;
      sharePercent: number;
      role: string;
    }
  ) => {
    try {
      const { data } = await apiClient.post(`/api/nft/${nftId}/collaborator`, collaborator);
      return data;
    } catch (err) {
      console.error('Error adding collaborator:', err);
      throw err;
    }
  }, []);

  /**
   * Get IPFS content from hash
   */
  const getIPFSContent = useCallback((ipfsHash: string) => {
    const gateway = import.meta.env.VITE_PINATA_GATEWAY || 'https://gateway.pinata.cloud';
    return `${gateway}/ipfs/${ipfsHash}`;
  }, []);

  return {
    // Minting
    mint,
    isMinting: isUploading || isMinting,
    isMinted,
    mintHash,
    uploadProgress,
    mintedTokenId,
    
    // Fetching
    fetchNFT,
    fetchUserNFTs,
    
    // Management
    addCollaborator,
    
    // Utilities
    getIPFSContent,
    
    // Error handling
    error,
    clearError: () => setError(null),
  };
}
