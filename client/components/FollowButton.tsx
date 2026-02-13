import { useState } from "react";
import { useFollowUser } from "@/hooks/use-social";
import { Button } from "@/components/ui/button";
import { UserPlus, UserMinus, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface FollowButtonProps {
  username: string;
  isFollowing: boolean;
  followerCount?: number;
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "sm" | "lg" | "icon";
  showCount?: boolean;
  className?: string;
}

export function FollowButton({
  username,
  isFollowing: initialIsFollowing,
  followerCount = 0,
  variant = "default",
  size = "default",
  showCount = false,
  className,
}: FollowButtonProps) {
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
  const [count, setCount] = useState(followerCount);
  const followMutation = useFollowUser(username);

  const handleFollow = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click when clicking button
    
    const previousState = isFollowing;
    const previousCount = count;

    try {
      // Optimistic update
      setIsFollowing(!isFollowing);
      setCount(isFollowing ? count - 1 : count + 1);

      const result = await followMutation.mutateAsync();
    } catch (error) {
      // Revert on error
      console.error("[FollowButton] Follow error:", error);
      setIsFollowing(previousState);
      setCount(previousCount);
    }
  };

  if (size === "icon") {
    return (
      <Button
        variant={variant}
        size={size}
        onClick={handleFollow}
        disabled={followMutation.isPending}
        className={className}
        aria-label={isFollowing ? "Unfollow" : "Follow"}
      >
        {followMutation.isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : isFollowing ? (
          <UserMinus className="h-4 w-4" />
        ) : (
          <UserPlus className="h-4 w-4" />
        )}
      </Button>
    );
  }

  return (
    <Button
      variant={isFollowing ? "outline" : variant}
      size={size}
      onClick={handleFollow}
      disabled={followMutation.isPending}
      className={cn(
        isFollowing && "hover:bg-destructive hover:text-destructive-foreground hover:border-destructive",
        className
      )}
    >
      {followMutation.isPending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          {isFollowing ? "Unfollowing..." : "Following..."}
        </>
      ) : (
        <>
          {isFollowing ? (
            <>
              <UserMinus className="mr-2 h-4 w-4" />
              Following
            </>
          ) : (
            <>
              <UserPlus className="mr-2 h-4 w-4" />
              Follow
            </>
          )}
          {showCount && count > 0 && (
            <span className="ml-2 text-xs opacity-70">
              ({count.toLocaleString()})
            </span>
          )}
        </>
      )}
    </Button>
  );
}

/**
 * Compact follow button that shows icon only when following
 */
export function CompactFollowButton({
  username,
  isFollowing: initialIsFollowing,
  className,
}: Pick<FollowButtonProps, "username" | "isFollowing" | "className">) {
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
  const followMutation = useFollowUser(username);

  const handleFollow = async () => {
    try {
      setIsFollowing(!isFollowing);
      await followMutation.mutateAsync();
    } catch (error) {
      console.error("Follow error:", error);
    }
  };

  if (isFollowing) {
    return (
      <Button
        variant="ghost"
        size="sm"
        onClick={handleFollow}
        disabled={followMutation.isPending}
        className={cn("text-muted-foreground hover:text-destructive", className)}
      >
        {followMutation.isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <>
            <UserMinus className="mr-1.5 h-3.5 w-3.5" />
            Unfollow
          </>
        )}
      </Button>
    );
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleFollow}
      disabled={followMutation.isPending}
      className={className}
    >
      {followMutation.isPending ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <>
          <UserPlus className="mr-1.5 h-3.5 w-3.5" />
          Follow
        </>
      )}
    </Button>
  );
}
