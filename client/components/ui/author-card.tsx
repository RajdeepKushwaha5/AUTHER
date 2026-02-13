import { motion } from "framer-motion";
import { Users, BookOpen, Heart, TrendingUp, ExternalLink } from "lucide-react";
import { Card } from "./card";
import { Button } from "./button";
import { Badge } from "./badge";
import { Avatar, AvatarImage, AvatarFallback } from "./avatar";
import { HoverLift } from "./animated";
import { CountUp } from "./animated-counter";
import { cn } from "@/lib/utils";

interface AuthorCardProps {
  id: string;
  name: string;
  username: string;
  avatar?: string;
  bio?: string;
  coverImage?: string;
  stats: {
    followers: number;
    stories: number;
    totalClaps: number;
  };
  badges?: Array<{
    label: string;
    variant?: "default" | "secondary" | "destructive" | "outline";
  }>;
  isFollowing?: boolean;
  verified?: boolean;
  variant?: "default" | "compact" | "horizontal";
  onFollow?: () => void;
  onCardClick?: () => void;
  className?: string;
}

export function AuthorCard({
  name,
  username,
  avatar,
  bio,
  coverImage,
  stats,
  badges = [],
  isFollowing = false,
  verified = false,
  variant = "default",
  onFollow,
  onCardClick,
  className,
}: AuthorCardProps) {
  if (variant === "compact") {
    return (
      <HoverLift>
        <Card
          className={cn(
            "p-4 cursor-pointer border-2 border-border hover:border-accent/50 transition-all",
            className
          )}
          onClick={onCardClick}
        >
          <div className="flex items-center gap-3">
            <Avatar className="w-12 h-12 border-2 border-accent/20">
              <AvatarImage src={avatar} alt={name} />
              <AvatarFallback className="bg-accent/10 text-accent font-semibold">
                {name.substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h4 className="font-semibold text-foreground truncate">{name}</h4>
                {verified && (
                  <Badge variant="default" className="text-xs">✓</Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground">@{username}</p>
            </div>

            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                size="sm"
                variant={isFollowing ? "outline" : "default"}
                onClick={(e) => {
                  e.stopPropagation();
                  onFollow?.();
                }}
              >
                {isFollowing ? "Following" : "Follow"}
              </Button>
            </motion.div>
          </div>
        </Card>
      </HoverLift>
    );
  }

  if (variant === "horizontal") {
    return (
      <HoverLift>
        <Card
          className={cn(
            "p-6 cursor-pointer border-2 border-border hover:border-accent/50 transition-all",
            className
          )}
          onClick={onCardClick}
        >
          <div className="flex flex-col md:flex-row gap-6">
            <Avatar className="w-24 h-24 border-4 border-accent/20 shadow-lg">
              <AvatarImage src={avatar} alt={name} />
              <AvatarFallback className="bg-accent/10 text-accent font-bold text-2xl">
                {name.substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-serif text-2xl font-bold text-foreground">{name}</h3>
                    {verified && (
                      <Badge variant="default" className="bg-accent text-accent-foreground">
                        Verified
                      </Badge>
                    )}
                  </div>
                  <p className="text-muted-foreground">@{username}</p>
                </div>

                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button
                    variant={isFollowing ? "outline" : "default"}
                    onClick={(e) => {
                      e.stopPropagation();
                      onFollow?.();
                    }}
                  >
                    {isFollowing ? "Following" : "Follow"}
                  </Button>
                </motion.div>
              </div>

              {bio && (
                <p className="text-muted-foreground mb-4 line-clamp-2">{bio}</p>
              )}

              {badges.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {badges.map((badge, index) => (
                    <Badge key={index} variant={badge.variant}>
                      {badge.label}
                    </Badge>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium">
                    <CountUp end={stats.followers} /> followers
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium">
                    <CountUp end={stats.stories} /> stories
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Heart className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium">
                    <CountUp end={stats.totalClaps} /> claps
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </HoverLift>
    );
  }

  // Default variant
  return (
    <HoverLift>
      <motion.div className={cn("relative", className)}>
        <Card
          className="group overflow-hidden cursor-pointer border-2 border-border hover:border-accent/50 transition-all"
          onClick={onCardClick}
        >
          {/* Cover Image */}
          {coverImage && (
            <div className="relative h-32 -mx-6 -mt-6 overflow-hidden">
              <motion.img
                src={coverImage}
                alt={`${name}'s cover`}
                className="w-full h-full object-cover"
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.4 }}
              />
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/50 to-background" />
            </div>
          )}

          <div className="p-6">
            {/* Avatar */}
            <div className="flex flex-col items-center -mt-16 mb-4 relative z-10">
              <Avatar className="w-24 h-24 border-4 border-background shadow-xl ring-2 ring-accent/20">
                <AvatarImage src={avatar} alt={name} />
                <AvatarFallback className="bg-accent/10 text-accent font-bold text-2xl">
                  {name.substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>

              <div className="mt-4 text-center">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <h3 className="font-serif text-xl font-bold text-foreground">{name}</h3>
                  {verified && (
                    <Badge variant="default" className="bg-accent text-accent-foreground text-xs">
                      ✓
                    </Badge>
                  )}
                </div>
                <p className="text-muted-foreground flex items-center justify-center gap-1">
                  @{username}
                  <motion.span whileHover={{ x: 2 }}>
                    <ExternalLink className="w-3 h-3" />
                  </motion.span>
                </p>
              </div>
            </div>

            {/* Bio */}
            {bio && (
              <p className="text-center text-muted-foreground text-sm mb-4 line-clamp-3">
                {bio}
              </p>
            )}

            {/* Badges */}
            {badges.length > 0 && (
              <div className="flex flex-wrap justify-center gap-2 mb-4">
                {badges.map((badge, index) => (
                  <Badge key={index} variant={badge.variant || "default"}>
                    {badge.label}
                  </Badge>
                ))}
              </div>
            )}

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-4 p-4 bg-secondary/50 rounded-xl">
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <Users className="w-4 h-4 text-accent" />
                  <span className="text-xl font-bold text-foreground">
                    <CountUp end={stats.followers} />
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">Followers</p>
              </div>

              <div className="text-center border-x border-border">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <BookOpen className="w-4 h-4 text-accent" />
                  <span className="text-xl font-bold text-foreground">
                    <CountUp end={stats.stories} />
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">Stories</p>
              </div>

              <div className="text-center">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <Heart className="w-4 h-4 text-accent" />
                  <span className="text-xl font-bold text-foreground">
                    <CountUp end={stats.totalClaps} />
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">Claps</p>
              </div>
            </div>

            {/* Follow Button */}
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button
                className="w-full"
                variant={isFollowing ? "outline" : "default"}
                onClick={(e) => {
                  e.stopPropagation();
                  onFollow?.();
                }}
              >
                {isFollowing ? (
                  <>
                    <TrendingUp className="w-4 h-4 mr-2" />
                    Following
                  </>
                ) : (
                  "Follow"
                )}
              </Button>
            </motion.div>
          </div>
        </Card>
      </motion.div>
    </HoverLift>
  );
}

// Skeleton loader
export function AuthorCardSkeleton({ variant = "default" }: { variant?: AuthorCardProps["variant"] }) {
  if (variant === "compact") {
    return (
      <Card className="p-4">
        <div className="flex items-center gap-3 animate-pulse">
          <div className="w-12 h-12 rounded-full bg-secondary" />
          <div className="flex-1">
            <div className="h-4 bg-secondary rounded w-32 mb-2" />
            <div className="h-3 bg-secondary rounded w-24" />
          </div>
          <div className="h-9 w-20 bg-secondary rounded" />
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <div className="animate-pulse">
        <div className="flex flex-col items-center mb-4">
          <div className="w-24 h-24 rounded-full bg-secondary mb-4" />
          <div className="h-5 bg-secondary rounded w-32 mb-2" />
          <div className="h-4 bg-secondary rounded w-24" />
        </div>
        <div className="space-y-2 mb-4">
          <div className="h-4 bg-secondary rounded" />
          <div className="h-4 bg-secondary rounded w-5/6" />
        </div>
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="h-16 bg-secondary rounded" />
          <div className="h-16 bg-secondary rounded" />
          <div className="h-16 bg-secondary rounded" />
        </div>
        <div className="h-10 bg-secondary rounded" />
      </div>
    </Card>
  );
}
