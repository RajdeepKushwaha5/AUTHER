import { Layout } from "@/components/Layout";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/ui/animated";
import { motion } from "framer-motion";
import { Shield, Lock, Eye, UserCheck, Database, Globe, AlertCircle, Mail } from "lucide-react";

export default function Privacy() {
  const sections = [
    {
      icon: Database,
      title: "Information We Collect",
      content: [
        "Account information (email, username, profile details)",
        "Content you create (stories, comments, interactions)",
        "Wallet addresses and blockchain transaction data",
        "Usage data and analytics (page views, features used)",
        "Device and browser information",
        "Cookies and similar tracking technologies",
      ],
    },
    {
      icon: Lock,
      title: "How We Use Your Information",
      content: [
        "Provide and maintain our platform services",
        "Process transactions and manage your account",
        "Send important updates and notifications",
        "Improve platform features and user experience",
        "Prevent fraud and ensure platform security",
        "Comply with legal obligations",
      ],
    },
    {
      icon: Shield,
      title: "Data Protection & Security",
      content: [
        "End-to-end encryption for sensitive data",
        "Regular security audits and penetration testing",
        "Secure storage with industry-standard protocols",
        "Access controls and authentication measures",
        "Regular backups and disaster recovery plans",
        "GDPR and CCPA compliance standards",
      ],
    },
    {
      icon: Eye,
      title: "Your Privacy Rights",
      content: [
        "Access your personal data at any time",
        "Request correction of inaccurate information",
        "Delete your account and associated data",
        "Export your data in portable formats",
        "Opt-out of marketing communications",
        "Object to automated decision-making",
      ],
    },
    {
      icon: Globe,
      title: "Third-Party Services",
      content: [
        "Blockchain networks for NFT and token operations",
        "IPFS for decentralized content storage",
        "Analytics providers for usage insights",
        "Payment processors for transactions",
        "Email service providers for communications",
        "We carefully vet all third-party integrations",
      ],
    },
    {
      icon: UserCheck,
      title: "Cookies & Tracking",
      content: [
        "Essential cookies for platform functionality",
        "Performance cookies for analytics",
        "Preference cookies for your settings",
        "You can manage cookie preferences anytime",
        "We don't sell your data to advertisers",
        "Minimal tracking, maximum transparency",
      ],
    },
  ];

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/20">
        {/* Hero Section */}
        <ScrollReveal>
          <div className="relative border-b border-border/40 bg-gradient-to-br from-accent/5 via-background to-background overflow-hidden">
            <div className="absolute inset-0 bg-grid-white/5 [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)]" />
            
            <div className="relative max-w-6xl mx-auto px-6 py-24 md:py-32">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-center"
              >
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/20 mb-6">
                  <Shield className="w-4 h-4 text-accent" />
                  <span className="text-sm font-medium text-accent">Your Privacy Matters</span>
                </div>
                
                <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-br from-foreground via-foreground to-muted-foreground bg-clip-text text-transparent">
                  Privacy Policy
                </h1>
                
                <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
                  We're committed to protecting your privacy and being transparent about how we collect, 
                  use, and safeguard your information.
                </p>
                
                <div className="mt-8 flex items-center justify-center gap-6 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                    <span>GDPR Compliant</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                    <span>CCPA Compliant</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                    <span>Last Updated: Nov 7, 2025</span>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </ScrollReveal>

        {/* Main Content */}
        <div className="max-w-6xl mx-auto px-6 py-20">
          <StaggerContainer className="space-y-12">
            {sections.map((section, index) => (
              <StaggerItem key={section.title}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="group relative"
                >
                  <div className="absolute -inset-4 bg-gradient-to-r from-accent/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl" />
                  
                  <div className="relative p-8 rounded-2xl border border-border/50 bg-card/50 backdrop-blur-sm hover:border-accent/30 transition-colors">
                    <div className="flex items-start gap-4 mb-6">
                      <div className="p-3 rounded-xl bg-accent/10 text-accent group-hover:scale-110 transition-transform">
                        <section.icon className="w-6 h-6" />
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold mb-2">{section.title}</h2>
                      </div>
                    </div>
                    
                    <ul className="space-y-3">
                      {section.content.map((item, i) => (
                        <li key={i} className="flex items-start gap-3 text-muted-foreground">
                          <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-accent flex-shrink-0" />
                          <span className="leading-relaxed">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerContainer>

          {/* Data Retention */}
          <ScrollReveal delay={0.6}>
            <div className="mt-16 p-8 rounded-2xl border border-border/50 bg-gradient-to-br from-accent/5 to-background">
              <div className="flex items-start gap-4 mb-6">
                <AlertCircle className="w-6 h-6 text-accent flex-shrink-0 mt-1" />
                <div>
                  <h2 className="text-2xl font-bold mb-4">Data Retention</h2>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    We retain your personal information only for as long as necessary to fulfill the purposes 
                    outlined in this privacy policy. When you delete your account, we will remove your personal 
                    data within 30 days, except where we are required to retain it for legal compliance.
                  </p>
                  <p className="text-muted-foreground leading-relaxed">
                    Published content on the blockchain (NFTs, transactions) cannot be deleted due to the 
                    immutable nature of blockchain technology. However, we can remove associated metadata 
                    from our centralized databases.
                  </p>
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* Contact Section */}
          <ScrollReveal delay={0.7}>
            <div className="mt-16 p-8 rounded-2xl border border-accent/20 bg-gradient-to-br from-accent/10 to-background text-center">
              <Mail className="w-12 h-12 text-accent mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-4">Questions About Privacy?</h2>
              <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
                If you have any questions about this Privacy Policy or how we handle your data, 
                please don't hesitate to contact us.
              </p>
              <a 
                href="mailto:privacy@auther.app" 
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-accent text-accent-foreground font-medium hover:bg-accent/90 transition-colors"
              >
                <Mail className="w-4 h-4" />
                privacy@auther.app
              </a>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </Layout>
  );
}
