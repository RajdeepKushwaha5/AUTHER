import { useAccount, useWriteContract, useReadContract, useWaitForTransactionReceipt } from 'wagmi';
import { useState, useCallback } from 'react';
import { contractAddresses } from '@/lib/wagmi-config';
import type { Address, Abi } from 'viem';

/**
 * Generic hook for smart contract interactions
 * 
 * Provides:
 * - Read contract data
 * - Write contract transactions
 * - Transaction status tracking
 * - Error handling
 */

export interface ContractCallOptions {
  contractAddress: Address;
  abi: Abi;
  functionName: string;
  args?: unknown[];
  value?: bigint;
}

export function useContractRead<T = unknown>(options: ContractCallOptions) {
  const { data, isLoading, error, refetch } = useReadContract({
    address: options.contractAddress,
    abi: options.abi,
    functionName: options.functionName,
    args: options.args,
  });

  return {
    data: data as T,
    isLoading,
    error,
    refetch,
  };
}

export function useContractWrite() {
  const { writeContractAsync, data: hash, isPending, error } = useWriteContract();
  const [txHash, setTxHash] = useState<Address | null>(null);

  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash: txHash || undefined,
  });

  const write = useCallback(async (options: ContractCallOptions) => {
    try {
      const hash = await writeContractAsync({
        address: options.contractAddress,
        abi: options.abi,
        functionName: options.functionName,
        args: options.args as readonly unknown[],
        value: options.value,
      } as any); // Using 'as any' to bypass strict type checking - wagmi will handle the rest
      
      setTxHash(hash);
      return hash;
    } catch (err) {
      console.error('Contract write error:', err);
      throw err;
    }
  }, [writeContractAsync]);

  return {
    write,
    hash: txHash || hash,
    isPending,
    isConfirming,
    isConfirmed,
    error,
    reset: () => setTxHash(null),
  };
}

/**
 * Hook for interacting with the AuthToken contract
 */
export function useAuthToken() {
  const { address } = useAccount();
  
  // Note: Import actual ABI from shared/abis/AuthToken.json after contracts are deployed
  const authTokenAbi: Abi = []; // TODO: Import from shared/abis/AuthToken.json
  
  const contractAddress = contractAddresses.authToken as Address;

  // Read balance
  const { data: balance, refetch: refetchBalance } = useContractRead<bigint>({
    contractAddress,
    abi: authTokenAbi,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
  });

  // Write: Transfer tokens
  const { write: transfer, isPending: isTransferring, isConfirmed: isTransferred } = useContractWrite();

  const transferTokens = async (to: Address, amount: bigint) => {
    return transfer({
      contractAddress,
      abi: authTokenAbi,
      functionName: 'transfer',
      args: [to, amount],
    });
  };

  return {
    balance,
    refetchBalance,
    transferTokens,
    isTransferring,
    isTransferred,
  };
}

/**
 * Hook for interacting with the StoryNFT contract
 */
export function useStoryNFT(tokenId?: bigint) {
  const { address } = useAccount();
  
  // Note: Import actual ABI from shared/abis/StoryNFT.json after contracts are deployed
  const storyNFTAbi: Abi = []; // TODO: Import from shared/abis/StoryNFT.json
  
  const contractAddress = contractAddresses.storyNFT as Address;

  // Read: Get NFT owner (only queries when tokenId is provided)
  const { data: owner, isLoading: isOwnerLoading, refetch: refetchOwner } = useContractRead<Address>({
    contractAddress,
    abi: storyNFTAbi,
    functionName: 'ownerOf',
    args: tokenId !== undefined ? [tokenId] : undefined,
  });

  // Read: Get token URI (only queries when tokenId is provided)
  const { data: tokenURI, isLoading: isTokenURILoading, refetch: refetchTokenURI } = useContractRead<string>({
    contractAddress,
    abi: storyNFTAbi,
    functionName: 'tokenURI',
    args: tokenId !== undefined ? [tokenId] : undefined,
  });

  // Write: Mint NFT
  const { write: mint, isPending: isMinting, isConfirmed: isMinted, hash: mintHash } = useContractWrite();

  const mintNFT = async (contentHash: string, metadataURI: string, royaltyPercent: bigint) => {
    return mint({
      contractAddress,
      abi: storyNFTAbi,
      functionName: 'mintStory',
      args: [contentHash, metadataURI, royaltyPercent],
    });
  };

  return {
    owner,
    isOwnerLoading,
    refetchOwner,
    tokenURI,
    isTokenURILoading,
    refetchTokenURI,
    mintNFT,
    isMinting,
    isMinted,
    mintHash,
  };
}

/**
 * Hook for interacting with the Marketplace contract
 */
export function useMarketplace() {
  // Note: Import actual ABI from shared/abis/Marketplace.json after contracts are deployed
  const marketplaceAbi: Abi = []; // TODO: Import from shared/abis/Marketplace.json
  
  const contractAddress = contractAddresses.marketplace as Address;

  // Write: List NFT
  const { write: list, isPending: isListing, isConfirmed: isListed } = useContractWrite();

  const listNFT = async (tokenId: bigint, price: bigint, currency: Address) => {
    return list({
      contractAddress,
      abi: marketplaceAbi,
      functionName: 'listNFT',
      args: [tokenId, price, currency],
    });
  };

  // Write: Buy NFT
  const { write: buy, isPending: isBuying, isConfirmed: isBought } = useContractWrite();

  const buyNFT = async (listingId: bigint, value?: bigint) => {
    return buy({
      contractAddress,
      abi: marketplaceAbi,
      functionName: 'buyNFT',
      args: [listingId],
      value, // For MATIC payments
    });
  };

  return {
    listNFT,
    isListing,
    isListed,
    buyNFT,
    isBuying,
    isBought,
  };
}

/**
 * Hook for interacting with the DAO contract
 */
export function useDAO() {
  const { address } = useAccount();
  
  // Note: Import actual ABI from shared/abis/AuthDAO.json after contracts are deployed
  const daoAbi: Abi = []; // TODO: Import from shared/abis/AuthDAO.json
  
  const contractAddress = contractAddresses.dao as Address;

  // Write: Create proposal
  const { write: createProposal, isPending: isCreatingProposal } = useContractWrite();

  const createDAOProposal = async (
    title: string,
    description: string,
    proposalType: number,
    actionData: string
  ) => {
    return createProposal({
      contractAddress,
      abi: daoAbi,
      functionName: 'createProposal',
      args: [title, description, proposalType, actionData],
    });
  };

  // Write: Vote on proposal
  const { write: vote, isPending: isVoting, isConfirmed: hasVoted } = useContractWrite();

  const voteOnProposal = async (proposalId: bigint, support: boolean) => {
    return vote({
      contractAddress,
      abi: daoAbi,
      functionName: 'vote',
      args: [proposalId, support],
    });
  };

  return {
    createDAOProposal,
    isCreatingProposal,
    voteOnProposal,
    isVoting,
    hasVoted,
  };
}
