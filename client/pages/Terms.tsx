import { Layout } from "@/components/Layout";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/ui/animated";
import { motion } from "framer-motion";
import { Scale, FileText, AlertTriangle, UserX, Shield, Clock, DollarSign, BookOpen } from "lucide-react";

export default function Terms() {
  const sections = [
    {
      icon: FileText,
      title: "1. Acceptance of Terms",
      content: `By accessing and using AUTHΞR, you accept and agree to be bound by the terms and provision of this agreement. 
      If you do not agree to these Terms of Service, please do not use our platform. We reserve the right to modify these 
      terms at any time, and will notify users of any material changes.`,
    },
    {
      icon: UserX,
      title: "2. User Accounts & Eligibility",
      content: `You must be at least 13 years old to use AUTHΞR. By creating an account, you represent that all information 
      provided is accurate and current. You are responsible for maintaining the confidentiality of your account credentials. 
      We reserve the right to suspend or terminate accounts that violate our terms or community guidelines.`,
    },
    {
      icon: BookOpen,
      title: "3. Content Ownership & Rights",
      content: `You retain full ownership of the content you create on AUTHΞR. By posting content, you grant us a non-exclusive, 
      worldwide, royalty-free license to display, distribute, and promote your work on our platform. You are solely responsible 
      for ensuring you have the rights to post your content and that it doesn't infringe on others' intellectual property.`,
    },
    {
      icon: Shield,
      title: "4. Prohibited Activities",
      content: `Users may not: (a) post illegal, harmful, or offensive content; (b) impersonate others or misrepresent affiliations; 
      (c) attempt to hack, disrupt, or compromise platform security; (d) use automated systems to scrape content; (e) engage in 
      spam, phishing, or fraudulent activities; (f) harass, threaten, or abuse other users.`,
    },
    {
      icon: DollarSign,
      title: "5. Monetization & Payments",
      content: `AUTHΞR facilitates various monetization features including tips, subscriptions, and NFT sales. We take a platform 
      fee as disclosed in our pricing. You are responsible for any applicable taxes on your earnings. Payment processing is handled 
      by third-party providers subject to their terms. We reserve the right to withhold payments for suspicious activity.`,
    },
    {
      icon: AlertTriangle,
      title: "6. Liability & Disclaimers",
      content: `AUTHΞR is provided "as is" without warranties of any kind. We are not liable for user-generated content, service 
      interruptions, data loss, or indirect damages. Our total liability shall not exceed the amount you paid us in the past 12 months. 
      Users agree to indemnify AUTHΞR against claims arising from their use of the platform.`,
    },
    {
      icon: Scale,
      title: "7. Dispute Resolution",
      content: `Any disputes shall be resolved through binding arbitration in accordance with applicable laws. You waive the right 
      to participate in class action lawsuits. These terms are governed by the laws of the jurisdiction where AUTHΞR is incorporated, 
      without regard to conflict of law provisions.`,
    },
    {
      icon: Clock,
      title: "8. Termination",
      content: `We may suspend or terminate your access immediately for violations of these terms. Upon termination, your right to 
      use the platform ceases, but provisions regarding content ownership, liability, and dispute resolution survive. You may delete 
      your account at any time, subject to our data retention policies.`,
    },
  ];

  const keyPoints = [
    {
      title: "Content Moderation",
      description: "We review reported content and may remove material that violates our guidelines",
    },
    {
      title: "Platform Fees",
      description: "Standard fees apply to monetization features, clearly disclosed before transactions",
    },
    {
      title: "Blockchain Transactions",
      description: "Web3 features are subject to network fees and blockchain immutability",
    },
    {
      title: "Data Protection",
      description: "We comply with GDPR, CCPA, and other privacy regulations",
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
                  <Scale className="w-4 h-4 text-accent" />
                  <span className="text-sm font-medium text-accent">Legal Terms</span>
                </div>
                
                <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-br from-foreground via-foreground to-muted-foreground bg-clip-text text-transparent">
                  Terms of Service
                </h1>
                
                <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
                  Please read these terms carefully before using AUTHΞR. By using our platform, 
                  you agree to be bound by these terms and conditions.
                </p>
                
                <div className="mt-8 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  <span>Last Updated: November 7, 2025</span>
                </div>
              </motion.div>
            </div>
          </div>
        </ScrollReveal>

        {/* Main Content */}
        <div className="max-w-6xl mx-auto px-6 py-20">
          {/* Key Points */}
          <ScrollReveal>
            <div className="mb-16 grid grid-cols-1 md:grid-cols-2 gap-6">
              {keyPoints.map((point, index) => (
                <motion.div
                  key={point.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="p-6 rounded-xl border border-accent/20 bg-accent/5 hover:bg-accent/10 transition-colors"
                >
                  <h3 className="font-bold mb-2">{point.title}</h3>
                  <p className="text-sm text-muted-foreground">{point.description}</p>
                </motion.div>
              ))}
            </div>
          </ScrollReveal>

          {/* Terms Sections */}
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
                    <div className="flex items-start gap-4 mb-4">
                      <div className="p-3 rounded-xl bg-accent/10 text-accent group-hover:scale-110 transition-transform">
                        <section.icon className="w-6 h-6" />
                      </div>
                      <div className="flex-1">
                        <h2 className="text-2xl font-bold mb-4">{section.title}</h2>
                        <p className="text-muted-foreground leading-relaxed">
                          {section.content}
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerContainer>

          {/* Important Notice */}
          <ScrollReveal delay={0.6}>
            <div className="mt-16 p-8 rounded-2xl border border-amber-500/20 bg-amber-500/5">
              <div className="flex items-start gap-4">
                <AlertTriangle className="w-6 h-6 text-amber-500 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="text-xl font-bold mb-3 text-amber-500">Important Notice</h3>
                  <p className="text-muted-foreground leading-relaxed mb-3">
                    These terms constitute a legally binding agreement. By using AUTHΞR, you acknowledge 
                    that you have read, understood, and agree to be bound by these terms.
                  </p>
                  <p className="text-muted-foreground leading-relaxed">
                    If you have questions about these terms, please contact our legal team at{" "}
                    <a href="mailto:legal@auther.app" className="text-accent hover:underline">
                      legal@auther.app
                    </a>
                  </p>
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* Changes to Terms */}
          <ScrollReveal delay={0.7}>
            <div className="mt-12 p-8 rounded-2xl border border-border/50 bg-card/50">
              <h3 className="text-xl font-bold mb-4">Changes to These Terms</h3>
              <p className="text-muted-foreground leading-relaxed">
                We may update these Terms of Service from time to time. We will notify you of any material 
                changes by email or through a prominent notice on our platform. Your continued use of AUTHΞR 
                after such modifications constitutes your acceptance of the updated terms. We recommend reviewing 
                these terms periodically to stay informed of any changes.
              </p>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </Layout>
  );
}
