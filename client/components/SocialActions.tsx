import { useState } from "react";
import { ClapButton, BookmarkButton, CommentButton, ShareButton } from "./ReactionButtons";
import { ReportModal, ReportReason } from "./ReportModal";
import { useReportContent } from "@/hooks/use-social";
import { useToast } from "@/hooks/use-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Link2, Twitter, Facebook, Linkedin, Flag } from "lucide-react";
import { cn } from "@/lib/utils";

interface SocialActionsProps {
  postId: string;
  postTitle?: string;
  postSlug: string;
  currentUserId?: string;
  authorId: string;
  
  // Claps
  totalClaps?: number;
  userClaps?: number;
  onClap: (count: number) => Promise<void>;
  
  // Comments
  commentCount?: number;
  onCommentClick: () => void;
  
  // Bookmarks
  isBookmarked?: boolean;
  onBookmark: () => Promise<void>;
  
  // Layout
  variant?: "default" | "compact";
  size?: "sm" | "default" | "lg";
  className?: string;
}

export function SocialActions({
  postId,
  postTitle,
  postSlug,
  currentUserId,
  authorId,
  totalClaps = 0,
  userClaps = 0,
  onClap,
  commentCount = 0,
  onCommentClick,
  isBookmarked = false,
  onBookmark,
  variant = "default",
  size = "default",
  className,
}: SocialActionsProps) {
  const [showReportModal, setShowReportModal] = useState(false);
  const reportMutation = useReportContent();
  const { toast } = useToast();

  const postUrl = `${window.location.origin}/posts/${postSlug}`;
  const isOwnPost = currentUserId === authorId;

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: postTitle,
          url: postUrl,
        });
      } catch (error) {
        // User cancelled or error occurred
      }
    } else {
      // Fallback: copy to clipboard
      await navigator.clipboard.writeText(postUrl);
      toast({
        title: "Link copied!",
        description: "Post link copied to clipboard",
      });
    }
  };

  const handleSocialShare = (platform: "twitter" | "facebook" | "linkedin") => {
    const urls = {
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(
        postTitle || "Check out this post"
      )}&url=${encodeURIComponent(postUrl)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(postUrl)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
        postUrl
      )}`,
    };

    window.open(urls[platform], "_blank", "width=600,height=400");
  };

  const handleReport = async (reason: ReportReason, description?: string) => {
    await reportMutation.mutateAsync({
      targetType: "POST",
      targetId: postId,
      reason,
      description,
    });

    toast({
      title: "Report submitted",
      description: "Thank you for helping keep our community safe.",
    });
  };

  if (variant === "compact") {
    return (
      <div className={cn("flex items-center gap-1", className)}>
        <ClapButton
          initialClaps={totalClaps}
          userClaps={userClaps}
          onClap={onClap}
          size={size}
          showCount
        />
        
        <CommentButton
          count={commentCount}
          onClick={onCommentClick}
          size={size}
          showCount
        />
        
        <BookmarkButton
          isBookmarked={isBookmarked}
          onBookmark={onBookmark}
          size={size}
        />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size={size === "sm" ? "sm" : "default"}>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={handleShare}>
              <Link2 className="mr-2 h-4 w-4" />
              Copy link
            </DropdownMenuItem>
            {!isOwnPost && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setShowReportModal(true)}>
                  <Flag className="mr-2 h-4 w-4" />
                  Report post
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        <ReportModal
          open={showReportModal}
          onOpenChange={setShowReportModal}
          targetType="POST"
          targetId={postId}
          targetTitle={postTitle}
          onSubmit={handleReport}
        />
      </div>
    );
  }

  // Default variant
  return (
    <div className={cn("space-y-4", className)}>
      {/* Primary Actions */}
      <div className="flex items-center gap-2 flex-wrap">
        <ClapButton
          initialClaps={totalClaps}
          userClaps={userClaps}
          onClap={onClap}
          size={size}
          showCount
        />
        
        <CommentButton
          count={commentCount}
          onClick={onCommentClick}
          size={size}
          showCount
        />
        
        <BookmarkButton
          isBookmarked={isBookmarked}
          onBookmark={onBookmark}
          size={size}
          showCount={false}
        />

        <ShareButton onShare={handleShare} size={size} />

        {/* More Options */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size={size}>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={handleShare}>
              <Link2 className="mr-2 h-4 w-4" />
              Copy link
            </DropdownMenuItem>
            
            <DropdownMenuSeparator />
            
            <DropdownMenuItem onClick={() => handleSocialShare("twitter")}>
              <Twitter className="mr-2 h-4 w-4" />
              Share on Twitter
            </DropdownMenuItem>
            
            <DropdownMenuItem onClick={() => handleSocialShare("facebook")}>
              <Facebook className="mr-2 h-4 w-4" />
              Share on Facebook
            </DropdownMenuItem>
            
            <DropdownMenuItem onClick={() => handleSocialShare("linkedin")}>
              <Linkedin className="mr-2 h-4 w-4" />
              Share on LinkedIn
            </DropdownMenuItem>

            {!isOwnPost && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setShowReportModal(true)}>
                  <Flag className="mr-2 h-4 w-4" />
                  Report post
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <ReportModal
        open={showReportModal}
        onOpenChange={setShowReportModal}
        targetType="POST"
        targetId={postId}
        targetTitle={postTitle}
        onSubmit={handleReport}
      />
    </div>
  );
}
