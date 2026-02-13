import { Server as HTTPServer } from "http";
import { Server as SocketIOServer, Socket } from "socket.io";

// Store online users
const onlineUsers = new Map<string, { socketId: string; userId: string; username: string }>();

// Store active post readers (postId -> Set<userId>)
const postReaders = new Map<string, Set<string>>();

// Store post view counts (postId -> count)
const postViews = new Map<string, number>();

// Socket.io event types
export interface ServerToClientEvents {
  // Notifications
  notification: (data: NotificationData) => void;
  notificationRead: (notificationId: string) => void;
  
  // Posts/Feed
  newPost: (post: any) => void;
  postUpdated: (post: any) => void;
  postDeleted: (postId: string) => void;
  
  // Social
  newFollow: (data: { followerId: string; followerName: string }) => void;
  newUnfollow: (data: { followerId: string }) => void;
  newClap: (data: { postId: string; userId: string; username: string; count: number }) => void;
  newComment: (data: { postId: string; comment: any }) => void;
  
  // Presence
  userOnline: (data: { userId: string; username: string }) => void;
  userOffline: (data: { userId: string }) => void;
  onlineUsers: (users: Array<{ userId: string; username: string }>) => void;
  
  // Typing indicators
  userTyping: (data: { userId: string; username: string; postId: string }) => void;
  userStoppedTyping: (data: { userId: string; postId: string }) => void;
  
  // Analytics
  postViewUpdate: (data: { postId: string; viewCount: number; activeReaders: string[] }) => void;
  readerJoined: (data: { postId: string; userId: string; username: string }) => void;
  readerLeft: (data: { postId: string; userId: string }) => void;
}

export interface ClientToServerEvents {
  // Authentication
  authenticate: (data: { userId: string; username: string }) => void;
  
  // Presence
  getOnlineUsers: () => void;
  
  // Typing indicators
  startTyping: (data: { postId: string }) => void;
  stopTyping: (data: { postId: string }) => void;
  
  // Analytics
  joinPost: (postId: string) => void;
  leavePost: (postId: string) => void;
  trackPostView: (postId: string) => void;
  
  // Notifications
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
}

export interface NotificationData {
  id: string;
  type: 'FOLLOW' | 'CLAP' | 'COMMENT' | 'MENTION' | 'POST_PUBLISHED';
  message: string;
  actorId: string;
  actorName: string;
  actorAvatar?: string;
  postId?: string;
  postTitle?: string;
  createdAt: Date;
}

export interface InterServerEvents {
  ping: () => void;
}

export interface SocketData {
  userId?: string;
  username?: string;
}

let io: SocketIOServer<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>;

