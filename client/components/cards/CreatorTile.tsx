import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useUser } from "@clerk/clerk-react";
import { toast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { apiClient } from "@/lib/api-client";

interface CreatorTileProps {
  id: string | number;
  username: string;
  name: string;
  bio: string;
  avatar: string;
  totalStories: number;
  verified?: boolean;
  followers?: number;
  tags?: string[];
  isFollowing?: boolean;
}

// Helper function to format the date
function formatLastPublished(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)}mo ago`;
  return `${Math.floor(diffDays / 365)}y ago`;
}

// Helper function to format numbers
function formatNumber(num: number): string {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toString();
}

export function CreatorTile({
  username,
  name,
  bio,
  avatar,
  totalStories,
  verified = false,
  followers = 0,
  isFollowing: initialIsFollowing = false,
}: CreatorTileProps) {
  const { isSignedIn } = useUser();
  const navigate = useNavigate();
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
  const [isLoading, setIsLoading] = useState(false);
  const [followerCount, setFollowerCount] = useState(followers);

  const handleFollow = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isSignedIn) {
      toast({
        title: "Sign in required",
        description: "Please sign in to follow creators",
        variant: "destructive",
      });
      navigate("/sign-in");
      return;
    }

    setIsLoading(true);
    try {
      const endpoint = isFollowing 
        ? `/api/social/${username}/unfollow`
        : `/api/social/${username}/follow`;

      await apiClient.post(endpoint);

      setIsFollowing(!isFollowing);
      setFollowerCount(prev => isFollowing ? prev - 1 : prev + 1);
      
      toast({
        title: isFollowing ? "Unfollowed" : "Following",
        description: isFollowing 
          ? `You unfollowed ${name}`
          : `You're now following ${name}`,
      });
    } catch (error) {
      console.error("Error updating follow status:", error);
      toast({
        title: "Error",
        description: "Failed to update follow status. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCardClick = () => {
    navigate(`/@${username}`);
  };

  return (
    <div 
      onClick={handleCardClick}
      className="flex-shrink-0 w-[280px] sm:w-[300px] md:w-[320px] bg-card border border-border rounded-2xl overflow-hidden hover:shadow-lg transition-shadow touch-manipulation cursor-pointer"
    >
      {/* Header with Avatar */}
      <div className="h-20 sm:h-24 bg-gradient-to-r from-accent/20 to-accent/5" />

      {/* Content */}
      <div className="px-4 sm:px-5 md:px-6 pb-5 sm:pb-6">
        {/* Avatar - Positioned on background */}
        <div className="flex justify-center -mt-10 sm:-mt-12 mb-3 sm:mb-4">
          <img
            src={avatar}
            alt={name}
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-4 border-card object-cover ring-2 ring-accent/20"
          />
        </div>

        {/* Name & Handle */}
        <div className="text-center mb-3">
          <h4 className="font-serif text-base sm:text-lg font-bold text-foreground flex items-center justify-center gap-1.5 sm:gap-2">
            <span className="truncate max-w-[200px]">{name}</span>
            {verified && (
              <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-accent fill-accent flex-shrink-0" />
            )}
          </h4>
          <p className="text-xs sm:text-sm text-muted-foreground truncate">@{username}</p>
        </div>

        {/* Bio */}
        <p className="text-xs sm:text-sm text-muted-foreground text-center mb-4 line-clamp-2 min-h-[2.5rem]">
          {bio}
        </p>

        {/* Stats */}
        <div className="flex justify-around text-center mb-5 sm:mb-6 py-3 sm:py-4 border-y border-border gap-2">
          <div className="flex-1 min-w-0">
            <p className="text-base sm:text-lg font-serif font-bold text-foreground truncate">
              {totalStories}
            </p>
            <p className="text-[10px] sm:text-xs text-muted-foreground">Stories</p>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-base sm:text-lg font-serif font-bold text-foreground truncate">
              {followerCount > 0 ? formatNumber(followerCount) : "—"}
            </p>
            <p className="text-[10px] sm:text-xs text-muted-foreground">Followers</p>
          </div>
        </div>

        {/* CTA */}
        <Button
          variant={isFollowing ? "default" : "outline"}
          className={isFollowing 
            ? "w-full bg-accent text-accent-foreground hover:bg-accent/90 h-9 sm:h-10 text-sm sm:text-base touch-manipulation"
            : "w-full border-accent text-accent hover:bg-accent hover:text-accent-foreground h-9 sm:h-10 text-sm sm:text-base touch-manipulation"
          }
          onClick={handleFollow}
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              {isFollowing ? "Unfollowing..." : "Following..."}
            </>
          ) : (
            isFollowing ? "Following" : "Follow"
          )}
        </Button>
      </div>
    </div>
  );
}
