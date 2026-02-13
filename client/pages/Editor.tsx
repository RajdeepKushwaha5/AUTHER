import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { EditorToolbar } from "@/components/editor/EditorToolbar";
import AIPanelComponent from "@/components/editor/AIPanelComponent";
import { PublishModal } from "@/components/editor/PublishModal";
import { useCreatePost } from "@/hooks/use-posts";
import { useToast } from "@/hooks/use-toast";
import { LoadingDots } from "@/components/ui/loading";
import { ErrorToast, SuccessToast } from "@/components/ui/error";
import { Upload, X, ChevronDown, ArrowLeft, Home, CheckCircle } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function Editor() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const createPost = useCreatePost();
  
  const [title, setTitle] = useState("Untitled Story");
  const [content, setContent] = useState(
    "Start writing your story here. Add your thoughts, ideas, and creativity...\n\nYour words matter."
  );
  const [tags, setTags] = useState<string[]>(["writing", "storytelling"]);
  const [tagInput, setTagInput] = useState("");
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [genre, setGenre] = useState("");
  const [series, setSeries] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [showAIPanel, setShowAIPanel] = useState(false);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [readTime, setReadTime] = useState(0);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [aiPanelWidth, setAIPanelWidth] = useState(400);
  const [editorMode, setEditorMode] = useState<"write" | "preview">("write");
  
  // Ref for textarea to handle formatting
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  // Ref to track draft ID for autosave
  const draftIdRef = useRef<string | null>(null);
  const autosaveAbortRef = useRef<AbortController | null>(null);

  // Handle formatting
  const handleFormat = (format: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end);
    const beforeText = content.substring(0, start);
    const afterText = content.substring(end);

    let newText = "";
    let newCursorPos = start;

    switch (format) {
      case "bold":
        newText = beforeText + `**${selectedText || "bold text"}**` + afterText;
        newCursorPos = selectedText ? end + 4 : start + 2;
        break;
      case "italic":
        newText = beforeText + `*${selectedText || "italic text"}*` + afterText;
        newCursorPos = selectedText ? end + 2 : start + 1;
        break;
      case "underline":
        newText = beforeText + `<u>${selectedText || "underlined text"}</u>` + afterText;
        newCursorPos = selectedText ? end + 7 : start + 3;
        break;
      case "h2":
        newText = beforeText + `\n## ${selectedText || "Heading 2"}\n` + afterText;
        newCursorPos = selectedText ? end + 4 : start + 3;
        break;
      case "h3":
        newText = beforeText + `\n### ${selectedText || "Heading 3"}\n` + afterText;
        newCursorPos = selectedText ? end + 5 : start + 4;
        break;
      case "ul":
        newText = beforeText + `\n- ${selectedText || "List item"}\n` + afterText;
        newCursorPos = selectedText ? end + 3 : start + 2;
        break;
      case "ol":
        newText = beforeText + `\n1. ${selectedText || "List item"}\n` + afterText;
        newCursorPos = selectedText ? end + 4 : start + 3;
        break;
      case "quote":
        newText = beforeText + `\n> ${selectedText || "Quote"}\n` + afterText;
        newCursorPos = selectedText ? end + 3 : start + 2;
        break;
      case "code":
        newText = beforeText + `\`${selectedText || "code"}\`` + afterText;
        newCursorPos = selectedText ? end + 2 : start + 1;
        break;
      case "link":
        newText = beforeText + `[${selectedText || "link text"}](url)` + afterText;
        newCursorPos = selectedText ? end + 3 : start + 1;
        break;
      default:
        return;
    }

    setContent(newText);
    
    // Restore cursor position
    setTimeout(() => {
      if (textarea) {
        textarea.focus();
        textarea.setSelectionRange(newCursorPos, newCursorPos);
      }
    }, 0);
  };

  // Calculate read time
  useEffect(() => {
    const words = content.split(/\s+/).length;
    const minutes = Math.ceil(words / 200);
    setReadTime(minutes);
  }, [content]);

  // Track unsaved changes
  useEffect(() => {
    setHasUnsavedChanges(true);
  }, [title, content, tags]);

  // Autosave every 3 seconds (real API call)
  useEffect(() => {
    if (!content || content === "Start writing your story here. Add your thoughts, ideas, and creativity...\n\nYour words matter.") {
      return; // Don't autosave default/empty content
    }

    const timer = setTimeout(async () => {
      if (!hasUnsavedChanges) return;
      
      setIsSaving(true);
      try {
        if (draftIdRef.current) {
          // Update existing draft
          await apiClient.patch(`/api/posts/${draftIdRef.current}`, {
            title,
            content,
            tags,
            coverImage,
            status: "DRAFT",
          });
        } else {
          // Create new draft
          const { data } = await apiClient.post("/api/posts", {
            title,
            content,
            tags,
            coverImage,
            status: "DRAFT",
          });
          draftIdRef.current = data.id;
        }
        setLastSaved(new Date());
        setHasUnsavedChanges(false);
      } catch (error) {
        console.error("Autosave failed:", error);
      } finally {
        setIsSaving(false);
      }
    }, 3000);

    return () => clearTimeout(timer);
  }, [content, title, tags, coverImage, hasUnsavedChanges]);

  const addTag = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && tagInput.trim()) {
      if (!tags.includes(tagInput.trim())) {
        setTags([...tags, tagInput.trim()]);
      }
      setTagInput("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Create a preview URL
      const reader = new FileReader();
      reader.onloadend = () => {
        setCoverImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePublish = async (options: any) => {
    try {
      // Generate excerpt from content (first 200 chars)
      const excerpt = content.substring(0, 200) + (content.length > 200 ? "..." : "");

      await createPost.mutateAsync({
        title: options.title || title,
        content,
        excerpt,
        coverImage: options.coverImage,
        tags: options.tags,
        status: "PUBLISHED",
      });

      toast({
        title: "Story Published! 🎉",
        description: "Your story is now live and visible to readers.",
      });

      // Navigate to the published post after a short delay
      setTimeout(() => {
        navigate("/");
      }, 1500);
    } catch (error) {
      toast({
        title: "Publishing Failed",
        description: "There was an error publishing your story. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <EditorToolbar
          onSave={() => {
            setIsSaving(true);
            setTimeout(() => {
              setLastSaved(new Date());
              setIsSaving(false);
              setHasUnsavedChanges(false);
            }, 500);
          }}
          onAIAssist={() => setShowAIPanel(!showAIPanel)}
          onFormat={handleFormat}
          isSaving={isSaving}
          hasUnsavedChanges={hasUnsavedChanges}
        />

        {/* Editor Area */}
        <div className="flex-1 overflow-auto">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 md:px-8 py-6 md:py-12">
            {/* Title Input */}
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Story Title"
              className="w-full mb-2 text-2xl sm:text-3xl md:text-h1 font-serif font-bold text-foreground bg-transparent focus:outline-none resize-none placeholder:text-muted-foreground"
            />

            {/* Meta Info Row */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 sm:mb-8 pb-4 sm:pb-6 border-b border-border gap-3 sm:gap-0">
              <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs sm:text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {readTime} min read
                </span>
                <span className="hidden sm:inline">•</span>
                <span className="flex items-center gap-1">
                  <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  {content.split(/\s+/).length} words
                </span>
                <span className="hidden sm:inline">•</span>
                <span className="flex items-center gap-1">
                  {lastSaved ? (
                    <>
                      <svg className="w-3 h-3 sm:w-4 sm:h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="hidden sm:inline">Saved {lastSaved.toLocaleTimeString()}</span>
                      <span className="sm:hidden">Saved</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                      Unsaved
                    </>
                  )}
                </span>
              </div>
              <div className="flex gap-2">
                {isSaving && (
                  <Badge variant="secondary" className="flex items-center gap-1.5 text-xs">
                    <LoadingDots />
                    <span>Saving...</span>
                  </Badge>
                )}
                {!isSaving && lastSaved && (
                  <Badge variant="outline" className="text-green-600 border-green-600 text-xs">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    <span className="hidden sm:inline">All changes saved</span>
                    <span className="sm:hidden">Saved</span>
                  </Badge>
                )}
              </div>
            </div>

            {/* Write/Preview Toggle */}
            <div className="mb-6 border-b border-border overflow-x-auto">
              <div className="flex gap-0 min-w-max">
                <button
                  onClick={() => setEditorMode("write")}
                  className={`px-4 sm:px-6 py-3 font-medium transition-all text-sm sm:text-base ${
                    editorMode === "write"
                      ? "text-foreground border-b-2 border-accent"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Write
                </button>
                <button
                  onClick={() => setEditorMode("preview")}
                  className={`px-4 sm:px-6 py-3 font-medium transition-all text-sm sm:text-base ${
                    editorMode === "preview"
                      ? "text-foreground border-b-2 border-accent"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Preview
                </button>
              </div>
            </div>

            {/* Content Editor/Preview */}
            {editorMode === "write" ? (
              <textarea
                ref={textareaRef}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Start writing your story... Let your creativity flow."
                className="w-full min-h-[400px] sm:min-h-[500px] mb-6 sm:mb-8 text-base sm:text-body text-foreground bg-transparent focus:outline-none resize-none placeholder:text-muted-foreground leading-relaxed font-serif"
              />
            ) : (
              <div className="w-full min-h-[400px] sm:min-h-[500px] mb-6 sm:mb-8 prose prose-sm sm:prose-lg dark:prose-invert max-w-none">
                <ReactMarkdown 
                  remarkPlugins={[remarkGfm]}
                  components={{
                    // Support HTML elements like <u> for underline
                    u: ({node, ...props}) => <u className="underline decoration-accent decoration-2" {...props} />
                  }}
                >
                  {content}
                </ReactMarkdown>
              </div>
            )}

            {/* Metadata Section */}
            <div className="space-y-4 sm:space-y-6 p-4 sm:p-6 bg-secondary rounded-xl border border-border">
              <div>
                <label className="text-xs sm:text-sm font-semibold text-foreground mb-2 sm:mb-3 block">
                  Tags
                </label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {tags.map((tag) => (
                    <Badge
                      key={tag}
                      variant="outline"
                      className="flex items-center gap-2 pl-2 sm:pl-3 pr-1 sm:pr-2 py-1 text-xs sm:text-sm"
                    >
                      {tag}
                      <button
                        onClick={() => removeTag(tag)}
                        className="hover:text-accent ml-1"
                        title={`Remove ${tag} tag`}
                        aria-label={`Remove ${tag} tag`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
                <Input
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={addTag}
                  placeholder="Add tag and press Enter..."
                  className="text-xs sm:text-sm"
                />
              </div>

              {/* Cover Image */}
              <div>
                <label className="text-xs sm:text-sm font-semibold text-foreground mb-2 sm:mb-3 block">
                  Cover Image
                </label>
                {coverImage ? (
                  <div className="relative group">
                    <img
                      src={coverImage}
                      alt="Cover preview"
                      className="w-full h-36 sm:h-48 object-cover rounded-lg"
                    />
                    <button
                      onClick={() => setCoverImage(null)}
                      className="absolute top-2 right-2 p-1.5 sm:p-2 bg-destructive text-destructive-foreground rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Remove cover image"
                      aria-label="Remove cover image"
                    >
                      <X className="w-3 h-3 sm:w-4 sm:h-4" />
                    </button>
                  </div>
                ) : (
                  <label className="border-2 border-dashed border-border rounded-lg p-4 sm:p-6 hover:border-accent hover:bg-accent/5 transition-colors cursor-pointer text-center block">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <Upload className="w-5 h-5 sm:w-6 sm:h-6 text-muted-foreground mx-auto mb-2" />
                    <p className="text-xs sm:text-sm text-muted-foreground">
                      <span className="hidden sm:inline">Drag and drop or </span>Click to upload
                    </p>
                  </label>
                )}
              </div>

              {/* Genre & Series (Optional) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs sm:text-sm font-semibold text-foreground mb-2 block">
                    Genre (Optional)
                  </label>
                  <Select value={genre} onValueChange={setGenre}>
                    <SelectTrigger className="w-full text-xs sm:text-sm">
                      <SelectValue placeholder="Select genre" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="fiction">Fiction</SelectItem>
                      <SelectItem value="non-fiction">Non-Fiction</SelectItem>
                      <SelectItem value="fantasy">Fantasy</SelectItem>
                      <SelectItem value="sci-fi">Science Fiction</SelectItem>
                      <SelectItem value="mystery">Mystery</SelectItem>
                      <SelectItem value="romance">Romance</SelectItem>
                      <SelectItem value="thriller">Thriller</SelectItem>
                      <SelectItem value="horror">Horror</SelectItem>
                      <SelectItem value="poetry">Poetry</SelectItem>
                      <SelectItem value="memoir">Memoir</SelectItem>
                      <SelectItem value="essay">Essay</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs sm:text-sm font-semibold text-foreground mb-2 block">
                    Series (Optional)
                  </label>
                  <Input 
                    placeholder="Part of a series?" 
                    className="text-xs sm:text-sm"
                    value={series}
                    onChange={(e) => setSeries(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Premium Floating Publish Button - Bottom Right (Desktop) / Bottom Center (Mobile) */}
        <div 
          className={`fixed bottom-4 sm:bottom-8 z-50 transition-all duration-300 left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 ${
            showAIPanel && aiPanelWidth > 0 
              ? `sm:right-[${aiPanelWidth + 32}px]` 
              : 'sm:right-8'
          }`}
        >
          <Button
            onClick={() => setShowPublishModal(true)}
            className="group relative overflow-hidden bg-gradient-to-br from-[#C03A2E] via-[#A0321F] to-[#8B2A18] hover:from-[#D04638] hover:via-[#C03A2E] hover:to-[#A0321F] text-white px-6 sm:px-10 py-3 sm:py-5 text-sm sm:text-base font-bold rounded-xl sm:rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-[0_15px_40px_rgba(192,58,46,0.4)] transition-all duration-500 hover:scale-105 border-2 border-white/20"
          >
            {/* Animated glow effect */}
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-glow-sweep" />
            
            {/* Sparkle effect */}
            <span className="absolute top-1 right-1 w-1.5 h-1.5 sm:w-2 sm:h-2 bg-white rounded-full animate-sparkle-ping" />
            <span className="absolute bottom-1 left-1 w-1.5 h-1.5 sm:w-2 sm:h-2 bg-white rounded-full animate-sparkle-ping [animation-delay:300ms]" />
            
            <span className="relative z-10 flex items-center gap-2 sm:gap-3">
              {/* Rocket icon */}
              <svg 
                className="w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-y-[-4px] group-hover:rotate-12 transition-all duration-300" 
                fill="currentColor" 
                viewBox="0 0 20 20"
              >
                <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
              </svg>
              
              <span className="font-extrabold tracking-wide">
                <span className="hidden sm:inline">Publish Story</span>
                <span className="sm:hidden">Publish</span>
              </span>
              
              {/* Sparkle icon */}
              <svg 
                className="w-4 h-4 sm:w-5 sm:h-5 group-hover:rotate-180 transition-transform duration-500" 
                fill="currentColor" 
                viewBox="0 0 20 20"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            </span>
            
            {/* Pulse ring effect */}
            <span className="absolute inset-0 rounded-xl sm:rounded-2xl bg-orange-600/20 opacity-0 group-hover:opacity-100 group-hover:animate-ping" />
          </Button>
        </div>
      </div>

      {/* AI Assistant Panel - Hidden on mobile by default */}
      {showAIPanel && (
        <div className="hidden lg:block">
          <AIPanelComponent
            isOpen={showAIPanel}
            onClose={() => setShowAIPanel(false)}
            onPanelWidthChange={(width) => setAIPanelWidth(width)}
            onApplySuggestion={(text) => {
              setContent((prev) => prev + "\n\n" + text);
            }}
          />
        </div>
      )}

      {/* Publish Modal */}
      <PublishModal
        isOpen={showPublishModal}
        onClose={() => setShowPublishModal(false)}
        onPublish={handlePublish}
        isLoading={createPost.isPending}
        title={title}
        tags={tags}
        coverImage={coverImage}
        genre={genre}
        series={series}
      />
    </div>
  );
}
