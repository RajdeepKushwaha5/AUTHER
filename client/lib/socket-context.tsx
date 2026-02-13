import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import { useAuth, useUser } from "@clerk/clerk-react";

// Match the server-side event types
interface ServerToClientEvents {
  notification: (notification: {
    id: string;
    type: string;
    message: string;
    actorId: string;
    actorName: string;
    actorAvatar?: string;
    postId?: string;
    postTitle?: string;
    createdAt: Date;
  }) => void;
  newPost: (post: {
    id: string;
    title: string;
    authorId: string;
    authorUsername: string;
    authorAvatar?: string;
    createdAt: Date;
  }) => void;
  postUpdated: (post: { id: string; updatedAt: Date }) => void;
  postDeleted: (postId: string) => void;
  userOnline: (data: { userId: string; username: string }) => void;
  userOffline: (data: { userId: string }) => void;
  onlineUsers: (users: Array<{ userId: string; username: string }>) => void;
  userTyping: (data: { userId: string; username: string; postId: string }) => void;
  userStoppedTyping: (data: { userId: string; postId: string }) => void;
  postViewUpdate: (data: { postId: string; viewCount: number; activeReaders: string[] }) => void;
  readerJoined: (data: { postId: string; userId: string; username: string }) => void;
  readerLeft: (data: { postId: string; userId: string }) => void;
}

interface ClientToServerEvents {
  authenticate: (data: { userId: string; username: string }) => void;
  getOnlineUsers: () => void;
  startTyping: (data: { postId: string }) => void;
  stopTyping: (data: { postId: string }) => void;
  joinPost: (postId: string) => void;
  leavePost: (postId: string) => void;
  trackPostView: (postId: string) => void;
}

type SocketType = Socket<ServerToClientEvents, ClientToServerEvents>;

interface SocketContextType {
  socket: SocketType | null;
  isConnected: boolean;
  onlineUsers: Array<{ userId: string; username: string }>;
  // Helper methods
  emitTyping: (postId: string) => void;
  emitStopTyping: (postId: string) => void;
  requestOnlineUsers: () => void;
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  isConnected: false,
  onlineUsers: [],
  emitTyping: () => {},
  emitStopTyping: () => {},
  requestOnlineUsers: () => {},
});

export const useSocket = () => useContext(SocketContext);

interface SocketProviderProps {
  children: React.ReactNode;
}

export function SocketProvider({ children }: SocketProviderProps) {
  const { getToken, isSignedIn, userId } = useAuth();
  const { user } = useUser();
  const [socket, setSocket] = useState<SocketType | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<Array<{ userId: string; username: string }>>([]);

  useEffect(() => {
    // Only connect if user is signed in
    if (!isSignedIn) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
        setIsConnected(false);
      }
      return;
    }

    // Create socket connection
    const newSocket = io(window.location.origin, {
      autoConnect: false,
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
    }) as SocketType;

    // Connection event handlers
    newSocket.on("connect", async () => {
      setIsConnected(true);

      // Authenticate with Clerk user info
      try {
        if (userId && user) {
          const username = user.username || user.firstName || 'Anonymous';
          newSocket.emit("authenticate", { userId, username });
        }
      } catch (error) {
        console.error("[Socket.io] Authentication error:", error);
      }
    });

    newSocket.on("disconnect", (reason) => {
      setIsConnected(false);
    });

    newSocket.on("connect_error", (error) => {
      console.error("[Socket.io] Connection error:", error);
      setIsConnected(false);
    });

    // Listen for online users updates
    newSocket.on("onlineUsers", (users) => {
      setOnlineUsers(users);
    });

    newSocket.on("userOnline", (data) => {
      setOnlineUsers((prev) => {
        if (!prev.find(u => u.userId === data.userId)) {
          return [...prev, data];
        }
        return prev;
      });
    });

    newSocket.on("userOffline", (data) => {
      setOnlineUsers((prev) => prev.filter((u) => u.userId !== data.userId));
    });

    // Connect the socket
    newSocket.connect();

    setSocket(newSocket);

    // Cleanup on unmount
    return () => {
      newSocket.disconnect();
    };
  }, [isSignedIn, getToken, userId, user]);

  // Helper methods
  const emitTyping = useCallback(
    (postId: string) => {
      if (socket?.connected) {
        socket.emit("startTyping", { postId });
      }
    },
    [socket]
  );

  const emitStopTyping = useCallback(
    (postId: string) => {
      if (socket?.connected) {
        socket.emit("stopTyping", { postId });
      }
    },
    [socket]
  );

  const requestOnlineUsers = useCallback(() => {
    if (socket?.connected) {
      socket.emit("getOnlineUsers");
    }
  }, [socket]);

  const value: SocketContextType = {
    socket,
    isConnected,
    onlineUsers,
    emitTyping,
    emitStopTyping,
    requestOnlineUsers,
  };

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}

