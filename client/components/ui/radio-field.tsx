import { forwardRef } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface RadioFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  description?: string;
  error?: string;
  size?: "sm" | "md" | "lg";
}

export const RadioField = forwardRef<HTMLInputElement, RadioFieldProps>(
  (
    {
      label,
      description,
      error,
      size = "md",
      className,
      disabled = false,
      checked,
      ...props
    },
    ref
  ) => {
    const sizeClasses = {
      sm: "w-4 h-4",
      md: "w-5 h-5",
      lg: "w-6 h-6",
    };

    const dotSizes = {
      sm: "w-2 h-2",
      md: "w-2.5 h-2.5",
      lg: "w-3 h-3",
    };

    return (
      <div className={cn("flex items-start gap-3", className)}>
        <div className="relative flex items-center justify-center pt-0.5">
          <input
            ref={ref}
            type="radio"
            checked={checked}
            disabled={disabled}
            className="sr-only peer"
            {...props}
          />
          
          {/* Custom radio visual */}
          <motion.div
            className={cn(
              "flex items-center justify-center rounded-full border-2 transition-colors cursor-pointer",
              sizeClasses[size],
              disabled && "opacity-50 cursor-not-allowed",
              error && "border-destructive",
              !error && !checked && "border-border bg-background hover:border-accent",
              checked && !error && "border-accent"
            )}
            whileHover={!disabled ? { scale: 1.05 } : {}}
            whileTap={!disabled ? { scale: 0.95 } : {}}
          >
            {checked && (
              <motion.div
                className={cn(dotSizes[size], "rounded-full bg-accent")}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              />
            )}
          </motion.div>
        </div>

        {(label || description) && (
          <div className="flex-1 space-y-1">
            {label && (
              <label
                className={cn(
                  "text-sm font-medium leading-none cursor-pointer select-none",
                  disabled && "opacity-50 cursor-not-allowed",
                  error && "text-destructive"
                )}
              >
                {label}
                {props.required && <span className="text-destructive ml-1">*</span>}
              </label>
            )}
            {description && (
              <p className={cn(
                "text-xs text-muted-foreground",
                disabled && "opacity-50"
              )}>
                {description}
              </p>
            )}
            {error && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-xs text-destructive"
              >
                {error}
              </motion.p>
            )}
          </div>
        )}
      </div>
    );
  }
);

RadioField.displayName = "RadioField";

// RadioGroup component for managing multiple radio buttons
export interface RadioGroupProps {
  children: React.ReactNode;
  label?: string;
  description?: string;
  error?: string;
  className?: string;
  orientation?: "horizontal" | "vertical";
}

export const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(
  ({ children, label, description, error, className, orientation = "vertical" }, ref) => {
    return (
      <div ref={ref} className={cn("space-y-3", className)}>
        {(label || description) && (
          <div className="space-y-1">
            {label && (
              <label className="text-sm font-medium text-foreground">
                {label}
              </label>
            )}
            {description && (
              <p className="text-xs text-muted-foreground">
                {description}
              </p>
            )}
          </div>
        )}

        <div
          className={cn(
            "space-y-3",
            orientation === "horizontal" && "flex flex-wrap gap-6 space-y-0"
          )}
        >
          {children}
        </div>

        {error && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs text-destructive"
          >
            {error}
          </motion.p>
        )}
      </div>
    );
  }
);

RadioGroup.displayName = "RadioGroup";
