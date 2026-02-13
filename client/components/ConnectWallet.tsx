import { Button } from "@/components/ui/button";
import { Wallet, ChevronDown, CheckCircle, AlertCircle, ExternalLink } from "lucide-react";
import { useWallet } from "@/hooks/use-wallet";
import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { getExplorerUrl } from "@/lib/wagmi-config";
import { cn } from "@/lib/utils";

/**
 * ConnectWallet Component
 * 
 * Handles wallet connection with MetaMask and WalletConnect
 * Displays wallet address, network status, and balances
 * Allows network switching and disconnection
 */

export function ConnectWallet() {
  const {
    address,
    isConnected,
    isConnecting,
    connectMetaMask,
    connectWalletConnect,
    disconnect,
    maticBalance,
    authBalance,
    chain,
    isCorrectNetwork,
    switchToCorrectNetwork,
  } = useWallet();

  const [showConnectMenu, setShowConnectMenu] = useState(false);

  // Format address for display (0x1234...5678)
  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  // Not connected - show connect button
  if (!isConnected) {
    return (
      <DropdownMenu open={showConnectMenu} onOpenChange={setShowConnectMenu}>
        <DropdownMenuTrigger asChild>
          <Button 
            size="sm"
            variant="outline" 
            className="gap-2 h-9 px-3 md:px-4 text-sm font-medium"
            disabled={isConnecting}
          >
            <Wallet className="h-4 w-4" />
            <span className="hidden md:inline">{isConnecting ? "Connecting..." : "Connect Wallet"}</span>
            <span className="md:hidden">{isConnecting ? "..." : "Wallet"}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>Choose Wallet</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={connectMetaMask} className="gap-2 cursor-pointer">
            <div className="flex h-8 w-8 items-center justify-center rounded bg-orange-100 dark:bg-orange-900">
              <Wallet className="h-4 w-4 text-orange-600 dark:text-orange-400" />
            </div>
            <div>
              <div className="font-medium">MetaMask</div>
              <div className="text-xs text-muted-foreground">Browser extension</div>
            </div>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={connectWalletConnect} className="gap-2 cursor-pointer">
            <div className="flex h-8 w-8 items-center justify-center rounded bg-blue-100 dark:bg-blue-900">
              <Wallet className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <div className="font-medium">WalletConnect</div>
              <div className="text-xs text-muted-foreground">Mobile & more</div>
            </div>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  // Connected - show wallet info
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          size="sm"
          variant="outline" 
          className={cn(
            "gap-2 h-9 px-3 md:px-4 text-sm font-medium",
            !isCorrectNetwork && "border-orange-500 text-orange-600 dark:text-orange-400"
          )}
        >
          {isCorrectNetwork ? (
            <CheckCircle className="h-4 w-4 text-green-500" />
          ) : (
            <AlertCircle className="h-4 w-4 text-orange-500" />
          )}
          <span className="font-mono hidden sm:inline">{formatAddress(address!)}</span>
          <span className="font-mono sm:hidden">{address!.slice(0, 4)}...{address!.slice(-2)}</span>
          <ChevronDown className="h-3 w-3 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuLabel>
          <div className="flex items-center justify-between">
            <span>Wallet Connected</span>
            <Badge variant={isCorrectNetwork ? "default" : "destructive"} className="text-xs">
              {chain?.name || "Unknown Network"}
            </Badge>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        {/* Address */}
        <div className="px-2 py-2">
          <div className="text-xs text-muted-foreground mb-1">Address</div>
          <div className="flex items-center justify-between gap-2">
            <code className="text-sm font-mono bg-muted px-2 py-1 rounded flex-1 overflow-hidden text-ellipsis">
              {address}
            </code>
            <a
              href={getExplorerUrl(chain?.id || 80001, address!, 'address')}
              target="_blank"
              rel="noopener noreferrer"
              title="View on block explorer"
              className="text-muted-foreground hover:text-foreground"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </div>

        <DropdownMenuSeparator />

        {/* Balances */}
        <div className="px-2 py-2 space-y-2">
          <div>
            <div className="text-xs text-muted-foreground mb-1">MATIC Balance</div>
            <div className="text-sm font-medium">
              {parseFloat(maticBalance).toFixed(4)} MATIC
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground mb-1">$AUTH Balance</div>
            <div className="text-sm font-medium">
              {parseFloat(authBalance).toFixed(2)} AUTH
            </div>
          </div>
        </div>

        <DropdownMenuSeparator />

        {/* Actions */}
        {!isCorrectNetwork && (
          <>
            <DropdownMenuItem 
              onClick={switchToCorrectNetwork}
              className="gap-2 cursor-pointer text-orange-600 dark:text-orange-400"
            >
              <AlertCircle className="h-4 w-4" />
              Switch to Correct Network
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}

        <DropdownMenuItem 
          onClick={() => disconnect()}
          className="gap-2 cursor-pointer text-red-600 dark:text-red-400"
        >
          <Wallet className="h-4 w-4" />
          Disconnect
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
