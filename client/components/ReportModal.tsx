import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Flag, AlertCircle, CheckCircle2 } from "lucide-react";

export type ReportReason =
  | "SPAM"
  | "HARASSMENT"
  | "HATE_SPEECH"
  | "VIOLENCE"
  | "INAPPROPRIATE_CONTENT"
  | "COPYRIGHT"
  | "MISINFORMATION"
  | "OTHER";

export type ReportTarget = "POST" | "COMMENT" | "USER";

interface ReportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  targetType: ReportTarget;
  targetId: string;
  targetTitle?: string; // Post title, comment preview, or username
  onSubmit: (reason: ReportReason, description?: string) => Promise<void>;
}

const reportReasons: { value: ReportReason; label: string; description: string }[] = [
  {
    value: "SPAM",
    label: "Spam",
    description: "Repetitive or unsolicited content",
  },
  {
    value: "HARASSMENT",
    label: "Harassment or Bullying",
    description: "Targeted abuse or intimidation",
  },
  {
    value: "HATE_SPEECH",
    label: "Hate Speech",
    description: "Content that attacks people based on identity",
  },
  {
    value: "VIOLENCE",
    label: "Violence or Threats",
    description: "Content that promotes or threatens violence",
  },
  {
    value: "INAPPROPRIATE_CONTENT",
    label: "Inappropriate Content",
    description: "Sexual, graphic, or disturbing content",
  },
  {
    value: "COPYRIGHT",
    label: "Copyright Violation",
    description: "Unauthorized use of copyrighted material",
  },
  {
    value: "MISINFORMATION",
    label: "Misinformation",
    description: "False or misleading information",
  },
  {
    value: "OTHER",
    label: "Other",
    description: "Something else not listed here",
  },
];

export function ReportModal({
  open,
  onOpenChange,
  targetType,
  targetId,
  targetTitle,
  onSubmit,
}: ReportModalProps) {
  const [selectedReason, setSelectedReason] = useState<ReportReason | null>(null);
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!selectedReason) {
      setError("Please select a reason for reporting");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await onSubmit(selectedReason, description || undefined);
      setIsSuccess(true);

      // Auto-close after showing success
      setTimeout(() => {
        onOpenChange(false);
        // Reset form
        setTimeout(() => {
          setSelectedReason(null);
          setDescription("");
          setIsSuccess(false);
          setError(null);
        }, 300);
      }, 2000);
    } catch (err: any) {
      setError(err.message || "Failed to submit report");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getTargetLabel = () => {
    switch (targetType) {
      case "POST":
        return "this post";
      case "COMMENT":
        return "this comment";
      case "USER":
        return "this user";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[525px]">
        {isSuccess ? (
          <div className="flex flex-col items-center justify-center py-8">
            <CheckCircle2 className="h-16 w-16 text-green-500 mb-4" />
            <DialogTitle className="text-center mb-2">Report Submitted</DialogTitle>
            <DialogDescription className="text-center">
              Thank you for helping keep our community safe. We'll review this report shortly.
            </DialogDescription>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Flag className="h-5 w-5" />
                Report {getTargetLabel()}
              </DialogTitle>
              <DialogDescription>
                {targetTitle && (
                  <span className="block mt-2 font-medium text-foreground">
                    "{targetTitle.length > 60 ? targetTitle.slice(0, 60) + "..." : targetTitle}"
                  </span>
                )}
                Why are you reporting this content? Your report will be reviewed by our moderation
                team.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              {/* Reason Selection */}
              <div className="space-y-3">
                <Label>Reason for report</Label>
                <RadioGroup
                  value={selectedReason || ""}
                  onValueChange={(value) => setSelectedReason(value as ReportReason)}
                >
                  <div className="space-y-2">
                    {reportReasons.map((reason) => (
                      <div
                        key={reason.value}
                        className="flex items-start space-x-3 space-y-0 rounded-md border p-3 hover:bg-accent"
                      >
                        <RadioGroupItem value={reason.value} id={reason.value} />
                        <div className="space-y-1 leading-none flex-1">
                          <Label
                            htmlFor={reason.value}
                            className="font-medium cursor-pointer"
                          >
                            {reason.label}
                          </Label>
                          <p className="text-sm text-muted-foreground">{reason.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </RadioGroup>
              </div>

              {/* Additional Details */}
              <div className="space-y-2">
                <Label htmlFor="description">
                  Additional details <span className="text-muted-foreground">(optional)</span>
                </Label>
                <Textarea
                  id="description"
                  placeholder="Provide any additional context that might help our moderation team..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="min-h-[100px] resize-none"
                  maxLength={500}
                />
                <p className="text-xs text-muted-foreground text-right">
                  {description.length}/500
                </p>
              </div>

              {/* Error Alert */}
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={!selectedReason || isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Flag className="mr-2 h-4 w-4" />
                    Submit Report
                  </>
                )}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
