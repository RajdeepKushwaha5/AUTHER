import { motion } from "framer-motion";
import { Layout } from "@/components/Layout";
import { Quote, Star, CheckCircle2, TrendingUp, Award } from "lucide-react";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/ui/animated";
import { useEffect, useRef } from "react";

const testimonials = [
  {
    id: 1,
    name: "Priya Sharma",
    role: "Fiction Writer",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=priya&backgroundColor=b6e3f4",
    content: "AUTHΞR transformed how I publish my stories. The NFT minting feature gave my work real value, and I've built an amazing community of readers who truly appreciate my craft.",
    rating: 5,
    verified: true,
    stats: { earnings: "$12,450", followers: "8.2K", stories: 127 }
  },
  {
    id: 2,
    name: "Raj Kumar",
    role: "Tech Journalist",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=raj&backgroundColor=c0aede",
    content: "As a journalist, authenticity matters. The blockchain verification ensures my investigative pieces remain immutable and properly attributed. Plus, the DAO governance gives writers real say.",
    rating: 5,
    verified: true,
    stats: { earnings: "$18,920", followers: "12.5K", stories: 89 }
  },
  {
    id: 3,
    name: "Ananya Patel",
    role: "Poet & Storyteller",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=ananya&backgroundColor=ffdfbf",
    content: "Poetry finally pays! The Creator Fund rewarded my consistent work, and readers can collect my poems as unique NFTs. It's like having a digital art gallery for words.",
    rating: 5,
    verified: true,
    stats: { earnings: "$15,670", followers: "15.8K", stories: 156 }
  },
  {
    id: 4,
    name: "Vikram Singh",
    role: "Travel Essayist",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=vikram&backgroundColor=d1d4f9",
    content: "The AI writing assistant helped me refine my travel essays while keeping my unique voice. The community engagement is incredible – readers from 30+ countries interact with my work.",
    rating: 5,
    verified: true,
    stats: { earnings: "$9,340", followers: "9.9K", stories: 94 }
  },
  {
    id: 5,
    name: "Neha Kapoor",
    role: "Climate Journalist",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=neha&backgroundColor=c7efcf",
    content: "Finally, a platform that values long-form journalism! The monetization model is fair, and my investigative climate pieces reach audiences who truly care about the issues.",
    rating: 5,
    verified: true,
    stats: { earnings: "$13,560", followers: "13.6K", stories: 103 }
  },
  {
    id: 6,
    name: "Arjun Reddy",
    role: "Satirist",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=arjun&backgroundColor=ffd5dc",
    content: "Satire walks a fine line, and AUTHΞR's transparent content policies give me creative freedom while maintaining community standards. The engagement metrics are phenomenal!",
    rating: 5,
    verified: false,
    stats: { earnings: "$11,230", followers: "11.2K", stories: 78 }
  },
  {
    id: 7,
    name: "Karan Mehta",
    role: "Web3 Researcher",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=karan&backgroundColor=ffeaa7",
    content: "As someone deep in Web3, AUTHΞR gets it right. True ownership, fair economics, and a sustainable model that benefits creators. This is the future of content platforms.",
    rating: 5,
    verified: true,
    stats: { earnings: "$10,450", followers: "10.4K", stories: 67 }
  },
  {
    id: 8,
    name: "Sanya Gupta",
    role: "Cultural Critic",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=sanya&backgroundColor=dfe6e9",
    content: "The quality of discourse on AUTHΞR is refreshing. Readers engage thoughtfully with my cultural critiques, and the platform rewards nuanced, well-researched content.",
    rating: 5,
    verified: true,
    stats: { earnings: "$14,890", followers: "14.9K", stories: 121 }
  },
];

// Duplicate testimonials for infinite scroll effect
const infiniteTestimonials = [...testimonials, ...testimonials, ...testimonials];

