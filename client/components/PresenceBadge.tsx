import { useUserOnlineStatus } from "@/lib/socket-context";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface PresenceBadgeProps {
  userId: string;
  showLabel?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function PresenceBadge({ 
  userId, 
  showLabel = false, 
  size = "md",
  className = "" 
}: PresenceBadgeProps) {
  const isOnline = useUserOnlineStatus(userId);

  const sizeClasses = {
    sm: "w-2 h-2",
    md: "w-3 h-3",
    lg: "w-4 h-4",
  };

  const dotSize = sizeClasses[size];

  if (!isOnline && !showLabel) return null;

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: isOnline ? 1 : 0 }}
        className="relative"
      >
        <div className={cn(
          "rounded-full",
          dotSize,
          isOnline ? "bg-green-500" : "bg-gray-400"
        )} />
        {isOnline && (
          <motion.div
            animate={{
              scale: [1, 1.5, 1],
              opacity: [0.7, 0, 0.7],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className={cn(
              "absolute inset-0 rounded-full bg-green-500",
              dotSize
            )}
          />
        )}
      </motion.div>
      {showLabel && (
        <span className="text-xs text-muted-foreground">
          {isOnline ? "Active now" : "Offline"}
        </span>
      )}
    </div>
  );
}

interface OnlineCountBadgeProps {
  count: number;
  className?: string;
}

export function OnlineCountBadge({ count, className = "" }: OnlineCountBadgeProps) {
  if (count === 0) return null;

  return (
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      className={cn(
        "flex items-center gap-1.5 px-2 py-1 rounded-full bg-green-500/10 border border-green-500/20",
        className
      )}
    >
      <div className="w-2 h-2 rounded-full bg-green-500" />
      <span className="text-xs font-medium text-green-600 dark:text-green-400">
        {count} online
      </span>
    </motion.div>
  );
}
