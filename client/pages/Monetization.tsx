import { motion } from "framer-motion";
import { Layout } from "@/components/Layout";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/ui/animated";
import { DollarSign, Coins, Gift, Image as ImageIcon, Users, TrendingUp, Zap, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const revenueStreams = [
  {
    icon: Users,
    title: "Reader Subscriptions",
    description: "Readers subscribe monthly to access your exclusive content. You keep 70-85% of subscription revenue.",
    earnings: "70-85% revenue share"
  },
  {
    icon: Gift,
    title: "Tips & Donations",
    description: "Readers can tip you directly for stories they love. One-time or recurring support from your fans.",
    earnings: "Keep 90% of tips"
  },
  {
    icon: ImageIcon,
    title: "NFT Story Sales",
    description: "Mint your stories as collectible NFTs. Readers can own unique or limited editions of your work.",
    earnings: "Set your own price + royalties"
  },
  {
    icon: Coins,
    title: "Creator Fund",
    description: "Automatic monthly payments based on your engagement, followers, and published content quality.",
    earnings: "$100 - $5,000+/month"
  },
  {
    icon: TrendingUp,
    title: "Sponsored Content",
    description: "Partner with brands for sponsored stories and collaborations. Full transparency with your audience.",
    earnings: "Negotiate your rates"
  },
  {
    icon: Zap,
    title: "Premium Features",
    description: "Unlock advanced tools, analytics, and promotional features with our revenue-sharing premium tier.",
    earnings: "Bonus features + exposure"
  },
];

const comparison = [
  { platform: "Traditional Platforms", share: "50-60%", ownership: "Platform owns", crypto: "No", nft: "No" },
  { platform: "AUTHΞR", share: "70-90%", ownership: "You own", crypto: "Yes", nft: "Yes", highlight: true },
];

const howItWorks = [
  {
    step: "1",
    title: "Connect Your Wallet",
    description: "Link a Web3 wallet (MetaMask, WalletConnect) or bank account for fiat payouts."
  },
  {
    step: "2",
    title: "Set Your Pricing",
    description: "Choose subscription tiers, enable tips, and mint NFTs with custom pricing."
  },
  {
    step: "3",
    title: "Create & Publish",
    description: "Write amazing stories and publish them to your growing audience."
  },
  {
    step: "4",
    title: "Get Paid",
    description: "Receive payments instantly (crypto) or monthly (fiat). Track everything in your dashboard."
  },
];

const tips = [
  "Offer tiered subscriptions ($5, $10, $25/month) for different access levels",
  "Build exclusive content for subscribers to increase retention",
  "Mint limited edition NFTs (e.g., first 100 copies) to create urgency",
  "Enable tips on popular stories to capture impulse support",
  "Cross-promote your AUTHΞR content on social media",
  "Collaborate with other creators for co-authored premium content",
  "Use analytics to understand what content drives the most revenue",
  "Engage with your community regularly to build loyal supporters"
];

export default function Monetization() {
  return (
    <Layout>
      {/* Hero Section */}
      <ScrollReveal>
        <section className="mb-24 md:mb-32 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-accent/10 rounded-full mb-6">
              <DollarSign className="w-4 h-4 text-accent" />
              <span className="text-sm font-medium text-accent">Multiple Revenue Streams</span>
            </div>

            <h1 className="font-serif text-5xl md:text-7xl font-bold text-foreground mb-6">
              Earn From Your{" "}
              <span className="bg-gradient-to-r from-accent to-accent/60 bg-clip-text text-transparent">
                Creativity
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Multiple monetization options designed to help you build a sustainable creative career.
              You own your content, you set the prices, you keep the majority.
            </p>
          </motion.div>
        </section>
      </ScrollReveal>

      {/* Revenue Streams */}
      <ScrollReveal>
        <section className="mb-24">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-12 text-center">
            6 Ways to Earn
          </h2>
          
          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {revenueStreams.map((stream, index) => (
              <StaggerItem key={stream.title}>
                <motion.div
                  className="p-8 bg-card border border-border rounded-2xl hover:shadow-xl hover:border-accent/50 transition-all duration-300 h-full"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <div className="p-3 bg-accent/10 rounded-xl w-fit mb-4">
                    <stream.icon className="w-6 h-6 text-accent" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-3">{stream.title}</h3>
                  <p className="text-muted-foreground leading-relaxed mb-4">{stream.description}</p>
                  <div className="mt-auto pt-4 border-t border-border">
                    <span className="text-sm font-semibold text-accent">{stream.earnings}</span>
                  </div>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </section>
      </ScrollReveal>

      {/* Comparison Table */}
      <ScrollReveal>
        <section className="mb-24">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4 text-center">
            How We Compare
          </h2>
          <p className="text-lg text-muted-foreground text-center mb-12 max-w-2xl mx-auto">
            See why creators choose AUTHΞR for monetization
          </p>
          
          <div className="max-w-4xl mx-auto overflow-hidden rounded-2xl border border-border">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-card border-b border-border">
                    <th className="text-left p-4 font-semibold text-foreground">Platform</th>
                    <th className="text-center p-4 font-semibold text-foreground">Revenue Share</th>
                    <th className="text-center p-4 font-semibold text-foreground">Ownership</th>
                    <th className="text-center p-4 font-semibold text-foreground">Crypto Payments</th>
                    <th className="text-center p-4 font-semibold text-foreground">NFT Support</th>
                  </tr>
                </thead>
                <tbody>
                  {comparison.map((row, index) => (
                    <tr
                      key={row.platform}
                      className={`border-b border-border ${row.highlight ? 'bg-accent/5' : 'bg-background'}`}
                    >
                      <td className="p-4 font-medium text-foreground">
                        {row.platform}
                        {row.highlight && <span className="ml-2 text-xs bg-accent text-accent-foreground px-2 py-1 rounded-full">Recommended</span>}
                      </td>
                      <td className="text-center p-4 text-foreground">{row.share}</td>
                      <td className="text-center p-4 text-foreground">{row.ownership}</td>
                      <td className="text-center p-4">
                        {row.crypto === "Yes" ? 
                          <CheckCircle2 className="w-5 h-5 text-accent mx-auto" /> : 
                          <span className="text-muted-foreground">—</span>
                        }
                      </td>
                      <td className="text-center p-4">
                        {row.nft === "Yes" ? 
                          <CheckCircle2 className="w-5 h-5 text-accent mx-auto" /> : 
                          <span className="text-muted-foreground">—</span>
                        }
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* How It Works */}
      <ScrollReveal>
        <section className="mb-24">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-12 text-center">
            Start Earning in 4 Steps
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
            {howItWorks.map((item, index) => (
              <motion.div
                key={item.step}
                className="relative"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15 }}
              >
                <div className="text-6xl font-bold text-accent/20 mb-4">{item.step}</div>
                <h3 className="text-xl font-bold text-foreground mb-3">{item.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </section>
      </ScrollReveal>

      {/* Maximizing Earnings Tips */}
      <ScrollReveal>
        <section className="mb-24">
          <div className="max-w-4xl mx-auto">
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-12 text-center">
              Maximize Your Earnings
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {tips.map((tip, index) => (
                <motion.div
                  key={tip}
                  className="flex items-start gap-3 p-4 bg-card border border-border rounded-xl hover:border-accent/50 transition-all duration-300"
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.05 }}
                >
                  <CheckCircle2 className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                  <span className="text-foreground/90">{tip}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* Stats */}
      <ScrollReveal>
        <section className="mb-24">
          <div className="p-12 md:p-16 bg-gradient-to-br from-accent/10 via-accent/5 to-transparent border border-accent/20 rounded-3xl">
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-12 text-center">
              Creator Success Stats
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {[
                { value: "$12.3M", label: "Total Creator Earnings" },
                { value: "$385", label: "Average Monthly Revenue" },
                { value: "3,200", label: "Earning $500+/month" },
                { value: "89%", label: "Creator Satisfaction" },
              ].map((stat, index) => (
                <motion.div
                  key={stat.label}
                  className="text-center"
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <div className="text-4xl md:text-5xl font-bold text-accent mb-2">{stat.value}</div>
                  <div className="text-muted-foreground">{stat.label}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* CTA */}
      <ScrollReveal>
        <section className="text-center py-16 md:py-20">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">
              Ready to Start Earning?
            </h2>
            <p className="text-lg text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
              Join thousands of creators who are building sustainable careers on AUTHΞR. 
              Multiple revenue streams, fair compensation, true ownership.
            </p>
            <Button
              className="bg-accent hover:bg-accent/90 text-accent-foreground px-10 py-7 text-lg font-semibold rounded-xl shadow-elegant"
              onClick={() => window.location.href = '/sign-up'}
            >
              Create Free Account
            </Button>
          </motion.div>
        </section>
      </ScrollReveal>
    </Layout>
  );
}
