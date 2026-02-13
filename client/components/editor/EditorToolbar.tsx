import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import {
  Bold,
  Italic,
  Underline,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Code,
  Link,
  Zap,
  Save,
  ArrowLeft,
  Home,
} from "lucide-react";

interface EditorToolbarProps {
  onSave?: () => void;
  onAIAssist?: () => void;
  isSaving?: boolean;
  hasUnsavedChanges?: boolean;
  onFormat?: (format: string) => void;
}

export function EditorToolbar({
  onSave,
  onAIAssist,
  isSaving = false,
  hasUnsavedChanges = false,
  onFormat,
}: EditorToolbarProps) {
  const navigate = useNavigate();

  const handleFormat = (format: string) => {
    if (onFormat) {
      onFormat(format);
    }
  };

  const handleBack = () => {
    if (hasUnsavedChanges) {
      const confirmExit = window.confirm(
        "You have unsaved changes. Are you sure you want to leave?"
      );
      if (!confirmExit) return;
    }
    navigate(-1);
  };

  const handleHome = () => {
    if (hasUnsavedChanges) {
      const confirmExit = window.confirm(
        "You have unsaved changes. Are you sure you want to leave?"
      );
      if (!confirmExit) return;
    }
    navigate("/");
  };

  return (
    <div className="sticky top-0 z-30 border-b border-border bg-background">
      <div className="flex items-center justify-between px-6 py-4 gap-4">
        {/* Back Navigation */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleBack}
            title="Go back"
            className="hover:bg-accent/10"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleHome}
            title="Go to home"
            className="hover:bg-accent/10"
          >
            <Home className="w-4 h-4" />
          </Button>
          <div className="w-px h-6 bg-border mx-2" />
        </div>

        {/* Formatting Tools */}
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" title="Bold (Ctrl+B)" onClick={() => handleFormat('bold')}>
            <Bold className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" title="Italic (Ctrl+I)" onClick={() => handleFormat('italic')}>
            <Italic className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" title="Underline (Ctrl+U)" onClick={() => handleFormat('underline')}>
            <Underline className="w-4 h-4" />
          </Button>
          <div className="w-px h-6 bg-border mx-2" />
          <Button variant="ghost" size="icon" title="Heading 2" onClick={() => handleFormat('h2')}>
            <Heading2 className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" title="Heading 3" onClick={() => handleFormat('h3')}>
            <Heading3 className="w-4 h-4" />
          </Button>
          <div className="w-px h-6 bg-border mx-2" />
          <Button variant="ghost" size="icon" title="Bullet List" onClick={() => handleFormat('ul')}>
            <List className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" title="Numbered List" onClick={() => handleFormat('ol')}>
            <ListOrdered className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" title="Quote" onClick={() => handleFormat('quote')}>
            <Quote className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" title="Code" onClick={() => handleFormat('code')}>
            <Code className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" title="Link" onClick={() => handleFormat('link')}>
            <Link className="w-4 h-4" />
          </Button>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={onAIAssist}
            className="gap-2 text-accent hover:bg-accent/10"
          >
            <Zap className="w-4 h-4" />
            <span className="hidden sm:inline">AI Assist</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onSave}
            disabled={isSaving}
            className="gap-2"
          >
            <Save className="w-4 h-4" />
            <span className="hidden sm:inline">
              {isSaving ? "Saving..." : "Save"}
            </span>
          </Button>
        </div>
      </div>
    </div>
  );
}
