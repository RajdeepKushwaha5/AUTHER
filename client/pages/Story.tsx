import { useParams, useNavigate } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { usePost } from "@/hooks/use-posts";
import { useUser } from "@clerk/clerk-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loading } from "@/components/ui/loading";
import { ErrorMessage } from "@/components/ui/error";
import { ArrowLeft, Calendar, Clock, Eye, Heart, Bookmark, Share2, MessageCircle } from "lucide-react";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { apiClient } from "@/lib/api-client";
import DOMPurify from "dompurify";

export default function Story() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { user } = useUser();
  const { toast } = useToast();
  const [commentText, setCommentText] = useState("");
  const [comments, setComments] = useState<any[]>([]);
  const [isLoadingComments, setIsLoadingComments] = useState(false);
  const [totalClaps, setTotalClaps] = useState(0);
  const [userClaps, setUserClaps] = useState(0);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isClapping, setIsClapping] = useState(false);
  const [isBookmarking, setIsBookmarking] = useState(false);
  
  const { data: post, isLoading, error, refetch } = usePost(slug || "");

  // Load comments when post loads
  useEffect(() => {
    if (post?.id) {
      loadComments();
      // Set initial clap and bookmark state from post data
      setTotalClaps(post.totalClaps || 0);
      setUserClaps(post.userClaps || 0);
      setIsBookmarked(post.isBookmarked || false);
    }
  }, [post?.id]);

  const loadComments = async () => {
    if (!post?.id) return;
    setIsLoadingComments(true);
    try {
      const { data } = await apiClient.get(`/api/posts/${post.id}/comments`);
      // API returns array directly, not { comments: [] }
      setComments(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to load comments:", error);
    } finally {
      setIsLoadingComments(false);
    }
  };

  const handleClap = async () => {
    if (!post || isClapping) return;
    setIsClapping(true);
    try {
      const { data } = await apiClient.post(`/api/posts/${post.id}/clap`, {
        count: 1,
      });
      setTotalClaps(data.totalClaps);
      setUserClaps(data.clap.count);
      toast({ title: "👏 Clapped!" });
    } catch (error) {
      console.error("Failed to clap:", error);
      toast({ title: "Failed to clap", variant: "destructive" });
    } finally {
      setIsClapping(false);
    }
  };

  const handleBookmark = async () => {
    if (!post || isBookmarking) return;
    setIsBookmarking(true);
    try {
      const { data } = await apiClient.post(`/api/posts/${post.id}/bookmark`);
      setIsBookmarked(data.bookmarked);
      toast({ 
        title: data.bookmarked ? "📚 Bookmarked!" : "Removed from bookmarks" 
      });
    } catch (error) {
      console.error("Failed to bookmark:", error);
      toast({ title: "Failed to bookmark", variant: "destructive" });
    } finally {
      setIsBookmarking(false);
    }
  };

  const handleShare = async () => {
    if (!post) return;
    const url = window.location.href;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: post.title,
          text: post.excerpt || post.title,
          url: url,
        });
        toast({ title: "Shared successfully! 🎉" });
      } catch (error) {
        console.error("Error sharing:", error);
      }
    } else {
      // Fallback: copy to clipboard
      try {
        await navigator.clipboard.writeText(url);
        toast({ title: "Link copied to clipboard! 📋" });
      } catch (error) {
        console.error("Failed to copy:", error);
        toast({ title: "Failed to copy link", variant: "destructive" });
      }
    }
  };

  const handleComment = async () => {
    if (!post || !commentText.trim()) return;
    try {
      await apiClient.post(`/api/posts/${post.id}/comments`, {
        content: commentText,
      });
      setCommentText("");
      toast({ title: "Comment posted! 💬" });
      loadComments(); // Reload comments
    } catch (error) {
      console.error("Failed to post comment:", error);
      toast({ title: "Failed to post comment", variant: "destructive" });
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <Loading text="Loading story..." />
        </div>
      </Layout>
    );
  }

  if (error || !post) {
    console.error("Story page error:", error);
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <ErrorMessage 
            message={`Story not found or failed to load. Error: ${error?.message || 'Post is null'}`}
            retry={() => window.location.reload()}
          />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-6 py-12">
          {/* Back Button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(-1)}
            className="mb-6 gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>

          {/* Article Header */}
          <motion.article
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            {/* Title */}
            <h1 className="text-4xl md:text-5xl font-bold leading-tight">
              {post.title}
            </h1>

            {/* Author Info */}
            <div className="flex items-center gap-4">
              <img
                src={post.author?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.author?.username}`}
                alt={post.author?.name || "Author"}
                className="w-12 h-12 rounded-full ring-2 ring-accent/20"
              />
              <div>
                <div className="font-medium">{post.author?.name}</div>
                <div className="text-sm text-muted-foreground">
                  @{post.author?.username}
                </div>
              </div>
            </div>

            {/* Meta Info */}
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {new Date(post.publishedAt || post.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </div>
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {post.readTime} min read
              </div>
              <div className="flex items-center gap-1">
                <Eye className="w-4 h-4" />
                {post.viewCount} views
              </div>
            </div>

            {/* Tags */}
            {post.tags && post.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {post.tags.map((tagItem) => (
                  <span
                    key={tagItem.tag.id}
                    className="px-3 py-1 rounded-full text-sm bg-accent/10 text-accent-foreground"
                  >
                    #{tagItem.tag.name}
                  </span>
                ))}
              </div>
            )}

            {/* Cover Image */}
            {post.coverImage && (
              <img
                src={post.coverImage}
                alt={post.title}
                className="w-full rounded-lg"
              />
            )}

            {/* Social Actions */}
            <div className="flex items-center gap-4 py-4 border-y border-border">
              <Button 
                variant="ghost" 
                size="lg" 
                className="gap-2"
                onClick={handleClap}
                disabled={isClapping || !user}
              >
                <Heart className={`w-5 h-5 ${userClaps > 0 ? 'fill-red-500 text-red-500' : ''}`} />
                <span>{totalClaps}</span>
              </Button>
              <Button variant="ghost" size="lg" className="gap-2">
                <MessageCircle className="w-5 h-5" />
                <span>{comments.length}</span>
              </Button>
              <Button 
                variant="ghost" 
                size="lg" 
                className="gap-2"
                onClick={handleBookmark}
                disabled={isBookmarking || !user}
              >
                <Bookmark className={`w-5 h-5 ${isBookmarked ? 'fill-current' : ''}`} />
              </Button>
              <Button 
                variant="ghost" 
                size="lg" 
                className="gap-2"
                onClick={handleShare}
              >
                <Share2 className="w-5 h-5" />
              </Button>
            </div>

            {/* Content */}
            <div className="prose prose-lg dark:prose-invert max-w-none">
              <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(post.content) }} />
            </div>

            {/* Bottom Social Actions */}
            <div className="border-t border-border pt-8">
              <div className="flex items-center gap-4">
                <Button 
                  variant="ghost" 
                  size="lg" 
                  className="gap-2"
                  onClick={handleClap}
                  disabled={isClapping || !user}
                >
                  <Heart className={`w-5 h-5 ${userClaps > 0 ? 'fill-red-500 text-red-500' : ''}`} />
                  <span>{totalClaps}</span>
                </Button>
                <Button 
                  variant="ghost" 
                  size="lg" 
                  className="gap-2"
                  onClick={handleBookmark}
                  disabled={isBookmarking || !user}
                >
                  <Bookmark className={`w-5 h-5 ${isBookmarked ? 'fill-current' : ''}`} />
                </Button>
                <Button 
                  variant="ghost" 
                  size="lg" 
                  className="gap-2"
                  onClick={handleShare}
                >
                  <Share2 className="w-5 h-5" />
                </Button>
              </div>
            </div>

            {/* Comments Section */}
            <div className="border-t border-border pt-8">
              <h2 className="text-2xl font-bold mb-6">
                Comments ({comments.length})
              </h2>
              
              {/* Comment Input */}
              {user ? (
                <div className="mb-8 space-y-3">
                  <Textarea
                    placeholder="Share your thoughts..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    className="min-h-[100px]"
                  />
                  <Button 
                    onClick={handleComment}
                    disabled={!commentText.trim()}
                  >
                    Post Comment
                  </Button>
                </div>
              ) : (
                <div className="mb-8 p-4 bg-muted rounded-lg text-center">
                  <p className="text-muted-foreground">
                    Please sign in to leave a comment
                  </p>
                </div>
              )}

              {/* Comments List */}
              <div className="space-y-6">
                {isLoadingComments ? (
                  <Loading text="Loading comments..." />
                ) : comments.length > 0 ? (
                  comments.map((comment: any) => (
                    <div key={comment.id} className="flex gap-4">
                      <img
                        src={comment.author?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.author?.username}`}
                        alt={comment.author?.name}
                        className="w-10 h-10 rounded-full ring-2 ring-accent/20"
                      />
                      <div className="flex-1">
                        <div className="mb-2">
                          <span className="font-medium">{comment.author?.name}</span>
                          <span className="text-sm text-muted-foreground ml-2">
                            @{comment.author?.username}
                          </span>
                        </div>
                        <p className="text-muted-foreground">{comment.content}</p>
                        <div className="text-xs text-muted-foreground mt-2">
                          {new Date(comment.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-muted-foreground py-8">
                    No comments yet. Be the first to share your thoughts!
                  </p>
                )}
              </div>
            </div>
          </motion.article>
        </div>
      </div>
    </Layout>
  );
}
