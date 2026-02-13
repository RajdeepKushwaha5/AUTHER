import { motion } from "framer-motion";
import { Eye, Heart, MessageSquare, Bookmark, MoreHorizontal, Clock } from "lucide-react";
import { Card } from "./card";
import { Badge } from "./badge";
import { Avatar, AvatarImage, AvatarFallback } from "./avatar";
import { HoverLift } from "./animated";
import { cn } from "@/lib/utils";

interface StoryCardProps {
  id: string;
  title: string;
  excerpt?: string;
  coverImage?: string;
  author: {
    name: string;
    avatar?: string;
    username: string;
  };
  publishedAt: string;
  readTime?: number;
  stats: {
    reads: number;
    claps: number;
    comments: number;
  };
  tags?: string[];
  featured?: boolean;
  variant?: "default" | "compact" | "featured" | "minimal";
  onCardClick?: () => void;
  onAuthorClick?: () => void;
  onTagClick?: (tag: string) => void;
  className?: string;
}

export function StoryCard({
  title,
  excerpt,
  coverImage,
  author,
  publishedAt,
  readTime,
  stats,
  tags = [],
  featured = false,
  variant = "default",
  onCardClick,
  onAuthorClick,
  onTagClick,
  className,
}: StoryCardProps) {
  const cardVariants = {
    default: "p-6",
    compact: "p-4",
    featured: "p-8",
    minimal: "p-5",
  };

  const titleVariants = {
    default: "text-2xl",
    compact: "text-xl",
    featured: "text-3xl md:text-4xl",
    minimal: "text-xl",
  };

  return (
    <HoverLift>
      <motion.div
        className={cn("relative", className)}
        whileHover={{ scale: variant === "featured" ? 1.02 : 1 }}
      >
        <Card
          className={cn(
            "group cursor-pointer overflow-hidden border-2 border-border transition-all duration-300",
            "hover:border-accent/50 hover:shadow-lifted",
            cardVariants[variant],
            featured && "gradient-mesh border-accent/30"
          )}
          onClick={onCardClick}
        >
          {/* Featured Badge */}
          {featured && (
            <motion.div
              className="absolute top-4 right-4 z-10"
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
            >
              <Badge className="bg-accent text-accent-foreground shadow-lg">
                Featured
              </Badge>
            </motion.div>
          )}

          {/* Cover Image */}
          {coverImage && (
            <div className="relative mb-4 -mx-6 -mt-6 overflow-hidden rounded-t-2xl aspect-video md:aspect-[21/9]">
              <motion.img
                src={coverImage}
                alt={title}
                className="w-full h-full object-cover transition-transform duration-500"
                whileHover={{ scale: 1.05 }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
            </div>
          )}

          {/* Author Info */}
          <motion.div
            className="flex items-center gap-3 mb-4"
            onClick={(e) => {
              e.stopPropagation();
              onAuthorClick?.();
            }}
            whileHover={{ x: 2 }}
          >
            <Avatar className="w-10 h-10 border-2 border-border">
              <AvatarImage src={author.avatar} alt={author.name} />
              <AvatarFallback className="bg-accent/10 text-accent">
                {author.name.substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm text-foreground group-hover:text-accent transition-colors">
                {author.name}
              </p>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>@{author.username}</span>
                <span>•</span>
                <span>{publishedAt}</span>
                {readTime && (
                  <>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {readTime} min read
                    </span>
                  </>
                )}
              </div>
            </div>

            <motion.button
              className="p-2 hover:bg-secondary rounded-lg transition-colors"
              onClick={(e) => e.stopPropagation()}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              aria-label="More options"
            >
              <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
            </motion.button>
          </motion.div>

          {/* Title & Excerpt */}
          <div className="mb-4">
            <h3
              className={cn(
                "font-serif font-bold text-foreground mb-2 line-clamp-2 leading-tight tracking-tight",
                "group-hover:text-accent transition-colors",
                titleVariants[variant]
              )}
            >
              {title}
            </h3>
            {excerpt && variant !== "compact" && (
              <p className="text-muted-foreground line-clamp-2 text-sm md:text-base leading-relaxed">
                {excerpt}
              </p>
            )}
          </div>

          {/* Tags */}
          {tags.length > 0 && variant !== "compact" && (
            <div className="flex flex-wrap gap-2 mb-4">
              {tags.slice(0, 3).map((tag) => (
                <motion.button
                  key={tag}
                  className="px-3 py-1 text-xs font-medium bg-secondary hover:bg-accent/10 rounded-full transition-colors"
                  onClick={(e) => {
                    e.stopPropagation();
                    onTagClick?.(tag);
                  }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  #{tag}
                </motion.button>
              ))}
            </div>
          )}

          {/* Stats & Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-border">
            <div className="flex items-center gap-4">
              <motion.div
                className="flex items-center gap-1 text-muted-foreground"
                whileHover={{ scale: 1.05, color: "hsl(var(--accent))" }}
              >
                <Eye className="w-4 h-4" />
                <span className="text-sm font-medium">{stats.reads.toLocaleString()}</span>
              </motion.div>

              <motion.button
                className="flex items-center gap-1 text-muted-foreground hover:text-accent transition-colors"
                onClick={(e) => e.stopPropagation()}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                aria-label="Clap"
              >
                <Heart className="w-4 h-4" />
                <span className="text-sm font-medium">{stats.claps}</span>
              </motion.button>

              <motion.button
                className="flex items-center gap-1 text-muted-foreground hover:text-accent transition-colors"
                onClick={(e) => e.stopPropagation()}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                aria-label="Comments"
              >
                <MessageSquare className="w-4 h-4" />
                <span className="text-sm font-medium">{stats.comments}</span>
              </motion.button>
            </div>

            <motion.button
              className="p-2 hover:bg-secondary rounded-lg transition-colors"
              onClick={(e) => e.stopPropagation()}
              whileHover={{ scale: 1.1, rotate: 5 }}
              whileTap={{ scale: 0.9 }}
              aria-label="Bookmark"
            >
              <Bookmark className="w-4 h-4 text-muted-foreground" />
            </motion.button>
          </div>
        </Card>
      </motion.div>
    </HoverLift>
  );
}

// Skeleton loader for StoryCard
export function StoryCardSkeleton({ variant = "default" }: { variant?: StoryCardProps["variant"] }) {
  const cardVariants = {
    default: "p-6",
    compact: "p-4",
    featured: "p-8",
    minimal: "p-5",
  };

  return (
    <Card className={cn("overflow-hidden border-2 border-border", cardVariants[variant])}>
      <div className="animate-pulse">
        {/* Author skeleton */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-secondary" />
          <div className="flex-1">
            <div className="h-4 bg-secondary rounded w-32 mb-2" />
            <div className="h-3 bg-secondary rounded w-24" />
          </div>
        </div>

        {/* Title skeleton */}
        <div className="space-y-2 mb-4">
          <div className="h-6 bg-secondary rounded w-full" />
          <div className="h-6 bg-secondary rounded w-3/4" />
        </div>

        {/* Excerpt skeleton */}
        {variant !== "compact" && (
          <div className="space-y-2 mb-4">
            <div className="h-4 bg-secondary rounded w-full" />
            <div className="h-4 bg-secondary rounded w-5/6" />
          </div>
        )}

        {/* Tags skeleton */}
        {variant !== "compact" && (
          <div className="flex gap-2 mb-4">
            <div className="h-6 bg-secondary rounded-full w-16" />
            <div className="h-6 bg-secondary rounded-full w-20" />
            <div className="h-6 bg-secondary rounded-full w-14" />
          </div>
        )}

        {/* Stats skeleton */}
        <div className="flex items-center gap-4 pt-4 border-t border-border">
          <div className="h-4 bg-secondary rounded w-12" />
          <div className="h-4 bg-secondary rounded w-12" />
          <div className="h-4 bg-secondary rounded w-12" />
        </div>
      </div>
    </Card>
  );
}
