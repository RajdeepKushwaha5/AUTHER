import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { CardSkeleton, Skeleton } from "@/components/ui/loading";
import { ErrorMessage, EmptyState, ErrorBoundary } from "@/components/ui/error";
import { UsersIcon } from "@/components/ui/icons";
import { useToast } from "@/hooks/use-toast";
import { Users, TrendingUp, Calendar, MessageSquare, Crown, Award, Sparkles, Search, AlertCircle, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useCommunity } from "@/hooks/use-community";
import type { CommunityTab, RsvpStatus } from "@/types/community";
import { RsvpStatus as RsvpStatusEnum } from "@/types/community";

export default function Community() {
  return (
    <ErrorBoundary>
      <CommunityContent />
    </ErrorBoundary>
  );
}

function CommunityContent() {
  const { toast } = useToast();
  const [searchInput, setSearchInput] = useState("");

  // Use Community hook
  const {
    groups,
    discussions,
    events,
    contributors,
    stats,
    filters,
    setTab,
    search,
    sortBy,
    filterByCategory,
    createGroup,
    joinGroup,
    leaveGroup,
    createDiscussion,
    createEvent,
    rsvpEvent,
    loadMore,
    refresh,
    isLoading,
    isLoadingMore,
    isError,
    error,
    pagination,
  } = useCommunity();

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== filters.search) {
        search(searchInput);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, filters.search]); // Removed 'search' from dependencies

  // ============================================
  // ACTION HANDLERS
  // ============================================

  const handleCreateGroup = async () => {
    const name = prompt("Enter group name:");
    if (!name) return;

    const description = prompt("Enter group description (optional):");
    const category = prompt("Enter category (optional):");

    try {
      await createGroup({
        name,
        description: description || undefined,
        category: category || undefined,
        isPublic: true,
      });
      toast({
        title: "Success",
        description: "Group created successfully!",
      });
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to create group",
        variant: "destructive",
      });
    }
  };

  const handleJoinGroup = async (groupId: string) => {
    try {
      await joinGroup(groupId);
      toast({
        title: "Success",
        description: "Joined group successfully!",
      });
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to join group",
        variant: "destructive",
      });
    }
  };

  const handleLeaveGroup = async (groupId: string) => {
    if (!confirm("Are you sure you want to leave this group?")) return;

    try {
      await leaveGroup(groupId);
      toast({
        title: "Success",
        description: "Left group successfully",
      });
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to leave group",
        variant: "destructive",
      });
    }
  };

  const handleCreateDiscussion = async () => {
    const title = prompt("Enter discussion title:");
    if (!title) return;

    const content = prompt("Enter discussion content (optional):");

    try {
      await createDiscussion({
        title,
        content: content || undefined,
      });
      toast({
        title: "Success",
        description: "Discussion created successfully!",
      });
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to create discussion",
        variant: "destructive",
      });
    }
  };

  const handleRsvpEvent = async (eventId: string, status: RsvpStatus) => {
    try {
      await rsvpEvent(eventId, status);
      toast({
        title: "Success",
        description: `RSVP updated to ${status}`,
      });
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to RSVP to event",
        variant: "destructive",
      });
    }
  };

  // ============================================
  // HELPER RENDERING FUNCTIONS
  // ============================================

  const renderSkeleton = () => (
    <div className="grid gap-6">
      <CardSkeleton count={6} />
    </div>
  );

  const renderError = () => (
    <ErrorMessage
      message={error?.message || "Failed to load community data"}
      retry={refresh}
    />
  );

  const renderEmpty = (type: 'groups' | 'discussions' | 'events') => {
    const content = {
      groups: {
        title: "No groups found",
        description: "Be the first to create a group and start building your community!",
        action: "Create Group",
        handler: handleCreateGroup,
      },
      discussions: {
        title: "No discussions yet",
        description: "Start a conversation and engage with the community!",
        action: "Start Discussion",
        handler: handleCreateDiscussion,
      },
      events: {
        title: "No upcoming events",
        description: "Create an event and bring the community together!",
        action: "Create Event",
        handler: () => {}, // Will be implemented
      },
    };

    return (
      <EmptyState
        icon={<UsersIcon size={48} />}
        title={content[type].title}
        description={content[type].description}
        action={
          <Button onClick={content[type].handler} className="bg-accent hover:bg-accent/90">
            {content[type].action}
          </Button>
        }
      />
    );
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-br from-accent/10 via-background to-secondary/20 border-b-2 border-border">
          <div className="absolute inset-0 bg-grid-pattern opacity-5" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
            <div className="text-center space-y-6">
              <Badge className="bg-accent/10 text-accent border-accent/20 hover:bg-accent/20 text-sm px-4 py-1">
                {stats ? `${stats.totalMembers.toLocaleString()}+ Active Members` : 'Loading...'}
              </Badge>
              
              <h1 className="font-serif text-5xl md:text-6xl lg:text-7xl font-bold text-foreground leading-tight">
                Join the <span className="text-accent">Community</span>
              </h1>
              
              <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                Connect with fellow writers, share knowledge, and grow together in a supportive environment.
              </p>

              <div className="max-w-2xl mx-auto">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
                  <Input
                    type="text"
                    placeholder="Search groups, discussions, or members..."
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    className="pl-12 pr-4 h-14 text-base rounded-2xl border-2 border-border focus:border-accent shadow-lg"
                    aria-label="Search community"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
            <Card className="border-2 hover:border-accent/50 transition-colors">
              <CardContent className="p-6 text-center">
                <Users className="w-8 h-8 mx-auto mb-2 text-accent" />
                {isLoading ? (
                  <Skeleton className="h-8 w-16 mx-auto mb-1" />
                ) : (
                  <div className="text-2xl font-bold text-foreground">
                    {stats?.totalMembers.toLocaleString() || 0}
                  </div>
                )}
                <div className="text-sm text-muted-foreground">Members</div>
              </CardContent>
            </Card>
            <Card className="border-2 hover:border-accent/50 transition-colors">
              <CardContent className="p-6 text-center">
                <MessageSquare className="w-8 h-8 mx-auto mb-2 text-accent" />
                {isLoading ? (
                  <Skeleton className="h-8 w-16 mx-auto mb-1" />
                ) : (
                  <div className="text-2xl font-bold text-foreground">
                    {stats?.totalDiscussions.toLocaleString() || 0}
                  </div>
                )}
                <div className="text-sm text-muted-foreground">Discussions</div>
              </CardContent>
            </Card>
            <Card className="border-2 hover:border-accent/50 transition-colors">
              <CardContent className="p-6 text-center">
                <Calendar className="w-8 h-8 mx-auto mb-2 text-accent" />
                {isLoading ? (
                  <Skeleton className="h-8 w-16 mx-auto mb-1" />
                ) : (
                  <div className="text-2xl font-bold text-foreground">
                    {stats?.upcomingEventsCount || 0}
                  </div>
                )}
                <div className="text-sm text-muted-foreground">Events</div>
              </CardContent>
            </Card>
            <Card className="border-2 hover:border-accent/50 transition-colors">
              <CardContent className="p-6 text-center">
                <TrendingUp className="w-8 h-8 mx-auto mb-2 text-accent" />
                {isLoading ? (
                  <Skeleton className="h-8 w-16 mx-auto mb-1" />
                ) : (
                  <div className="text-2xl font-bold text-foreground">
                    {stats?.activeToday || 0}
                  </div>
                )}
                <div className="text-sm text-muted-foreground">Active</div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <Tabs value={filters.tab} onValueChange={(value) => setTab(value as CommunityTab)} className="space-y-8">
            <TabsList className="grid w-full max-w-2xl mx-auto grid-cols-3 h-14 bg-secondary/50 p-1 rounded-xl">
              <TabsTrigger value="groups" className="rounded-lg data-[state=active]:bg-accent data-[state=active]:text-accent-foreground">
                Groups
              </TabsTrigger>
              <TabsTrigger value="discussions" className="rounded-lg data-[state=active]:bg-accent data-[state=active]:text-accent-foreground">
                Discussions
              </TabsTrigger>
              <TabsTrigger value="events" className="rounded-lg data-[state=active]:bg-accent data-[state=active]:text-accent-foreground">
                Events
              </TabsTrigger>
            </TabsList>

            {/* Groups Tab */}
            <TabsContent value="groups" className="space-y-8">
              <div className="grid md:grid-cols-3 gap-8">
                {/* Featured Groups */}
                <div className="md:col-span-2 space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif text-2xl text-foreground">Featured Groups</h2>
                    <Button variant="outline" className="border-accent text-accent hover:bg-accent/10">
                      View All
                    </Button>
                  </div>
                  
                  {isLoading ? (
                    renderSkeleton()
                  ) : isError ? (
                    renderError()
                  ) : groups.length === 0 ? (
                    renderEmpty('groups')
                  ) : (
                    <div className="grid gap-6">
                      {groups.map((group) => (
                        <Card key={group.id} className="border-2 hover:border-accent/50 hover:shadow-xl transition-all duration-300 group">
                          <CardContent className="p-0">
                            <div className="flex flex-col sm:flex-row gap-6">
                              <div className="sm:w-48 h-48 sm:h-auto bg-secondary rounded-t-lg sm:rounded-l-lg sm:rounded-tr-none overflow-hidden">
                                {group.image ? (
                                  <img 
                                    src={group.image} 
                                    alt={group.name}
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center bg-accent/10">
                                    <Users className="w-16 h-16 text-accent" />
                                  </div>
                                )}
                              </div>
                              <div className="flex-1 p-6 sm:p-4">
                                <div className="flex items-start justify-between mb-3">
                                  <div>
                                    <h3 className="font-serif text-xl text-foreground mb-1 group-hover:text-accent transition-colors">
                                      {group.name}
                                    </h3>
                                    {group.category && (
                                      <Badge variant="secondary" className="text-xs">
                                        {group.category}
                                      </Badge>
                                    )}
                                  </div>
                                  {group.isTrending && (
                                    <Badge className="bg-accent/10 text-accent border-accent/20">
                                      <TrendingUp className="w-3 h-3 mr-1" />
                                      Trending
                                    </Badge>
                                  )}
                                </div>
                                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                                  {group.description}
                                </p>
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                    <span className="flex items-center gap-1">
                                      <Users className="w-4 h-4" />
                                      {group.memberCount.toLocaleString()} members
                                    </span>
                                    <span className="flex items-center gap-1">
                                      <MessageSquare className="w-4 h-4" />
                                      {group.discussionCount.toLocaleString()} posts
                                    </span>
                                  </div>
                                  {group.isMember ? (
                                    <Button 
                                      size="sm" 
                                      variant="outline"
                                      onClick={() => handleLeaveGroup(group.id)}
                                      className="border-accent text-accent hover:bg-accent/10"
                                    >
                                      Leave Group
                                    </Button>
                                  ) : (
                                    <Button 
                                      size="sm" 
                                      onClick={() => handleJoinGroup(group.id)}
                                      className="bg-accent hover:bg-accent/90"
                                    >
                                      Join Group
                                    </Button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}

                  {/* Load More */}
                  {pagination.hasMore && (
                    <div className="text-center pt-6">
                      {isLoadingMore ? (
                        <Loader2 className="w-6 h-6 animate-spin mx-auto text-accent" />
                      ) : (
                        <Button onClick={loadMore} variant="outline" className="border-accent text-accent hover:bg-accent/10">
                          Load More Groups
                        </Button>
                      )}
                    </div>
                  )}
                </div>

                {/* Sidebar - Top Contributors */}
                <div className="space-y-6">
                  <Card className="border-2">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-lg">
                        <Crown className="w-5 h-5 text-accent" />
                        Top Contributors
                      </CardTitle>
                      <CardDescription>This month's most active members</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {isLoading ? (
                        [...Array(4)].map((_, i) => (
                          <div key={i} className="flex items-center gap-3">
                            <Skeleton className="h-10 w-10 rounded-full" />
                            <div className="flex-1 space-y-2">
                              <Skeleton className="h-4 w-24" />
                              <Skeleton className="h-3 w-16" />
                            </div>
                          </div>
                        ))
                      ) : contributors.length === 0 ? (
                        <p className="text-sm text-muted-foreground text-center py-4">
                          No contributors yet
                        </p>
                      ) : (
                        contributors.slice(0, 10).map((contributor, index) => (
                          <div key={contributor.userId} className="flex items-center gap-3">
                            <div className="relative">
                              <Avatar className="h-10 w-10 border-2 border-accent/20">
                                {contributor.avatar ? (
                                  <AvatarImage src={contributor.avatar} alt={contributor.name} />
                                ) : (
                                  <AvatarFallback className="bg-accent/10 text-accent font-bold">
                                    {contributor.name.substring(0, 2).toUpperCase()}
                                  </AvatarFallback>
                                )}
                              </Avatar>
                              {index === 0 && (
                                <Crown className="w-4 h-4 text-yellow-500 absolute -top-1 -right-1" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold text-foreground truncate">
                                {contributor.name}
                              </p>
                              <div className="flex items-center gap-2">
                                <Badge variant="secondary" className="text-xs">
                                  {contributor.badge}
                                </Badge>
                                <span className="text-xs text-muted-foreground">
                                  {contributor.points.toLocaleString()} pts
                                </span>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </CardContent>
                  </Card>

                  {/* Quick Actions */}
                  <Card className="border-2 bg-gradient-to-br from-accent/5 to-accent/10 border-accent/20">
                    <CardContent className="p-6 space-y-3">
                      <h3 className="font-semibold text-foreground flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-accent" />
                        Quick Actions
                      </h3>
                      <Button 
                        className="w-full justify-start bg-accent hover:bg-accent/90" 
                        size="sm"
                        onClick={handleCreateGroup}
                      >
                        <Users className="w-4 h-4 mr-2" />
                        Create a Group
                      </Button>
                      <Button 
                        variant="outline" 
                        className="w-full justify-start border-accent text-accent hover:bg-accent/10" 
                        size="sm"
                        onClick={handleCreateDiscussion}
                      >
                        <MessageSquare className="w-4 h-4 mr-2" />
                        Start Discussion
                      </Button>
                      <Button variant="outline" className="w-full justify-start" size="sm">
                        <Calendar className="w-4 h-4 mr-2" />
                        Host Event
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            {/* Discussions Tab */}
            <TabsContent value="discussions" className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl text-foreground">Trending Discussions</h2>
                <Button className="bg-accent hover:bg-accent/90" onClick={handleCreateDiscussion}>
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Start Discussion
                </Button>
              </div>

              {isLoading ? (
                renderSkeleton()
              ) : isError ? (
                renderError()
              ) : discussions.length === 0 ? (
                renderEmpty('discussions')
              ) : (
                <div className="space-y-4">
                  {discussions.map((discussion) => (
                    <Card key={discussion.id} className="border-2 hover:border-accent/50 hover:shadow-lg transition-all cursor-pointer group">
                      <CardContent className="p-6">
                        <div className="flex gap-4">
                          <Avatar className="h-12 w-12 border-2 border-accent/20">
                            {discussion.author?.avatar ? (
                              <AvatarImage src={discussion.author.avatar} alt={discussion.author.name || discussion.author.username} />
                            ) : (
                              <AvatarFallback className="bg-accent/10 text-accent font-bold">
                                {(discussion.author?.name || discussion.author?.username || 'U').substring(0, 2).toUpperCase()}
                              </AvatarFallback>
                            )}
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-serif text-lg text-foreground mb-2 group-hover:text-accent transition-colors">
                              {discussion.title}
                            </h3>
                            <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground mb-3">
                              <span className="font-medium">
                                {discussion.author?.name || discussion.author?.username}
                              </span>
                              <span>•</span>
                              <span>{new Date(discussion.createdAt).toLocaleDateString()}</span>
                              <span>•</span>
                              <span>{discussion.viewCount.toLocaleString()} views</span>
                              <span>•</span>
                              <span className="flex items-center gap-1">
                                <MessageSquare className="w-4 h-4" />
                                {discussion.replyCount} replies
                              </span>
                            </div>
                            {discussion.tags && discussion.tags.length > 0 && (
                              <div className="flex flex-wrap gap-2">
                                {discussion.tags.map((tag) => (
                                  <Badge key={tag.id} variant="secondary" className="text-xs">
                                    {tag.name}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              {/* Load More */}
              {pagination.hasMore && (
                <div className="text-center pt-6">
                  {isLoadingMore ? (
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-accent" />
                  ) : (
                    <Button onClick={loadMore} variant="outline" className="border-accent text-accent hover:bg-accent/10">
                      Load More Discussions
                    </Button>
                  )}
                </div>
              )}
            </TabsContent>

            {/* Events Tab */}
            <TabsContent value="events" className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl text-foreground">Upcoming Events</h2>
                <Button className="bg-accent hover:bg-accent/90">
                  <Calendar className="w-4 h-4 mr-2" />
                  Create Event
                </Button>
              </div>

              {isLoading ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[...Array(6)].map((_, i) => (
                    <Card key={i} className="border-2">
                      <CardHeader>
                        <Skeleton className="h-6 w-3/4 mb-2" />
                        <Skeleton className="h-4 w-1/2" />
                      </CardHeader>
                      <CardContent>
                        <Skeleton className="h-10 w-full" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : isError ? (
                renderError()
              ) : events.length === 0 ? (
                renderEmpty('events')
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {events.map((event) => (
                    <Card key={event.id} className="border-2 hover:border-accent/50 hover:shadow-xl transition-all group">
                      <CardHeader>
                        <div className="flex items-start justify-between mb-2">
                          <Badge variant="secondary">{event.type}</Badge>
                          <Calendar className="w-5 h-5 text-accent" />
                        </div>
                        <CardTitle className="text-lg group-hover:text-accent transition-colors">
                          {event.title}
                        </CardTitle>
                        <CardDescription className="space-y-1">
                          <div className="flex items-center gap-2 text-sm">
                            <Calendar className="w-4 h-4" />
                            {new Date(event.eventDate).toLocaleDateString()}
                          </div>
                          {event.eventTime && (
                            <div className="text-sm">{event.eventTime}</div>
                          )}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground flex items-center gap-1">
                            <Users className="w-4 h-4" />
                            {event.participantCount || 0} attending
                          </span>
                          <Button 
                            size="sm" 
                            variant={event.userRsvpStatus === RsvpStatusEnum.GOING ? 'default' : 'outline'}
                            className={event.userRsvpStatus === RsvpStatusEnum.GOING ? 'bg-accent hover:bg-accent/90' : 'border-accent text-accent hover:bg-accent/10'}
                            onClick={() => handleRsvpEvent(event.id, event.userRsvpStatus === RsvpStatusEnum.GOING ? RsvpStatusEnum.NOT_GOING : RsvpStatusEnum.GOING)}
                          >
                            {event.userRsvpStatus === RsvpStatusEnum.GOING ? 'Going' : 'RSVP'}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              {/* Load More */}
              {pagination.hasMore && (
                <div className="text-center pt-6">
                  {isLoadingMore ? (
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-accent" />
                  ) : (
                    <Button onClick={loadMore} variant="outline" className="border-accent text-accent hover:bg-accent/10">
                      Load More Events
                    </Button>
                  )}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
}
