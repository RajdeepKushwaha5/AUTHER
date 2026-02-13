import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PostSkeleton, Skeleton } from "@/components/ui/loading";
import { ErrorMessage, EmptyState, ErrorBoundary } from "@/components/ui/error";
import { BookIcon } from "@/components/ui/icons";
import { useToast } from "@/hooks/use-toast";
import { useLibrary } from "@/hooks/use-library";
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
  AlertCircle,
  RefreshCw
} from "lucide-react";
import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";

export default function Library() {
  return (
    <ErrorBoundary>
      <LibraryContent />
    </ErrorBoundary>
  );
}

function LibraryContent() {
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchInput, setSearchInput] = useState("");

  // Get useLibrary hook with all functionality
  const {
    savedStories,
    readingLists,
    history,
    stats,
    filters,
    search,
    setTab,
    sortBy,
    filterByTags,
    filterByProgress,
    createList,
    updateList,
    deleteList,
    addToList,
    removeFromList,
    removeBookmark,
    updateProgress,
    archiveStory,
    loadMore,
    refresh,
    isLoading,
    isLoadingMore,
    isError,
    error,
    pagination,
  } = useLibrary();

  // Sync search input with debounce (300ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== filters.search) {
        search(searchInput);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Sync URL params with filters
  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.search) params.set('q', filters.search);
    if (filters.tab !== 'saved') params.set('tab', filters.tab);
    if (filters.sortBy !== 'recent') params.set('sort', filters.sortBy);
    setSearchParams(params, { replace: true });
  }, [filters, setSearchParams]);

  // Handle create new list
  const handleCreateList = async () => {
    const name = prompt("Enter list name:");
    if (!name) return;
    
    const description = prompt("Enter description (optional):");
    
    try {
      await createList({
        name,
        description: description || undefined,
        isPublic: false,
      });
      toast({
        title: "List created",
        description: `"${name}" has been added to your library.`,
      });
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to create list. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Handle delete list
  const handleDeleteList = async (listId: string, listName: string) => {
    if (!confirm(`Delete "${listName}"? This cannot be undone.`)) return;
    
    try {
      await deleteList(listId);
      toast({
        title: "List deleted",
        description: `"${listName}" has been removed from your library.`,
      });
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to delete list. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Render loading skeleton
  const renderSkeleton = () => (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      <PostSkeleton count={6} />
    </div>
  );

  // Render error state
  const renderError = () => (
    <ErrorMessage
      message={error?.message || "Failed to load your library"}
      retry={refresh}
    />
  );

  // Render empty state
  const renderEmpty = (type: 'saved' | 'lists' | 'history') => {
    const messages = {
      saved: {
        title: "No Saved Stories",
        description: "Start exploring and save stories you want to read later.",
        action: "Explore Stories",
        handler: () => window.location.href = '/explore',
      },
      lists: {
        title: "No Reading Lists",
        description: "Create custom lists to organize your favorite stories.",
        action: "Create First List",
        handler: handleCreateList,
      },
      history: {
        title: "No Reading History",
        description: "Stories you've read will appear here.",
        action: "Start Reading",
        handler: () => window.location.href = '/explore',
      },
    };

    return (
      <EmptyState
        icon={<BookIcon size={48} />}
        title={messages[type].title}
        description={messages[type].description}
        action={
          <Button onClick={messages[type].handler} className="bg-accent hover:bg-accent/90">
            {messages[type].action}
          </Button>
        }
      />
    );
  };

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
                    {isLoading ? <Skeleton className="h-6 w-12 mx-auto" /> : stats?.hoursRead || 0}h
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
                  aria-label="Search library"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Select value={filters.sortBy} onValueChange={(value) => sortBy(value as any)}>
                <SelectTrigger className="w-[180px] h-12 border-2 rounded-xl">
                  <SortAsc className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="recent">Recently Added</SelectItem>
                  <SelectItem value="title">Title A-Z</SelectItem>
                  <SelectItem value="author">Author A-Z</SelectItem>
                  <SelectItem value="progress">Reading Progress</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="icon" className="h-12 w-12 border-2 rounded-xl">
                <Filter className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* Main Content Tabs */}
          <Tabs value={filters.tab} onValueChange={(value) => setTab(value as any)} className="space-y-8">
            <TabsList className="grid w-full max-w-2xl mx-auto grid-cols-3 h-14 bg-secondary/50 p-1 rounded-xl">
              <TabsTrigger value="saved" className="rounded-lg data-[state=active]:bg-accent data-[state=active]:text-accent-foreground">
                <Bookmark className="w-4 h-4 mr-2" />
                Saved
              </TabsTrigger>
              <TabsTrigger value="lists" className="rounded-lg data-[state=active]:bg-accent data-[state=active]:text-accent-foreground">
                <FolderOpen className="w-4 h-4 mr-2" />
                Lists
              </TabsTrigger>
              <TabsTrigger value="history" className="rounded-lg data-[state=active]:bg-accent data-[state=active]:text-accent-foreground">
                <Clock className="w-4 h-4 mr-2" />
                History
              </TabsTrigger>
            </TabsList>

            {/* Saved Stories Tab */}
            <TabsContent value="saved" className="space-y-6">
              {isLoading && renderSkeleton()}
              {isError && !isLoading && renderError()}
              {!isLoading && !isError && savedStories.length === 0 && renderEmpty('saved')}
              
              {!isLoading && !isError && savedStories.length > 0 && (
                <>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {savedStories.map((saved) => (
                      <Card key={saved.id} className="border-2 hover:border-accent/50 hover:shadow-xl transition-all duration-300 group overflow-hidden">
                        <div className="relative h-48 bg-secondary overflow-hidden">
                          <img 
                            src={saved.post.coverImage || "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400"} 
                            alt={saved.post.title}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                          {saved.progress > 0 && (
                            <div className="absolute bottom-0 left-0 right-0 h-1 bg-secondary/50">
                              <div 
                                className="h-full bg-accent transition-all duration-300"
                                style={{ width: `${saved.progress}%` }}
                              />
                            </div>
                          )}
                          <div className="absolute top-3 right-3">
                            <Button 
                              variant="secondary" 
                              size="icon" 
                              className="h-8 w-8 rounded-full shadow-lg"
                              onClick={() => removeBookmark(saved.postId)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                        <CardContent className="p-5">
                          <div className="mb-2">
                            {saved.progress === 100 ? (
                              <Badge className="bg-green-500/10 text-green-600 border-green-500/20">
                                Completed
                              </Badge>
                            ) : saved.progress > 0 ? (
                              <Badge className="bg-blue-500/10 text-blue-600 border-blue-500/20">
                                Reading ({saved.progress}%)
                              </Badge>
                            ) : (
                              <Badge variant="secondary">Unread</Badge>
                            )}
                          </div>
                          <h3 className="font-serif text-lg text-foreground mb-2 line-clamp-2 group-hover:text-accent transition-colors">
                            {saved.post.title}
                          </h3>
                          <p className="text-sm text-muted-foreground mb-1">
                            by {saved.post.author.name || saved.post.author.username}
                          </p>
                          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                            {saved.post.excerpt}
                          </p>
                          <div className="flex flex-wrap gap-1.5 mb-4">
                            {saved.post.tags?.slice(0, 3).map((tag: any) => (
                              <Badge key={tag.id} variant="secondary" className="text-xs">
                                {typeof tag === 'string' ? tag : tag.tag?.name || tag.name}
                              </Badge>
                            ))}
                          </div>
                          <div className="flex items-center justify-between pt-4 border-t border-border">
                            <div className="flex items-center gap-3 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {saved.post.readTime || 5} min
                              </span>
                              <span className="flex items-center gap-1">
                                <Heart className="w-3 h-3" />
                                {saved.post._count?.likes || 0}
                              </span>
                            </div>
                            <Button 
                              size="sm" 
                              className="bg-accent hover:bg-accent/90 h-8"
                              onClick={() => window.location.href = `/story/${saved.post.slug}`}
                            >
                              {saved.progress > 0 ? 'Continue' : 'Read'}
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  {/* Infinite Scroll Trigger */}
                  {pagination.hasMore && (
                    <div className="text-center py-8">
                      {isLoadingMore ? (
                        <Loader2 className="w-6 h-6 animate-spin mx-auto text-accent" />
                      ) : (
                        <Button 
                          onClick={() => loadMore()} 
                          variant="outline"
                          className="border-accent text-accent"
                        >
                          Load More
                        </Button>
                      )}
                    </div>
                  )}
                </>
              )}
            </TabsContent>

            {/* Reading Lists Tab */}
            <TabsContent value="lists" className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="font-serif text-2xl text-foreground">My Reading Lists</h2>
                <Button onClick={handleCreateList} className="bg-accent hover:bg-accent/90">
                  <Plus className="w-4 h-4 mr-2" />
                  Create List
                </Button>
              </div>

              {isLoading && renderSkeleton()}
              {isError && !isLoading && renderError()}
              {!isLoading && !isError && readingLists.length === 0 && renderEmpty('lists')}

              {!isLoading && !isError && readingLists.length > 0 && (
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {readingLists.map((list, index) => {
                    const colors = ['bg-blue-500', 'bg-purple-500', 'bg-green-500', 'bg-orange-500', 'bg-pink-500', 'bg-indigo-500'];
                    const color = colors[index % colors.length];
                    
                    return (
                      <Card key={list.id} className="border-2 hover:border-accent/50 hover:shadow-xl transition-all cursor-pointer group">
                        <CardContent className="p-6">
                          <div className={`w-12 h-12 ${color} rounded-xl mb-4 flex items-center justify-center group-hover:scale-110 transition-transform`}>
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
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 -mr-2"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteList(list.id, list.name);
                              }}
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </TabsContent>

            {/* Reading History Tab */}
            <TabsContent value="history" className="space-y-6">
              <h2 className="font-serif text-2xl text-foreground">Reading History</h2>
              
              {isLoading && renderSkeleton()}
              {isError && !isLoading && renderError()}
              {!isLoading && !isError && history.length === 0 && renderEmpty('history')}

              {!isLoading && !isError && history.length > 0 && (
                <>
                  <div className="space-y-4">
                    {history.map((item) => (
                      <Card key={item.id} className="border-2 hover:border-accent/50 hover:shadow-lg transition-all group">
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <Badge variant="secondary" className="text-xs">
                                  {new Date(item.readAt).toLocaleDateString('en-US', { 
                                    month: 'short', 
                                    day: 'numeric', 
                                    year: 'numeric' 
                                  })}
                                </Badge>
                                <div className="flex items-center gap-0.5">
                                  {[...Array(5)].map((_, i) => (
                                    <Star 
                                      key={i} 
                                      className={`w-3 h-3 ${i < (item.rating || 0) ? 'fill-yellow-500 text-yellow-500' : 'text-muted-foreground'}`}
                                    />
                                  ))}
                                </div>
                              </div>
                              <h3 className="font-serif text-lg text-foreground mb-1 group-hover:text-accent transition-colors">
                                {item.post.title}
                              </h3>
                              <p className="text-sm text-muted-foreground mb-2">
                                by {item.post.author.name || item.post.author.username}
                              </p>
                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <Clock className="w-3 h-3" />
                                <span>{item.post.readTime || 5} min read</span>
                                {item.completed && (
                                  <Badge className="bg-green-500/10 text-green-600 border-green-500/20 ml-2">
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
                                onClick={() => window.location.href = `/story/${item.post.slug}`}
                              >
                                Read Again
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8"
                                onClick={() => archiveStory(item.id)}
                              >
                                <Archive className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  {/* Load More for History */}
                  {pagination.hasMore && (
                    <div className="text-center py-8">
                      {isLoadingMore ? (
                        <Loader2 className="w-6 h-6 animate-spin mx-auto text-accent" />
                      ) : (
                        <Button 
                          onClick={() => loadMore()} 
                          variant="outline"
                          className="border-accent text-accent"
                        >
                          Load More
                        </Button>
                      )}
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
