import { motion } from "framer-motion";
import { Layout } from "@/components/Layout";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/ui/animated";
import { Shield, Heart, Users, AlertTriangle, CheckCircle2, BookOpen, MessageSquare, Flag } from "lucide-react";

const principles = [
  {
    icon: Heart,
    title: "Respect & Kindness",
    description: "Treat all community members with respect. Constructive criticism is welcome; personal attacks are not."
  },
  {
    icon: BookOpen,
    title: "Original Content",
    description: "Share your own work. Plagiarism and copyright infringement are strictly prohibited."
  },
  {
    icon: Users,
    title: "Inclusive Community",
    description: "AUTHΞR welcomes creators from all backgrounds. Discrimination of any kind is not tolerated."
  },
  {
    icon: Shield,
    title: "Safe Environment",
    description: "We're committed to maintaining a safe platform for all users, especially minors."
  },
];

const prohibited = [
  {
    title: "Hate Speech & Harassment",
    items: [
      "Content promoting hatred based on race, ethnicity, religion, gender, sexual orientation, disability, or age",
      "Targeted harassment, bullying, or doxxing of individuals",
      "Threats of violence or harm against any person or group"
    ]
  },
  {
    title: "Illegal & Harmful Content",
    items: [
      "Content depicting or promoting illegal activities",
      "Child sexual abuse material (CSAM) in any form",
      "Content encouraging self-harm, suicide, or eating disorders",
      "Non-consensual intimate imagery or deepfakes"
    ]
  },
  {
    title: "Spam & Manipulation",
    items: [
      "Misleading metadata, clickbait, or deceptive practices",
      "Artificial inflation of metrics (fake followers, views, etc.)",
      "Excessive self-promotion or spam comments",
      "Impersonation of individuals or organizations"
    ]
  },
  {
    title: "Copyright & IP Violations",
    items: [
      "Publishing work you don't own or have rights to",
      "Plagiarism or uncredited use of others' content",
      "Trademark infringement or brand impersonation",
      "Circumventing DRM or unauthorized distribution"
    ]
  },
];

const mature = [
  "Mark mature content appropriately with content warnings",
  "Sexual content must be consensual and age-appropriate",
  "Violence must be clearly fictional and not gratuitous",
  "Drug/alcohol content should not promote harmful behavior",
  "Profanity is allowed but should serve the narrative"
];

const moderation = [
  {
    icon: Flag,
    title: "Community Reporting",
    description: "Users can flag content that violates guidelines. All reports are reviewed by moderators."
  },
  {
    icon: Users,
    title: "DAO Governance",
    description: "Major policy decisions are voted on by the community through our decentralized governance system."
  },
  {
    icon: MessageSquare,
    title: "Appeals Process",
    description: "If your content is removed, you can appeal the decision. We believe in transparency and fairness."
  },
  {
    icon: CheckCircle2,
    title: "Proactive Moderation",
    description: "AI-assisted scanning combined with human review helps catch violations early."
  },
];

const consequences = [
  { violation: "First Minor Violation", action: "Warning + Content Removal" },
  { violation: "Repeated Minor Violations", action: "Temporary Suspension (7-30 days)" },
  { violation: "Serious Violation", action: "Account Suspension (30-90 days)" },
  { violation: "Severe or Illegal Content", action: "Permanent Ban + Report to Authorities" },
];

