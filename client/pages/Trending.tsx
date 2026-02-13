import { Layout } from "@/components/Layout";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ListSkeleton } from "@/components/ui/loading";
import { EmptyState, ErrorBoundary } from "@/components/ui/error";
import { TrendingIcon } from "@/components/ui/icons";
import { 
  TrendingUp, 
  Flame, 
  Eye, 
  Heart, 
  MessageCircle, 
  Clock,
  ArrowUpRight,
  Zap,
  Award
} from "lucide-react";
import { useState } from "react";

export default function Trending() {
  return (
    <ErrorBoundary>
      <TrendingContent />
    </ErrorBoundary>
  );
}

function TrendingContent() {
  const [timeframe, setTimeframe] = useState<'today' | 'week' | 'month'>('today');
  const [isLoading] = useState(false); // Will be connected to API later

  // Mock trending data
  const trendingStories = [
    {
      id: 1,
      rank: 1,
      rankChange: 0,
      title: "The AI That Learned to Dream",
      author: "Dr. Sarah Chen",
      avatar: "SC",
      excerpt: "When our experimental AI started generating dreams, we didn't expect them to predict the future...",
      coverImage: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=600",
      genre: "Sci-Fi",
      stats: {
        views: 45678,
        viewsGrowth: 234,
        likes: 8934,
        comments: 567,
      },
      readTime: 11,
      trending: "Hot",
    },
    {
      id: 2,
      rank: 2,
      rankChange: 3,
      title: "Midnight in the Forgotten Library",
      author: "Eleanor Blackwood",
      avatar: "EB",
      excerpt: "Some books choose their readers. In this library, the books don't just choose—they transform...",
      coverImage: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=600",
      genre: "Fantasy",
      stats: {
        views: 38921,
        viewsGrowth: 189,
        likes: 7234,
        comments: 423,
      },
      readTime: 9,
      trending: "Rising",
    },
    {
      id: 3,
      rank: 3,
      rankChange: -1,
      title: "The Last Lighthouse Keeper",
      author: "Marcus Rivera",
      avatar: "MR",
      excerpt: "For 50 years, he kept the light burning. But what he was really guarding wasn't just ships...",
      coverImage: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=600",
      genre: "Mystery",
      stats: {
        views: 32456,
        viewsGrowth: 145,
        likes: 6543,
        comments: 389,
      },
      readTime: 13,
      trending: "Steady",
    },
    {
      id: 4,
      rank: 4,
      rankChange: 7,
      title: "Code Name: Starfall",
      author: "Alexis Kim",
      avatar: "AK",
      excerpt: "The heist of the century: stealing a meteorite from orbit. The catch? It's still falling...",
      coverImage: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=600",
      genre: "Thriller",
      stats: {
        views: 29834,
        viewsGrowth: 298,
        likes: 5821,
        comments: 334,
      },
      readTime: 15,
      trending: "Rocket",
    },
    {
      id: 5,
      rank: 5,
      rankChange: -2,
      title: "Whispers of the Silk Road",
      author: "Amara Patel",
      avatar: "AP",
      excerpt: "A merchant's daughter discovers ancient magic hidden in the threads of time itself...",
      coverImage: "https://images.unsplash.com/photo-1533158326339-7f3cf2404354?w=600",
      genre: "Historical Fantasy",
      stats: {
        views: 27654,
        viewsGrowth: 123,
        likes: 5234,
        comments: 298,
      },
      readTime: 12,
      trending: "Steady",
    },
  ];

  const getTrendingBadge = (trend: string) => {
    switch (trend) {
      case "Hot":
        return <Badge className="bg-red-500 text-white border-0"><Flame className="w-3 h-3 mr-1" />Hot</Badge>;
      case "Rising":
        return <Badge className="bg-orange-500 text-white border-0"><TrendingUp className="w-3 h-3 mr-1" />Rising</Badge>;
      case "Rocket":
        return <Badge className="bg-purple-500 text-white border-0"><Zap className="w-3 h-3 mr-1" />Rocket</Badge>;
      default:
        return <Badge variant="secondary">Steady</Badge>;
    }
  };

  const getRankChangeIndicator = (change: number) => {
    if (change > 0) {
      return (
        <div className="flex items-center gap-1 text-green-500">
          <ArrowUpRight className="w-4 h-4" />
          <span className="text-sm font-bold">+{change}</span>
        </div>
      );
    } else if (change < 0) {
      return (
        <div className="flex items-center gap-1 text-red-500">
          <ArrowUpRight className="w-4 h-4 rotate-180" />
          <span className="text-sm font-bold">{change}</span>
        </div>
      );
    }
    return <div className="text-sm text-muted-foreground font-bold">—</div>;
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-br from-orange-500/10 via-background to-red-500/10 border-b border-border">
          <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative z-10">
            <div className="text-center max-w-3xl mx-auto">
              <Badge className="mb-4 bg-gradient-to-r from-orange-500 to-red-500 text-white border-0 animate-pulse">
                <Flame className="w-3 h-3 mr-1 animate-pulse" />
                What's Hot Right Now
              </Badge>
              <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl text-foreground mb-6">
                <span className="bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
                  Trending
                </span>{" "}
                Stories
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground mb-8 leading-relaxed">
                The most popular and fastest-growing stories on AUTHΞR.
                Real-time rankings updated every hour.
              </p>

              {/* Timeframe Selector */}
              <div className="inline-flex gap-2 p-1 bg-secondary/50 rounded-xl">
                {(['today', 'week', 'month'] as const).map((period) => (
                  <button
                    key={period}
                    onClick={() => setTimeframe(period)}
                    className={`px-6 py-3 rounded-lg font-semibold text-sm transition-all ${
                      timeframe === period
                        ? 'bg-accent text-accent-foreground shadow-lg'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {period === 'today' ? 'Today' : period === 'week' ? 'This Week' : 'This Month'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {isLoading ? (
            <ListSkeleton rows={10} />
          ) : trendingStories.length === 0 ? (
            <EmptyState
              icon={<TrendingIcon size={48} />}
              title="No trending stories yet"
              description="Check back soon to see what's popular in the community"
            />
          ) : (
            <>
          {/* Top 3 Podium */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {/* 2nd Place */}
            <div className="md:order-1 md:mt-8">
              <Card className="border-2 border-gray-400 shadow-xl overflow-hidden group">
                <div className="relative">
                  <div className="absolute top-4 left-4 z-10 w-12 h-12 bg-gray-400 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg">
                    2
                  </div>
                  <div className="h-48 overflow-hidden">
                    <img 
                      src={trendingStories[1].coverImage}
                      alt={trendingStories[1].title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>
                </div>
                <CardContent className="p-6">
                  {getTrendingBadge(trendingStories[1].trending)}
                  <h3 className="font-serif text-lg text-foreground mt-3 mb-2 line-clamp-2">
                    {trendingStories[1].title}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-3">by {trendingStories[1].author}</p>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Eye className="w-3 h-3" />
                      {(trendingStories[1].stats.views / 1000).toFixed(1)}k
                    </span>
                    <span className="flex items-center gap-1">
                      <Heart className="w-3 h-3" />
                      {(trendingStories[1].stats.likes / 1000).toFixed(1)}k
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* 1st Place - Winner */}
            <div className="md:order-2">
              <Card className="border-4 border-yellow-500 shadow-2xl overflow-hidden group relative">
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-20">
                  <Award className="w-12 h-12 text-yellow-500 fill-yellow-500 animate-bounce" />
                </div>
                <div className="relative">
                  <div className="absolute top-4 left-4 z-10 w-14 h-14 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center text-white font-bold text-2xl shadow-lg">
                    1
                  </div>
                  <div className="h-56 overflow-hidden">
                    <img 
                      src={trendingStories[0].coverImage}
                      alt={trendingStories[0].title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>
                </div>
                <CardContent className="p-6">
                  {getTrendingBadge(trendingStories[0].trending)}
                  <h3 className="font-serif text-xl text-foreground mt-3 mb-2 line-clamp-2">
                    {trendingStories[0].title}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-3">by {trendingStories[0].author}</p>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground mb-4">
                    <span className="flex items-center gap-1">
                      <Eye className="w-3 h-3" />
                      {(trendingStories[0].stats.views / 1000).toFixed(1)}k
                    </span>
                    <span className="flex items-center gap-1">
                      <Heart className="w-3 h-3" />
                      {(trendingStories[0].stats.likes / 1000).toFixed(1)}k
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageCircle className="w-3 h-3" />
                      {trendingStories[0].stats.comments}
                    </span>
                  </div>
                  <Button className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white">
                    Read #1 Story
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* 3rd Place */}
            <div className="md:order-3 md:mt-8">
              <Card className="border-2 border-amber-600 shadow-xl overflow-hidden group">
                <div className="relative">
                  <div className="absolute top-4 left-4 z-10 w-12 h-12 bg-amber-600 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg">
                    3
                  </div>
                  <div className="h-48 overflow-hidden">
                    <img 
                      src={trendingStories[2].coverImage}
                      alt={trendingStories[2].title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>
                </div>
                <CardContent className="p-6">
                  {getTrendingBadge(trendingStories[2].trending)}
                  <h3 className="font-serif text-lg text-foreground mt-3 mb-2 line-clamp-2">
                    {trendingStories[2].title}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-3">by {trendingStories[2].author}</p>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Eye className="w-3 h-3" />
                      {(trendingStories[2].stats.views / 1000).toFixed(1)}k
                    </span>
                    <span className="flex items-center gap-1">
                      <Heart className="w-3 h-3" />
                      {(trendingStories[2].stats.likes / 1000).toFixed(1)}k
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Rest of Rankings */}
          <div className="space-y-4">
            <h2 className="font-serif text-2xl text-foreground mb-6">Complete Rankings</h2>
            {trendingStories.slice(3).map((story) => (
              <Card key={story.id} className="border-2 hover:border-accent/50 hover:shadow-xl transition-all group">
                <CardContent className="p-0">
                  <div className="flex flex-col sm:flex-row gap-6">
                    {/* Rank Badge */}
                    <div className="sm:w-24 flex sm:flex-col items-center justify-center gap-4 sm:gap-2 p-6 sm:p-4 bg-secondary/30 border-b sm:border-b-0 sm:border-r border-border">
                      <div className="text-4xl font-bold text-accent">#{story.rank}</div>
                      {getRankChangeIndicator(story.rankChange)}
                    </div>

                    {/* Story Image */}
                    <div className="sm:w-48 h-48 sm:h-auto overflow-hidden">
                      <img 
                        src={story.coverImage}
                        alt={story.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    </div>

                    {/* Story Info */}
                    <div className="flex-1 p-6 sm:p-4 sm:py-6">
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div className="flex-1">
                          {getTrendingBadge(story.trending)}
                          <h3 className="font-serif text-xl text-foreground mt-2 mb-1 group-hover:text-accent transition-colors">
                            {story.title}
                          </h3>
                          <p className="text-sm text-muted-foreground mb-2">by {story.author}</p>
                          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                            {story.excerpt}
                          </p>
                          <Badge variant="secondary">{story.genre}</Badge>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-border">
                        <div className="flex items-center gap-6 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1.5">
                            <Eye className="w-4 h-4" />
                            <span className="font-semibold">{(story.stats.views / 1000).toFixed(1)}k</span>
                            <span className="text-green-500 text-xs">+{story.stats.viewsGrowth}</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Heart className="w-4 h-4" />
                            {(story.stats.likes / 1000).toFixed(1)}k
                          </span>
                          <span className="flex items-center gap-1.5">
                            <MessageCircle className="w-4 h-4" />
                            {story.stats.comments}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Clock className="w-4 h-4" />
                            {story.readTime} min
                          </span>
                        </div>
                        <Button variant="outline" className="border-accent text-accent hover:bg-accent hover:text-accent-foreground">
                          Read Story
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          </>
          )}
        </div>
      </div>
    </Layout>
  );
}
