import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MessageCircle, MoreVertical, Reply, Trash2, Flag, Loader2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";

interface Comment {
  id: string;
  content: string;
  createdAt: Date | string;
  author: {
    id: string;
    username: string;
    name?: string | null;
    avatar?: string | null;
  };
  replies?: Comment[];
  parentId?: string | null;
}

interface ThreadedCommentsProps {
  comments: Comment[];
  currentUserId?: string;
  onReply: (content: string, parentId?: string) => Promise<void>;
  onDelete?: (commentId: string) => Promise<void>;
  onReport?: (commentId: string) => void;
  maxDepth?: number;
  className?: string;
}

export function ThreadedComments({
  comments,
  currentUserId,
  onReply,
  onDelete,
  onReport,
  maxDepth = 5,
  className,
}: ThreadedCommentsProps) {
  return (
    <div className={cn("space-y-4", className)}>
      {comments.map((comment) => (
        <CommentThread
          key={comment.id}
          comment={comment}
          currentUserId={currentUserId}
          onReply={onReply}
          onDelete={onDelete}
          onReport={onReport}
          depth={0}
          maxDepth={maxDepth}
        />
      ))}
    </div>
  );
}

interface CommentThreadProps {
  comment: Comment;
  currentUserId?: string;
  onReply: (content: string, parentId?: string) => Promise<void>;
  onDelete?: (commentId: string) => Promise<void>;
  onReport?: (commentId: string) => void;
  depth: number;
  maxDepth: number;
}

function CommentThread({
  comment,
  currentUserId,
  onReply,
  onDelete,
  onReport,
  depth,
  maxDepth,
}: CommentThreadProps) {
  const [showReplyBox, setShowReplyBox] = useState(false);
  const [replyContent, setReplyContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isOwnComment = currentUserId === comment.author.id;
  const canReply = depth < maxDepth;

  const handleSubmitReply = async () => {
    if (!replyContent.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await onReply(replyContent, comment.id);
      setReplyContent("");
      setShowReplyBox(false);
    } catch (error) {
      console.error("Error submitting reply:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!onDelete || isDeleting) return;

    if (!confirm("Are you sure you want to delete this comment?")) return;

    setIsDeleting(true);
    try {
      await onDelete(comment.id);
    } catch (error) {
      console.error("Error deleting comment:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  const formattedDate =
    typeof comment.createdAt === "string"
      ? formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })
      : formatDistanceToNow(comment.createdAt, { addSuffix: true });

  return (
    <div className={cn("flex gap-3", depth > 0 && "ml-8 mt-4")}>
      {/* Avatar */}
      <Avatar className="h-8 w-8 flex-shrink-0">
        <AvatarImage src={comment.author.avatar || undefined} />
        <AvatarFallback>{comment.author.username[0].toUpperCase()}</AvatarFallback>
      </Avatar>

      {/* Comment Content */}
      <div className="flex-1 space-y-2">
        {/* Header */}
        <div className="flex items-center gap-2">
          <span className="font-medium text-sm">
            {comment.author.name || comment.author.username}
          </span>
          <span className="text-xs text-muted-foreground">@{comment.author.username}</span>
          <span className="text-xs text-muted-foreground">·</span>
          <span className="text-xs text-muted-foreground">{formattedDate}</span>

          {/* Actions Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="ml-auto h-6 w-6">
                <MoreVertical className="h-3.5 w-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {isOwnComment && onDelete && (
                <DropdownMenuItem onClick={handleDelete} disabled={isDeleting}>
                  {isDeleting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </>
                  )}
                </DropdownMenuItem>
              )}
              {!isOwnComment && onReport && (
                <DropdownMenuItem onClick={() => onReport(comment.id)}>
                  <Flag className="mr-2 h-4 w-4" />
                  Report
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Comment Text */}
        <p className="text-sm leading-relaxed whitespace-pre-wrap">{comment.content}</p>

        {/* Actions */}
        <div className="flex items-center gap-4">
          {canReply && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowReplyBox(!showReplyBox)}
              className="h-7 text-xs text-muted-foreground hover:text-foreground"
            >
              <Reply className="mr-1.5 h-3.5 w-3.5" />
              Reply
            </Button>
          )}

          {comment.replies && comment.replies.length > 0 && (
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <MessageCircle className="h-3.5 w-3.5" />
              {comment.replies.length} {comment.replies.length === 1 ? "reply" : "replies"}
            </span>
          )}
        </div>

        {/* Reply Box */}
        {showReplyBox && (
          <div className="space-y-2 pt-2">
            <Textarea
              placeholder="Write a reply..."
              value={replyContent}
              onChange={(e) => setReplyContent(e.target.value)}
              className="min-h-[80px] resize-none"
            />
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={handleSubmitReply}
                disabled={!replyContent.trim() || isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Posting...
                  </>
                ) : (
                  "Post Reply"
                )}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setShowReplyBox(false);
                  setReplyContent("");
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}

        {/* Nested Replies */}
        {comment.replies && comment.replies.length > 0 && (
          <div className="space-y-4 mt-4">
            {comment.replies.map((reply) => (
              <CommentThread
                key={reply.id}
                comment={reply}
                currentUserId={currentUserId}
                onReply={onReply}
                onDelete={onDelete}
                onReport={onReport}
                depth={depth + 1}
                maxDepth={maxDepth}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