export default function Guidelines() {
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
              <Shield className="w-4 h-4 text-accent" />
              <span className="text-sm font-medium text-accent">Community Standards</span>
            </div>

            <h1 className="font-serif text-5xl md:text-7xl font-bold text-foreground mb-6">
              Community{" "}
              <span className="bg-gradient-to-r from-accent to-accent/60 bg-clip-text text-transparent">
                Guidelines
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Our guidelines ensure AUTHΞR remains a safe, respectful, and creative space for all writers and readers.
            </p>
          </motion.div>
        </section>
      </ScrollReveal>

      {/* Core Principles */}
      <ScrollReveal>
        <section className="mb-24">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-12 text-center">
            Core Principles
          </h2>
          
          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
            {principles.map((principle, index) => (
              <StaggerItem key={principle.title}>
                <motion.div
                  className="p-8 bg-card border border-border rounded-2xl hover:shadow-xl hover:border-accent/50 transition-all duration-300 h-full"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <div className="p-3 bg-accent/10 rounded-xl w-fit mb-4">
                    <principle.icon className="w-6 h-6 text-accent" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-3">{principle.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{principle.description}</p>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </section>
      </ScrollReveal>

      {/* Prohibited Content */}
      <ScrollReveal>
        <section className="mb-24">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4 text-center">
            Prohibited Content
          </h2>
          <p className="text-lg text-muted-foreground text-center mb-12 max-w-2xl mx-auto">
            The following types of content are not allowed on AUTHΞR
          </p>
          
          <div className="space-y-8 max-w-4xl mx-auto">
            {prohibited.map((category, index) => (
              <motion.div
                key={category.title}
                className="p-6 md:p-8 bg-card border-2 border-red-500/20 rounded-2xl"
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <AlertTriangle className="w-6 h-6 text-red-500" />
                  <h3 className="text-xl font-bold text-foreground">{category.title}</h3>
                </div>
                <ul className="space-y-2">
                  {category.items.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-foreground/90">
                      <div className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0 mt-2" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </section>
      </ScrollReveal>

      {/* Mature Content Policy */}
      <ScrollReveal>
        <section className="mb-24">
          <div className="max-w-4xl mx-auto p-8 md:p-12 bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/20 rounded-3xl">
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-6 text-center">
              Mature Content Policy
            </h2>
            <p className="text-lg text-muted-foreground text-center mb-8">
              Mature content is allowed with proper labeling and restrictions
            </p>
            <div className="space-y-4">
              {mature.map((rule, index) => (
                <motion.div
                  key={rule}
                  className="flex items-start gap-3"
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.05 }}
                >
                  <CheckCircle2 className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <span className="text-foreground/90 text-lg">{rule}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* Moderation & Enforcement */}
      <ScrollReveal>
        <section className="mb-24">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-12 text-center">
            How We Moderate
          </h2>
          
          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
            {moderation.map((item, index) => (
              <StaggerItem key={item.title}>
                <motion.div
                  className="p-8 bg-card border border-border rounded-2xl hover:shadow-xl hover:border-accent/50 transition-all duration-300 h-full"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <div className="p-3 bg-accent/10 rounded-xl w-fit mb-4">
                    <item.icon className="w-6 h-6 text-accent" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-3">{item.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{item.description}</p>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </section>
      </ScrollReveal>

      {/* Consequences */}
      <ScrollReveal>
        <section className="mb-24">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-12 text-center">
            Violation Consequences
          </h2>
          
          <div className="max-w-3xl mx-auto space-y-4">
            {consequences.map((item, index) => (
              <motion.div
                key={item.violation}
                className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-6 bg-card border border-border rounded-xl hover:border-accent/50 transition-all duration-300"
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="flex-1">
                  <h3 className="font-bold text-foreground mb-1">{item.violation}</h3>
                </div>
                <div className="text-accent font-semibold text-sm md:text-base">
                  {item.action}
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      </ScrollReveal>

      {/* Reporting */}
      <ScrollReveal>
        <section className="mb-24">
          <div className="max-w-4xl mx-auto p-8 md:p-12 bg-gradient-to-br from-accent/10 via-accent/5 to-transparent border border-accent/20 rounded-3xl">
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-6 text-center">
              How to Report Violations
            </h2>
            <div className="space-y-6 text-lg text-foreground/90 leading-relaxed">
              <p>
                If you encounter content that violates these guidelines, please report it using the <strong>flag icon</strong> on 
                any story or comment. Your report will be reviewed by our moderation team within 24 hours.
              </p>
              <p>
                For urgent safety concerns (threats of violence, CSAM, etc.), please email{" "}
                <a href="mailto:safety@auther.io" className="text-accent font-semibold hover:underline">
                  safety@auther.io
                </a>{" "}
                immediately.
              </p>
              <p>
                We take all reports seriously and investigate thoroughly. False or malicious reporting may result in 
                penalties to your own account.
              </p>
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* CTA */}
      <ScrollReveal>
        <section className="text-center py-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">
              Questions About Guidelines?
            </h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              If you have questions about our community guidelines or need clarification on any policy, 
              we're here to help.
            </p>
            <a
              href="mailto:support@auther.io"
              className="inline-flex items-center gap-2 px-8 py-4 bg-accent hover:bg-accent/90 text-accent-foreground rounded-xl font-semibold transition-all duration-300 shadow-elegant"
            >
              Contact Support
            </a>
          </motion.div>
        </section>
      </ScrollReveal>
    </Layout>
  );
}
