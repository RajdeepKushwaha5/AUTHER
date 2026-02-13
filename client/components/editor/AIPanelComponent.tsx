import { Button } from "@/components/ui/button";
import { useState, useRef, useEffect } from "react";
import { apiClient } from "@/lib/api-client";
import { useToast } from "@/hooks/use-toast";
import {
  Sparkles,
  Wand2,
  Type,
  Minimize2,
  Lightbulb,
  Send,
  User,
  Bot,
  GripVertical,
  Copy,
  Check,
} from "lucide-react";
import { Textarea } from "@/components/ui/textarea";

interface AIPanelProps {
  isOpen?: boolean;
  onClose?: () => void;
  onApplySuggestion?: (text: string) => void;
  onPanelWidthChange?: (width: number) => void;
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

const aiActions = [
  {
    icon: Type,
    label: "Generate Title",
    action: "title",
  },
  {
    icon: Wand2,
    label: "Expand Text",
    action: "expand",
  },
  {
    icon: Sparkles,
    label: "Improve Style",
    action: "improve",
  },
  {
    icon: Lightbulb,
    label: "Story Ideas",
    action: "ideas",
  },
  {
    icon: Wand2,
    label: "Grammar Check",
    action: "grammar",
  },
];

type AIAction = "title" | "expand" | "improve" | "ideas" | "grammar";

export default function AIPanelComponent({
  isOpen,
  onClose,
  onApplySuggestion,
  onPanelWidthChange,
}: AIPanelProps) {
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [panelWidth, setPanelWidth] = useState(() => {
    const saved = localStorage.getItem("aiPanelWidth");
    return saved ? parseInt(saved) : 400;
  });
  const [isResizing, setIsResizing] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    localStorage.setItem("aiPanelWidth", panelWidth.toString());
    onPanelWidthChange?.(panelWidth);
  }, [panelWidth, onPanelWidthChange]);

  // Resizing logic
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return;
      
      const newWidth = window.innerWidth - e.clientX;
      const clampedWidth = Math.min(Math.max(newWidth, 320), 800);
      setPanelWidth(clampedWidth);
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "ew-resize";
      document.body.style.userSelect = "none";
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, [isResizing]);

  const sendMessage = async (content: string) => {
    if (!content.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: content.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    try {
      const { data } = await apiClient.post("/api/ai/chat", {
        messages: [...messages, userMessage].map((m) => ({
          role: m.role,
          content: m.content,
        })),
      });
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.message,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("AI chat error:", error);
      
      // Add retry-friendly error message
      const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred";
      
      toast({
        title: "AI Response Failed",
        description: "Unable to retrieve AI response. Please try again later.",
        variant: "destructive",
        action: (
          <button
            onClick={() => sendMessage(content)}
            className="px-3 py-1 text-xs bg-white text-black rounded hover:bg-gray-100"
          >
            Retry
          </button>
        ),
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickAction = async (action: AIAction) => {
    const prompts: Record<AIAction, string> = {
      title: "Generate 5 creative and compelling title ideas for my story",
      expand: "Help me expand this paragraph with more details and depth",
      improve: "Suggest ways to improve the writing style and clarity of my text",
      ideas: "Give me creative story ideas and plot suggestions",
      grammar: "Check my writing for grammar, spelling, and punctuation errors",
    };

    await sendMessage(prompts[action]);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(inputValue);
    }
  };

  const copyToClipboard = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
    toast({
      title: "Copied!",
      description: "Message copied to clipboard",
    });
  };

  const applyText = (text: string) => {
    onApplySuggestion?.(text);
    toast({
      title: "Applied!",
      description: "AI suggestion applied to your editor",
    });
  };

  return (
    <div
      className="border-l border-border bg-card flex flex-col h-screen sticky top-0"
      style={{ width: `${panelWidth}px` }}
    >
      {/* Resize Handle */}
      <div
        className="absolute left-0 top-0 bottom-0 w-1 hover:w-2 bg-transparent hover:bg-accent/50 cursor-ew-resize transition-all z-50"
        onMouseDown={() => setIsResizing(true)}
      >
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 hover:opacity-100 transition-opacity">
          <GripVertical className="w-4 h-4 text-muted-foreground" />
        </div>
      </div>

      {/* Header */}
      <div className="px-4 py-3 border-b border-border flex items-center justify-between bg-card/50 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <Bot className="w-5 h-5 text-accent" />
          <h3 className="font-semibold text-foreground">AI Writing Assistant</h3>
        </div>
        <button
          onClick={onClose}
          className="p-1 hover:bg-secondary rounded-lg transition-colors"
          title="Close AI Assistant"
          aria-label="Close AI Assistant"
        >
          <Minimize2 className="w-4 h-4" />
        </button>
      </div>

      {/* Quick Actions */}
      <div className="px-4 py-3 border-b border-border bg-muted/30">
        <p className="text-xs text-muted-foreground mb-2">Quick Actions:</p>
        <div className="flex flex-wrap gap-2">
          {aiActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.action}
                onClick={() => handleQuickAction(action.action as AIAction)}
                disabled={isLoading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-border hover:bg-secondary hover:border-accent transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Icon className="w-3 h-3" />
                {action.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center py-12">
            <Sparkles className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <h4 className="font-medium text-foreground mb-1">Start a conversation</h4>
            <p className="text-sm text-muted-foreground">
              Ask me anything about your story or use quick actions above
            </p>
          </div>
        )}

        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 ${
              message.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            {message.role === "assistant" && (
              <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4 text-accent" />
              </div>
            )}
            
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${
                message.role === "user"
                  ? "bg-accent text-accent-foreground"
                  : "bg-muted text-foreground border border-border"
              }`}
            >
              <p className="text-sm whitespace-pre-wrap leading-relaxed">
                {message.content}
              </p>
              
              {message.role === "assistant" && (
                <div className="flex gap-2 mt-2 pt-2 border-t border-border/50">
                  <button
                    onClick={() => copyToClipboard(message.content, message.id)}
                    className="text-xs flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {copiedId === message.id ? (
                      <>
                        <Check className="w-3 h-3" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        Copy
                      </>
                    )}
                  </button>
                  {onApplySuggestion && (
                    <button
                      onClick={() => applyText(message.content)}
                      className="text-xs flex items-center gap-1 text-accent hover:text-accent/80 transition-colors"
                    >
                      <Sparkles className="w-3 h-3" />
                      Apply to Editor
                    </button>
                  )}
                </div>
              )}
            </div>

            {message.role === "user" && (
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                <User className="w-4 h-4 text-primary-foreground" />
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-3 justify-start">
            <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
              <Bot className="w-4 h-4 text-accent" />
            </div>
            <div className="bg-muted border border-border rounded-2xl px-4 py-2.5">
              <div className="flex gap-1.5">
                <div className="w-2 h-2 bg-accent rounded-full animate-bounce-dots [animation-delay:0ms]" />
                <div className="w-2 h-2 bg-accent rounded-full animate-bounce-dots [animation-delay:200ms]" />
                <div className="w-2 h-2 bg-accent rounded-full animate-bounce-dots [animation-delay:400ms]" />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-border bg-card/50 backdrop-blur-sm">
        <div className="flex gap-2">
          <Textarea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask AI to help with your writing..."
            disabled={isLoading}
            className="min-h-[60px] max-h-[120px] resize-none"
          />
          <Button
            onClick={() => sendMessage(inputValue)}
            disabled={isLoading || !inputValue.trim()}
            size="icon"
            className="h-[60px] w-[60px] flex-shrink-0"
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          Press Enter to send, Shift+Enter for new line
        </p>
      </div>
    </div>
  );
}

