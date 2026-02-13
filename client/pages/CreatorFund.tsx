import { motion } from "framer-motion";
import { Layout } from "@/components/Layout";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/ui/animated";
import { DollarSign, TrendingUp, Users, Award, CheckCircle2, Calendar, Target, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const tiers = [
  {
    name: "Emerging",
    range: "$100 - $500/month",
    criteria: [
      "At least 5 published stories",
      "Minimum 500 followers",
      "10,000+ total reads",
      "Active for 3+ months"
    ],
    color: "from-blue-500/20 to-blue-600/10"
  },
  {
    name: "Rising",
    range: "$500 - $2,000/month",
    criteria: [
      "15+ published stories",
      "Minimum 2,500 followers",
      "50,000+ total reads",
      "Active for 6+ months"
    ],
    color: "from-purple-500/20 to-purple-600/10"
  },
  {
    name: "Established",
    range: "$2,000 - $5,000/month",
    criteria: [
      "30+ published stories",
      "Minimum 10,000 followers",
      "250,000+ total reads",
      "Active for 12+ months"
    ],
    color: "from-accent/20 to-accent/10"
  },
  {
    name: "Elite",
    range: "$5,000+/month",
    criteria: [
      "50+ published stories",
      "Minimum 25,000 followers",
      "1M+ total reads",
      "Consistent top performer"
    ],
    color: "from-amber-500/20 to-amber-600/10"
  },
];

const howItWorks = [
  {
    icon: Target,
    title: "Meet Eligibility",
    description: "Publish quality content consistently and build your audience to meet tier requirements."
  },
  {
    icon: CheckCircle2,
    title: "Automatic Qualification",
    description: "Our system automatically evaluates creators monthly based on performance metrics."
  },
  {
    icon: DollarSign,
    title: "Receive Payments",
    description: "Get paid monthly via crypto or fiat directly to your linked wallet or bank account."
  },
  {
    icon: TrendingUp,
    title: "Grow Your Tier",
    description: "As your audience and engagement grow, you move up tiers and earn more."
  },
];

const benefits = [
  "Predictable monthly income for consistent creators",
  "Rewards quality content, not just virality",
  "No application process - automatic qualification",
  "Transparent, algorithmic allocation based on metrics",
  "Compatible with other revenue streams",
  "Payments in crypto (USDC/ETH) or fiat",
  "Monthly bonuses for exceptional performance",
  "Long-term sustainability focus"
];

export default function CreatorFund() {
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
              <Sparkles className="w-4 h-4 text-accent" />
              <span className="text-sm font-medium text-accent">$1M+ Distributed to Creators</span>
            </div>

            <h1 className="font-serif text-5xl md:text-7xl font-bold text-foreground mb-6">
              Creator{" "}
              <span className="bg-gradient-to-r from-accent to-accent/60 bg-clip-text text-transparent">
                Fund
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Get rewarded for consistent, quality content creation. Earn monthly payments 
              based on your engagement and audience growth.
            </p>
          </motion.div>
        </section>
      </ScrollReveal>

      {/* Stats */}
      <ScrollReveal>
        <section className="mb-24">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
            {[
              { icon: DollarSign, value: "$1.2M", label: "Total Distributed" },
              { icon: Users, value: "3,200", label: "Funded Creators" },
              { icon: TrendingUp, value: "$375", label: "Avg. Monthly Payout" },
              { icon: Calendar, value: "12", label: "Months Active" },
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                className="p-6 md:p-8 bg-card border border-border rounded-2xl text-center hover:shadow-lg hover:border-accent/50 transition-all duration-300"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <stat.icon className="w-8 h-8 text-accent mx-auto mb-3" />
                <div className="text-3xl md:text-4xl font-bold text-accent mb-2">
                  {stat.value}
                </div>
                <div className="text-sm md:text-base text-muted-foreground">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      </ScrollReveal>

      {/* Funding Tiers */}
      <ScrollReveal>
        <section className="mb-24">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4 text-center">
            Funding Tiers
          </h2>
          <p className="text-lg text-muted-foreground text-center mb-12 max-w-2xl mx-auto">
            Earn more as you grow. Four tiers designed to support creators at every stage.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
            {tiers.map((tier, index) => (
              <motion.div
                key={tier.name}
                className={`p-8 bg-gradient-to-br ${tier.color} border border-border rounded-2xl hover:shadow-xl transition-all duration-300`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-bold text-foreground">{tier.name}</h3>
                  <Award className="w-8 h-8 text-accent" />
                </div>
                <div className="text-3xl font-bold text-accent mb-6">{tier.range}</div>
                <div className="space-y-3">
                  {tier.criteria.map((criterion) => (
                    <div key={criterion} className="flex items-start gap-2">
                      <CheckCircle2 className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                      <span className="text-foreground/90">{criterion}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      </ScrollReveal>

      {/* How It Works */}
      <ScrollReveal>
        <section className="mb-24">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-12 text-center">
            How It Works
          </h2>
          
          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {howItWorks.map((step, index) => (
              <StaggerItem key={step.title}>
                <motion.div
                  className="text-center"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <div className="p-4 bg-accent/10 rounded-2xl w-fit mx-auto mb-4">
                    <step.icon className="w-8 h-8 text-accent" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-3">{step.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{step.description}</p>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </section>
      </ScrollReveal>

      {/* Benefits */}
      <ScrollReveal>
        <section className="mb-24">
          <div className="max-w-4xl mx-auto">
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-12 text-center">
              Fund Benefits
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {benefits.map((benefit, index) => (
                <motion.div
                  key={benefit}
                  className="flex items-start gap-3 p-4 bg-card border border-border rounded-xl hover:border-accent/50 transition-all duration-300"
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.05 }}
                >
                  <CheckCircle2 className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                  <span className="text-foreground/90">{benefit}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* FAQ Preview */}
      <ScrollReveal>
        <section className="mb-24">
          <div className="max-w-4xl mx-auto p-8 md:p-12 bg-gradient-to-br from-accent/10 via-accent/5 to-transparent border border-accent/20 rounded-3xl">
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-6 text-center">
              Eligibility & Payment
            </h2>
            <div className="space-y-6 text-lg text-foreground/90 leading-relaxed">
              <div>
                <h3 className="font-bold text-foreground mb-2">When do I get paid?</h3>
                <p className="text-muted-foreground">
                  Payments are processed on the 1st of each month for the previous month's earnings. 
                  You'll receive a detailed breakdown of your fund allocation via email.
                </p>
              </div>
              <div>
                <h3 className="font-bold text-foreground mb-2">How is my tier determined?</h3>
                <p className="text-muted-foreground">
                  Tiers are calculated automatically based on your total followers, published stories, read count, 
                  and account age. The system evaluates these metrics monthly.
                </p>
              </div>
              <div>
                <h3 className="font-bold text-foreground mb-2">Can I earn from multiple sources?</h3>
                <p className="text-muted-foreground">
                  Yes! The Creator Fund works alongside subscriptions, tips, NFT sales, and other monetization methods. 
                  It's designed to supplement your income, not replace it.
                </p>
              </div>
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
              Start Creating, Start Earning
            </h2>
            <p className="text-lg text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
              Join the Creator Fund today and turn your passion for writing into a sustainable income stream.
            </p>
            <Button
              className="bg-accent hover:bg-accent/90 text-accent-foreground px-10 py-7 text-lg font-semibold rounded-xl shadow-elegant"
              onClick={() => window.location.href = '/sign-up'}
            >
              Get Started Free
            </Button>
          </motion.div>
        </section>
      </ScrollReveal>
    </Layout>
  );
}