export function initializeSocketIO(httpServer: HTTPServer) {
  io = new SocketIOServer<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>(
    httpServer,
    {
      cors: {
        origin: process.env.CLIENT_URL || "http://localhost:8083",
        methods: ["GET", "POST"],
        credentials: true,
      },
      pingTimeout: 60000,
      pingInterval: 25000,
    }
  );

  io.on("connection", (socket: Socket<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>) => {
    console.log(`[Socket.io] Client connected: ${socket.id}`);

    // Authentication handler
    socket.on("authenticate", ({ userId, username }) => {
      socket.data.userId = userId;
      socket.data.username = username;

      // Add to online users
      onlineUsers.set(userId, { socketId: socket.id, userId, username });

      // Join user's personal room
      socket.join(`user:${userId}`);

      // Broadcast user online status
      socket.broadcast.emit("userOnline", { userId, username });

      console.log(`[Socket.io] User authenticated: ${username} (${userId})`);

      // Send current online users to the newly connected user
      const onlineUsersList = Array.from(onlineUsers.values()).map(u => ({
        userId: u.userId,
        username: u.username,
      }));
      socket.emit("onlineUsers", onlineUsersList);
    });

    // Get online users
    socket.on("getOnlineUsers", () => {
      const onlineUsersList = Array.from(onlineUsers.values()).map(u => ({
        userId: u.userId,
        username: u.username,
      }));
      socket.emit("onlineUsers", onlineUsersList);
    });

    // Typing indicators
    socket.on("startTyping", ({ postId }) => {
      if (socket.data.userId && socket.data.username) {
        socket.broadcast.to(`post:${postId}`).emit("userTyping", {
          userId: socket.data.userId,
          username: socket.data.username,
          postId,
        });
      }
    });

    socket.on("stopTyping", ({ postId }) => {
      if (socket.data.userId) {
        socket.broadcast.to(`post:${postId}`).emit("userStoppedTyping", {
          userId: socket.data.userId,
          postId,
        });
      }
    });

    // Analytics - Join post room
    socket.on("joinPost", (postId) => {
      if (socket.data.userId && socket.data.username) {
        // Join post room
        socket.join(`post:${postId}`);

        // Add to active readers
        if (!postReaders.has(postId)) {
          postReaders.set(postId, new Set());
        }
        postReaders.get(postId)!.add(socket.data.userId);

        // Notify others
        socket.broadcast.to(`post:${postId}`).emit("readerJoined", {
          postId,
          userId: socket.data.userId,
          username: socket.data.username,
        });

        // Send current state to joiner
        const activeReaders = Array.from(postReaders.get(postId) || []);
        const viewCount = postViews.get(postId) || 0;
        socket.emit("postViewUpdate", { postId, viewCount, activeReaders });
      }
    });

    // Analytics - Leave post room
    socket.on("leavePost", (postId) => {
      if (socket.data.userId) {
        socket.leave(`post:${postId}`);

        // Remove from active readers
        const readers = postReaders.get(postId);
        if (readers) {
          readers.delete(socket.data.userId);
          if (readers.size === 0) {
            postReaders.delete(postId);
          }
        }

        // Notify others
        socket.broadcast.to(`post:${postId}`).emit("readerLeft", {
          postId,
          userId: socket.data.userId,
        });
      }
    });

    // Analytics - Track post view
    socket.on("trackPostView", (postId) => {
      const currentViews = postViews.get(postId) || 0;
      const newViews = currentViews + 1;
      postViews.set(postId, newViews);

      // Notify all users in the post room
      const activeReaders = Array.from(postReaders.get(postId) || []);
      io.to(`post:${postId}`).emit("postViewUpdate", {
        postId,
        viewCount: newViews,
        activeReaders,
      });
    });

    // Mark notification as read
    socket.on("markNotificationRead", (notificationId) => {
      if (socket.data.userId) {
        // Broadcast to user's other devices
        socket.to(`user:${socket.data.userId}`).emit("notificationRead", notificationId);
      }
    });

    // Handle disconnection
    socket.on("disconnect", () => {
      console.log(`[Socket.io] Client disconnected: ${socket.id}`);

      if (socket.data.userId) {
        const userId = socket.data.userId;
        onlineUsers.delete(userId);

        // Remove from all post rooms
        postReaders.forEach((readers, postId) => {
          if (readers.has(userId)) {
            readers.delete(userId);
            if (readers.size === 0) {
              postReaders.delete(postId);
            }
            // Notify others
            socket.broadcast.to(`post:${postId}`).emit("readerLeft", { postId, userId });
          }
        });

        // Broadcast user offline status
        socket.broadcast.emit("userOffline", { userId });
      }
    });
  });

  console.log("[Socket.io] Server initialized successfully");
  return io;
}

export function getIO(): SocketIOServer<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData> {
  if (!io) {
    throw new Error("Socket.io not initialized. Call initializeSocketIO first.");
  }
  return io;
}

// Helper functions to emit events from API routes
export const socketHelpers = {
  // Emit notification to specific user
  emitNotification: (userId: string, notification: NotificationData) => {
    getIO().to(`user:${userId}`).emit("notification", notification);
  },

  // Emit new post to all connected users
  emitNewPost: (post: any) => {
    getIO().emit("newPost", post);
  },

  // Emit post update
  emitPostUpdated: (post: any) => {
    getIO().emit("postUpdated", post);
  },

  // Emit post deletion
  emitPostDeleted: (postId: string) => {
    getIO().emit("postDeleted", postId);
  },

  // Emit new follow to user
  emitNewFollow: (userId: string, followerId: string, followerName: string) => {
    getIO().to(`user:${userId}`).emit("newFollow", { followerId, followerName });
  },

  // Emit new clap
  emitNewClap: (postId: string, userId: string, username: string, count: number) => {
    getIO().emit("newClap", { postId, userId, username, count });
  },

  // Emit new comment
  emitNewComment: (postId: string, comment: any) => {
    getIO().to(`post:${postId}`).emit("newComment", { postId, comment });
  },

  // Get online user count
  getOnlineUserCount: () => {
    return onlineUsers.size;
  },

  // Get online users
  getOnlineUsers: () => {
    return Array.from(onlineUsers.values()).map(u => ({
      userId: u.userId,
      username: u.username,
    }));
  },

  // Check if user is online
  isUserOnline: (userId: string) => {
    return onlineUsers.has(userId);
  },

  // Get post analytics
  getPostAnalytics: (postId: string) => {
    return {
      viewCount: postViews.get(postId) || 0,
      activeReaders: Array.from(postReaders.get(postId) || []),
      readerCount: (postReaders.get(postId) || new Set()).size,
    };
  },

  // Increment post view count
  incrementPostViews: (postId: string) => {
    const currentViews = postViews.get(postId) || 0;
    postViews.set(postId, currentViews + 1);
    return currentViews + 1;
  },
};
