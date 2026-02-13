import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Bookmark, Heart, MessageCircle, Share2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface ClapButtonProps {
  initialClaps?: number;
  userClaps?: number;
  maxClaps?: number;
  onClap: (count: number) => Promise<void>;
  size?: "sm" | "default" | "lg";
  showCount?: boolean;
  className?: string;
}

export function ClapButton({
  initialClaps = 0,
  userClaps = 0,
  maxClaps = 50,
  onClap,
  size = "default",
  showCount = true,
  className,
}: ClapButtonProps) {
  const [totalClaps, setTotalClaps] = useState(initialClaps);
  const [myClaps, setMyClaps] = useState(userClaps);
  const [isHolding, setIsHolding] = useState(false);
  const [pendingClaps, setPendingClaps] = useState(0);
  const [animations, setAnimations] = useState<{ id: number; x: number }[]>([]);
  
  const holdTimerRef = useRef<NodeJS.Timeout>();
  const submitTimerRef = useRef<NodeJS.Timeout>();
  const animationIdRef = useRef(0);

  const canClapMore = myClaps + pendingClaps < maxClaps;

  const addClap = () => {
    if (!canClapMore) return;

    setPendingClaps((prev) => prev + 1);
    setMyClaps((prev) => prev + 1);
    setTotalClaps((prev) => prev + 1);

    // Add animation
    const x = (Math.random() - 0.5) * 30;
    const id = animationIdRef.current++;
    setAnimations((prev) => [...prev, { id, x }]);

    // Remove animation after it completes
    setTimeout(() => {
      setAnimations((prev) => prev.filter((anim) => anim.id !== id));
    }, 1000);

    // Debounce submit
    if (submitTimerRef.current) {
      clearTimeout(submitTimerRef.current);
    }

    submitTimerRef.current = setTimeout(async () => {
      if (pendingClaps > 0) {
        try {
          await onClap(pendingClaps);
          setPendingClaps(0);
        } catch (error) {
          // Revert on error
          console.error("Clap error:", error);
          setMyClaps((prev) => prev - pendingClaps);
          setTotalClaps((prev) => prev - pendingClaps);
          setPendingClaps(0);
        }
      }
    }, 1000);
  };

  const handleMouseDown = () => {
    addClap();
    setIsHolding(true);

    holdTimerRef.current = setInterval(() => {
      addClap();
    }, 150);
  };

  const handleMouseUp = () => {
    setIsHolding(false);
    if (holdTimerRef.current) {
      clearInterval(holdTimerRef.current);
    }
  };

  useEffect(() => {
    return () => {
      if (holdTimerRef.current) clearInterval(holdTimerRef.current);
      if (submitTimerRef.current) clearTimeout(submitTimerRef.current);
    };
  }, []);

  const sizeClasses = {
    sm: "h-8 px-3 text-xs",
    default: "h-9 px-4 text-sm",
    lg: "h-10 px-5 text-base",
  };

  const iconSizes = {
    sm: "h-3.5 w-3.5",
    default: "h-4 w-4",
    lg: "h-5 w-5",
  };

  return (
    <div className="relative">
      <Button
        variant={myClaps > 0 ? "default" : "ghost"}
        className={cn(
          sizeClasses[size],
          myClaps > 0 && "bg-primary text-primary-foreground",
          !canClapMore && "opacity-50 cursor-not-allowed",
          className
        )}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleMouseDown}
        onTouchEnd={handleMouseUp}
        disabled={!canClapMore && pendingClaps === 0}
      >
        <motion.div
          animate={isHolding ? { scale: [1, 1.2, 1] } : {}}
          transition={{ duration: 0.2 }}
        >
          👏
        </motion.div>
        {showCount && totalClaps > 0 && (
          <span className="ml-2">
            {totalClaps.toLocaleString()}
            {myClaps > 0 && (
              <span className="text-xs opacity-70 ml-1">({myClaps})</span>
            )}
          </span>
        )}
      </Button>

      {/* Floating Animations */}
      <AnimatePresence>
        {animations.map((anim) => (
          <motion.div
            key={anim.id}
            initial={{ opacity: 1, y: 0, x: anim.x }}
            animate={{ opacity: 0, y: -50 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="absolute pointer-events-none text-2xl"
            style={{ top: -10, left: "50%" }}
          >
            👏
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

interface BookmarkButtonProps {
  isBookmarked: boolean;
  onBookmark: () => Promise<void>;
  count?: number;
  showCount?: boolean;
  size?: "sm" | "default" | "lg";
  className?: string;
}

export function BookmarkButton({
  isBookmarked: initialIsBookmarked,
  onBookmark,
  count,
  showCount = false,
  size = "default",
  className,
}: BookmarkButtonProps) {
  const [isBookmarked, setIsBookmarked] = useState(initialIsBookmarked);
  const [isLoading, setIsLoading] = useState(false);

  const handleBookmark = async () => {
    if (isLoading) return;

    const previousState = isBookmarked;
    setIsBookmarked(!isBookmarked);
    setIsLoading(true);

    try {
      await onBookmark();
    } catch (error) {
      setIsBookmarked(previousState);
      console.error("Bookmark error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const sizeClasses = {
    sm: "h-8 px-3 text-xs",
    default: "h-9 px-4 text-sm",
    lg: "h-10 px-5 text-base",
  };

  const iconSizes = {
    sm: "h-3.5 w-3.5",
    default: "h-4 w-4",
    lg: "h-5 w-5",
  };

  return (
    <Button
      variant="ghost"
      className={cn(sizeClasses[size], className)}
      onClick={handleBookmark}
      disabled={isLoading}
    >
      <motion.div
        whileTap={{ scale: 0.9 }}
        whileHover={{ scale: 1.1 }}
      >
        <Bookmark
          className={cn(
            iconSizes[size],
            isBookmarked && "fill-current"
          )}
        />
      </motion.div>
      {showCount && count !== undefined && count > 0 && (
        <span className="ml-2">{count.toLocaleString()}</span>
      )}
    </Button>
  );
}

interface CommentButtonProps {
  count?: number;
  onClick: () => void;
  size?: "sm" | "default" | "lg";
  showCount?: boolean;
  className?: string;
}

export function CommentButton({
  count,
  onClick,
  size = "default",
  showCount = true,
  className,
}: CommentButtonProps) {
  const sizeClasses = {
    sm: "h-8 px-3 text-xs",
    default: "h-9 px-4 text-sm",
    lg: "h-10 px-5 text-base",
  };

  const iconSizes = {
    sm: "h-3.5 w-3.5",
    default: "h-4 w-4",
    lg: "h-5 w-5",
  };

  return (
    <Button
      variant="ghost"
      className={cn(sizeClasses[size], className)}
      onClick={onClick}
    >
      <MessageCircle className={cn(iconSizes[size], "mr-2")} />
      {showCount && count !== undefined && count > 0 && (
        <span>{count.toLocaleString()}</span>
      )}
      {!showCount && "Comment"}
    </Button>
  );
}

interface ShareButtonProps {
  onShare: () => void;
  size?: "sm" | "default" | "lg";
  className?: string;
}

export function ShareButton({
  onShare,
  size = "default",
  className,
}: ShareButtonProps) {
  const sizeClasses = {
    sm: "h-8 px-3",
    default: "h-9 px-4",
    lg: "h-10 px-5",
  };

  const iconSizes = {
    sm: "h-3.5 w-3.5",
    default: "h-4 w-4",
    lg: "h-5 w-5",
  };

  return (
    <Button
      variant="ghost"
      className={cn(sizeClasses[size], className)}
      onClick={onShare}
    >
      <Share2 className={iconSizes[size]} />
    </Button>
  );
}
