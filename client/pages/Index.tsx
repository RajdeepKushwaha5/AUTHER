import { useState, useRef, useEffect } from "react";
import { motion, useScroll, useTransform, useInView } from "framer-motion";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { PostCard } from "@/components/cards/PostCard";
import { CreatorTile } from "@/components/cards/CreatorTile";
import { ChevronRight, ChevronLeft, Loader2, ArrowRight, Quote, Star, CheckCircle2 } from "lucide-react";
import { useInfinitePosts } from "@/hooks/use-posts";
import { useTrending } from "@/hooks/use-discovery";
import { useNavigate } from "react-router-dom";
import { useUser } from "@clerk/clerk-react";
import type { FeaturedCreator, Testimonial } from "@/types/home";
import { apiClient } from "@/lib/api-client";
import { 
  StaggerContainer, 
  StaggerItem, 
  ScrollReveal,
  HoverLift,
  FadeIn,
} from "@/components/ui/animated";
import { 
  PenIcon, 
  BookIcon, 
  SparkleIcon, 
  PaletteIcon, 
  HeroIllustration,
  GridPattern 
} from "@/components/ui/icons";

// Testimonials data for homepage section
const TESTIMONIALS = [
  {
    id: 1,
    name: "Priya Sharma",
    role: "Fiction Writer",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=priya&backgroundColor=b6e3f4",
    content: "AUTHΞR transformed how I publish my stories. The NFT minting feature gave my work real value, and I've built an amazing community of readers.",
    rating: 5,
    verified: true,
  },
  {
    id: 2,
    name: "Raj Kumar",
    role: "Tech Journalist",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=raj&backgroundColor=c0aede",
    content: "As a journalist, authenticity matters. The blockchain verification ensures my investigative pieces remain immutable and properly attributed.",
    rating: 5,
    verified: true,
  },
  {
    id: 3,
    name: "Ananya Patel",
    role: "Poet & Storyteller",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=ananya&backgroundColor=ffdfbf",
    content: "Poetry finally pays! The Creator Fund rewarded my consistent work, and readers can collect my poems as unique NFTs.",
    rating: 5,
    verified: true,
  },
  {
    id: 4,
    name: "Vikram Singh",
    role: "Travel Essayist",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=vikram&backgroundColor=d1d4f9",
    content: "The AI writing assistant helped me refine my travel essays while keeping my unique voice. The community engagement is incredible!",
    rating: 5,
    verified: true,
  },
];

