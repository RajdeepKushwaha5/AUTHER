import { motion, AnimatePresence } from "framer-motion";
import { Bell, Check, X, Clock, Star, MessageCircle, Heart, Users } from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { Button } from "./ui/button";
import { ScrollArea } from "./ui/scroll-area";
import { useSocketNotifications } from "@/lib/socket-context";
import { useNotifications, useMarkNotificationAsRead, useMarkAllNotificationsAsRead } from "@/hooks/use-notifications";

interface Notification {
  id: string;
  type: "follow" | "like" | "comment" | "mention" | "milestone";
  title: string;
  message: string;
  time: string;
  read: boolean;
  avatar?: string;
}

interface NotificationsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const mockNotifications: Notification[] = [
  {
    id: "1",
    type: "follow",
    title: "New Follower",
    message: "Priya Sharma started following you",
    time: "2m ago",
    read: false,
  },
  {
    id: "2",
    type: "like",
    title: "Story Liked",
    message: 'Raj Kumar liked your story "The Digital Dawn"',
    time: "1h ago",
    read: false,
  },
  {
    id: "3",
    type: "comment",
    title: "New Comment",
    message: 'Ananya Patel commented on "Web3 Revolution"',
    time: "3h ago",
    read: true,
  },
  {
    id: "4",
    type: "milestone",
    title: "Milestone Reached",
    message: "Your story reached 1,000 reads! 🎉",
    time: "1d ago",
    read: true,
  },
  {
    id: "5",
    type: "mention",
    title: "Mentioned",
    message: "Vikram Singh mentioned you in a comment",
    time: "2d ago",
    read: true,
  },
];

const getNotificationIcon = (type: Notification["type"]) => {
  switch (type) {
    case "follow":
      return <Users className="w-5 h-5 text-blue-500" />;
    case "like":
      return <Heart className="w-5 h-5 text-red-500" />;
    case "comment":
      return <MessageCircle className="w-5 h-5 text-green-500" />;
    case "mention":
      return <Bell className="w-5 h-5 text-purple-500" />;
    case "milestone":
      return <Star className="w-5 h-5 text-yellow-500" />;
  }
};

export function NotificationsPanel({ isOpen, onClose }: NotificationsPanelProps) {
  // Fetch notifications from API
  const { data: apiResponse } = useNotifications();
  const markAsReadMutation = useMarkNotificationAsRead();
  const markAllAsReadMutation = useMarkAllNotificationsAsRead();
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Update local notifications when API data changes
  useEffect(() => {
    if (apiResponse?.data) {
      const formattedNotifications: Notification[] = apiResponse.data.map((n) => {
        // Map notification types
        let type: Notification["type"] = "mention";
        if (n.type === "FOLLOW") type = "follow";
        else if (n.type === "CLAP") type = "like";
        else if (n.type === "COMMENT" || n.type === "REPLY") type = "comment";
        else if (n.type === "POST_PUBLISHED") type = "milestone";
        else if (n.type === "MENTION") type = "mention";

        return {
          id: n.id,
          type,
          title: n.title || n.type.charAt(0) + n.type.slice(1).toLowerCase().replace(/_/g, " "),
          message: n.message,
          time: formatTimeAgo(new Date(n.createdAt)),
          read: n.isRead,
        };
      });
      setNotifications(formattedNotifications);
    }
  }, [apiResponse]);

  // Listen for real-time notifications via Socket.io
  const handleNewNotification = useCallback((notification: any) => {
    // Map notification type
    let type: Notification["type"] = "mention";
    if (notification.type === "FOLLOW") type = "follow";
    else if (notification.type === "CLAP") type = "like";
    else if (notification.type === "COMMENT") type = "comment";
    else if (notification.type === "MILESTONE") type = "milestone";
    else if (notification.type === "MENTION") type = "mention";

    const newNotification: Notification = {
      id: notification.id,
      type,
      title: notification.type.charAt(0) + notification.type.slice(1).toLowerCase(),
      message: notification.message,
      time: "Just now",
      read: false,
    };

    // Add to the beginning of the list
    setNotifications((prev) => [newNotification, ...prev]);

    // Play notification sound (optional)
    // const audio = new Audio("/notification.mp3");
    // audio.play().catch(() => {});
  }, []);

  useSocketNotifications(handleNewNotification);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = async (id: string) => {
    setNotifications(notifications.map((n) => (n.id === id ? { ...n, read: true } : n)));
    markAsReadMutation.mutate(id);
  };

  const markAllAsRead = async () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })));
    markAllAsReadMutation.mutate();
  };

  const deleteNotification = (id: string) => {
    setNotifications(notifications.filter((n) => n.id !== id));
  };

  // Helper function to format time ago
  const formatTimeAgo = (date: Date): string => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;
    const weeks = Math.floor(days / 7);
    return `${weeks}w ago`;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40"
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            initial={{ x: "100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed right-0 top-0 h-full w-full sm:w-96 bg-card border-l border-border shadow-2xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-accent" />
                <h2 className="text-lg font-semibold">Notifications</h2>
                {unreadCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="px-2 py-0.5 text-xs font-bold bg-accent text-accent-foreground rounded-full"
                  >
                    {unreadCount}
                  </motion.span>
                )}
              </div>
              <motion.button
                onClick={onClose}
                className="p-2 hover:bg-secondary rounded-lg transition-colors"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Actions */}
            {unreadCount > 0 && (
              <div className="px-4 py-2 border-b border-border">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={markAllAsRead}
                  className="text-xs"
                >
                  <Check className="w-3 h-3 mr-1" />
                  Mark all as read
                </Button>
              </div>
            )}

            {/* Notifications List */}
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-2">
                <AnimatePresence mode="popLayout">
                  {notifications.length === 0 ? (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-center py-12"
                    >
                      <Bell className="w-12 h-12 mx-auto text-muted-foreground mb-3 opacity-30" />
                      <p className="text-muted-foreground">No notifications yet</p>
                    </motion.div>
                  ) : (
                    notifications.map((notification, index) => (
                      <motion.div
                        key={notification.id}
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -50, height: 0 }}
                        transition={{ delay: index * 0.05 }}
                        layout
                        className={`group relative p-3 rounded-xl border transition-all cursor-pointer ${
                          notification.read
                            ? "bg-background border-border/50"
                            : "bg-accent/5 border-accent/30"
                        } hover:shadow-md hover:border-accent/50`}
                        onClick={() => markAsRead(notification.id)}
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex-shrink-0 mt-1">
                            {getNotificationIcon(notification.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm text-foreground mb-1">
                              {notification.title}
                            </p>
                            <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
                              {notification.message}
                            </p>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Clock className="w-3 h-3" />
                              <span>{notification.time}</span>
                            </div>
                          </div>

                          {/* Delete button */}
                          <motion.button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteNotification(notification.id);
                            }}
                            className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-destructive/10 rounded-lg transition-all"
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                          >
                            <X className="w-3.5 h-3.5 text-destructive" />
                          </motion.button>
                        </div>

                        {/* Unread indicator */}
                        {!notification.read && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="absolute top-3 right-3 w-2 h-2 bg-accent rounded-full"
                          />
                        )}
                      </motion.div>
                    ))
                  )}
                </AnimatePresence>
              </div>
            </ScrollArea>

            {/* Footer */}
            <div className="p-4 border-t border-border">
              <Button
                variant="outline"
                className="w-full"
                onClick={onClose}
              >
                View All Notifications
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
