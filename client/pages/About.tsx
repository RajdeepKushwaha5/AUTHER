import { motion } from "framer-motion";
import { Layout } from "@/components/Layout";
import { 
  BookOpen, 
  Users, 
  Shield, 
  Sparkles, 
  Globe, 
  Zap,
  Heart,
  TrendingUp 
} from "lucide-react";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/ui/animated";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

export default function About() {
  const navigate = useNavigate();

  const values = [
    {
      icon: BookOpen,
      title: "Creative Freedom",
      description: "Write what matters to you, without algorithmic interference or arbitrary content policies."
    },
    {
      icon: Shield,
      title: "True Ownership",
      description: "Your content is yours. Blockchain technology ensures immutable proof of authorship and ownership."
    },
    {
      icon: Users,
      title: "Community First",
      description: "DAO governance means creators have real say in platform decisions and policy changes."
    },
    {
      icon: Sparkles,
      title: "Fair Compensation",
      description: "Direct monetization, NFT sales, and Creator Fund rewards ensure writers earn what they deserve."
    },
  ];

  const milestones = [
    { year: "2023", event: "AUTHΞR Founded", description: "Started with a vision to revolutionize digital storytelling" },
    { year: "2024", event: "Blockchain Integration", description: "Launched NFT minting and Web3 wallet integration" },
    { year: "2024", event: "Creator Fund Launch", description: "$5M fund established to reward quality content" },
    { year: "2025", event: "50K+ Creators", description: "Reached 50,000 active creators milestone" },
    { year: "2025", event: "DAO Governance", description: "Community-driven decision making goes live" },
  ];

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
            <h1 className="font-serif text-5xl md:text-7xl font-bold text-foreground mb-6">
              Reimagining Digital{" "}
              <span className="bg-gradient-to-r from-accent to-accent/60 bg-clip-text text-transparent">
                Storytelling
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed mb-8">
              AUTHΞR is a Web3-powered platform where writers own their content, 
              earn fairly, and build meaningful communities around their work.
            </p>

            <div className="flex flex-wrap justify-center gap-4">
              <Button 
                size="lg" 
                onClick={() => navigate('/signup')}
                className="bg-gradient-to-r from-accent to-accent/80 hover:from-accent/90 hover:to-accent/70"
              >
                Start Writing
              </Button>
              <Button 
                size="lg" 
                variant="outline"
                onClick={() => navigate('/testimonials')}
              >
                Read Testimonials
              </Button>
            </div>
          </motion.div>
        </section>
      </ScrollReveal>

      {/* Mission Statement */}
      <ScrollReveal>
        <section className="mb-24 md:mb-32">
          <div className="max-w-4xl mx-auto">
            <motion.div
              className="p-8 md:p-12 bg-gradient-to-br from-accent/10 via-card to-secondary border border-accent/20 rounded-3xl"
              whileHover={{ scale: 1.02 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <div className="flex items-center gap-3 mb-6">
                <Heart className="w-8 h-8 text-accent" />
                <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground">
                  Our Mission
                </h2>
              </div>
              <p className="text-lg md:text-xl text-foreground/90 leading-relaxed">
                We believe storytelling is fundamental to human connection, yet digital creators 
                have been systematically undervalued and exploited by traditional platforms. 
                AUTHΞR changes this by leveraging blockchain technology to give writers true 
                ownership of their work, transparent monetization, and community governance. 
                We're building a sustainable ecosystem where quality content thrives and creators 
                are fairly compensated for their contributions to culture and knowledge.
              </p>
            </motion.div>
          </div>
        </section>
      </ScrollReveal>

      {/* Core Values */}
      <ScrollReveal>
        <section className="mb-24 md:mb-32">
          <div className="text-center mb-12">
            <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-4">
              What We Stand For
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              The principles that guide everything we build
            </p>
          </div>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {values.map((value) => (
              <StaggerItem key={value.title}>
                <motion.div
                  className="p-8 bg-card border border-border rounded-2xl hover:shadow-xl transition-all duration-300 hover:border-accent/50"
                  whileHover={{ y: -5 }}
                >
                  <value.icon className="w-12 h-12 text-accent mb-4" />
                  <h3 className="text-2xl font-bold text-foreground mb-3">{value.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{value.description}</p>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </section>
      </ScrollReveal>

      {/* Timeline */}
      <ScrollReveal>
        <section className="mb-24 md:mb-32">
          <div className="text-center mb-12">
            <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-4">
              Our Journey
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Key milestones in building the future of digital publishing
            </p>
          </div>

          <div className="max-w-3xl mx-auto">
            <div className="space-y-8">
              {milestones.map((milestone, index) => (
                <motion.div
                  key={milestone.year}
                  className="flex gap-6"
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <div className="flex flex-col items-center">
                    <div className="w-16 h-16 rounded-full bg-accent/10 border-2 border-accent flex items-center justify-center flex-shrink-0">
                      <TrendingUp className="w-6 h-6 text-accent" />
                    </div>
                    {index !== milestones.length - 1 && (
                      <div className="w-0.5 h-full bg-accent/20 my-2" />
                    )}
                  </div>
                  <div className="pb-8">
                    <div className="inline-block px-3 py-1 bg-accent/10 rounded-full text-accent font-semibold text-sm mb-2">
                      {milestone.year}
                    </div>
                    <h3 className="text-xl font-bold text-foreground mb-2">{milestone.event}</h3>
                    <p className="text-muted-foreground">{milestone.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* Stats */}
      <ScrollReveal>
        <section className="mb-24 md:mb-32">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { value: "50,000+", label: "Active Creators" },
              { value: "2.5M+", label: "Stories Published" },
              { value: "$12.3M", label: "Creator Earnings" },
              { value: "150+", label: "Countries" },
            ].map((stat) => (
              <motion.div
                key={stat.label}
                className="text-center p-6 bg-gradient-to-br from-card to-secondary border border-border rounded-2xl"
                whileHover={{ scale: 1.05 }}
              >
                <div className="text-3xl md:text-4xl font-bold text-accent mb-2">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </section>
      </ScrollReveal>

      {/* CTA Section */}
      <ScrollReveal>
        <section className="mb-24">
          <motion.div
            className="p-12 bg-gradient-to-r from-accent/10 to-accent/5 border border-accent/20 rounded-3xl text-center"
            whileHover={{ scale: 1.02 }}
          >
            <Globe className="w-16 h-16 text-accent mx-auto mb-6" />
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">
              Join the Revolution
            </h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Be part of a global community that's redefining how stories are created, 
              shared, and valued in the digital age.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button 
                size="lg"
                onClick={() => navigate('/signup')}
                className="bg-gradient-to-r from-accent to-accent/80 hover:from-accent/90 hover:to-accent/70"
              >
                <Zap className="w-4 h-4 mr-2" />
                Get Started Free
              </Button>
              <Button 
                size="lg" 
                variant="outline"
                onClick={() => navigate('/for-creators')}
              >
                Learn More
              </Button>
            </div>
          </motion.div>
        </section>
      </ScrollReveal>
    </Layout>
  );
}