// Custom hook for listening to notifications
export function useSocketNotifications(
  callback: (notification: Parameters<ServerToClientEvents["notification"]>[0]) => void
) {
  const { socket } = useSocket();

  useEffect(() => {
    if (!socket) return;

    socket.on("notification", callback);

    return () => {
      socket.off("notification", callback);
    };
  }, [socket, callback]);
}

// Custom hook for listening to new posts
export function useSocketNewPosts(
  callback: (post: Parameters<ServerToClientEvents["newPost"]>[0]) => void
) {
  const { socket } = useSocket();

  useEffect(() => {
    if (!socket) return;

    socket.on("newPost", callback);

    return () => {
      socket.off("newPost", callback);
    };
  }, [socket, callback]);
}

// Custom hook for checking if a user is online
export function useUserOnlineStatus(userId: string | undefined): boolean {
  const { onlineUsers } = useSocket();

  if (!userId) return false;
  return onlineUsers.some(u => u.userId === userId);
}

// Custom hook for typing indicators
export function useTypingIndicators(postId: string) {
  const { socket, emitTyping, emitStopTyping } = useSocket();
  const [typingUsers, setTypingUsers] = useState<Map<string, { userId: string; username: string }>>(new Map());

  useEffect(() => {
    if (!socket) return;

    const handleUserTyping = (data: { userId: string; username: string; postId: string }) => {
      if (data.postId === postId) {
        setTypingUsers((prev) => {
          const updated = new Map(prev);
          updated.set(data.userId, { userId: data.userId, username: data.username });
          return updated;
        });
      }
    };

    const handleUserStoppedTyping = (data: { userId: string; postId: string }) => {
      if (data.postId === postId) {
        setTypingUsers((prev) => {
          const updated = new Map(prev);
          updated.delete(data.userId);
          return updated;
        });
      }
    };

    socket.on("userTyping", handleUserTyping);
    socket.on("userStoppedTyping", handleUserStoppedTyping);

    return () => {
      socket.off("userTyping", handleUserTyping);
      socket.off("userStoppedTyping", handleUserStoppedTyping);
    };
  }, [socket, postId]);

  return {
    typingUsers: Array.from(typingUsers.values()),
    startTyping: () => emitTyping(postId),
    stopTyping: () => emitStopTyping(postId),
  };
}

// Custom hook for presence with analytics
export function usePresenceTracking(postId?: string) {
  const { socket } = useSocket();
  const [viewCount, setViewCount] = useState(0);
  const [activeReaders, setActiveReaders] = useState<string[]>([]);

  useEffect(() => {
    if (!socket || !postId) return;

    // Join post room for presence tracking
    socket.emit("joinPost", postId);
    
    // Track view
    socket.emit("trackPostView", postId);

    // Listen for view count updates
    const handleViewUpdate = (data: { postId: string; viewCount: number; activeReaders: string[] }) => {
      if (data.postId === postId) {
        setViewCount(data.viewCount);
        setActiveReaders(data.activeReaders);
      }
    };

    const handleReaderJoined = (data: { postId: string; userId: string; username: string }) => {
      if (data.postId === postId) {
        setActiveReaders((prev) => {
          if (!prev.includes(data.userId)) {
            return [...prev, data.userId];
          }
          return prev;
        });
      }
    };

    const handleReaderLeft = (data: { postId: string; userId: string }) => {
      if (data.postId === postId) {
        setActiveReaders((prev) => prev.filter((id) => id !== data.userId));
      }
    };

    socket.on("postViewUpdate", handleViewUpdate);
    socket.on("readerJoined", handleReaderJoined);
    socket.on("readerLeft", handleReaderLeft);

    return () => {
      socket.off("postViewUpdate", handleViewUpdate);
      socket.off("readerJoined", handleReaderJoined);
      socket.off("readerLeft", handleReaderLeft);
      socket.emit("leavePost", postId);
    };
  }, [socket, postId]);

  return {
    viewCount,
    activeReaders,
    isBeingRead: activeReaders.length > 0,
  };
}
