import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { StoryCard } from "@/components/ui/story-card";
import { AuthorCard } from "@/components/ui/author-card";
import { AnalyticsCard, AnalyticsGrid } from "@/components/ui/analytics-card";
import { DashboardSkeleton } from "@/components/ui/loading";
import { ErrorMessage, ErrorBoundary } from "@/components/ui/error";
import {
  MoreHorizontal,
  Eye,
  Heart,
  MessageCircle,
  MessageSquare,
  Plus,
  TrendingUp,
  Users,
  DollarSign,
  ArrowUp,
  ArrowDown,
  Edit,
  CheckCircle2,
  Zap,
  User,
  Trophy,
  Lightbulb,
  BookOpen,
  FileText,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { 
  StaggerContainer, 
  StaggerItem, 
  HoverLift,
  ScrollReveal,
  FadeIn,
} from "@/components/ui/animated";
import { CountUp } from "@/components/ui/animated-counter";
import { useNavigate } from "react-router-dom";
import { useDashboard } from "@/hooks/use-dashboard";
import { useUser } from "@clerk/clerk-react";
import { formatDistanceToNow } from "date-fns";
import { apiClient } from "@/lib/api-client";
import { useToast } from "@/hooks/use-toast";

export default function Dashboard() {
  return (
    <ErrorBoundary>
      <DashboardContent />
    </ErrorBoundary>
  );
}

function DashboardContent() {
  const navigate = useNavigate();
  const { user, isLoaded: isUserLoaded } = useUser();
  const { toast } = useToast();

  const handleFollow = async (username: string) => {
    try {
      const { data } = await apiClient.post(`/api/users/${username}/follow`);
      toast({
        title: data.following ? "Following" : "Unfollowed",
        description: `You ${data.following ? "are now following" : "unfollowed"} ${username}`,
      });
      refreshStats();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update follow status.",
        variant: "destructive",
      });
    }
  };
  const {
    statistics,
    recentStories,
    suggestedCreators,
    earnings,
    recentActivity,
    isLoading,
    isError,
    error,
    refreshStats,
  } = useDashboard();

  // Computed stats from API data
  const stats = useMemo(() => {
    if (!statistics) return [];
    
    return [
      {
        title: "Total Reads",
        value: statistics.totalReads,
        change: statistics.readChange,
        trend: statistics.readChange >= 0 ? ("up" as const) : ("down" as const),
        icon: Eye,
        description: "Total views across all your published stories",
      },
      {
        title: "Total Claps",
        value: statistics.totalClaps,
        change: statistics.clapChange,
        trend: statistics.clapChange >= 0 ? ("up" as const) : ("down" as const),
        icon: Heart,
        description: "Appreciation received from readers",
      },
      {
        title: "Followers",
        value: statistics.followers,
        change: statistics.followerChange,
        trend: statistics.followerChange >= 0 ? ("up" as const) : ("down" as const),
        icon: Users,
        description: "People following your creative journey",
      },
      {
        title: "Earnings",
        value: statistics.earnings,
        change: statistics.earningChange,
        trend: statistics.earningChange >= 0 ? ("up" as const) : ("down" as const),
        icon: DollarSign,
        prefix: "$",
        decimals: 2,
        description: "Total earnings from your content",
      },
    ];
  }, [statistics]);

  // Loading skeleton
  if (!isUserLoaded || isLoading) {
    return (
      <Layout>
        <DashboardSkeleton />
      </Layout>
    );
  }

  // Error state
  if (isError) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto py-12">
          <ErrorMessage
            message={error?.message || 'Failed to load dashboard data'}
            retry={refreshStats}
          />
        </div>
      </Layout>
    );
  }

  // Featured story (first published story)
  const featuredStory = recentStories.find(s => s.status === 'PUBLISHED' && s.featured) || recentStories[0];
  
  // Recent non-featured stories
  const otherStories = recentStories
    .filter(s => s.status === 'PUBLISHED' && s.id !== featuredStory?.id)
    .slice(0, 2);

  return (
    <Layout>
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <FadeIn>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-2">
                Dashboard
              </h1>
              <p className="text-muted-foreground">
                Track your stories, earnings, and audience growth
              </p>
            </div>
            <HoverLift>
              <Button
                className="bg-accent hover:bg-accent/90 text-accent-foreground px-6 h-12 rounded-xl shadow-md"
                onClick={() => navigate('/editor')}
              >
                <Plus className="w-5 h-5 mr-2" />
                New Story
              </Button>
            </HoverLift>
          </div>
        </FadeIn>

        {/* Stats Grid */}
        <ScrollReveal>
          <AnalyticsGrid columns={4}>
            {stats.map((stat) => (
              <AnalyticsCard
                key={stat.title}
                title={stat.title}
                value={stat.value}
                change={stat.change}
                trend={stat.trend}
                icon={stat.icon}
                description={stat.description}
                prefix={stat.prefix}
                decimals={stat.decimals}
                variant="default"
                onClick={() => { /* TODO: implement action */ }}
              />
            ))}
          </AnalyticsGrid>
        </ScrollReveal>

        {/* Recent Stories - Featured Story */}
        <ScrollReveal>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-serif text-2xl md:text-3xl font-bold text-foreground mb-1">
                Featured Story
              </h2>
              <p className="text-muted-foreground text-sm">
                Your top performing content
              </p>
            </div>
          </div>
        </ScrollReveal>

        {/* Featured Story Card */}
        {featuredStory ? (
          <StaggerContainer>
            <StaggerItem>
              <StoryCard
                {...featuredStory}
                publishedAt={formatDistanceToNow(new Date(featuredStory.publishedAt), { addSuffix: true })}
                variant="featured"
                onCardClick={() => navigate(`/story/${featuredStory.id}`)}
                onAuthorClick={() => navigate('/settings')}
                onTagClick={(tag) => navigate(`/explore?tag=${tag}`)}
              />
            </StaggerItem>
          </StaggerContainer>
        ) : (
          <Card className="p-12 text-center glass border-dashed">
            <BookOpen className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="font-semibold text-lg mb-2">No Stories Yet</h3>
            <p className="text-muted-foreground mb-6">
              Start writing your first story to see it featured here
            </p>
            <Button onClick={() => navigate('/editor')}>
              <Plus className="w-4 h-4 mr-2" />
              Create Story
            </Button>
          </Card>
        )}

        {/* Recent Stories - Minimal Variant */}
        {otherStories.length > 0 && (
          <>
            <ScrollReveal>
              <div className="flex items-center justify-between mb-6 mt-12">
                <div>
                  <h2 className="font-serif text-2xl md:text-3xl font-bold text-foreground mb-1">
                    Recent Stories
                  </h2>
                  <p className="text-muted-foreground text-sm">
                    Quick view of your latest content
                  </p>
                </div>
                <Button variant="ghost" onClick={() => navigate('/library')}>
                  View All
                </Button>
              </div>
            </ScrollReveal>

            {/* Stories Grid - Minimal Cards */}
            <StaggerContainer>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {otherStories.map((story) => (
                  <StaggerItem key={story.id}>
                    <StoryCard
                      {...story}
                      publishedAt={formatDistanceToNow(new Date(story.publishedAt), { addSuffix: true })}
                      variant="minimal"
                      onCardClick={() => navigate(`/story/${story.id}`)}
                      onAuthorClick={() => navigate('/settings')}
                      onTagClick={(tag) => navigate(`/explore?tag=${tag}`)}
                    />
                  </StaggerItem>
                ))}
              </div>
            </StaggerContainer>
          </>
        )}

        {/* Suggested Creators - Horizontal Variant */}
        {suggestedCreators.length > 0 && (
          <>
            <ScrollReveal>
              <div className="flex items-center justify-between mb-6 mt-12">
                <div>
                  <h2 className="font-serif text-2xl md:text-3xl font-bold text-foreground mb-1">
                    Featured Creator
                  </h2>
                  <p className="text-muted-foreground text-sm">
                    Top writer in your network
                  </p>
                </div>
              </div>
            </ScrollReveal>

            {/* Featured Creator - Horizontal Card */}
            <StaggerContainer>
              <StaggerItem>
                <AuthorCard
                  {...suggestedCreators[0]}
                  variant="horizontal"
                  onCardClick={() => navigate(`/@${suggestedCreators[0].username}`)}
                  onFollow={() => handleFollow(suggestedCreators[0].username)}
                />
              </StaggerItem>
            </StaggerContainer>

            {/* More Creators - Compact Variant */}
            {suggestedCreators.length > 1 && (
              <>
                <ScrollReveal>
                  <div className="flex items-center justify-between mb-6 mt-12">
                    <div>
                      <h2 className="font-serif text-2xl md:text-3xl font-bold text-foreground mb-1">
                        Discover More Creators
                      </h2>
                      <p className="text-muted-foreground text-sm">
                        Quick follow suggestions
                      </p>
                    </div>
                    <Button variant="ghost" onClick={() => navigate('/community')}>
                      Explore All
                    </Button>
                  </div>
                </ScrollReveal>

                {/* Creators Grid - Compact Cards */}
                <StaggerContainer>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {suggestedCreators.slice(1).map((creator) => (
                      <StaggerItem key={creator.id}>
                        <AuthorCard
                          {...creator}
                          variant="compact"
                          onCardClick={() => navigate(`/@${creator.username}`)}
                          onFollow={() => handleFollow(creator.username)}
                        />
                      </StaggerItem>
                    ))}
                  </div>
                </StaggerContainer>
              </>
            )}
          </>
        )}

        {/* Additional Stats - Compact Analytics Cards */}
        {statistics && (
          <>
            <ScrollReveal>
              <div className="flex items-center justify-between mb-6 mt-12">
                <div>
                  <h2 className="font-serif text-2xl md:text-3xl font-bold text-foreground mb-1">
                    Performance Insights
                  </h2>
                  <p className="text-muted-foreground text-sm">
                    Detailed breakdown of your content metrics
                  </p>
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal>
              <AnalyticsGrid columns={3}>
                <AnalyticsCard
                  title="Avg. Read Time"
                  value={statistics.averageReadTime}
                  change={5}
                  trend="up"
                  icon={BookOpen}
                  suffix=" min"
                  decimals={1}
                  variant="compact"
                  description="Average time readers spend on your stories"
                />
                <AnalyticsCard
                  title="Published Stories"
                  value={statistics.publishedStories}
                  trend="neutral"
                  icon={FileText}
                  variant="compact"
                  description="Total number of published stories"
                />
                <AnalyticsCard
                  title="Engagement Rate"
                  value={statistics.engagementRate}
                  change={18}
                  trend="up"
                  icon={TrendingUp}
                  suffix="%"
                  decimals={1}
                  variant="compact"
                  description="Percentage of readers who interact with your content"
                />
              </AnalyticsGrid>
            </ScrollReveal>
          </>
        )}
      </div>
    </Layout>
  );
}
