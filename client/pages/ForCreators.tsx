import { motion } from "framer-motion";
import { Layout } from "@/components/Layout";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/ui/animated";
import { PenTool, Coins, Users, Shield, TrendingUp, Sparkles, CheckCircle2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const features = [
  {
    icon: PenTool,
    title: "AI-Powered Writing Tools",
    description: "Get intelligent suggestions, grammar corrections, and style improvements while maintaining your unique voice."
  },
  {
    icon: Coins,
    title: "Multiple Revenue Streams",
    description: "Earn from subscriptions, tips, NFT sales, and our Creator Fund. Multiple ways to monetize your creativity."
  },
  {
    icon: Shield,
    title: "True Ownership",
    description: "Your content is stored on blockchain with immutable proof of authorship. You own your work, forever."
  },
  {
    icon: Users,
    title: "Engaged Community",
    description: "Build meaningful relationships with readers who genuinely appreciate and support your work."
  },
  {
    icon: TrendingUp,
    title: "Growth Analytics",
    description: "Track your performance with detailed insights into readership, earnings, and engagement metrics."
  },
  {
    icon: Sparkles,
    title: "NFT Minting",
    description: "Turn your stories into collectible NFTs that readers can own, creating new revenue opportunities."
  },
];

const steps = [
  {
    number: "01",
    title: "Create Your Profile",
    description: "Sign up and set up your creator profile in minutes. Connect your wallet and you're ready to go."
  },
  {
    number: "02",
    title: "Write & Publish",
    description: "Use our intuitive editor with AI assistance to craft compelling stories. Publish with one click."
  },
  {
    number: "03",
    title: "Grow Your Audience",
    description: "Engage with readers, build your community, and let your stories reach the right audience."
  },
  {
    number: "04",
    title: "Earn & Own",
    description: "Get paid fairly for your work through multiple channels. Your content, your ownership, your income."
  },
];

const benefits = [
  "No gatekeepers - publish directly to your audience",
  "70-90% revenue share (vs. 50% on traditional platforms)",
  "Blockchain-verified authorship and timestamps",
  "Access to Creator Fund for consistent creators",
  "Community-driven content moderation via DAO",
  "Global reach with payment in crypto or fiat",
  "Collaboration tools for co-authoring and partnerships",
  "Premium support and creator resources"
];

export default function ForCreators() {
  const navigate = useNavigate();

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
              <span className="text-sm font-medium text-accent">For Writers & Storytellers</span>
            </div>

            <h1 className="font-serif text-5xl md:text-7xl font-bold text-foreground mb-6">
              Build Your{" "}
              <span className="bg-gradient-to-r from-accent to-accent/60 bg-clip-text text-transparent">
                Creative Career
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed mb-10">
              Join 50,000+ creators who are earning fairly, owning their content, and building 
              sustainable careers on AUTHΞR.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button
                className="bg-accent hover:bg-accent/90 text-accent-foreground px-8 py-6 text-lg font-semibold rounded-xl shadow-elegant"
                onClick={() => navigate('/sign-up')}
              >
                Start Creating Free
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
              <Button
                variant="outline"
                className="border-2 border-border hover:border-accent hover:bg-accent/5 px-8 py-6 text-lg rounded-xl"
                onClick={() => navigate('/testimonials')}
              >
                See Creator Stories
              </Button>
            </div>
          </motion.div>
        </section>
      </ScrollReveal>

      {/* Features Grid */}
      <ScrollReveal>
        <section className="mb-24">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-12 text-center">
            Everything You Need to Succeed
          </h2>
          
          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {features.map((feature, index) => (
              <StaggerItem key={feature.title}>
                <motion.div
                  className="p-8 bg-card border border-border rounded-2xl hover:shadow-xl hover:border-accent/50 transition-all duration-300 h-full"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <div className="p-3 bg-accent/10 rounded-xl w-fit mb-4">
                    <feature.icon className="w-6 h-6 text-accent" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </section>
      </ScrollReveal>

      {/* How It Works */}
      <ScrollReveal>
        <section className="mb-24">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4 text-center">
            How It Works
          </h2>
          <p className="text-lg text-muted-foreground text-center mb-12 max-w-2xl mx-auto">
            Get started in minutes and begin building your creative career
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
            {steps.map((step, index) => (
              <motion.div
                key={step.number}
                className="relative"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15 }}
              >
                <div className="text-6xl font-bold text-accent/20 mb-4">{step.number}</div>
                <h3 className="text-xl font-bold text-foreground mb-3">{step.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{step.description}</p>
                
                {/* Connector Line (except for last item) */}
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-12 left-full w-full h-0.5 bg-gradient-to-r from-accent/40 to-transparent -translate-x-8" />
                )}
              </motion.div>
            ))}
          </div>
        </section>
      </ScrollReveal>

      {/* Benefits List */}
      <ScrollReveal>
        <section className="mb-24">
          <div className="max-w-4xl mx-auto">
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-12 text-center">
              Why Creators Choose AUTHΞR
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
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

      {/* Stats */}
      <ScrollReveal>
        <section className="mb-24">
          <div className="p-12 md:p-16 bg-gradient-to-br from-accent/10 via-accent/5 to-transparent border border-accent/20 rounded-3xl">
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-12 text-center">
              Join a Thriving Community
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {[
                { value: "50,000+", label: "Active Creators" },
                { value: "$12.3M", label: "Total Earnings" },
                { value: "2.5M", label: "Stories Published" },
                { value: "4.9/5", label: "Creator Rating" },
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
              Ready to Get Started?
            </h2>
            <p className="text-lg text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
              Join AUTHΞR today and start building a sustainable creative career with true ownership 
              and fair compensation.
            </p>
            <Button
              className="bg-accent hover:bg-accent/90 text-accent-foreground px-10 py-7 text-lg font-semibold rounded-xl shadow-elegant"
              onClick={() => navigate('/sign-up')}
            >
              Create Your Free Account
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </motion.div>
        </section>
      </ScrollReveal>
    </Layout>
  );
}
