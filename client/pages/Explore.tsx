import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GridSkeleton } from "@/components/ui/loading";
import { ErrorMessage, NoResults, ErrorBoundary } from "@/components/ui/error";
import { BookIcon } from "@/components/ui/icons";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  TrendingUp, 
  Search, 
  Filter, 
  Clock, 
  Heart, 
  MessageCircle, 
  BookOpen,
  Sparkles,
  Flame,
  Star,
  Eye,
  BarChart3,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useExplore } from "@/hooks/use-explore";
import type { DiscoveryPost } from "@/types/explore";

export default function Explore() {
  return (
    <ErrorBoundary>
      <ExploreContent />
    </ErrorBoundary>
  );
}

function ExploreContent() {
  const navigate = useNavigate();
  const [searchInput, setSearchInput] = useState("");
  const observerTarget = useRef<HTMLDivElement>(null);

  // Use the explore hook
  const {
    posts,
    featuredPost,
    genres,
    trendingTags,
    stats,
    filters,
    setFilters,
    setTab,
    sortBy,
    setTimeframe,
    filterByTag,
    filterByGenre,
    search,
    loadMore,
    refresh,
    isLoading,
    isLoadingMore,
    isError,
    error,
    pagination,
  } = useExplore();

  // Sync search input with query param with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== filters.query) {
        search(searchInput);
      }
    }, 300); // 300ms debounce

    return () => clearTimeout(timer);
  }, [searchInput, filters.query, search]);  // Initialize search input from filters
  useEffect(() => {
    setSearchInput(filters.query || "");
  }, [filters.query]);

  // Infinite scroll implementation
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isLoadingMore && pagination.hasMore) {
          loadMore();
        }
      },
      { threshold: 0.1 }
    );

    const currentTarget = observerTarget.current;
    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [isLoadingMore, pagination.hasMore, loadMore]);

  // Handle story navigation
  const handleStoryClick = (slug: string) => {
    navigate(`/story/${slug}`);
  };

  // Handle author navigation
  const handleAuthorClick = (username: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigate(`/@${username}`);
  };

  // Render story card
  const renderStoryCard = (story: DiscoveryPost, isFeatured = false) => (
    <Card
      key={story.id}
      className={`group cursor-pointer transition-all duration-300 hover:shadow-lg hover:scale-[1.02] ${
        isFeatured ? 'col-span-2' : ''
      }`}
      onClick={() => handleStoryClick(story.slug)}
    >
      <CardContent className="p-0">
        <div className={`grid ${isFeatured ? 'md:grid-cols-2' : 'grid-cols-1'} gap-0`}>
          {/* Cover Image */}
          <div className="relative overflow-hidden aspect-video md:aspect-[16/10]">
            <img
              src={story.coverImage || 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600'}
              alt={story.title}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
            />
            {story.isTrending && (
              <Badge className="absolute top-4 left-4 bg-gradient-to-r from-orange-500 to-pink-600 border-0">
                <Flame className="w-3 h-3 mr-1" />
                Trending
              </Badge>
            )}
            {story.genre && (
              <Badge variant="secondary" className="absolute top-4 right-4">
                {story.genre}
              </Badge>
            )}
          </div>

          {/* Content */}
          <div className="p-6 flex flex-col justify-between">
            <div>
              {/* Author */}
              <div
                className="flex items-center gap-2 mb-3"
                onClick={(e) => handleAuthorClick(story.author.username || '', e)}
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent to-accent/50 flex items-center justify-center text-white text-xs font-medium">
                  {story.author.avatar || story.author.name?.charAt(0) || 'U'}
                </div>
                <div>
                  <p className="text-sm font-medium hover:text-accent transition-colors">
                    {story.author.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(story.publishedAt || story.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Title & Excerpt */}
              <h3 className={`font-bold mb-2 line-clamp-2 ${isFeatured ? 'text-2xl' : 'text-lg'}`}>
                {story.title}
              </h3>
              <p className={`text-muted-foreground mb-4 ${isFeatured ? 'line-clamp-3' : 'line-clamp-2'}`}>
                {story.excerpt}
              </p>

              {/* Tags */}
              {story.tags && story.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {story.tags.slice(0, 3).map((postTag) => {
                    const tag = typeof postTag === 'string' ? { id: postTag, name: postTag, slug: postTag } : ('tag' in postTag ? postTag.tag : postTag);
                    return (
                      <Badge
                        key={tag.id}
                        variant="outline"
                        className="text-xs cursor-pointer hover:bg-accent/10"
                        onClick={(e) => {
                          e.stopPropagation();
                          filterByTag(tag.slug);
                        }}
                      >
                        {tag.name}
                      </Badge>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Stats */}
            <div className="flex items-center gap-4 text-xs text-muted-foreground pt-4 border-t">
              <div className="flex items-center gap-1">
                <Eye className="w-4 h-4" />
                {story.stats?.views?.toLocaleString() || story.viewCount?.toLocaleString() || 0}
              </div>
              <div className="flex items-center gap-1">
                <Heart className="w-4 h-4" />
                {story.stats?.likes?.toLocaleString() || 0}
              </div>
              <div className="flex items-center gap-1">
                <MessageCircle className="w-4 h-4" />
                {story.stats?.comments?.toLocaleString() || 0}
              </div>
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {story.readTime} min
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-br from-accent/10 via-background to-accent/5 border-b border-border">
          <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative z-10">
            <div className="text-center max-w-3xl mx-auto">
              <Badge className="mb-4 bg-accent/10 text-accent border-accent/20 animate-pulse">
                <TrendingUp className="w-3 h-3 mr-1" />
                Discover What's Hot
              </Badge>
              <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl text-foreground mb-6">
                <span className="text-accent">Explore</span> Stories
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground mb-8 leading-relaxed">
                Dive into the best stories from creators worldwide. Filter by genre, trending topics,
                and personalized recommendations tailored just for you.
              </p>

              {/* Enhanced Search Bar */}
              <div className="max-w-2xl mx-auto">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    type="text"
                    placeholder="Search stories, authors, or topics..."
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    className="pl-12 pr-4 h-14 text-base rounded-2xl border-2 border-border focus:border-accent shadow-lg"
                    aria-label="Search stories, authors, or topics"
                  />
                  <Button 
                    size="sm" 
                    className="absolute right-2 top-1/2 -translate-y-1/2 bg-accent hover:bg-accent/90 h-10"
                    onClick={() => search(searchInput)}
                  >
                    Search
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid lg:grid-cols-4 gap-8">
            {/* Sidebar - Filters */}
            <aside className="lg:col-span-1 space-y-6">
              {/* Genre Filter */}
              <Card className="border-2">
                <CardContent className="p-4">
                  <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                    <Filter className="w-4 h-4 text-accent" />
                    Genres
                  </h3>
                  <div className="space-y-2" role="group" aria-label="Genre filters">
                    {genres.map((genre) => {
                      const isActive = filters.genre === genre.value;
                      return (
                        <button
                          key={genre.value}
                          onClick={() => filterByGenre(genre.value as any)}
                          className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                            isActive
                              ? 'bg-accent text-accent-foreground font-semibold'
                              : 'hover:bg-secondary text-muted-foreground'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span>{genre.label}</span>
                            <span className="text-xs opacity-70">{genre.count.toLocaleString()}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Trending Tags */}
              <Card className="border-2">
                <CardContent className="p-4">
                  <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                    <Flame className="w-4 h-4 text-orange-500" />
                    Trending Tags
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {trendingTags.slice(0, 6).map((tag) => (
                      <Badge 
                        key={tag.id}
                        variant="secondary" 
                        className="cursor-pointer hover:bg-accent hover:text-accent-foreground transition-colors"
                        onClick={() => filterByTag(tag.slug)}
                      >
                        {tag.name}
                        <span className="ml-1 text-xs opacity-70">{tag.count}</span>
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Quick Stats */}
              <Card className="border-2 bg-gradient-to-br from-accent/5 to-accent/10 border-accent/20">
                <CardContent className="p-4">
                  <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-accent" />
                    Platform Stats
                  </h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Active Stories</span>
                      <span className="font-bold text-foreground">{stats.activeStories.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Active Writers</span>
                      <span className="font-bold text-foreground">{stats.activeWriters.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Total Reads</span>
                      <span className="font-bold text-foreground">
                        {stats.totalReads >= 1000000 
                          ? `${(stats.totalReads / 1000000).toFixed(1)}M`
                          : stats.totalReads.toLocaleString()
                        }
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </aside>

            {/* Main Content */}
            <main className="lg:col-span-3 space-y-6">
              {/* Error State */}
              {isError && (
                <ErrorMessage
                  message={error?.message || 'Failed to load stories'}
                  retry={refresh}
                />
              )}

              {/* Controls */}
              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                <Tabs value={filters.tab || 'trending'} onValueChange={(value) => setTab(value as any)}>
                  <TabsList className="bg-secondary/50 p-1 rounded-xl">
                    <TabsTrigger value="trending" className="rounded-lg data-[state=active]:bg-accent data-[state=active]:text-accent-foreground">
                      <TrendingUp className="w-4 h-4 mr-2" />
                      Trending
                    </TabsTrigger>
                    <TabsTrigger value="new" className="rounded-lg data-[state=active]:bg-accent data-[state=active]:text-accent-foreground">
                      <Sparkles className="w-4 h-4 mr-2" />
                      New
                    </TabsTrigger>
                    <TabsTrigger value="top" className="rounded-lg data-[state=active]:bg-accent data-[state=active]:text-accent-foreground">
                      <Star className="w-4 h-4 mr-2" />
                      Top
                    </TabsTrigger>
                  </TabsList>
                </Tabs>

                <div className="flex gap-2">
                  <Select value={filters.timeframe || 'all'} onValueChange={(value) => setTimeframe(value as any)}>
                    <SelectTrigger className="w-[140px] border-2 rounded-xl">
                      <Clock className="w-4 h-4 mr-2" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="today">Today</SelectItem>
                      <SelectItem value="week">This Week</SelectItem>
                      <SelectItem value="month">This Month</SelectItem>
                      <SelectItem value="year">This Year</SelectItem>
                      <SelectItem value="all">All Time</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={filters.sortBy || 'trending'} onValueChange={(value) => sortBy(value as any)}>
                    <SelectTrigger className="w-[180px] border-2">
                      <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="trending">Trending</SelectItem>
                      <SelectItem value="recent">Most Recent</SelectItem>
                      <SelectItem value="popular">Most Popular</SelectItem>
                      <SelectItem value="discussed">Most Discussed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Loading State */}
              {isLoading ? (
                <>
                  <GridSkeleton cols={2} rows={1} className="mb-6" />
                  <GridSkeleton cols={2} rows={3} />
                </>
              ) : posts.length === 0 ? (
                /* Empty State */
                <NoResults
                  query={filters.query}
                  suggestions={["blockchain", "poetry", "sci-fi", "tech"]}
                />
              ) : (
                <>
                  {/* Featured Story */}
                  {featuredPost && renderStoryCard(featuredPost, true)}

                  {/* Story Grid */}
                  <div className="grid md:grid-cols-2 gap-6">
                    {posts.map((story) => renderStoryCard(story))}
                  </div>

                  {/* Load More / Infinite Scroll Trigger */}
                  {pagination.hasMore && (
                    <div ref={observerTarget} className="py-8 text-center">
                      {isLoadingMore ? (
                        <div className="flex flex-col items-center gap-4">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent" />
                          <p className="text-sm text-muted-foreground">Loading more stories...</p>
                        </div>
                      ) : (
                        <Button
                          variant="outline"
                          size="lg"
                          onClick={() => loadMore()}
                          className="min-w-[200px]"
                        >
                          Load More Stories
                        </Button>
                      )}
                    </div>
                  )}
                </>
              )}
            </main>
          </div>
        </div>
      </div>
    </Layout>
  );
}
