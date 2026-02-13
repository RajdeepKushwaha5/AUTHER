/**
 * Library Page - User's Personal Collection
 * Displays bookmarked stories, reading lists, and reading history
 * Fully integrated with useLibrary hook for real-time data
 */

import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useLibrary } from "@/hooks/use-library";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";
import {  
  BookMarked, 
  Clock, 
  Heart, 
  Bookmark, 
  Archive, 
  TrendingUp, 
  Search,
  Filter,
  SortAsc,
  MoreVertical,
  Trash2,
  FolderOpen,
  Plus,
  Star,
  Loader2,
  RefreshCw,
  AlertCircle,
  BookOpen,
  Eye,
  MessageCircle,
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import type { SavedStory, ReadingList, ReadingHistoryEntry, LibraryTab, LibrarySort } from "@/types/library";

export default function Library() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const observerTarget = useRef<HTMLDivElement>(null);

  // Local state for search input with debounce
  const [searchInput, setSearchInput] = useState("");

  // UseLibrary hook - provides all data and actions
  const {
    // Data
    savedStories,
    readingLists,
    history,
    stats,

    // Filters
    filters,
    setTab,
    search,
    sortBy: applySortBy,

    // Actions
    removeBookmark,
    updateProgress,
    createList,
    archiveStory,

    // Pagination
    loadMore,
    refresh,

    // Loading states
    isLoading,
    isLoadingMore,
    isError,
    error,

    pagination,
  } = useLibrary();

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== filters.search) {
        search(searchInput);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, filters.search, search]);

  // Infinite scroll observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && pagination.hasMore && !isLoading && !isLoadingMore) {
          loadMore();
        }
      },
      { threshold: 0.5 }
    );

    if (observerTarget.current) {
      observer.observe(observerTarget.current);
    }

    return () => observer.disconnect();
  }, [pagination.hasMore, isLoading, isLoadingMore, loadMore]);

  // Action handlers
  const handleRemoveBookmark = async (postId: string) => {
    try {
      await removeBookmark(postId);
      toast({
        title: "Removed from library",
        description: "Story has been removed from your saved collection",
      });
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to remove bookmark. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleArchiveStory = async (postId: string) => {
    try {
      await archiveStory(postId);
      toast({
        title: "Archived",
        description: "Story has been moved to your archive",
      });
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to archive story. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleUpdateProgress = async (postId: string, progress: number, completed: boolean) => {
    try {
      await updateProgress({ postId, progress, completed });
    } catch (err) {
      console.error("Failed to update progress:", err);
    }
  };

  // Render saved story card
  const renderSavedStory = (savedStory: SavedStory) => {
    const { post, progress, savedAt } = savedStory;
    const isCompleted = progress === 100;
    const isReading = progress > 0 && progress < 100;

    return (
      <Card
        key={savedStory.id}
        className="border-2 hover:border-accent/50 hover:shadow-xl transition-all duration-300 group overflow-hidden cursor-pointer"
        onClick={() => navigate(`/story/${post.slug}`)}
      >
        <div className="relative h-48 bg-secondary overflow-hidden">
          {post.coverImage ? (
            <img
              src={post.coverImage}
              alt={post.title}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-accent/20 via-accent/10 to-accent/5 flex items-center justify-center">
              <BookOpen className="w-16 h-16 text-accent/30" />
            </div>
          )}

          {/* Progress bar */}
          {progress > 0 && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-secondary/50">
              <div
                className="h-full bg-accent transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          {/* Actions menu */}
          <div className="absolute top-3 right-3">
            <Button
              variant="secondary"
              size="icon"
              className="h-8 w-8 rounded-full shadow-lg"
              onClick={(e) => {
                e.stopPropagation();
                // TODO: Open actions menu (Archive, Remove, Add to List)
              }}
            >
              <MoreVertical className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <CardContent className="p-5">
          {/* Status badge */}
          <div className="mb-2">
            {isCompleted ? (
              <Badge className="bg-green-500/10 text-green-600 border-green-500/20">
                Completed
              </Badge>
            ) : isReading ? (
              <Badge className="bg-blue-500/10 text-blue-600 border-blue-500/20">
                Reading ({progress}%)
              </Badge>
            ) : (
              <Badge variant="secondary">Unread</Badge>
            )}
          </div>

          {/* Title */}
          <h3 className="font-serif text-lg text-foreground mb-2 line-clamp-2 group-hover:text-accent transition-colors">
            {post.title}
          </h3>

          {/* Author */}
          <p className="text-sm text-muted-foreground mb-1">
            by {post.author.name}
          </p>

          {/* Excerpt */}
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
            {post.excerpt}
          </p>

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            {post.tags.slice(0, 3).map((postTag) => {
              const tag = typeof postTag === 'string' ? { id: postTag, name: postTag, slug: postTag } : ('tag' in postTag ? postTag.tag : postTag);
              return (
                <Badge key={tag.id} variant="secondary" className="text-xs">
                  {tag.name}
                </Badge>
              );
            })}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between pt-4 border-t border-border">
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {post.readTime} min
              </span>
              <span className="flex items-center gap-1">
                <Heart className="w-3 h-3" />
                {post._count.likes}
              </span>
              <span className="flex items-center gap-1">
                <Eye className="w-3 h-3" />
                {post._count.views}
              </span>
            </div>
            <Button
              size="sm"
              className="bg-accent hover:bg-accent/90 h-8"
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/story/${post.slug}`);
              }}
            >
              {isReading ? "Continue" : "Read"}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  };

  // Render reading list card
  const renderReadingList = (list: ReadingList) => {
    return (
      <Card
        key={list.id}
        className="border-2 hover:border-accent/50 hover:shadow-xl transition-all cursor-pointer group"
        onClick={() => navigate(`/library/lists/${list.id}`)}
      >
        <CardContent className="p-6">
          <div
            className={`w-12 h-12 ${list.color} rounded-xl mb-4 flex items-center justify-center group-hover:scale-110 transition-transform`}
          >
            <FolderOpen className="w-6 h-6 text-white" />
          </div>
          <h3 className="font-serif text-lg text-foreground mb-2 group-hover:text-accent transition-colors">
            {list.name}
          </h3>
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
            {list.description || "No description"}
          </p>
          <div className="flex items-center justify-between text-xs text-muted-foreground pt-4 border-t border-border">
            <span className="font-semibold">{list._count.items} stories</span>
            <span>{formatDistanceToNow(new Date(list.updatedAt), { addSuffix: true })}</span>
          </div>
        </CardContent>
      </Card>
    );
  };

  // Render reading history item
  const renderHistoryItem = (item: ReadingHistoryEntry) => {
    return (
      <Card
        key={item.id}
        className="border-2 hover:border-accent/50 hover:shadow-lg transition-all group"
      >
        <CardContent className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 cursor-pointer" onClick={() => navigate(`/story/${item.post.slug}`)}>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="secondary" className="text-xs">
                  {formatDistanceToNow(new Date(item.readAt), { addSuffix: true })}
                </Badge>
                {item.rating && (
                  <div className="flex items-center gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3 h-3 ${
                          i < item.rating! ? "fill-yellow-500 text-yellow-500" : "text-muted-foreground"
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
              <h3 className="font-serif text-lg text-foreground mb-1 group-hover:text-accent transition-colors">
                {item.post.title}
              </h3>
              <p className="text-sm text-muted-foreground mb-2">by {item.post.author.name}</p>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="w-3 h-3" />
                <span>{item.post.readTime} min read</span>
                {item.completed && (
                  <Badge className="bg-green-500/10 text-green-600 border-green-500/20 text-xs">
                    Completed
                  </Badge>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="border-accent text-accent hover:bg-accent/10"
                onClick={() => navigate(`/story/${item.post.slug}`)}
              >
                Read Again
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  // Loading skeleton
  const renderSkeleton = () => (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[...Array(6)].map((_, i) => (
        <Card key={i} className="border-2">
          <Skeleton className="h-48 w-full" />
          <CardContent className="p-5 space-y-3">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <div className="flex gap-2">
              <Skeleton className="h-5 w-16" />
              <Skeleton className="h-5 w-16" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  // Error state
  if (isError) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <Card className="max-w-md w-full border-2 border-destructive/20">
            <CardContent className="p-8 text-center">
              <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
              <h2 className="font-serif text-2xl text-foreground mb-2">Failed to Load Library</h2>
              <p className="text-muted-foreground mb-6">
                {error?.message || "Something went wrong while loading your library"}
              </p>
              <Button onClick={() => refresh()} className="bg-accent hover:bg-accent/90">
                <RefreshCw className="w-4 h-4 mr-2" />
                Try Again
              </Button>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-br from-accent/10 via-background to-accent/5 border-b border-border">
          <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative z-10">
            <div className="max-w-3xl">
              <Badge className="mb-4 bg-accent/10 text-accent border-accent/20">
                <BookMarked className="w-3 h-3 mr-1" />
                Your Personal Collection
              </Badge>
              <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl text-foreground mb-6">
                My <span className="text-accent">Library</span>
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground mb-8 leading-relaxed">
                All your saved stories, reading lists, and bookmarks in one organized space.
                Track your reading progress and discover personalized recommendations.
              </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
              <Card className="border-2 bg-background/50 backdrop-blur">
                <CardContent className="p-4 text-center">
                  <BookMarked className="w-6 h-6 mx-auto mb-2 text-accent" />
                  <div className="text-xl font-bold text-foreground">
                    {isLoading ? <Skeleton className="h-6 w-12 mx-auto" /> : stats?.totalSaved || 0}
                  </div>
                  <div className="text-xs text-muted-foreground">Saved Stories</div>
                </CardContent>
              </Card>
              <Card className="border-2 bg-background/50 backdrop-blur">
                <CardContent className="p-4 text-center">
                  <Clock className="w-6 h-6 mx-auto mb-2 text-accent" />
                  <div className="text-xl font-bold text-foreground">
                    {isLoading ? <Skeleton className="h-6 w-12 mx-auto" /> : stats?.totalRead || 0}
                  </div>
                  <div className="text-xs text-muted-foreground">Stories Read</div>
                </CardContent>
              </Card>
              <Card className="border-2 bg-background/50 backdrop-blur">
                <CardContent className="p-4 text-center">
                  <TrendingUp className="w-6 h-6 mx-auto mb-2 text-accent" />
                  <div className="text-xl font-bold text-foreground">
                    {isLoading ? <Skeleton className="h-6 w-12 mx-auto" /> : stats?.readingStreak || 0}
                  </div>
                  <div className="text-xs text-muted-foreground">Day Streak</div>
                </CardContent>
              </Card>
              <Card className="border-2 bg-background/50 backdrop-blur">
                <CardContent className="p-4 text-center">
                  <Heart className="w-6 h-6 mx-auto mb-2 text-accent" />
                  <div className="text-xl font-bold text-foreground">
                    {isLoading ? <Skeleton className="h-6 w-12 mx-auto" /> : `${stats?.hoursRead || 0}h`}
                  </div>
                  <div className="text-xs text-muted-foreground">Reading Time</div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Controls */}
          <div className="flex flex-col sm:flex-row gap-4 mb-8">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search your library..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="pl-10 h-12 rounded-xl border-2"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Select value={filters.sortBy} onValueChange={(value) => applySortBy(value as LibrarySort)}>
                <SelectTrigger className="w-[180px] h-12 border-2 rounded-xl">
                  <SortAsc className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="recent">Recently Added</SelectItem>
                  <SelectItem value="title">Title A-Z</SelectItem>
                  <SelectItem value="author">Author A-Z</SelectItem>
                  <SelectItem value="progress">Reading Progress</SelectItem>
                  <SelectItem value="readTime">Read Time</SelectItem>
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                size="icon"
                className="h-12 w-12 border-2 rounded-xl"
                onClick={() => refresh()}
              >
                <RefreshCw className={`w-5 h-5 ${isLoading ? "animate-spin" : ""}`} />
              </Button>
            </div>
          </div>

          {/* Main Content Tabs */}
          <Tabs value={filters.tab} onValueChange={(value) => setTab(value as LibraryTab)} className="space-y-8">
            <TabsList className="grid w-full max-w-2xl mx-auto grid-cols-3 h-14 bg-secondary/50 p-1 rounded-xl">
              <TabsTrigger
                value="saved"
                className="rounded-lg data-[state=active]:bg-accent data-[state=active]:text-accent-foreground"
              >
                <Bookmark className="w-4 h-4 mr-2" />
                Saved
              </TabsTrigger>
              <TabsTrigger
                value="lists"
                className="rounded-lg data-[state=active]:bg-accent data-[state=active]:text-accent-foreground"
              >
                <FolderOpen className="w-4 h-4 mr-2" />
                Lists
              </TabsTrigger>
              <TabsTrigger
                value="history"
                className="rounded-lg data-[state=active]:bg-accent data-[state=active]:text-accent-foreground"
              >
                <Clock className="w-4 h-4 mr-2" />
                History
              </TabsTrigger>
            </TabsList>

            {/* Saved Stories Tab */}
            <TabsContent value="saved" className="space-y-6">
              {isLoading && renderSkeleton()}

              {!isLoading && savedStories.length === 0 && (
                <Card className="border-2 border-dashed">
                  <CardContent className="p-12 text-center">
                    <BookMarked className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="font-serif text-xl text-foreground mb-2">No Saved Stories</h3>
                    <p className="text-muted-foreground mb-6">
                      Start building your library by bookmarking stories you love
                    </p>
                    <Button onClick={() => navigate("/explore")} className="bg-accent hover:bg-accent/90">
                      <Search className="w-4 h-4 mr-2" />
                      Explore Stories
                    </Button>
                  </CardContent>
                </Card>
              )}

              {!isLoading && savedStories.length > 0 && (
                <>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {savedStories.map((savedStory) => renderSavedStory(savedStory))}
                  </div>

                  {/* Infinite scroll trigger */}
                  {pagination.hasMore && (
                    <div ref={observerTarget} className="flex justify-center py-8">
                      {isLoadingMore && <Loader2 className="w-8 h-8 animate-spin text-accent" />}
                    </div>
                  )}
                </>
              )}
            </TabsContent>

            {/* Reading Lists Tab */}
            <TabsContent value="lists" className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="font-serif text-2xl text-foreground">My Reading Lists</h2>
                <Button
                  className="bg-accent hover:bg-accent/90"
                  onClick={async () => {
                    // TODO: Open create list modal
                    try {
                      await createList({
                        name: "New List",
                        description: "A new reading list",
                        isPublic: false,
                      });
                      toast({
                        title: "List created",
                        description: "Your new reading list has been created",
                      });
                    } catch (err) {
                      toast({
                        title: "Error",
                        description: "Failed to create list. Please try again.",
                        variant: "destructive",
                      });
                    }
                  }}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create List
                </Button>
              </div>

              {isLoading && (
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[...Array(4)].map((_, i) => (
                    <Card key={i} className="border-2">
                      <CardContent className="p-6 space-y-3">
                        <Skeleton className="h-12 w-12 rounded-xl" />
                        <Skeleton className="h-6 w-full" />
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-4 w-full" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              {!isLoading && readingLists.length === 0 && (
                <Card className="border-2 border-dashed">
                  <CardContent className="p-12 text-center">
                    <FolderOpen className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="font-serif text-xl text-foreground mb-2">No Reading Lists</h3>
                    <p className="text-muted-foreground mb-6">
                      Create custom lists to organize your favorite stories by theme or topic
                    </p>
                  </CardContent>
                </Card>
              )}

              {!isLoading && readingLists.length > 0 && (
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {readingLists.map((list) => renderReadingList(list))}
                </div>
              )}
            </TabsContent>

            {/* Reading History Tab */}
            <TabsContent value="history" className="space-y-6">
              <h2 className="font-serif text-2xl text-foreground">Reading History</h2>

              {isLoading && (
                <div className="space-y-4">
                  {[...Array(5)].map((_, i) => (
                    <Card key={i} className="border-2">
                      <CardContent className="p-6 space-y-3">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-6 w-full" />
                        <Skeleton className="h-4 w-1/2" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              {!isLoading && history.length === 0 && (
                <Card className="border-2 border-dashed">
                  <CardContent className="p-12 text-center">
                    <Clock className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="font-serif text-xl text-foreground mb-2">No Reading History</h3>
                    <p className="text-muted-foreground mb-6">
                      Your reading history will appear here as you complete stories
                    </p>
                  </CardContent>
                </Card>
              )}

              {!isLoading && history.length > 0 && (
                <>
                  <div className="space-y-4">{history.map((item) => renderHistoryItem(item))}</div>

                  {/* Infinite scroll trigger */}
                  {pagination.hasMore && (
                    <div ref={observerTarget} className="flex justify-center py-8">
                      {isLoadingMore && <Loader2 className="w-8 h-8 animate-spin text-accent" />}
                    </div>
                  )}
                </>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
}
