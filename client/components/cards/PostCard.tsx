import { Heart, MessageCircle, Share2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";

interface PostCardProps {
  id: string;
  slug?: string;
  title: string;
  excerpt: string;
  author: {
    name: string;
    avatar?: string;
  };
  coverImage?: string;
  tags?: string[];
  claps: number;
  comments: number;
  readTime: number;
  publishedAt: string;
}

export function PostCard({
  slug,
  title,
  excerpt,
  author,
  coverImage,
  tags = [],
  claps,
  comments,
  readTime,
  publishedAt,
}: PostCardProps) {
  const navigate = useNavigate();

  const handleClick = () => {
    if (slug) {
      navigate(`/story/${slug}`);
    }
  };

  return (
    <article 
      onClick={handleClick}
      className="group bg-card border border-border rounded-xl md:rounded-2xl overflow-hidden hover:shadow-lg transition-shadow duration-300 touch-manipulation cursor-pointer"
    >
      {/* Cover Image */}
      {coverImage && (
        <div className="w-full h-40 sm:h-48 md:h-56 bg-secondary overflow-hidden">
          <img
            src={coverImage}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        </div>
      )}

      {/* Content */}
      <div className="p-4 sm:p-5 md:p-6">
        {/* Author Info */}
        <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
          {author.avatar && (
            <img
              src={author.avatar}
              alt={author.name}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex-shrink-0"
              loading="lazy"
            />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-xs sm:text-sm font-medium text-foreground truncate">{author.name}</p>
            <p className="text-xs text-muted-foreground truncate">{publishedAt}</p>
          </div>
        </div>

        {/* Title */}
        <h3 className="font-serif text-lg sm:text-xl md:text-h4 text-foreground mb-2 sm:mb-3 group-hover:text-accent transition-colors line-clamp-2">
          {title}
        </h3>

        {/* Excerpt */}
        <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4 line-clamp-2 sm:line-clamp-3">
          {excerpt}
        </p>

        {/* Tags */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-3 sm:mb-4">
            {tags.slice(0, 3).map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="text-xs font-normal px-2 py-0.5"
              >
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {/* Metadata */}
        <div className="flex items-center justify-between pt-3 sm:pt-4 border-t border-border">
          <div className="flex items-center gap-2 sm:gap-3 md:gap-4 text-xs text-muted-foreground">
            <span className="whitespace-nowrap">{readTime} min</span>
            <span className="hidden xs:inline">•</span>
            <span className="flex items-center gap-1">
              <Heart className="w-3 h-3 flex-shrink-0" />
              <span className="hidden xs:inline">{claps.toLocaleString()}</span>
              <span className="xs:hidden">{claps > 999 ? `${(claps / 1000).toFixed(1)}k` : claps}</span>
            </span>
            <span className="hidden xs:inline">•</span>
            <span className="flex items-center gap-1">
              <MessageCircle className="w-3 h-3 flex-shrink-0" />
              <span className="hidden xs:inline">{comments}</span>
              <span className="xs:hidden">{comments > 99 ? '99+' : comments}</span>
            </span>
          </div>
          <button 
            className="p-2 hover:bg-secondary rounded-lg transition-colors touch-manipulation" 
            aria-label="Share post"
          >
            <Share2 className="w-4 h-4 text-muted-foreground hover:text-foreground" />
          </button>
        </div>
      </div>
    </article>
  );
}
