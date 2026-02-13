import { createConfig, http } from 'wagmi';
import { polygon, polygonMumbai } from 'wagmi/chains';
import { injected, walletConnect } from 'wagmi/connectors';

/**
 * Wagmi Configuration for Web3 Integration
 * 
 * Supports:
 * - MetaMask (injected wallet)
 * - WalletConnect (mobile wallets)
 * - Polygon Mumbai (testnet) and Mainnet
 */

// Get contract addresses from environment variables
export const contractAddresses = {
  authToken: import.meta.env.VITE_AUTH_TOKEN_ADDRESS || '',
  storyNFT: import.meta.env.VITE_STORY_NFT_ADDRESS || '',
  marketplace: import.meta.env.VITE_MARKETPLACE_ADDRESS || '',
  dao: import.meta.env.VITE_DAO_ADDRESS || '',
  rewardDistribution: import.meta.env.VITE_REWARD_DISTRIBUTION_ADDRESS || '',
} as const;

// Chain configuration
const chains = [polygonMumbai, polygon] as const;

// WalletConnect project ID (get from https://cloud.walletconnect.com/)
const projectId = import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || 'demo-project-id';

// Create wagmi config
export const config = createConfig({
  chains,
  connectors: [
    // MetaMask and other browser wallets
    injected({
      target: 'metaMask',
    }),
    // WalletConnect for mobile wallets
    walletConnect({
      projectId,
      metadata: {
        name: 'AUTHΞR',
        description: 'Decentralized storytelling platform with Web3 ownership',
        url: 'https://auther.app',
        icons: ['https://auther.app/logo.png'],
      },
      showQrModal: true,
    }),
  ],
  transports: {
    [polygonMumbai.id]: http(import.meta.env.POLYGON_MUMBAI_RPC || 'https://rpc-mumbai.maticvigil.com'),
    [polygon.id]: http(import.meta.env.POLYGON_RPC || 'https://polygon-rpc.com'),
  },
});

/**
 * Helper to check if contracts are deployed
 */
export const areContractsDeployed = () => {
  return Object.values(contractAddresses).every(address => address && address !== '');
};

/**
 * Get the current chain ID from environment
 */
export const getDefaultChainId = () => {
  const isDevelopment = import.meta.env.DEV;
  return isDevelopment ? polygonMumbai.id : polygon.id;
};

/**
 * Get RPC URL for a chain
 */
export const getRpcUrl = (chainId: number) => {
  if (chainId === polygonMumbai.id) {
    return import.meta.env.POLYGON_MUMBAI_RPC || 'https://rpc-mumbai.maticvigil.com';
  }
  if (chainId === polygon.id) {
    return import.meta.env.POLYGON_RPC || 'https://polygon-rpc.com';
  }
  throw new Error(`Unsupported chain ID: ${chainId}`);
};

/**
 * Block explorer URLs
 */
export const getExplorerUrl = (chainId: number, address: string, type: 'address' | 'tx' = 'address') => {
  const baseUrl = chainId === polygonMumbai.id 
    ? 'https://mumbai.polygonscan.com'
    : 'https://polygonscan.com';
  return `${baseUrl}/${type}/${address}`;
};