export default function Testimonials() {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scrollContainer = scrollRef.current;
    if (!scrollContainer) return;

    let scrollPosition = 0;
    const scrollSpeed = 0.5;

    const animate = () => {
      scrollPosition += scrollSpeed;
      
      // Reset position for infinite loop
      if (scrollPosition >= scrollContainer.scrollHeight / 3) {
        scrollPosition = 0;
      }
      
      scrollContainer.scrollTop = scrollPosition;
      requestAnimationFrame(animate);
    };

    const animationId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationId);
  }, []);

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
              <Award className="w-4 h-4 text-accent" />
              <span className="text-sm font-medium text-accent">Trusted by 50,000+ Creators</span>
            </div>
            
            <h1 className="font-serif text-5xl md:text-7xl font-bold text-foreground mb-6">
              Stories from Our{" "}
              <span className="bg-gradient-to-r from-accent to-accent/60 bg-clip-text text-transparent">
                Community
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Discover how AUTHΞR is empowering writers, journalists, and storytellers 
              to own their content and earn from their creativity.
            </p>
          </motion.div>
        </section>
      </ScrollReveal>

      {/* Stats Grid */}
      <ScrollReveal>
        <section className="mb-24 md:mb-32">
          <StaggerContainer className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { label: "Active Creators", value: "50,000+", icon: TrendingUp },
              { label: "Stories Published", value: "2.5M+", icon: Quote },
              { label: "Total Earnings", value: "$12.3M", icon: Award },
              { label: "Average Rating", value: "4.9/5", icon: Star },
            ].map((stat) => (
              <StaggerItem key={stat.label}>
                <motion.div
                  className="p-6 bg-gradient-to-br from-card to-secondary border border-border rounded-2xl text-center"
                  whileHover={{ scale: 1.05, boxShadow: "0 20px 40px rgba(0,0,0,0.1)" }}
                >
                  <stat.icon className="w-8 h-8 mx-auto mb-3 text-accent" />
                  <div className="text-3xl font-bold text-foreground mb-1">{stat.value}</div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </section>
      </ScrollReveal>

      {/* Infinite Scroll Testimonials */}
      <ScrollReveal>
        <section className="mb-24 md:mb-32">
          <div className="text-center mb-12">
            <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-4">
              What Creators Say
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Real testimonials from writers who are building their careers on AUTHΞR
            </p>
          </div>

          {/* Multi-column Infinite Scroll */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-h-[800px] overflow-hidden">
            {[0, 1, 2].map((columnIndex) => (
              <div
                key={columnIndex}
                ref={columnIndex === 0 ? scrollRef : null}
                className={`space-y-6 overflow-hidden testimonial-scroll-column-${columnIndex}`}
              >
                {infiniteTestimonials
                  .filter((_, index) => index % 3 === columnIndex)
                  .map((testimonial, index) => (
                    <motion.div
                      key={`${testimonial.id}-${index}`}
                      className="p-6 bg-card border border-border rounded-2xl hover:shadow-xl transition-all duration-300 hover:border-accent/50"
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.1 }}
                    >
                      {/* Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={testimonial.avatar}
                            alt={testimonial.name}
                            className="w-12 h-12 rounded-full ring-2 ring-accent/20"
                          />
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold text-foreground">{testimonial.name}</h3>
                              {testimonial.verified && (
                                <CheckCircle2 className="w-4 h-4 text-accent" />
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                          </div>
                        </div>
                        <Quote className="w-8 h-8 text-accent/30" />
                      </div>

                      {/* Content */}
                      <p className="text-foreground/90 leading-relaxed mb-4">
                        {testimonial.content}
                      </p>

                      {/* Rating */}
                      <div className="flex items-center gap-1 mb-4">
                        {[...Array(testimonial.rating)].map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-accent text-accent" />
                        ))}
                      </div>

                      {/* Stats */}
                      <div className="grid grid-cols-3 gap-3 pt-4 border-t border-border">
                        <div className="text-center">
                          <div className="text-sm font-semibold text-foreground">
                            {testimonial.stats.earnings}
                          </div>
                          <div className="text-xs text-muted-foreground">Earned</div>
                        </div>
                        <div className="text-center">
                          <div className="text-sm font-semibold text-foreground">
                            {testimonial.stats.followers}
                          </div>
                          <div className="text-xs text-muted-foreground">Followers</div>
                        </div>
                        <div className="text-center">
                          <div className="text-sm font-semibold text-foreground">
                            {testimonial.stats.stories}
                          </div>
                          <div className="text-xs text-muted-foreground">Stories</div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
              </div>
            ))}
          </div>
        </section>
      </ScrollReveal>

      {/* CSS for infinite scroll animation */}
      <style>{`
        .testimonial-scroll-column-0 {
          animation: scroll-0 40s linear infinite;
        }
        .testimonial-scroll-column-1 {
          animation: scroll-1 45s linear infinite;
        }
        .testimonial-scroll-column-2 {
          animation: scroll-2 50s linear infinite;
        }
        
        @keyframes scroll-0 {
          0% { transform: translateY(0); }
          100% { transform: translateY(-33.33%); }
        }
        @keyframes scroll-1 {
          0% { transform: translateY(-10%); }
          100% { transform: translateY(-43.33%); }
        }
        @keyframes scroll-2 {
          0% { transform: translateY(-20%); }
          100% { transform: translateY(-53.33%); }
        }
      `}</style>
    </Layout>
  );
}
