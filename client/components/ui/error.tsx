/**
 * Error States & Error Boundary Components
 * Professional error handling for AUTHΞR
 */

import { Component, ReactNode } from "react";
import { motion } from "framer-motion";
import { AlertIcon, XIcon, InfoIcon } from "./icons";
import { Button } from "./button";
import { Alert, AlertDescription, AlertTitle } from "./alert";
import { cn } from "@/lib/utils";

interface ErrorProps {
  title?: string;
  message: string;
  retry?: () => void;
  className?: string;
}

export function ErrorMessage({ title = "Something went wrong", message, retry, className }: ErrorProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("flex items-center justify-center p-6", className)}
    >
      <Alert variant="destructive" className="max-w-md">
        <AlertIcon className="h-4 w-4" />
        <AlertTitle>{title}</AlertTitle>
        <AlertDescription className="mt-2 space-y-4">
          <p>{message}</p>
          {retry && (
            <Button onClick={retry} variant="outline" size="sm">
              Try Again
            </Button>
          )}
        </AlertDescription>
      </Alert>
    </motion.div>
  );
}

export function InlineError({ message, className }: { message: string; className?: string }) {
  return (
    <div className={cn("flex items-center gap-2 text-sm text-destructive", className)}>
      <AlertIcon size={16} />
      <span>{message}</span>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn("flex flex-col items-center justify-center text-center p-12", className)}
    >
      {icon && <div className="mb-4 text-muted-foreground">{icon}</div>}
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      {description && <p className="text-muted-foreground mb-6 max-w-md">{description}</p>}
      {action && <div>{action}</div>}
    </motion.div>
  );
}

export function NotFound({ 
  title = "Not Found", 
  description = "The page or resource you're looking for doesn't exist.",
  action
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <EmptyState
        icon={<InfoIcon size={48} />}
        title={title}
        description={description}
        action={action}
      />
    </div>
  );
}

export function NoResults({
  query,
  suggestions,
}: {
  query?: string;
  suggestions?: string[];
}) {
  return (
    <EmptyState
      title={query ? `No results for "${query}"` : "No results found"}
      description={
        suggestions && suggestions.length > 0
          ? `Try: ${suggestions.join(", ")}`
          : "Try adjusting your search or filters"
      }
    />
  );
}

// Error Boundary Component
interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Error caught by boundary:", error, errorInfo);
    this.props.onError?.(error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="flex items-center justify-center min-h-[400px] p-6">
          <Alert variant="destructive" className="max-w-md">
            <AlertIcon className="h-4 w-4" />
            <AlertTitle>Something went wrong</AlertTitle>
            <AlertDescription className="mt-2 space-y-4">
              <p>An unexpected error occurred. Please try refreshing the page.</p>
              {this.state.error && (
                <details className="text-xs opacity-75">
                  <summary className="cursor-pointer">Error details</summary>
                  <pre className="mt-2 overflow-auto">
                    {this.state.error.message}
                  </pre>
                </details>
              )}
              <Button
                onClick={() => window.location.reload()}
                variant="outline"
                size="sm"
              >
                Refresh Page
              </Button>
            </AlertDescription>
          </Alert>
        </div>
      );
    }

    return this.props.children;
  }
}

// Toast-style notifications (for errors and success)
export function ErrorToast({ message, onClose }: { message: string; onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="fixed top-4 right-4 z-50 max-w-md"
    >
      <Alert variant="destructive">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-2">
            <AlertIcon className="h-4 w-4 mt-0.5" />
            <AlertDescription>{message}</AlertDescription>
          </div>
          <button
            onClick={onClose}
            className="text-destructive-foreground/60 hover:text-destructive-foreground transition-colors"
            aria-label="Close error message"
          >
            <XIcon size={16} />
          </button>
        </div>
      </Alert>
    </motion.div>
  );
}

export function SuccessToast({ message, onClose }: { message: string; onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="fixed top-4 right-4 z-50 max-w-md"
    >
      <Alert className="border-green-200 bg-green-50 text-green-900 dark:border-green-800 dark:bg-green-950 dark:text-green-100">
        <div className="flex items-start justify-between gap-4">
          <AlertDescription>{message}</AlertDescription>
          <button
            onClick={onClose}
            className="text-green-900/60 hover:text-green-900 dark:text-green-100/60 dark:hover:text-green-100 transition-colors"
            aria-label="Close success message"
          >
            <XIcon size={16} />
          </button>
        </div>
      </Alert>
    </motion.div>
  );
}

// Form field error
export function FieldError({ error }: { error?: string }) {
  if (!error) return null;

  return (
    <motion.p
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      className="text-sm text-destructive mt-1"
    >
      {error}
    </motion.p>
  );
}
