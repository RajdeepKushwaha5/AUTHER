import { motion } from "framer-motion";
import { Layout } from "@/components/Layout";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/ui/animated";
import { Download, Mail, ExternalLink, FileText, Image as ImageIcon, Video } from "lucide-react";
import { Button } from "@/components/ui/button";

const pressReleases = [
  {
    date: "November 2024",
    title: "AUTHΞR Launches Revolutionary Web3 Storytelling Platform",
    description: "New platform combines NFT technology with traditional publishing to empower creators with true ownership and fair compensation.",
    link: "#"
  },
  {
    date: "October 2024",
    title: "Creator Fund Reaches $1M Milestone",
    description: "AUTHΞR's Creator Fund has distributed over $1 million to writers and storytellers in its first quarter.",
    link: "#"
  },
  {
    date: "September 2024",
    title: "DAO Governance Model Revolutionizes Content Moderation",
    description: "Community-driven decision making brings transparency and fairness to content policies.",
    link: "#"
  },
];

const mediaKit = [
  {
    title: "Brand Assets",
    description: "Logos, color palette, and typography",
    icon: ImageIcon,
    items: ["PNG Logos", "SVG Logos", "Brand Guidelines"]
  },
  {
    title: "Press Kit",
    description: "Company info and fact sheets",
    icon: FileText,
    items: ["Company Overview", "Product Specs", "Fact Sheet"]
  },
  {
    title: "Media",
    description: "Photos and promotional videos",
    icon: Video,
    items: ["Product Screenshots", "Team Photos", "Demo Videos"]
  },
];

const stats = [
  { value: "50,000+", label: "Active Creators" },
  { value: "2.5M", label: "Stories Published" },
  { value: "$12.3M", label: "Creator Earnings" },
  { value: "150+", label: "Countries" },
];

export default function Press() {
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
              Press &{" "}
              <span className="bg-gradient-to-r from-accent to-accent/60 bg-clip-text text-transparent">
                Media
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed mb-8">
              Get the latest news, media resources, and press releases about AUTHΞR
            </p>

            <Button
              className="bg-accent hover:bg-accent/90 text-accent-foreground px-8 py-6 text-lg font-semibold rounded-xl shadow-elegant"
              onClick={() => window.location.href = 'mailto:press@auther.io'}
            >
              <Mail className="w-5 h-5 mr-2" />
              Contact Press Team
            </Button>
          </motion.div>
        </section>
      </ScrollReveal>

      {/* Stats */}
      <ScrollReveal>
        <section className="mb-24">
          <StaggerContainer className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
            {stats.map((stat, index) => (
              <StaggerItem key={stat.label}>
                <motion.div
                  className="p-6 md:p-8 bg-card border border-border rounded-2xl text-center hover:shadow-lg hover:border-accent/50 transition-all duration-300"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <div className="text-3xl md:text-4xl font-bold text-accent mb-2">
                    {stat.value}
                  </div>
                  <div className="text-sm md:text-base text-muted-foreground">
                    {stat.label}
                  </div>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </section>
      </ScrollReveal>

      {/* Press Releases */}
      <ScrollReveal>
        <section className="mb-24">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-12 text-center">
            Latest Press Releases
          </h2>
          
          <div className="space-y-6 max-w-4xl mx-auto">
            {pressReleases.map((release, index) => (
              <motion.div
                key={release.title}
                className="p-6 md:p-8 bg-card border border-border rounded-2xl hover:shadow-xl hover:border-accent/50 transition-all duration-300"
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex-1">
                    <div className="text-sm text-accent font-medium mb-2">{release.date}</div>
                    <h3 className="text-xl font-bold text-foreground mb-2">{release.title}</h3>
                    <p className="text-muted-foreground leading-relaxed">{release.description}</p>
                  </div>
                  <Button
                    variant="outline"
                    className="border-2 border-border hover:border-accent hover:bg-accent/5 rounded-xl shrink-0"
                    onClick={() => window.open(release.link, '_blank')}
                  >
                    Read More
                    <ExternalLink className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      </ScrollReveal>

      {/* Media Kit */}
      <ScrollReveal>
        <section className="mb-24">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-12 text-center">
            Media Kit & Resources
          </h2>
          
          <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            {mediaKit.map((kit, index) => (
              <StaggerItem key={kit.title}>
                <motion.div
                  className="p-8 bg-card border border-border rounded-2xl hover:shadow-xl hover:border-accent/50 transition-all duration-300 h-full"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <div className="p-3 bg-accent/10 rounded-xl w-fit mb-4">
                    <kit.icon className="w-6 h-6 text-accent" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-2">{kit.title}</h3>
                  <p className="text-muted-foreground mb-6">{kit.description}</p>
                  <ul className="space-y-2 mb-6">
                    {kit.items.map((item) => (
                      <li key={item} className="text-sm text-foreground/90 flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-accent" />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <Button
                    variant="outline"
                    className="w-full border-2 border-border hover:border-accent hover:bg-accent/5 rounded-xl"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </section>
      </ScrollReveal>

      {/* About AUTHΞR */}
      <ScrollReveal>
        <section className="mb-24">
          <div className="max-w-4xl mx-auto p-8 md:p-12 bg-gradient-to-br from-accent/10 via-accent/5 to-transparent border border-accent/20 rounded-3xl">
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-6 text-center">
              About AUTHΞR
            </h2>
            <div className="space-y-4 text-lg text-foreground/90 leading-relaxed">
              <p>
                AUTHΞR is a revolutionary Web3 storytelling platform that empowers creators with true ownership 
                and fair compensation for their work. Built on blockchain technology, AUTHΞR combines traditional 
                publishing with NFTs, decentralized governance, and innovative monetization models.
              </p>
              <p>
                Founded in 2024, the platform has quickly grown to serve over 50,000 creators across 150+ countries, 
                facilitating the publication of 2.5 million stories and distributing over $12 million in creator earnings.
              </p>
              <p>
                Our mission is to reshape the future of digital storytelling by giving creators the tools, technology, 
                and community they need to build sustainable careers on their own terms.
              </p>
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* Contact */}
      <ScrollReveal>
        <section className="text-center py-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">
              Press Inquiries
            </h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              For media inquiries, interview requests, or additional information, please contact our press team.
            </p>
            <div className="flex flex-col items-center gap-4">
              <a
                href="mailto:press@auther.io"
                className="inline-flex items-center gap-2 px-8 py-4 bg-accent hover:bg-accent/90 text-accent-foreground rounded-xl font-semibold transition-all duration-300 shadow-elegant"
              >
                <Mail className="w-5 h-5" />
                press@auther.io
              </a>
              <p className="text-sm text-muted-foreground">
                Response time: Usually within 24 hours
              </p>
            </div>
          </motion.div>
        </section>
      </ScrollReveal>
    </Layout>
  );
}
