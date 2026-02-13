import { useState, useRef, useEffect } from "react";
import { useTypingIndicators } from "@/lib/socket-context";
import { Button } from "@/components/ui/button";
import { TypingIndicator } from "@/components/TypingIndicator";
import { Send } from "lucide-react";
import { cn } from "@/lib/utils";

interface CommentBoxProps {
  postId: string;
  onSubmit: (content: string) => Promise<void>;
  placeholder?: string;
  className?: string;
}

export function CommentBox({ 
  postId, 
  onSubmit, 
  placeholder = "Write a comment...",
  className = ""
}: CommentBoxProps) {
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { startTyping, stopTyping } = useTypingIndicators(postId);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isTypingRef = useRef(false);

  const handleTyping = () => {
    // Start typing indicator
    if (!isTypingRef.current) {
      startTyping();
      isTypingRef.current = true;
    }

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout to stop typing after 2 seconds of inactivity
    typingTimeoutRef.current = setTimeout(() => {
      stopTyping();
      isTypingRef.current = false;
    }, 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!content.trim() || isSubmitting) return;

    // Stop typing indicator
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    stopTyping();
    isTypingRef.current = false;

    setIsSubmitting(true);
    try {
      await onSubmit(content.trim());
      setContent("");
    } catch (error) {
      console.error("Failed to submit comment:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      if (isTypingRef.current) {
        stopTyping();
      }
    };
  }, [stopTyping]);

  return (
    <div className={cn("space-y-3", className)}>
      <TypingIndicator postId={postId} />
      
      <form onSubmit={handleSubmit} className="flex gap-3">
        <input
          type="text"
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
            handleTyping();
          }}
          onBlur={() => {
            if (typingTimeoutRef.current) {
              clearTimeout(typingTimeoutRef.current);
            }
            stopTyping();
            isTypingRef.current = false;
          }}
          placeholder={placeholder}
          className="flex-1 px-4 py-2 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-accent"
          disabled={isSubmitting}
        />
        <Button
          type="submit"
          disabled={!content.trim() || isSubmitting}
          className="px-4"
        >
          {isSubmitting ? (
            <span className="animate-spin">⏳</span>
          ) : (
            <Send className="w-4 h-4" />
          )}
        </Button>
      </form>
    </div>
  );
}
