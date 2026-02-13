import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Twitter, Github, Linkedin, MessageCircle, Heart, Sparkles } from "lucide-react";

export function Footer() {
  const currentYear = new Date().getFullYear();

  const socialLinks = [
    { 
      icon: Twitter, 
      href: "https://x.com/rajdeeptwts", 
      label: "Twitter",
      color: "hover:text-[#1DA1F2]"
    },
    { 
      icon: Github, 
      href: "https://github.com/RajdeepKushwaha5", 
      label: "GitHub",
      color: "hover:text-foreground"
    },
    { 
      icon: Linkedin, 
      href: "https://linkedin.com/in/rajdeep-kushwaha", 
      label: "LinkedIn",
      color: "hover:text-[#0A66C2]"
    },
    { 
      icon: MessageCircle, 
      href: "https://discord.gg/rjdp0101", 
      label: "Discord",
      color: "hover:text-[#5865F2]"
    },
  ];

  return (
    <footer className="relative w-full border-t border-border bg-gradient-to-b from-background to-secondary/30 overflow-hidden mt-8">
      {/* Decorative Background Pattern */}
      <div className="absolute inset-0 bg-grid-pattern opacity-[0.02] pointer-events-none" />
      
      {/* Gradient Overlay */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent" />

      <div className="relative px-4 md:px-8 py-16 max-w-7xl mx-auto">
        {/* Top Section - Brand & Social */}
        <div className="flex flex-col items-center text-center mb-12 space-y-6">
          {/* Logo & Tagline */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h3 className="text-2xl md:text-3xl font-serif font-bold text-foreground mb-2 flex items-center gap-2 justify-center">
              AUTHΞR
              <Sparkles className="w-5 h-5 text-accent" />
            </h3>
            <p className="text-sm text-muted-foreground max-w-md">
              Where words meet ownership. Empowering creators through Web3 storytelling.
            </p>
          </motion.div>

          {/* Social Icons */}
          <motion.div 
            className="flex items-center gap-4"
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            {socialLinks.map((social) => (
              <motion.a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                className={`p-3 rounded-full bg-secondary/50 border border-border/50 text-muted-foreground transition-all duration-300 ${social.color} hover:scale-110 hover:border-accent/50 hover:shadow-lg hover:shadow-accent/10`}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.95 }}
              >
                <social.icon className="w-5 h-5" />
              </motion.a>
            ))}
          </motion.div>
        </div>

        {/* Middle Section - Links */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12 max-w-5xl mx-auto">
          {/* About */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <h4 className="font-serif font-bold text-sm mb-4 text-foreground flex items-center gap-2">
              About
              <div className="h-px flex-1 bg-gradient-to-r from-accent/50 to-transparent" />
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/about" className="text-muted-foreground hover:text-accent transition-colors inline-flex items-center gap-1 group">
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                  About AUTHΞR
                </Link>
              </li>
              <li>
                <Link to="/team" className="text-muted-foreground hover:text-accent transition-colors inline-flex items-center gap-1 group">
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                  Our Team
                </Link>
              </li>
              <li>
                <Link to="/press" className="text-muted-foreground hover:text-accent transition-colors inline-flex items-center gap-1 group">
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                  Press
                </Link>
              </li>
              <li>
                <Link to="/testimonials" className="text-muted-foreground hover:text-accent transition-colors inline-flex items-center gap-1 group">
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                  Testimonials
                </Link>
              </li>
            </ul>
          </motion.div>

          {/* Creators */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <h4 className="font-serif font-bold text-sm mb-4 text-foreground flex items-center gap-2">
              For Creators
              <div className="h-px flex-1 bg-gradient-to-r from-accent/50 to-transparent" />
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/for-creators" className="text-muted-foreground hover:text-accent transition-colors inline-flex items-center gap-1 group">
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                  For Creators
                </Link>
              </li>
              <li>
                <Link to="/creator-fund" className="text-muted-foreground hover:text-accent transition-colors inline-flex items-center gap-1 group">
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                  Creator Fund
                </Link>
              </li>
              <li>
                <Link to="/monetization" className="text-muted-foreground hover:text-accent transition-colors inline-flex items-center gap-1 group">
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                  Monetization
                </Link>
              </li>
              <li>
                <Link to="/guidelines" className="text-muted-foreground hover:text-accent transition-colors inline-flex items-center gap-1 group">
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                  Guidelines
                </Link>
              </li>
            </ul>
          </motion.div>

          {/* Legal */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <h4 className="font-serif font-bold text-sm mb-4 text-foreground flex items-center gap-2">
              Legal
              <div className="h-px flex-1 bg-gradient-to-r from-accent/50 to-transparent" />
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/privacy" className="text-muted-foreground hover:text-accent transition-colors inline-flex items-center gap-1 group">
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="text-muted-foreground hover:text-accent transition-colors inline-flex items-center gap-1 group">
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/cookies" className="text-muted-foreground hover:text-accent transition-colors inline-flex items-center gap-1 group">
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                  Cookie Policy
                </Link>
              </li>
            </ul>
          </motion.div>

          {/* Resources */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <h4 className="font-serif font-bold text-sm mb-4 text-foreground flex items-center gap-2">
              Resources
              <div className="h-px flex-1 bg-gradient-to-r from-accent/50 to-transparent" />
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/support" className="text-muted-foreground hover:text-accent transition-colors inline-flex items-center gap-1 group">
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                  Support
                </Link>
              </li>
              <li>
                <Link to="/explore" className="text-muted-foreground hover:text-accent transition-colors inline-flex items-center gap-1 group">
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                  Explore Stories
                </Link>
              </li>
              <li>
                <Link to="/challenges" className="text-muted-foreground hover:text-accent transition-colors inline-flex items-center gap-1 group">
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                  Challenges
                </Link>
              </li>
              <li>
                <Link to="/community" className="text-muted-foreground hover:text-accent transition-colors inline-flex items-center gap-1 group">
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                  Community
                </Link>
              </li>
            </ul>
          </motion.div>
        </div>

        {/* Bottom Section */}
        <motion.div 
          className="border-t border-border/50 pt-8"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.5 }}
        >
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <p>© {currentYear} AUTHΞR Inc. All rights reserved.</p>
            </div>
            
            <div className="flex items-center gap-2">
              <span className="hidden md:inline">Built with editorial excellence</span>
              <Heart className="w-4 h-4 text-accent fill-accent animate-pulse" />
              <span className="hidden md:inline">Powered by Web3</span>
            </div>
          </div>
        </motion.div>
      </div>
    </footer>
  );
}
