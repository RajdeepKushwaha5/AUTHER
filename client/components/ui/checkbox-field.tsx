import { forwardRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CheckboxFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  description?: string;
  error?: string;
  size?: "sm" | "md" | "lg";
  indeterminate?: boolean;
}

export const CheckboxField = forwardRef<HTMLInputElement, CheckboxFieldProps>(
  (
    {
      label,
      description,
      error,
      size = "md",
      indeterminate = false,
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

    const iconSizes = {
      sm: "w-3 h-3",
      md: "w-3.5 h-3.5",
      lg: "w-4 h-4",
    };

    return (
      <div className={cn("flex items-start gap-3", className)}>
        <div className="relative flex items-center justify-center pt-0.5">
          <input
            ref={ref}
            type="checkbox"
            checked={checked}
            disabled={disabled}
            className="sr-only peer"
            {...props}
          />
          
          {/* Custom checkbox visual */}
          <motion.div
            className={cn(
              "flex items-center justify-center rounded-md border-2 transition-colors cursor-pointer",
              sizeClasses[size],
              disabled && "opacity-50 cursor-not-allowed",
              error && "border-destructive",
              !error && !checked && !indeterminate && "border-border bg-background hover:border-accent",
              (checked || indeterminate) && !error && "border-accent bg-accent"
            )}
            whileHover={!disabled ? { scale: 1.05 } : {}}
            whileTap={!disabled ? { scale: 0.95 } : {}}
          >
            <AnimatePresence mode="wait">
              {indeterminate && (
                <motion.div
                  key="indeterminate"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                >
                  <Minus className={cn(iconSizes[size], "text-accent-foreground")} />
                </motion.div>
              )}
              {!indeterminate && checked && (
                <motion.div
                  key="checked"
                  initial={{ scale: 0, opacity: 0, rotate: -180 }}
                  animate={{ scale: 1, opacity: 1, rotate: 0 }}
                  exit={{ scale: 0, opacity: 0, rotate: 180 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                >
                  <Check className={cn(iconSizes[size], "text-accent-foreground")} />
                </motion.div>
              )}
            </AnimatePresence>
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
            <AnimatePresence>
              {error && (
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="text-xs text-destructive"
                >
                  {error}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    );
  }
);

CheckboxField.displayName = "CheckboxField";
