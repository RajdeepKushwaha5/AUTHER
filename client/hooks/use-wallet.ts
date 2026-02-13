import { useAccount, useConnect, useDisconnect, useBalance, useSwitchChain } from 'wagmi';
import { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api-client';
import { polygonMumbai, polygon } from 'wagmi/chains';

/**
 * Custom hook for wallet connection and management
 * 
 * Provides:
 * - Wallet connection/disconnection
 * - Account information
 * - Balance (MATIC and $AUTH)
 * - Network switching
 */
export function useWallet() {
  const { address, isConnected, chain } = useAccount();
  const { connect, connectors, isPending: isConnecting, error: connectError } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChain } = useSwitchChain();

  // Get MATIC balance
  const { data: maticBalance, refetch: refetchMaticBalance } = useBalance({
    address,
    query: {
      enabled: !!address,
    },
  });

  // Get $AUTH token balance (if contract deployed)
  const authTokenAddress = import.meta.env.VITE_AUTH_TOKEN_ADDRESS as `0x${string}` | undefined;
  const { data: authBalance, refetch: refetchAuthBalance } = useBalance({
    address,
    token: authTokenAddress,
    query: {
      enabled: !!address && !!authTokenAddress,
    },
  });

  // Auto-refresh balances every 30 seconds when connected
  useEffect(() => {
    if (!isConnected) return;

    const interval = setInterval(() => {
      refetchMaticBalance();
      if (authTokenAddress) {
        refetchAuthBalance();
      }
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, [isConnected, refetchMaticBalance, refetchAuthBalance, authTokenAddress]);

  // Check if on correct network (Mumbai for dev, Polygon for prod)
  const isDevelopment = import.meta.env.DEV;
  const expectedChainId = isDevelopment ? polygonMumbai.id : polygon.id;
  const isCorrectNetwork = chain?.id === expectedChainId;

  // Network switching helper
  const switchToCorrectNetwork = async () => {
    if (!switchChain) return;
    try {
      await switchChain({ chainId: expectedChainId });
    } catch (error) {
      console.error('Failed to switch network:', error);
    }
  };

  // Connect with MetaMask (default)
  const connectMetaMask = async () => {
    const metaMaskConnector = connectors.find(c => c.id === 'injected' || c.name.toLowerCase().includes('metamask'));
    if (metaMaskConnector) {
      connect({ connector: metaMaskConnector });
    }
  };

  // Connect with WalletConnect
  const connectWalletConnect = async () => {
    const wcConnector = connectors.find(c => c.id === 'walletConnect');
    if (wcConnector) {
      connect({ connector: wcConnector });
    }
  };

  // Sync wallet to backend (call API to create/update wallet record)
  const syncWalletToBackend = async () => {
    if (!address || !isConnected) return;

    try {
      await apiClient.post('/api/wallet/connect', {
        address,
        provider: 'metamask', // or detect actual provider
      });
    } catch (error) {
      console.error('Error syncing wallet:', error);
    }
  };

  // Auto-sync wallet when connected
  useEffect(() => {
    if (isConnected && address) {
      syncWalletToBackend();
    }
  }, [isConnected, address]);

  return {
    // Account info
    address,
    isConnected,
    chain,
    isCorrectNetwork,
    
    // Balances
    maticBalance: maticBalance?.formatted || '0',
    maticBalanceSymbol: maticBalance?.symbol || 'MATIC',
    authBalance: authBalance?.formatted || '0',
    authBalanceSymbol: authBalance?.symbol || 'AUTH',
    
    // Connection methods
    connect: connectMetaMask,
    connectMetaMask,
    connectWalletConnect,
    disconnect,
    isConnecting,
    connectError,
    
    // Network switching
    switchToCorrectNetwork,
    switchChain,
    expectedChainId,
    
    // Available connectors
    connectors,
    
    // Manual balance refresh
    refetchBalances: () => {
      refetchMaticBalance();
      if (authTokenAddress) {
        refetchAuthBalance();
      }
    },
  };
}
