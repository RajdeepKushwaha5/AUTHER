import { useState } from "react";
import { Layout } from "@/components/Layout";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/ui/animated";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  HelpCircle, 
  Mail, 
  MessageCircle, 
  Book, 
  Search,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Send,
  CheckCircle2
} from "lucide-react";

export default function Support() {
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [formSubmitted, setFormSubmitted] = useState(false);

  const faqCategories = [
    {
      category: "Getting Started",
      icon: Book,
      questions: [
        {
          q: "How do I create my first story on AUTHΞR?",
          a: "Click the 'Create' button in the navigation menu or go to the Editor page. Add your title, write your content, add tags, and click 'Publish' when you're ready. You can also save drafts to continue later.",
        },
        {
          q: "What are the requirements to join AUTHΞR?",
          a: "You need to be at least 13 years old and have a valid email address. Simply sign up with your email or connect using Google, Twitter, or GitHub OAuth.",
        },
        {
          q: "How do I connect my Web3 wallet?",
          a: "Go to your Wallet page and click 'Connect Wallet'. We support MetaMask, WalletConnect, and other popular Web3 wallets. You'll need a wallet to access NFT minting and token features.",
        },
      ],
    },
    {
      category: "Monetization",
      icon: MessageCircle,
      questions: [
        {
          q: "How do I start earning on AUTHΞR?",
          a: "You can earn through multiple streams: tips from readers, paid subscriptions, NFT sales, the Creator Fund, and token rewards. Go to your Dashboard to set up monetization features.",
        },
        {
          q: "What is the Creator Fund?",
          a: "The Creator Fund rewards creators based on engagement and quality. Apply through the Creator Fund page, and if accepted, you'll earn based on your tier (Emerging, Rising, Established, or Elite).",
        },
        {
          q: "How do withdrawals work?",
          a: "Earnings can be withdrawn to your connected Web3 wallet. Minimum withdrawal is $10, and processing typically takes 1-3 business days. Blockchain transactions may incur network fees.",
        },
      ],
    },
    {
      category: "Content & Features",
      icon: HelpCircle,
      questions: [
        {
          q: "Can I edit my story after publishing?",
          a: "Yes! Go to your story, click the edit button, make your changes, and republish. Previous versions are saved, and readers will see the updated content.",
        },
        {
          q: "What is an NFT story?",
          a: "You can mint your story as an NFT on the blockchain, creating a unique, ownable digital asset. This allows collectors to own your work and supports creator monetization.",
        },
        {
          q: "How does the recommendation algorithm work?",
          a: "Our algorithm considers your reading history, follows, claps, and engagement patterns to suggest relevant content. You can also browse by tags, trending, or curated collections.",
        },
        {
          q: "Can I collaborate with other creators?",
          a: "Yes! You can add collaborators to your stories and NFTs. They'll share credit and any earnings according to the split you define.",
        },
      ],
    },
    {
      category: "Account & Privacy",
      icon: Book,
      questions: [
        {
          q: "How do I change my username?",
          a: "Go to Settings > Profile and update your username. Note that changing your username will update all your story URLs.",
        },
        {
          q: "Is my data secure?",
          a: "Yes. We use industry-standard encryption, regular security audits, and comply with GDPR and CCPA. See our Privacy Policy for full details.",
        },
        {
          q: "How do I delete my account?",
          a: "Go to Settings > Account > Delete Account. Note that published NFTs on the blockchain cannot be deleted due to their immutable nature.",
        },
      ],
    },
  ];

  const quickLinks = [
    { title: "Community Guidelines", href: "/guidelines" },
    { title: "Privacy Policy", href: "/privacy" },
    { title: "Terms of Service", href: "/terms" },
    { title: "Creator Fund", href: "/creator-fund" },
    { title: "For Creators", href: "/for-creators" },
    { title: "Monetization", href: "/monetization" },
  ];

  const filteredFaqs = faqCategories.map(category => ({
    ...category,
    questions: category.questions.filter(q =>
      searchQuery === "" ||
      q.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.a.toLowerCase().includes(searchQuery.toLowerCase())
    ),
  })).filter(category => category.questions.length > 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitted(true);
    setTimeout(() => setFormSubmitted(false), 5000);
  };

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
                  <HelpCircle className="w-4 h-4 text-accent" />
                  <span className="text-sm font-medium text-accent">We're Here to Help</span>
                </div>
                
                <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-br from-foreground via-foreground to-muted-foreground bg-clip-text text-transparent">
                  Help Center
                </h1>
                
                <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed mb-12">
                  Find answers to common questions, explore our documentation, or get in touch with our support team.
                </p>

                {/* Search Bar */}
                <div className="max-w-2xl mx-auto relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    type="text"
                    placeholder="Search for help..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-12 pr-4 py-6 text-lg rounded-xl border-border/50 bg-card/50 backdrop-blur-sm focus:border-accent"
                  />
                </div>
              </motion.div>
            </div>
          </div>
        </ScrollReveal>

        <div className="max-w-6xl mx-auto px-6 py-20">
          <div className="grid lg:grid-cols-3 gap-12">
            {/* Main Content */}
            <div className="lg:col-span-2">
              {/* FAQ Section */}
              <StaggerContainer className="space-y-8">
                {filteredFaqs.map((category, catIndex) => (
                  <StaggerItem key={category.category}>
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: catIndex * 0.1 }}
                    >
                      <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 rounded-lg bg-accent/10 text-accent">
                          <category.icon className="w-5 h-5" />
                        </div>
                        <h2 className="text-2xl font-bold">{category.category}</h2>
                      </div>

                      <div className="space-y-3">
                        {category.questions.map((faq, qIndex) => {
                          const faqId = catIndex * 100 + qIndex;
                          const isExpanded = expandedFaq === faqId;

                          return (
                            <motion.div
                              key={qIndex}
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="border border-border/50 rounded-xl bg-card/50 backdrop-blur-sm overflow-hidden hover:border-accent/30 transition-colors"
                            >
                              <button
                                onClick={() => setExpandedFaq(isExpanded ? null : faqId)}
                                className="w-full p-6 flex items-center justify-between text-left group"
                              >
                                <span className="font-medium group-hover:text-accent transition-colors pr-4">
                                  {faq.q}
                                </span>
                                {isExpanded ? (
                                  <ChevronUp className="w-5 h-5 text-accent flex-shrink-0" />
                                ) : (
                                  <ChevronDown className="w-5 h-5 text-muted-foreground flex-shrink-0 group-hover:text-accent transition-colors" />
                                )}
                              </button>

                              {isExpanded && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: "auto", opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.3 }}
                                  className="px-6 pb-6"
                                >
                                  <p className="text-muted-foreground leading-relaxed border-t border-border/50 pt-4">
                                    {faq.a}
                                  </p>
                                </motion.div>
                              )}
                            </motion.div>
                          );
                        })}
                      </div>
                    </motion.div>
                  </StaggerItem>
                ))}
              </StaggerContainer>

              {searchQuery && filteredFaqs.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">No results found for "{searchQuery}"</p>
                  <Button
                    variant="outline"
                    onClick={() => setSearchQuery("")}
                    className="mt-4"
                  >
                    Clear Search
                  </Button>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-8">
              {/* Contact Form */}
              <ScrollReveal delay={0.3}>
                <div className="p-6 rounded-xl border border-border/50 bg-card/50 backdrop-blur-sm">
                  <div className="flex items-center gap-3 mb-6">
                    <Mail className="w-5 h-5 text-accent" />
                    <h3 className="text-xl font-bold">Contact Support</h3>
                  </div>

                  {formSubmitted ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-center py-8"
                    >
                      <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-4" />
                      <p className="font-medium mb-2">Message Sent!</p>
                      <p className="text-sm text-muted-foreground">
                        We'll get back to you within 24 hours.
                      </p>
                    </motion.div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div>
                        <Input
                          type="email"
                          placeholder="Your email"
                          required
                          className="bg-background/50"
                        />
                      </div>
                      <div>
                        <Input
                          type="text"
                          placeholder="Subject"
                          required
                          className="bg-background/50"
                        />
                      </div>
                      <div>
                        <Textarea
                          placeholder="Describe your issue..."
                          required
                          rows={4}
                          className="bg-background/50 resize-none"
                        />
                      </div>
                      <Button type="submit" className="w-full gap-2">
                        <Send className="w-4 h-4" />
                        Send Message
                      </Button>
                    </form>
                  )}
                </div>
              </ScrollReveal>

              {/* Quick Links */}
              <ScrollReveal delay={0.4}>
                <div className="p-6 rounded-xl border border-border/50 bg-card/50 backdrop-blur-sm">
                  <h3 className="text-xl font-bold mb-4">Quick Links</h3>
                  <div className="space-y-2">
                    {quickLinks.map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        className="flex items-center justify-between p-3 rounded-lg hover:bg-accent/10 transition-colors group"
                      >
                        <span className="text-sm group-hover:text-accent transition-colors">
                          {link.title}
                        </span>
                        <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-accent transition-colors" />
                      </a>
                    ))}
                  </div>
                </div>
              </ScrollReveal>

              {/* Contact Info */}
              <ScrollReveal delay={0.5}>
                <div className="p-6 rounded-xl border border-accent/20 bg-accent/5">
                  <h3 className="text-xl font-bold mb-4">Other Ways to Reach Us</h3>
                  <div className="space-y-3 text-sm">
                    <div>
                      <div className="text-muted-foreground mb-1">Email</div>
                      <a href="mailto:support@auther.app" className="text-accent hover:underline">
                        support@auther.app
                      </a>
                    </div>
                    <div>
                      <div className="text-muted-foreground mb-1">Response Time</div>
                      <div className="font-medium">Usually within 24 hours</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground mb-1">Community</div>
                      <a href="/community" className="text-accent hover:underline">
                        Join our Discord
                      </a>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
