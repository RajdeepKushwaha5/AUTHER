import { motion } from "framer-motion";
import { Layout } from "@/components/Layout";
import { Github, Linkedin, Twitter, Globe, BookOpen } from "lucide-react";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/ui/animated";
import { Button } from "@/components/ui/button";

const founder = {
  name: "Rajdeep Singh",
  role: "Founder & Creator",
  bio: "Full-stack developer and blockchain enthusiast building the future of decentralized storytelling. Passionate about empowering creators through Web3 technology and giving them true ownership of their work.",
  avatar: "https://github.com/RajdeepKushwaha5.png",
  social: {
    github: "https://github.com/RajdeepKushwaha5",
    twitter: "https://x.com/rajdeeptwts",
    linkedin: "https://www.linkedin.com/in/rajdeepsingh5/",
    website: "https://rajdeep-singh.vercel.app/",
    medium: "https://medium.com/@rajdeep01"
  }
};

export default function Team() {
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
              Meet the{" "}
              <span className="bg-gradient-to-r from-accent to-accent/60 bg-clip-text text-transparent">
                Creator
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Building a decentralized platform that empowers storytellers and gives creators 
              true ownership of their work.
            </p>
          </motion.div>
        </section>
      </ScrollReveal>

      {/* Founder Section */}
      <ScrollReveal>
        <section className="mb-24">
          <div className="max-w-5xl mx-auto">
            <motion.div
              className="p-8 md:p-12 bg-card border-2 border-border rounded-3xl hover:shadow-2xl hover:border-accent/50 transition-all duration-300"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <div className="flex flex-col lg:flex-row items-center lg:items-start gap-8 md:gap-12">
                {/* Avatar */}
                <motion.div
                  className="flex-shrink-0"
                  whileHover={{ scale: 1.05 }}
                  transition={{ duration: 0.3 }}
                >
                  <img
                    src={founder.avatar}
                    alt={founder.name}
                    className="w-48 h-48 md:w-56 md:h-56 rounded-2xl ring-4 ring-accent/30 object-cover shadow-elegant"
                  />
                </motion.div>
                
                {/* Content */}
                <div className="flex-1 text-center lg:text-left">
                  <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-3">
                    {founder.name}
                  </h2>
                  <p className="text-xl text-accent font-semibold mb-6">{founder.role}</p>
                  <p className="text-lg text-foreground/90 leading-relaxed mb-8">
                    {founder.bio}
                  </p>
                  
                  {/* Social Links */}
                  <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3">
                    <a
                      href={founder.social.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-6 py-3 bg-accent text-accent-foreground rounded-xl hover:bg-accent/90 transition-all duration-300 font-semibold shadow-lg"
                    >
                      <Globe className="w-5 h-5" />
                      Portfolio
                    </a>
                    <a
                      href={founder.social.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-3 bg-background border-2 border-border rounded-xl hover:border-accent hover:bg-accent/5 transition-all duration-300"
                      title="GitHub"
                    >
                      <Github className="w-5 h-5" />
                    </a>
                    <a
                      href={founder.social.twitter}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-3 bg-background border-2 border-border rounded-xl hover:border-accent hover:bg-accent/5 transition-all duration-300"
                      title="Twitter/X"
                    >
                      <Twitter className="w-5 h-5" />
                    </a>
                    <a
                      href={founder.social.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-3 bg-background border-2 border-border rounded-xl hover:border-accent hover:bg-accent/5 transition-all duration-300"
                      title="LinkedIn"
                    >
                      <Linkedin className="w-5 h-5" />
                    </a>
                    <a
                      href={founder.social.medium}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-4 py-3 bg-background border-2 border-border rounded-xl hover:border-accent hover:bg-accent/5 transition-all duration-300 font-medium"
                    >
                      <BookOpen className="w-5 h-5" />
                      Medium
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      </ScrollReveal>

      {/* Vision Section */}
      <ScrollReveal>
        <section className="mb-24">
          <div className="max-w-4xl mx-auto">
            <motion.div
              className="p-8 md:p-12 bg-gradient-to-br from-accent/10 via-accent/5 to-transparent border border-accent/20 rounded-3xl"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-6 text-center">
                The Vision Behind AUTHΞR
              </h2>
              <div className="space-y-6 text-lg text-foreground/90 leading-relaxed">
                <p>
                  AUTHΞR was born from a simple but powerful belief: <strong>creators deserve true ownership and fair compensation</strong> for their work. 
                  In a world where traditional platforms extract value from creators while maintaining control over their content, 
                  we're building something fundamentally different.
                </p>
                <p>
                  By leveraging blockchain technology, NFTs, and decentralized governance (DAO), AUTHΞR ensures that every story you write, 
                  every word you craft, belongs to <em>you</em>. Not to a corporation. Not to algorithms. To the creator.
                </p>
                <p>
                  This platform represents more than just technology—it's a <strong>movement to reshape digital storytelling</strong>, 
                  creative ownership, and the relationship between creators and their audiences. With features like NFT minting, 
                  Creator Fund rewards, and transparent monetization, we're proving that Web3 can empower writers and artists 
                  to build sustainable careers on their own terms.
                </p>
                <p className="text-accent font-semibold text-xl text-center pt-4">
                  The future of storytelling is decentralized. The future is AUTHΞR.
                </p>
              </div>
            </motion.div>
          </div>
        </section>
      </ScrollReveal>

      {/* Tech Stack Section */}
      <ScrollReveal>
        <section className="mb-24">
          <div className="max-w-4xl mx-auto">
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-8 text-center">
              Built With Modern Technology
            </h2>
            <StaggerContainer className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
              {[
                { name: "React & TypeScript", desc: "Modern frontend" },
                { name: "Solidity", desc: "Smart contracts" },
                { name: "Hardhat", desc: "Blockchain development" },
                { name: "Ethereum & Polygon", desc: "Blockchain networks" },
                { name: "IPFS", desc: "Decentralized storage" },
                { name: "Clerk", desc: "Authentication" },
              ].map((tech, index) => (
                <StaggerItem key={tech.name}>
                  <motion.div
                    className="p-6 bg-card border border-border rounded-xl text-center hover:shadow-lg hover:border-accent/50 transition-all duration-300"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <h3 className="font-semibold text-foreground mb-1">{tech.name}</h3>
                    <p className="text-sm text-muted-foreground">{tech.desc}</p>
                  </motion.div>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </section>
      </ScrollReveal>

      {/* CTA Section */}
      <ScrollReveal>
        <section className="text-center py-16 md:py-20">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">
              Want to Contribute?
            </h2>
            <p className="text-lg text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
              AUTHΞR is open to collaboration. Whether you're a developer, designer, writer, or blockchain enthusiast, 
              there's a place for you in this journey. Let's build the future of storytelling together.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button
                className="bg-accent hover:bg-accent/90 text-accent-foreground px-8 py-6 text-lg font-semibold rounded-xl shadow-elegant"
                onClick={() => window.open('https://github.com/RajdeepKushwaha5', '_blank')}
              >
                <Github className="w-5 h-5 mr-2" />
                View on GitHub
              </Button>
              <Button
                variant="outline"
                className="border-2 border-border hover:border-accent hover:bg-accent/5 px-8 py-6 text-lg rounded-xl"
                onClick={() => window.location.href = 'mailto:rajdeep01@example.com'}
              >
                Get in Touch
              </Button>
            </div>
          </motion.div>
        </section>
      </ScrollReveal>
    </Layout>
  );
}
