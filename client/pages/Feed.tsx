import { useState, useEffect, useRef, useCallback } from "react";
import { Layout } from "@/components/Layout";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PostSkeleton, InlineLoading } from "@/components/ui/loading";
import { EmptyState, ErrorBoundary } from "@/components/ui/error";
import { BookIcon } from "@/components/ui/icons";
import { FollowButton } from "@/components/FollowButton";
import { useInfinitePosts } from "@/hooks/use-posts";
import { useSocketNewPosts } from "@/lib/socket-context";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { apiClient } from "@/lib/api-client";
import { formatDistanceToNow } from "date-fns";
import { 
  TrendingUp, 
  Sparkles, 
  Users, 
  Search,
  Loader2,
  ArrowUp
} from "lucide-react";

export default function Feed() {
  return (
    <ErrorBoundary>
      <FeedContent />
    </ErrorBoundary>
  );
}

function FeedContent() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("for-you");
  const [searchQuery, setSearchQuery] = useState("");
  const [newPostsAvailable, setNewPostsAvailable] = useState(0);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  // Fetch posts with infinite scroll
  const { 
    data, 
    fetchNextPage, 
    hasNextPage, 
    isFetchingNextPage,
    isLoading,
    refetch
  } = useInfinitePosts({ status: "PUBLISHED" });

  // Fetch suggested creators
  const { data: suggestedCreators = [], isLoading: creatorsLoading } = useQuery({
    queryKey: ['/api/users', { limit: 5, orderBy: 'followers' }],
    queryFn: async () => {
      const response = await apiClient.get('/api/users?limit=5&orderBy=followers');
      return response.data;
    },
  });

  // Listen for new posts via Socket.io
  const handleNewPost = useCallback((post: any) => {
    // Increment counter instead of auto-refreshing to prevent disruption
    setNewPostsAvailable(prev => prev + 1);
  }, []);

  useSocketNewPosts(handleNewPost);

  // Scroll to top and load new posts
  const loadNewPosts = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setNewPostsAvailable(0);
    refetch();
  };

  // Load more when scrolling to bottom
  useEffect(() => {
    const handleScroll = () => {
      if (!loadMoreRef.current || !hasNextPage || isFetchingNextPage) return;
      
      const rect = loadMoreRef.current.getBoundingClientRect();
      const isVisible = rect.top < window.innerHeight && rect.bottom >= 0;
      
      if (isVisible) {
        fetchNextPage();
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Check on mount
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const posts = data?.pages.flatMap(page => page.data) ?? [];

  const trendingTags = [
    { name: "Web3", count: 1234 },
    { name: "AI & ML", count: 982 },
    { name: "Design", count: 876 },
    { name: "Startups", count: 745 },
    { name: "Writing Tips", count: 654 },
    { name: "NFTs", count: 543 },
  ];

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        {/* Hero Section */}
        <div className="border-b border-border/40 bg-gradient-to-br from-accent/5 via-background to-background">
          <div className="max-w-7xl mx-auto px-6 py-12">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <div>
                <h1 className="text-4xl md:text-5xl font-bold mb-3 bg-gradient-to-br from-foreground to-muted-foreground bg-clip-text text-transparent">
                  Discover Stories
                </h1>
                <p className="text-muted-foreground text-lg">
                  Explore trending content and connect with amazing creators
                </p>
              </div>

              {/* Search */}
              <div className="relative max-w-md w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search stories, tags, creators..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 bg-card/50 border-border/50"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Feed */}
            <div className="lg:col-span-2 space-y-8">
              {/* Feed Tabs */}
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:inline-grid">
                  <TabsTrigger value="for-you" className="gap-2">
                    <Sparkles className="w-4 h-4" />
                    For You
                  </TabsTrigger>
                  <TabsTrigger value="trending" className="gap-2">
                    <TrendingUp className="w-4 h-4" />
                    Trending
                  </TabsTrigger>
                  <TabsTrigger value="following" className="gap-2">
                    <Users className="w-4 h-4" />
                    Following
                  </TabsTrigger>
                </TabsList>

                {/* New Posts Available Button */}
                <AnimatePresence>
                  {newPostsAvailable > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: -20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className="flex justify-center mt-4"
                    >
                      <Button
                        onClick={loadNewPosts}
                        className="gap-2 bg-accent hover:bg-accent/90 text-accent-foreground shadow-lg"
                      >
                        <ArrowUp className="w-4 h-4" />
                        {newPostsAvailable} new {newPostsAvailable === 1 ? 'post' : 'posts'} available
                      </Button>
                    </motion.div>
                  )}
                </AnimatePresence>

                <TabsContent value="for-you" className="mt-8 space-y-6">
                  {isLoading ? (
                    <PostSkeleton count={5} />
                  ) : posts.length > 0 ? (
                    <>
                      {posts.map((post, index) => (
                        <motion.div
                          key={post.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="p-6 rounded-xl border border-border/50 bg-card/50 backdrop-blur-sm hover:border-accent/30 transition-all cursor-pointer"
                          onClick={() => window.location.href = `/story/${post.slug}`}
                        >
                          <div className="flex items-start gap-4">
                            {/* Author Avatar - Only show if author has avatar */}
                            {post.author?.avatar && (
                              <img
                                src={post.author.avatar}
                                alt={post.author.name}
                                className="w-10 h-10 rounded-full ring-2 ring-accent/20"
                              />
                            )}
                            
                            <div className="flex-1">
                              {/* Author Name */}
                              <div className="flex items-center gap-2 mb-2">
                                <span className="font-medium text-sm">{post.author?.name}</span>
                                <span className="text-muted-foreground text-xs">
                                  · {formatDistanceToNow(new Date(post.publishedAt || post.createdAt), { addSuffix: true })}
                                </span>
                              </div>
                              
                              {/* Title */}
                              <h3 className="text-xl font-bold mb-2 hover:text-accent transition-colors">
                                {post.title}
                              </h3>
                              
                              {/* Excerpt */}
                              {post.excerpt && (
                                <p className="text-muted-foreground mb-3 line-clamp-2">
                                  {post.excerpt}
                                </p>
                              )}
                              
                              {/* Stats */}
                              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                <span>{post.readTime || 5} min read</span>
                                <span>·</span>
                                <span>{post.viewCount || 0} views</span>
                              </div>
                            </div>
                            
                            {/* Cover Image */}
                            {post.coverImage && (
                              <img
                                src={post.coverImage}
                                alt={post.title}
                                className="w-32 h-32 object-cover rounded-lg"
                              />
                            )}
                          </div>
                        </motion.div>
                      ))}

                      {/* Load More Trigger */}
                      <div ref={loadMoreRef} className="py-8">
                        {isFetchingNextPage && (
                          <InlineLoading text="Loading more stories..." />
                        )}
                        {!hasNextPage && posts.length > 0 && (
                          <p className="text-center text-muted-foreground">
                            You've reached the end! 🎉
                          </p>
                        )}
                      </div>
                    </>
                  ) : (
                    <EmptyState
                      icon={<BookIcon size={48} />}
                      title="No stories yet"
                      description="Explore stories or create your first post to see content here"
                      action={
                        <Button onClick={() => window.location.href = "/explore"}>
                          Explore Stories
                        </Button>
                      }
                    />
                  )}
                </TabsContent>

                <TabsContent value="trending" className="mt-8 space-y-6">
                  <EmptyState
                    icon={<TrendingUp size={48} />}
                    title="Trending stories coming soon"
                    description="Check back later to see what's trending in the community"
                  />
                </TabsContent>

                <TabsContent value="following" className="mt-8 space-y-6">
                  <EmptyState
                    icon={<Users size={48} />}
                    title="No posts from people you follow"
                    description="Follow creators to see their latest work here"
                    action={
                      <Button onClick={() => window.location.href = "/community"}>
                        Discover Creators
                      </Button>
                    }
                  />
                </TabsContent>
              </Tabs>
            </div>

            {/* Sidebar */}
            <div className="space-y-8">
              {/* Trending Tags */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="p-6 rounded-xl border border-border/50 bg-card/50 backdrop-blur-sm sticky top-6"
              >
                <div className="flex items-center gap-2 mb-6">
                  <TrendingUp className="w-5 h-5 text-accent" />
                  <h3 className="text-xl font-bold">Trending Tags</h3>
                </div>

                <div className="space-y-3">
                  {trendingTags.map((tag, index) => (
                    <motion.a
                      key={tag.name}
                      href={`/explore?tag=${tag.name.toLowerCase()}`}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 + index * 0.05 }}
                      className="flex items-center justify-between p-3 rounded-lg hover:bg-accent/10 transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-sm font-bold text-accent">
                          {index + 1}
                        </div>
                        <div>
                          <div className="font-medium group-hover:text-accent transition-colors">
                            #{tag.name}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {tag.count.toLocaleString()} stories
                          </div>
                        </div>
                      </div>
                    </motion.a>
                  ))}
                </div>

                <Button variant="outline" className="w-full mt-4" asChild>
                  <a href="/explore">View All Tags</a>
                </Button>
              </motion.div>

              {/* Suggested Creators */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="p-6 rounded-xl border border-border/50 bg-card/50 backdrop-blur-sm"
              >
                <div className="flex items-center gap-2 mb-6">
                  <Users className="w-5 h-5 text-accent" />
                  <h3 className="text-xl font-bold">Suggested Creators</h3>
                </div>

                {creatorsLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="flex items-center gap-3 p-3">
                        <div className="w-10 h-10 rounded-full bg-muted animate-pulse" />
                        <div className="flex-1 space-y-2">
                          <div className="h-4 bg-muted rounded animate-pulse w-24" />
                          <div className="h-3 bg-muted rounded animate-pulse w-32" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : suggestedCreators.length > 0 ? (
                  <div className="space-y-4">
                    {suggestedCreators.map((creator: any, index: number) => (
                      <motion.div
                        key={creator.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.5 + index * 0.05 }}
                        className="group p-3 rounded-lg hover:bg-accent/10 transition-all duration-300"
                      >
                        <div 
                          className="flex items-start gap-3 cursor-pointer"
                          onClick={() => navigate(`/@${creator.username}`)}
                        >
                          <img
                            src={creator.avatar}
                            alt={creator.name}
                            className="w-10 h-10 rounded-full ring-2 ring-accent/20 group-hover:ring-accent/40 transition-all"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-sm group-hover:text-accent transition-colors truncate">
                              {creator.name}
                            </div>
                            <div className="text-xs text-muted-foreground truncate mb-1">
                              @{creator.username}
                            </div>
                            <div className="flex items-center gap-3 text-xs text-muted-foreground">
                              <span>{creator.followers.toLocaleString()} followers</span>
                              <span>•</span>
                              <span>{creator.totalStories} stories</span>
                            </div>
                          </div>
                        </div>
                        <div className="mt-3">
                          <FollowButton
                            username={creator.username}
                            isFollowing={creator.isFollowing || false}
                            size="sm"
                            className="w-full"
                          />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground text-sm">
                    No creators to suggest yet
                  </div>
                )}

                <Button variant="outline" className="w-full mt-4" onClick={() => navigate('/community')}>
                  Discover More Creators
                </Button>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