export default function Index() {
  const navigate = useNavigate();
  const { isSignedIn } = useUser();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [featuredCreators, setFeaturedCreators] = useState<FeaturedCreator[]>([]);
  const [isLoadingCreators, setIsLoadingCreators] = useState(true);

  const heroInView = useInView(heroRef, { once: false, amount: 0.3 });
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 500], [0, 150]);
  const heroOpacity = useTransform(scrollY, [0, 300], [1, 0]);

  // Fetch featured creators from API (backend excludes current user automatically)
  useEffect(() => {
    const fetchCreators = async () => {
      try {
        const { data } = await apiClient.get('/api/users?limit=20&orderBy=followers');
        setFeaturedCreators(data);
      } catch (error) {
        console.error('Failed to fetch featured creators:', error);
      } finally {
        setIsLoadingCreators(false);
      }
    };
    
    fetchCreators();
  }, []);

  // Featured creators pagination
  const [displayedCreatorsCount, setDisplayedCreatorsCount] = useState(4);
  const [isLoadingMoreCreators, setIsLoadingMoreCreators] = useState(false);

  const loadMoreCreators = () => {
    setIsLoadingMoreCreators(true);
    // Simulate loading delay
    setTimeout(() => {
      setDisplayedCreatorsCount((prev) => Math.min(prev + 4, featuredCreators.length));
      setIsLoadingMoreCreators(false);
    }, 600);
  };

  const displayedCreators = featuredCreators.slice(0, displayedCreatorsCount);
  const hasMoreCreators = displayedCreatorsCount < featuredCreators.length;

  // Fetch trending posts
  const { data: trendingPosts, isLoading: trendingLoading } = useTrending(6);
  
  // Fetch all posts with infinite scroll
  const {
    data: postsData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading: postsLoading,
  } = useInfinitePosts({ status: 'PUBLISHED' });

  const scroll = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const scrollAmount = 400;
      scrollContainerRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  const handleScroll = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  // Get all posts from infinite query
  const allPosts = postsData?.pages.flatMap((page) => page.data || []) || [];

  const features = [
    {
      icon: PenIcon,
      title: "Write Freely",
      description: "Powerful editor with AI assistance and distraction-free mode",
    },
    {
      icon: SparkleIcon,
      title: "Mint as NFTs",
      description: "Turn your stories into unique digital collectibles",
    },
    {
      icon: PaletteIcon,
      title: "Build Community",
      description: "Connect with readers and fellow creators worldwide",
    },
    {
      icon: BookIcon,
      title: "Earn Rewards",
      description: "Get paid for your creativity through DAO governance",
    },
  ];

  return (
    <Layout>
      {/* Hero Section */}
      <motion.section 
        ref={heroRef}
        className="relative mb-24 md:mb-32 -mx-4 md:-mx-8 px-4 md:px-8 overflow-hidden"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
      >
        {/* Background Pattern with Animation */}
        <motion.div 
          className="absolute inset-0 pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: 0.2 }}
        >
          <GridPattern className="w-full h-full text-foreground" />
        </motion.div>

        {/* Animated Background Blobs */}
        <motion.div
          className="absolute top-20 left-10 w-72 h-72 bg-accent/10 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute bottom-20 right-10 w-96 h-96 bg-accent/10 rounded-full blur-3xl"
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.5, 0.3, 0.5],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        <div className="relative max-w-4xl mx-auto text-center pt-16 md:pt-24 pb-12">
          {/* Animated Badge */}
          <motion.div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-accent/20 mb-8"
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ 
              duration: 0.6, 
              delay: 0.2,
              type: "spring",
              stiffness: 200,
              damping: 20
            }}
            whileHover={{ scale: 1.05, borderColor: "hsl(var(--accent))" }}
          >
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            >
              <SparkleIcon size={16} className="text-accent" />
            </motion.div>
            <span className="text-sm font-medium text-foreground">
              Decentralized Storytelling Platform
            </span>
          </motion.div>

          {/* Hero Headline with Enhanced Animation */}
          <motion.h1 
            className="font-serif font-bold text-foreground mb-6 leading-tight"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ 
              duration: 0.8, 
              delay: 0.3,
              type: "spring",
              stiffness: 100,
              damping: 20
            }}
          >
            Own Your Words,
            <br />
            <motion.span 
              className="text-gradient"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ 
                duration: 0.8, 
                delay: 0.5,
                type: "spring",
                stiffness: 150
              }}
            >
              Shape the Future
            </motion.span>
          </motion.h1>

          <motion.p 
            className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            AUTHΞR empowers creators to write, mint, and earn in a decentralized ecosystem. 
            Your stories, your rules, your rewards.
          </motion.p>

          {/* CTA Buttons with Enhanced Animation */}
          <motion.div 
            className="flex flex-col sm:flex-row gap-4 justify-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
          >
            <motion.div
              whileHover={{ scale: 1.05, y: -4 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              <Button
                className="group bg-accent hover:bg-accent/90 text-accent-foreground px-8 py-6 text-base font-semibold h-auto rounded-xl shadow-elegant hover:shadow-lifted transition-shadow"
                onClick={() => navigate(isSignedIn ? '/editor' : '/sign-up')}
              >
                Start Writing
                <motion.span
                  className="ml-2 inline-block"
                  animate={{ x: [0, 5, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                >
                  <ArrowRight className="w-5 h-5" />
                </motion.span>
              </Button>
            </motion.div>
            
            <motion.div
              whileHover={{ scale: 1.05, y: -4 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              <Button
                variant="outline"
                className="border-2 border-border hover:border-accent hover:bg-accent/5 px-8 py-6 text-base font-semibold h-auto rounded-xl transition-all"
                onClick={() => navigate('/explore')}
              >
                Explore Stories
              </Button>
            </motion.div>
          </motion.div>

          {/* Hero Visual with Enhanced Animation */}
          <motion.div 
            className="relative h-80 md:h-96 rounded-3xl overflow-hidden glass border border-border/50 shadow-lifted mt-16"
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ 
              duration: 1, 
              delay: 1,
              type: "spring",
              stiffness: 100,
              damping: 20
            }}
            whileHover={{ 
              scale: 1.02, 
              borderColor: "hsl(var(--accent) / 0.5)",
              boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3)"
            }}
          >
            {/* Gradient Overlay with Pulse */}
            <motion.div 
              className="absolute inset-0 gradient-subtle"
              animate={{ opacity: [0.3, 0.6, 0.3] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            />
            
            {/* Illustration with Float Animation */}
            <motion.div 
              className="absolute inset-0 flex items-center justify-center"
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            >
              <HeroIllustration className="w-full max-w-2xl h-auto" />
            </motion.div>

            {/* Floating Stats with Enhanced Animation */}
            <div className="absolute bottom-6 left-6 right-6 flex justify-between gap-4">
              {[
                { label: "Creators", value: "2.5K+" },
                { label: "Stories", value: "12K+" },
                { label: "NFTs Minted", value: "8K+" },
              ].map((stat, i) => (
                <motion.div
                  key={stat.label}
                  className="glass rounded-xl p-4 flex-1 text-center backdrop-blur-xl border border-border/30"
                  initial={{ opacity: 0, y: 30, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ 
                    duration: 0.6, 
                    delay: 1.2 + i * 0.15,
                    type: "spring",
                    stiffness: 200
                  }}
                  whileHover={{ 
                    scale: 1.05, 
                    y: -4,
                    borderColor: "hsl(var(--accent) / 0.5)"
                  }}
                >
                  <motion.div 
                    className="font-bold text-lg text-foreground"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ 
                      duration: 0.5, 
                      delay: 1.4 + i * 0.15,
                      type: "spring",
                      stiffness: 300
                    }}
                  >
                    {stat.value}
                  </motion.div>
                  <div className="text-xs text-muted-foreground">{stat.label}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </motion.section>

      {/* Features Grid */}
      <ScrollReveal>
        <section className="mb-24 md:mb-32">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">
              Everything You Need to Create
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              A complete platform designed for modern storytellers
            </p>
          </div>

          <StaggerContainer>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature, index) => (
                <StaggerItem key={feature.title}>
                  <HoverLift>
                    <motion.div
                      className="p-6 rounded-2xl glass border border-border/50 h-full"
                      whileHover={{ borderColor: "hsl(var(--accent))" }}
                      transition={{ duration: 0.2 }}
                    >
                      <motion.div
                        className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mb-4"
                        whileHover={{ scale: 1.1, rotate: 5 }}
                      >
                        <feature.icon className="text-accent" size={24} />
                      </motion.div>
                      <h3 className="font-bold text-lg mb-2 text-foreground">
                        {feature.title}
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {feature.description}
                      </p>
                    </motion.div>
                  </HoverLift>
                </StaggerItem>
              ))}
            </div>
          </StaggerContainer>
        </section>
      </ScrollReveal>

      {/* Featured Creators Carousel */}
      <ScrollReveal>
        <section className="mb-24 md:mb-32">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-2">
                Featured Creators
              </h2>
              <p className="text-muted-foreground">
                Meet the voices shaping our community
              </p>
            </div>
            {!isLoadingCreators && featuredCreators.length > 0 && (
              <div className="flex gap-2">
                <motion.button
                  onClick={() => scroll("left")}
                  disabled={!canScrollLeft}
                  className="p-3 hover:bg-secondary rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-colors border border-border"
                  aria-label="Scroll left"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <ChevronLeft className="w-5 h-5" />
                </motion.button>
                <motion.button
                  onClick={() => scroll("right")}
                  disabled={!canScrollRight}
                  className="p-3 hover:bg-secondary rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-colors border border-border"
                  aria-label="Scroll right"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <ChevronRight className="w-5 h-5" />
                </motion.button>
              </div>
            )}
          </div>

          {isLoadingCreators ? (
            <div className="flex gap-6 overflow-x-auto pb-4 px-1">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={`skeleton-${i}`}
                  className="min-w-[280px] md:min-w-[320px] h-[320px] bg-secondary/50 rounded-xl border border-border animate-pulse flex-shrink-0"
                />
              ))}
            </div>
          ) : featuredCreators.length > 0 ? (
            <>
              <div
                ref={scrollContainerRef}
                onScroll={handleScroll}
                className="flex gap-6 overflow-x-auto pb-4 px-1 scroll-smooth [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
              >
                {displayedCreators.map((creator, index) => (
                  <motion.div
                    key={creator.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ 
                      delay: index * 0.1,
                      type: "spring",
                      stiffness: 300,
                      damping: 30
                    }}
                  >
                    <HoverLift>
                      <CreatorTile {...creator} />
                    </HoverLift>
                  </motion.div>
                ))}
                
                {/* Loading skeleton for new creators */}
                {isLoadingMoreCreators && (
                  <>
                    {[1, 2, 3, 4].map((i) => (
                      <motion.div
                        key={`skeleton-${i}`}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.05 }}
                        className="min-w-[280px] md:min-w-[320px] h-[320px] bg-secondary/50 rounded-xl border border-border animate-pulse"
                      />
                    ))}
                  </>
                )}
              </div>

              {/* Load More Button */}
              {hasMoreCreators && (
                <motion.div 
                  className="mt-8 flex justify-center"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <Button
                    onClick={loadMoreCreators}
                    disabled={isLoadingMoreCreators}
                    size="lg"
                    className="gap-2 bg-gradient-to-r from-accent to-accent/80 hover:from-accent/90 hover:to-accent/70 shadow-lg"
                  >
                    {isLoadingMoreCreators ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Loading creators...
                      </>
                    ) : (
                      <>
                        Load More Creators
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </Button>
                </motion.div>
              )}
            </>
          ) : (
            <div className="text-center py-20 glass rounded-2xl border border-border">
              <p className="text-muted-foreground text-lg">
                No creators yet. Be the first to join!
              </p>
            </div>
          )}
        </section>
      </ScrollReveal>

      {/* Trending Stories */}
      <ScrollReveal>
        <section className="mb-24 md:mb-32">
          <div className="mb-10">
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-3">
              Trending Now
            </h2>
            <p className="text-lg text-muted-foreground">
              Discover the stories capturing readers' attention
            </p>
          </div>

          {trendingLoading ? (
            <div className="flex items-center justify-center py-20">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              >
                <Loader2 className="w-10 h-10 text-accent" />
              </motion.div>
            </div>
          ) : trendingPosts && trendingPosts.length > 0 ? (
            <StaggerContainer>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                {trendingPosts.map((post, index) => (
                  <StaggerItem key={post.id}>
                    <HoverLift>
                      <PostCard
                        id={post.id}
                        slug={post.slug}
                        title={post.title}
                        excerpt={post.excerpt || ''}
                        author={{
                          name: post.author.name || post.author.username,
                          avatar: post.author.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.author.username}`,
                        }}
                        coverImage={post.coverImage || undefined}
                        tags={post.tags.map((t) => t.tag.name)}
                        claps={post.totalClaps || 0}
                        comments={post._count?.comments || 0}
                        readTime={post.readTime}
                        publishedAt={post.publishedAt || post.createdAt}
                      />
                    </HoverLift>
                  </StaggerItem>
                ))}
              </div>
            </StaggerContainer>
          ) : (
            <motion.div 
              className="text-center py-20 glass rounded-2xl border border-border"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <SparkleIcon className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground text-lg">
                No trending posts yet. Be the first to write!
              </p>
            </motion.div>
          )}

          {/* Load More */}
          {hasNextPage && (
            <div className="text-center">
              <HoverLift>
                <Button
                  variant="outline"
                  className="border-2 border-border hover:border-accent hover:bg-accent/5 px-8 py-6 rounded-xl"
                  onClick={() => fetchNextPage()}
                  disabled={isFetchingNextPage}
                >
                  {isFetchingNextPage ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Loading...
                    </>
                  ) : (
                    <>
                      Load More Stories
                      <ChevronRight className="w-4 h-4 ml-2" />
                    </>
                  )}
                </Button>
              </HoverLift>
            </div>
          )}
        </section>
      </ScrollReveal>

      {/* Testimonials Section - Multi-layered Infinite Scroll */}
      <ScrollReveal>
        <section className="mb-24 md:mb-32 relative overflow-hidden">
          <div className="text-center mb-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-4">
                Loved by{" "}
                <span className="bg-gradient-to-r from-accent to-accent/60 bg-clip-text text-transparent">
                  Creators
                </span>
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Join thousands of writers who are building sustainable careers on AUTHΞR
              </p>
            </motion.div>
          </div>

          {/* Multi-layered Infinite Scroll Container */}
          <div className="relative space-y-6 pb-12">
            {/* Gradient Overlays */}
            <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
            <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />

            {/* Layer 1 - Moving Right */}
            <div className="relative">
              <motion.div
                className="flex gap-6"
                animate={{
                  x: ["0%", "-50%"],
                }}
                transition={{
                  x: {
                    duration: 40,
                    repeat: Infinity,
                    ease: "linear",
                  },
                }}
              >
                {/* Duplicate testimonials for seamless loop */}
                {[...TESTIMONIALS, ...TESTIMONIALS].map((testimonial, index) => (
                  <motion.div
                    key={`layer1-${index}`}
                    className="flex-shrink-0 w-[320px] sm:w-[380px] md:w-[400px] p-6 bg-card/80 backdrop-blur-sm border border-border rounded-2xl hover:shadow-lg transition-all duration-300 hover:border-accent/50"
                    whileHover={{ scale: 1.02, y: -4 }}
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={testimonial.avatar}
                          alt={testimonial.name}
                          className="w-10 h-10 rounded-full ring-2 ring-accent/20"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-sm">{testimonial.name}</h3>
                            {testimonial.verified && (
                              <CheckCircle2 className="w-3 h-3 text-accent" />
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground">{testimonial.role}</p>
                        </div>
                      </div>
                      <Quote className="w-6 h-6 text-accent/30 flex-shrink-0" />
                    </div>

                    {/* Content */}
                    <p className="text-sm text-foreground/90 leading-relaxed mb-3 line-clamp-3">
                      {testimonial.content}
                    </p>

                    {/* Rating */}
                    <div className="flex items-center gap-1">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-accent text-accent" />
                      ))}
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </div>

            {/* Layer 2 - Moving Left (slower) */}
            <div className="relative">
              <motion.div
                className="flex gap-6"
                animate={{
                  x: ["-50%", "0%"],
                }}
                transition={{
                  x: {
                    duration: 50,
                    repeat: Infinity,
                    ease: "linear",
                  },
                }}
              >
                {/* Reverse order for variety */}
                {[...TESTIMONIALS].reverse().concat([...TESTIMONIALS].reverse()).map((testimonial, index) => (
                  <motion.div
                    key={`layer2-${index}`}
                    className="flex-shrink-0 w-[320px] sm:w-[380px] md:w-[400px] p-6 bg-card/60 backdrop-blur-sm border border-border rounded-2xl hover:shadow-lg transition-all duration-300 hover:border-accent/50"
                    whileHover={{ scale: 1.02, y: -4 }}
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={testimonial.avatar}
                          alt={testimonial.name}
                          className="w-10 h-10 rounded-full ring-2 ring-accent/20"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-sm">{testimonial.name}</h3>
                            {testimonial.verified && (
                              <CheckCircle2 className="w-3 h-3 text-accent" />
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground">{testimonial.role}</p>
                        </div>
                      </div>
                      <Quote className="w-6 h-6 text-accent/30 flex-shrink-0" />
                    </div>

                    {/* Content */}
                    <p className="text-sm text-foreground/90 leading-relaxed mb-3 line-clamp-3">
                      {testimonial.content}
                    </p>

                    {/* Rating */}
                    <div className="flex items-center gap-1">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-accent text-accent" />
                      ))}
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </div>

          {/* View All Link */}
          <div className="text-center mt-8">
            <Button
              variant="outline"
              className="border-2 border-border hover:border-accent hover:bg-accent/5 px-8 py-3 rounded-xl"
              onClick={() => navigate('/testimonials')}
            >
              View All Testimonials
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </section>
      </ScrollReveal>

      {/* CTA Section */}
      <ScrollReveal>
        <section className="relative py-16 md:py-20 px-8 md:px-16 rounded-3xl overflow-hidden">
          {/* Gradient Background */}
          <div className="absolute inset-0 gradient-accent opacity-10" />
          <div className="absolute inset-0 glass" />
          
          {/* Content */}
          <div className="relative text-center max-w-3xl mx-auto">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">
                Ready to Share Your Story?
              </h2>
              <p className="text-lg text-muted-foreground mb-10 leading-relaxed">
                Join thousands of creators building a better future for storytelling.
                Your voice matters. Your story deserves to be heard.
              </p>
              
              <HoverLift>
                <Button
                  className="group bg-accent hover:bg-accent/90 text-accent-foreground px-10 py-7 text-lg font-semibold h-auto rounded-xl shadow-elegant"
                  onClick={() => navigate(isSignedIn ? '/editor' : '/sign-up')}
                >
                  Start Your Journey
                  <motion.span
                    className="ml-2 inline-block"
                    animate={{ x: [0, 4, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    <ArrowRight className="w-5 h-5" />
                  </motion.span>
                </Button>
              </HoverLift>
            </motion.div>
          </div>
        </section>
      </ScrollReveal>
    </Layout>
  );
}
