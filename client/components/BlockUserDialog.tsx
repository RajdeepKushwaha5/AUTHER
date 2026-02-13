import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, ShieldBan, ShieldCheck, AlertCircle } from "lucide-react";

interface BlockUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  username: string;
  displayName?: string;
  isBlocked: boolean;
  onBlock: () => Promise<void>;
}

export function BlockUserDialog({
  open,
  onOpenChange,
  username,
  displayName,
  isBlocked,
  onBlock,
}: BlockUserDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    setIsLoading(true);
    setError(null);

    try {
      await onBlock();
      onOpenChange(false);
    } catch (err: any) {
      setError(err.message || `Failed to ${isBlocked ? "unblock" : "block"} user`);
    } finally {
      setIsLoading(false);
    }
  };

  const displayedName = displayName || username;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            {isBlocked ? (
              <>
                <ShieldCheck className="h-5 w-5 text-green-500" />
                Unblock @{username}?
              </>
            ) : (
              <>
                <ShieldBan className="h-5 w-5 text-destructive" />
                Block @{username}?
              </>
            )}
          </AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-3 pt-2">
              {isBlocked ? (
                <>
                  <p>
                    If you unblock <strong>{displayedName}</strong>, they will be able to:
                  </p>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    <li>Follow you and see your posts</li>
                    <li>Comment on your content</li>
                    <li>Send you messages (if enabled)</li>
                    <li>See your profile and activity</li>
                  </ul>
                </>
              ) : (
                <>
                  <p>
                    If you block <strong>{displayedName}</strong>, they will no longer be able to:
                  </p>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    <li>Follow you or see your posts</li>
                    <li>Comment on your content</li>
                    <li>Send you messages</li>
                    <li>Mention you in posts or comments</li>
                  </ul>
                  <p className="text-sm text-muted-foreground mt-3">
                    <strong>Note:</strong> They will not be notified that you blocked them, but they
                    may realize it when they can't interact with your content.
                  </p>
                </>
              )}

              {error && (
                <Alert variant="destructive" className="mt-3">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading}>Cancel</AlertDialogCancel>
          <Button
            variant={isBlocked ? "default" : "destructive"}
            onClick={handleConfirm}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {isBlocked ? "Unblocking..." : "Blocking..."}
              </>
            ) : isBlocked ? (
              <>
                <ShieldCheck className="mr-2 h-4 w-4" />
                Unblock User
              </>
            ) : (
              <>
                <ShieldBan className="mr-2 h-4 w-4" />
                Block User
              </>
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/**
 * Compact button to trigger block dialog
 */
interface BlockButtonProps {
  username: string;
  displayName?: string;
  isBlocked: boolean;
  onBlock: () => Promise<void>;
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "sm" | "lg" | "icon";
  className?: string;
}

export function BlockButton({
  username,
  displayName,
  isBlocked,
  onBlock,
  variant = "ghost",
  size = "sm",
  className,
}: BlockButtonProps) {
  const [showDialog, setShowDialog] = useState(false);

  return (
    <>
      <Button
        variant={variant}
        size={size}
        onClick={() => setShowDialog(true)}
        className={className}
      >
        {isBlocked ? (
          <>
            <ShieldCheck className="mr-2 h-4 w-4" />
            Unblock
          </>
        ) : (
          <>
            <ShieldBan className="mr-2 h-4 w-4" />
            Block
          </>
        )}
      </Button>

      <BlockUserDialog
        open={showDialog}
        onOpenChange={setShowDialog}
        username={username}
        displayName={displayName}
        isBlocked={isBlocked}
        onBlock={onBlock}
      />
    </>
  );
}
