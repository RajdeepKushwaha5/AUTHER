import { useState } from "react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Copy,
  Download,
  Send,
  ArrowUpRight,
  ArrowDownLeft,
  Wallet,
  CreditCard,
} from "lucide-react";

interface Transaction {
  id: string;
  type: "deposit" | "withdrawal" | "tip" | "sale";
  amount: string;
  currency: "ETH" | "USD";
  description: string;
  timestamp: string;
  status: "completed" | "pending";
}

export default function WalletPage() {
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState(
    "0x742d35Cc6634C0532925a3b844Bc...8b47"
  );
  const [showConnectModal, setShowConnectModal] = useState(false);

  const balance = {
    crypto: "2.54",
    fiat: "$3,245.50",
  };

  const transactions: Transaction[] = [
    {
      id: "1",
      type: "sale",
      amount: "0.85",
      currency: "ETH",
      description: "NFT mint sale - Web3 for Creators",
      timestamp: "2 days ago",
      status: "completed",
    },
    {
      id: "2",
      type: "tip",
      amount: "$42.50",
      currency: "USD",
      description: "Tips from readers",
      timestamp: "3 days ago",
      status: "completed",
    },
    {
      id: "3",
      type: "withdrawal",
      amount: "$500",
      currency: "USD",
      description: "Withdrawal to bank account",
      timestamp: "5 days ago",
      status: "completed",
    },
    {
      id: "4",
      type: "sale",
      amount: "1.2",
      currency: "ETH",
      description: "NFT mint sale - Future of Publishing",
      timestamp: "1 week ago",
      status: "completed",
    },
  ];

  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="font-serif text-h1 text-foreground mb-2">
            Wallet & Earnings
          </h1>
          <p className="text-lg text-muted-foreground">
            Manage your crypto wallet, track earnings, and withdraw your
            creative income
          </p>
        </div>

        {/* Connect Wallet Section */}
        {!walletConnected ? (
          <Card className="p-8 border-2 border-accent/20 bg-accent/5">
            <div className="max-w-2xl">
              <div className="flex items-center gap-4 mb-6">
                <div className="p-3 bg-accent/20 rounded-lg">
                  <Wallet className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <h2 className="font-serif text-h3 text-foreground">
                    Connect Your Wallet
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Earn crypto from NFT sales, tips, and monetization
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <Button
                  onClick={() => setWalletConnected(true)}
                  className="h-14 bg-accent hover:bg-accent/90 text-accent-foreground flex items-center justify-center gap-2"
                >
                  <svg
                    className="w-5 h-5"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z" />
                  </svg>
                  Connect MetaMask
                </Button>

                <Button
                  variant="outline"
                  className="h-14 border-2 border-border hover:border-accent"
                >
                  <svg
                    className="w-5 h-5"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6z" />
                  </svg>
                  WalletConnect
                </Button>
              </div>

              <p className="text-sm text-muted-foreground">
                Your wallet is completely secure. AUTHΞR never has access to
                your private keys.
              </p>
            </div>
          </Card>
        ) : (
          <>
            {/* Wallet Connected State */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Crypto Balance */}
              <Card className="p-8 border-2 border-border bg-gradient-to-br from-accent/10 to-transparent">
                <div className="flex items-start justify-between mb-8">
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">
                      Crypto Balance
                    </p>
                    <p className="text-h2 font-serif font-bold text-foreground">
                      {balance.crypto}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">ETH</p>
                  </div>
                  <div className="p-3 bg-accent/20 rounded-lg">
                    <svg
                      className="w-6 h-6 text-accent"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" />
                    </svg>
                  </div>
                </div>

                <div className="space-y-3">
                  <Button
                    variant="outline"
                    className="w-full border-accent text-accent hover:bg-accent/5 flex items-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    Send
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full border-accent text-accent hover:bg-accent/5 flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Receive
                  </Button>
                </div>

                {/* Wallet Address */}
                <div className="mt-6 pt-6 border-t border-border">
                  <p className="text-xs text-muted-foreground mb-2">
                    Wallet Address
                  </p>
                  <div className="flex items-center gap-2">
                    <code className="text-xs font-mono text-foreground bg-secondary px-3 py-2 rounded flex-1">
                      {walletAddress}
                    </code>
                    <button className="p-2 hover:bg-secondary rounded-lg transition-colors">
                      <Copy className="w-4 h-4 text-muted-foreground" />
                    </button>
                  </div>
                </div>
              </Card>

              {/* Fiat Balance */}
              <Card className="p-8 border-2 border-border bg-gradient-to-br from-secondary/50 to-transparent">
                <div className="flex items-start justify-between mb-8">
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">
                      Fiat Balance
                    </p>
                    <p className="text-h2 font-serif font-bold text-foreground">
                      {balance.fiat}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">USD</p>
                  </div>
                  <div className="p-3 bg-secondary rounded-lg">
                    <CreditCard className="w-6 h-6 text-foreground" />
                  </div>
                </div>

                <div className="space-y-3">
                  <Button
                    variant="outline"
                    className="w-full border-border hover:border-accent flex items-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    Withdraw to Bank
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full border-border hover:border-accent flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Add Payment Method
                  </Button>
                </div>

                {/* Linked Banks */}
                <div className="mt-6 pt-6 border-t border-border">
                  <p className="text-xs text-muted-foreground mb-3">
                    Linked Bank Accounts
                  </p>
                  <div className="p-3 bg-secondary rounded-lg">
                    <p className="text-sm font-medium text-foreground">
                      Bank of America ****5432
                    </p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Transaction History */}
            <div>
              <h2 className="font-serif text-h2 text-foreground mb-6">
                Transaction History
              </h2>

              <Card className="border-2 border-border overflow-hidden">
                <div className="divide-y divide-border">
                  {transactions.map((tx) => (
                    <div
                      key={tx.id}
                      className="p-6 hover:bg-secondary/50 transition-colors flex items-center justify-between"
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={`p-3 rounded-full ${
                            tx.type === "deposit" || tx.type === "sale"
                              ? "bg-green-100 dark:bg-green-950/30"
                              : "bg-red-100 dark:bg-red-950/30"
                          }`}
                        >
                          {tx.type === "deposit" || tx.type === "sale" ? (
                            <ArrowDownLeft className="w-5 h-5 text-green-600" />
                          ) : (
                            <ArrowUpRight className="w-5 h-5 text-red-600" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-foreground">
                            {tx.description}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {tx.timestamp}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <Badge
                          variant={
                            tx.status === "completed"
                              ? "default"
                              : "secondary"
                          }
                          className="text-xs"
                        >
                          {tx.status}
                        </Badge>
                        <p className="font-serif font-bold text-foreground min-w-24 text-right">
                          {tx.type === "deposit" || tx.type === "tip"
                            ? "+"
                            : "-"}
                          {tx.amount}{" "}
                          <span className="text-sm text-muted-foreground">
                            {tx.currency}
                          </span>
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              <div className="text-center mt-6">
                <Button variant="ghost" className="text-accent">
                  View Full Transaction History
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
