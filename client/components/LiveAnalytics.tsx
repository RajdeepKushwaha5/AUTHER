import { usePresenceTracking } from "@/lib/socket-context";
import { OnlineCountBadge } from "@/components/PresenceBadge";
import { Eye, Users, TrendingUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface LiveAnalyticsProps {
  postId: string;
  className?: string;
  showActiveReaders?: boolean;
}

export function LiveAnalytics({ 
  postId, 
  className = "",
  showActiveReaders = true 
}: LiveAnalyticsProps) {
  const { viewCount, activeReaders, isBeingRead } = usePresenceTracking(postId);

  return (
    <div className={cn("flex items-center gap-4 text-sm text-muted-foreground", className)}>
      {/* View Count */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex items-center gap-2"
      >
        <Eye className="w-4 h-4" />
        <span className="font-medium">{viewCount.toLocaleString()}</span>
        <span className="hidden sm:inline">views</span>
      </motion.div>

      {/* Active Readers */}
      {showActiveReaders && (
        <AnimatePresence>
          {activeReaders.length > 0 && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="flex items-center gap-2"
            >
              <Users className="w-4 h-4 text-green-500" />
              <span className="font-medium text-green-600 dark:text-green-400">
                {activeReaders.length}
              </span>
              <span className="hidden sm:inline">reading now</span>
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {/* Trending Indicator */}
      <AnimatePresence>
        {isBeingRead && activeReaders.length >= 3 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ 
              opacity: 1, 
              scale: 1,
            }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-orange-500/10 border border-orange-500/20"
          >
            <TrendingUp className="w-3 h-3 text-orange-500" />
            <span className="text-xs font-medium text-orange-600 dark:text-orange-400">
              Trending
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface CompactLiveAnalyticsProps {
  postId: string;
  className?: string;
}

export function CompactLiveAnalytics({ postId, className = "" }: CompactLiveAnalyticsProps) {
  const { viewCount, activeReaders } = usePresenceTracking(postId);

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Eye className="w-3.5 h-3.5" />
        <span>{viewCount}</span>
      </div>
      {activeReaders.length > 0 && (
        <OnlineCountBadge count={activeReaders.length} />
      )}
    </div>
  );
}

interface PostAnalyticsDashboardProps {
  postId: string;
  className?: string;
}

export function PostAnalyticsDashboard({ postId, className = "" }: PostAnalyticsDashboardProps) {
  const { viewCount, activeReaders, isBeingRead } = usePresenceTracking(postId);

  return (
    <div className={cn(
      "p-6 rounded-xl border bg-card space-y-6",
      className
    )}>
      <h3 className="text-lg font-semibold">Live Analytics</h3>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total Views */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="p-4 rounded-lg bg-accent/5 border border-accent/20"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Total Views</span>
            <Eye className="w-5 h-5 text-accent" />
          </div>
          <motion.p 
            className="text-3xl font-bold text-accent"
            key={viewCount}
            initial={{ scale: 1.2, color: "#22c55e" }}
            animate={{ scale: 1, color: "currentColor" }}
            transition={{ duration: 0.3 }}
          >
            {viewCount.toLocaleString()}
          </motion.p>
        </motion.div>

        {/* Active Readers */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="p-4 rounded-lg bg-green-500/5 border border-green-500/20"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Reading Now</span>
            <Users className="w-5 h-5 text-green-500" />
          </div>
          <motion.p 
            className="text-3xl font-bold text-green-600 dark:text-green-400"
            key={activeReaders.length}
            initial={{ scale: 1.2 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            {activeReaders.length}
          </motion.p>
        </motion.div>

        {/* Engagement Status */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          className={cn(
            "p-4 rounded-lg border",
            isBeingRead 
              ? "bg-orange-500/5 border-orange-500/20" 
              : "bg-secondary/50 border-border"
          )}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Status</span>
            <TrendingUp className={cn(
              "w-5 h-5",
              isBeingRead ? "text-orange-500" : "text-muted-foreground"
            )} />
          </div>
          <p className={cn(
            "text-lg font-semibold",
            isBeingRead ? "text-orange-600 dark:text-orange-400" : "text-muted-foreground"
          )}>
            {isBeingRead ? (
              activeReaders.length >= 3 ? "🔥 Trending" : "✨ Active"
            ) : (
              "💤 Quiet"
            )}
          </p>
        </motion.div>
      </div>

      {/* Real-time pulse indicator */}
      <AnimatePresence>
        {isBeingRead && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400"
          >
            <motion.div
              animate={{ scale: [1, 1.2, 1], opacity: [1, 0.7, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-2 h-2 rounded-full bg-green-500"
            />
            <span>Real-time updates active</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
