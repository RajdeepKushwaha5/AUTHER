import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  RadioGroup,
  RadioGroupItem,
} from "@/components/ui/radio-group";
import { CheckCircle2, AlertCircle } from "lucide-react";

interface PublishModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPublish: (options: PublishOptions) => void;
  isLoading?: boolean;
  title?: string;
  tags?: string[];
  coverImage?: string | null;
  genre?: string;
  series?: string;
}

interface PublishOptions {
  title: string;
  tags: string[];
  coverImage?: string | null;
  genre?: string;
  series?: string;
  pricing: "free" | "paid" | "drop";
  mintAsNFT: boolean;
  royalties?: number;
}

export function PublishModal({
  isOpen,
  onClose,
  onPublish,
  isLoading = false,
  title: initialTitle = "",
  tags: initialTags = [],
  coverImage: initialCoverImage = null,
  genre: initialGenre = "",
  series: initialSeries = "",
}: PublishModalProps) {
  const [pricing, setPricing] = useState<"free" | "paid" | "drop">("free");
  const [mintNFT, setMintNFT] = useState(false);
  const [royalties, setRoyalties] = useState(10);
  const [title, setTitle] = useState(initialTitle);
  const [error, setError] = useState("");

  const handlePublish = () => {
    // Validation
    if (!title || title.trim() === "" || title === "Untitled Story") {
      setError("Please enter a title for your story");
      return;
    }
    
    if (initialTags.length === 0) {
      setError("Please add at least one tag to help readers discover your story");
      return;
    }

    setError("");
    onPublish({
      title,
      tags: initialTags,
      coverImage: initialCoverImage,
      genre: initialGenre || undefined,
      series: initialSeries || undefined,
      pricing,
      mintAsNFT: mintNFT,
      royalties: mintNFT ? royalties : undefined,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-h3">Publish Your Story</DialogTitle>
          <DialogDescription>
            Configure publication settings and distribution options
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Story Summary */}
          {(initialCoverImage || initialTags.length > 0 || initialGenre || initialSeries) && (
            <div className="p-4 rounded-lg border border-border bg-secondary/30">
              <h3 className="text-sm font-semibold mb-3">Story Details</h3>
              <div className="space-y-2 text-sm">
                {initialCoverImage && (
                  <div>
                    <span className="text-muted-foreground">Cover: </span>
                    <span className="text-green-600">✓ Uploaded</span>
                  </div>
                )}
                {initialTags.length > 0 && (
                  <div>
                    <span className="text-muted-foreground">Tags: </span>
                    <span>{initialTags.join(", ")}</span>
                  </div>
                )}
                {initialGenre && (
                  <div>
                    <span className="text-muted-foreground">Genre: </span>
                    <span className="capitalize">{initialGenre}</span>
                  </div>
                )}
                {initialSeries && (
                  <div>
                    <span className="text-muted-foreground">Series: </span>
                    <span>{initialSeries}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Story Title */}
          <div>
            <label className="text-sm font-semibold text-foreground mb-2 block">
              Story Title
            </label>
            <Input
              placeholder="Enter story title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full"
            />
          </div>

          {/* Pricing Model */}
          <div>
            <label className="text-sm font-semibold text-foreground mb-4 block">
              Distribution Model
            </label>
            <RadioGroup value={pricing} onValueChange={(v: any) => setPricing(v)}>
              <div className="space-y-3">
                <div className="flex items-center space-x-3 p-3 border border-border rounded-lg hover:bg-secondary cursor-pointer">
                  <RadioGroupItem value="free" id="free" />
                  <label htmlFor="free" className="flex-1 cursor-pointer">
                    <p className="font-medium text-foreground">Free</p>
                    <p className="text-sm text-muted-foreground">
                      Open to all readers
                    </p>
                  </label>
                </div>

                <div className="flex items-center space-x-3 p-3 border border-border rounded-lg hover:bg-secondary cursor-pointer">
                  <RadioGroupItem value="paid" id="paid" />
                  <label htmlFor="paid" className="flex-1 cursor-pointer">
                    <p className="font-medium text-foreground">Premium</p>
                    <p className="text-sm text-muted-foreground">
                      Subscribers only (coming soon)
                    </p>
                  </label>
                </div>

                <div className="flex items-center space-x-3 p-3 border border-border rounded-lg hover:bg-secondary cursor-pointer">
                  <RadioGroupItem value="drop" id="drop" />
                  <label htmlFor="drop" className="flex-1 cursor-pointer">
                    <p className="font-medium text-foreground">Limited Drop</p>
                    <p className="text-sm text-muted-foreground">
                      NFT mint (requires wallet)
                    </p>
                  </label>
                </div>
              </div>
            </RadioGroup>
          </div>

          {/* NFT Mint Option */}
          <div className="p-4 rounded-lg border border-border bg-accent/5">
            <div className="flex items-start gap-3 mb-4">
              <input
                type="checkbox"
                id="mintNFT"
                checked={mintNFT}
                onChange={(e) => setMintNFT(e.target.checked)}
                className="mt-1"
              />
              <label htmlFor="mintNFT" className="flex-1 cursor-pointer">
                <p className="font-medium text-foreground">Mint as NFT</p>
                <p className="text-sm text-muted-foreground">
                  Create a collectible version with blockchain verification
                </p>
              </label>
            </div>

            {mintNFT && (
              <div className="ml-7 space-y-3 p-3 bg-background rounded-lg border border-border">
                <div>
                  <label className="text-sm font-medium text-foreground block mb-2">
                    Royalty Percentage (%)
                  </label>
                  <Input
                    type="number"
                    min="0"
                    max="50"
                    value={royalties}
                    onChange={(e) => setRoyalties(Number(e.target.value))}
                    className="w-24"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Earn {royalties}% on secondary sales
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Warnings & Info */}
          <div className="p-3 rounded-lg border border-border/50 bg-secondary/30 flex gap-3">
            <AlertCircle className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
            <div className="text-sm text-muted-foreground">
              <p className="font-medium mb-1">Before you publish:</p>
              <ul className="space-y-1 text-xs">
                <li className={initialCoverImage ? "text-green-600 line-through" : ""}>
                  {initialCoverImage ? "✓" : "○"} Add a cover image for better visibility
                </li>
                <li className={initialTags.length > 0 ? "text-green-600 line-through" : ""}>
                  {initialTags.length > 0 ? "✓" : "○"} Choose appropriate tags for discoverability
                </li>
                <li className={title && title !== "Untitled Story" ? "text-green-600 line-through" : ""}>
                  {title && title !== "Untitled Story" ? "✓" : "○"} Give your story a compelling title
                </li>
              </ul>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3 rounded-lg border border-red-200/50 bg-red-50/50 dark:bg-red-950/20 flex gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-red-700 dark:text-red-400">
                {error}
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Save Draft
          </Button>
          <Button
            onClick={handlePublish}
            disabled={isLoading}
            className="bg-gradient-to-r from-[#C03A2E] via-[#A0321F] to-[#8B2A18] hover:from-[#D04638] hover:via-[#C03A2E] hover:to-[#A0321F] text-white font-bold shadow-lg hover:shadow-xl transition-all"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Publishing...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
                Publish Now
              </span>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
