import { forwardRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, EyeOff, Search, AlertCircle, CheckCircle2, LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement | HTMLTextAreaElement> {
  label?: string;
  helperText?: string;
  error?: string;
  success?: string;
  icon?: LucideIcon;
  iconPosition?: "left" | "right";
  variant?: "default" | "floating" | "search";
  inputSize?: "sm" | "md" | "lg";
  isTextarea?: boolean;
  rows?: number;
  showPasswordToggle?: boolean;
}

export const InputField = forwardRef<HTMLInputElement | HTMLTextAreaElement, InputFieldProps>(
  (
    {
      label,
      helperText,
      error,
      success,
      icon: Icon,
      iconPosition = "left",
      variant = "default",
      inputSize = "md",
      isTextarea = false,
      rows = 4,
      showPasswordToggle = false,
      className,
      type = "text",
      disabled = false,
      ...props
    },
    ref
  ) => {
    const [isFocused, setIsFocused] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [hasValue, setHasValue] = useState(!!props.value || !!props.defaultValue);

    const inputType = showPasswordToggle && showPassword ? "text" : type;

    // Size variants
    const sizeClasses = {
      sm: "h-9 text-sm px-3",
      md: "h-12 text-base px-4",
      lg: "h-14 text-lg px-5",
    };

    // Base input classes
    const baseClasses = cn(
      "w-full rounded-xl border-2 bg-background text-foreground transition-all duration-200",
      "focus:outline-none focus:ring-2 focus:ring-accent/20",
      disabled && "opacity-50 cursor-not-allowed bg-secondary/50",
      error && "border-destructive focus:border-destructive focus:ring-destructive/20",
      success && "border-success focus:border-success focus:ring-success/20",
      !error && !success && "border-border focus:border-accent",
      Icon && iconPosition === "left" && "pl-11",
      Icon && iconPosition === "right" && "pr-11",
      variant === "search" && "pl-11",
      showPasswordToggle && "pr-11",
      !isTextarea && sizeClasses[inputSize]
    );

    // Floating label classes
    const floatingLabelClasses = cn(
      "absolute left-4 transition-all duration-200 pointer-events-none",
      isFocused || hasValue
        ? "top-2 text-xs text-accent font-medium"
        : "top-1/2 -translate-y-1/2 text-base text-muted-foreground"
    );

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setHasValue(e.target.value !== "");
      props.onChange?.(e as any);
    };

    const commonProps = {
      ...props,
      disabled,
      type: inputType,
      onChange: handleChange,
      onFocus: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setIsFocused(true);
        props.onFocus?.(e as any);
      },
      onBlur: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setIsFocused(false);
        props.onBlur?.(e as any);
      },
    };

    // Search variant
    if (variant === "search") {
      return (
        <div className={cn("relative", className)}>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
            <input
              ref={ref as React.Ref<HTMLInputElement>}
              className={baseClasses}
              placeholder={props.placeholder || "Search..."}
              {...commonProps}
            />
          </div>
          {helperText && !error && !success && (
            <p className="mt-2 text-xs text-muted-foreground">{helperText}</p>
          )}
        </div>
      );
    }

    // Floating label variant
    if (variant === "floating") {
      return (
        <div className={cn("relative", className)}>
          <div className="relative">
            {isTextarea ? (
              <textarea
                ref={ref as React.Ref<HTMLTextAreaElement>}
                className={cn(baseClasses, "pt-6 pb-2 resize-none")}
                rows={rows}
                {...commonProps}
              />
            ) : (
              <input
                ref={ref as React.Ref<HTMLInputElement>}
                className={cn(baseClasses, "pt-6 pb-2")}
                {...commonProps}
              />
            )}
            {label && <label className={floatingLabelClasses}>{label}</label>}

            {/* Icon */}
            {Icon && (
              <Icon
                className={cn(
                  "absolute top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none",
                  iconPosition === "left" ? "left-4" : "right-4"
                )}
              />
            )}

            {/* Password toggle */}
            {showPasswordToggle && (
              <motion.button
                type="button"
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                onClick={() => setShowPassword(!showPassword)}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </motion.button>
            )}

            {/* Status icons */}
            {error && !showPasswordToggle && (
              <AlertCircle className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-destructive" />
            )}
            {success && !showPasswordToggle && (
              <CheckCircle2 className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-success" />
            )}
          </div>

          {/* Error/Success/Helper messages */}
          <AnimatePresence mode="wait">
            {error && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-2 text-xs text-destructive flex items-center gap-1"
              >
                <AlertCircle className="w-3 h-3" />
                {error}
              </motion.p>
            )}
            {success && !error && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-2 text-xs text-success flex items-center gap-1"
              >
                <CheckCircle2 className="w-3 h-3" />
                {success}
              </motion.p>
            )}
            {helperText && !error && !success && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-2 text-xs text-muted-foreground"
              >
                {helperText}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      );
    }

    // Default variant
    return (
      <div className={cn("space-y-2", className)}>
        {label && (
          <label className="block text-sm font-medium text-foreground">
            {label}
            {props.required && <span className="text-destructive ml-1">*</span>}
          </label>
        )}

        <div className="relative">
          {isTextarea ? (
            <textarea
              ref={ref as React.Ref<HTMLTextAreaElement>}
              className={cn(baseClasses, "resize-none py-3")}
              rows={rows}
              {...commonProps}
            />
          ) : (
            <input
              ref={ref as React.Ref<HTMLInputElement>}
              className={baseClasses}
              {...commonProps}
            />
          )}

          {/* Icon */}
          {Icon && (
            <Icon
              className={cn(
                "absolute top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none",
                iconPosition === "left" ? "left-4" : "right-4",
                isTextarea && "top-4 translate-y-0"
              )}
            />
          )}

          {/* Password toggle */}
          {showPasswordToggle && (
            <motion.button
              type="button"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              onClick={() => setShowPassword(!showPassword)}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </motion.button>
          )}

          {/* Status icons */}
          {error && !showPasswordToggle && (
            <AlertCircle className={cn(
              "absolute right-4 w-5 h-5 text-destructive",
              isTextarea ? "top-4" : "top-1/2 -translate-y-1/2"
            )} />
          )}
          {success && !showPasswordToggle && (
            <CheckCircle2 className={cn(
              "absolute right-4 w-5 h-5 text-success",
              isTextarea ? "top-4" : "top-1/2 -translate-y-1/2"
            )} />
          )}
        </div>

        {/* Error/Success/Helper messages */}
        <AnimatePresence mode="wait">
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-xs text-destructive flex items-center gap-1"
            >
              <AlertCircle className="w-3 h-3" />
              {error}
            </motion.p>
          )}
          {success && !error && (
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-xs text-success flex items-center gap-1"
            >
              <CheckCircle2 className="w-3 h-3" />
              {success}
            </motion.p>
          )}
          {helperText && !error && !success && (
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-xs text-muted-foreground"
            >
              {helperText}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    );
  }
);

InputField.displayName = "InputField";
