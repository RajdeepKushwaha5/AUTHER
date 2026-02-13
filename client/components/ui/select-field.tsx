import { forwardRef, useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Check, AlertCircle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectFieldProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  label?: string;
  helperText?: string;
  error?: string;
  success?: string;
  options: SelectOption[];
  placeholder?: string;
  size?: "sm" | "md" | "lg";
}

export const SelectField = forwardRef<HTMLSelectElement, SelectFieldProps>(
  (
    {
      label,
      helperText,
      error,
      success,
      options,
      placeholder = "Select an option",
      size = "md",
      className,
      disabled = false,
      value,
      onChange,
      ...props
    },
    ref
  ) => {
    const [isOpen, setIsOpen] = useState(false);
    const [selectedValue, setSelectedValue] = useState<string>(value as string || "");
    const containerRef = useRef<HTMLDivElement>(null);

    const selectedOption = options.find((opt) => opt.value === selectedValue);

    // Size variants
    const sizeClasses = {
      sm: "h-9 text-sm px-3",
      md: "h-12 text-base px-4",
      lg: "h-14 text-lg px-5",
    };

    // Close dropdown when clicking outside
    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
          setIsOpen(false);
        }
      };

      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleSelect = (optionValue: string) => {
      setSelectedValue(optionValue);
      setIsOpen(false);

      // Create synthetic event for compatibility
      const syntheticEvent = {
        target: { value: optionValue },
      } as React.ChangeEvent<HTMLSelectElement>;
      onChange?.(syntheticEvent);
    };

    return (
      <div className={cn("space-y-2", className)}>
        {label && (
          <label className="block text-sm font-medium text-foreground">
            {label}
            {props.required && <span className="text-destructive ml-1">*</span>}
          </label>
        )}

        <div ref={containerRef} className="relative">
          {/* Hidden native select for form submission */}
          <select
            ref={ref}
            value={selectedValue}
            onChange={onChange}
            className="sr-only"
            disabled={disabled}
            {...props}
          >
            <option value="">{placeholder}</option>
            {options.map((option) => (
              <option key={option.value} value={option.value} disabled={option.disabled}>
                {option.label}
              </option>
            ))}
          </select>

          {/* Custom select trigger */}
          <motion.button
            type="button"
            onClick={() => !disabled && setIsOpen(!isOpen)}
            className={cn(
              "w-full flex items-center justify-between rounded-xl border-2 bg-background text-foreground transition-all duration-200",
              "focus:outline-none focus:ring-2 focus:ring-accent/20",
              disabled && "opacity-50 cursor-not-allowed bg-secondary/50",
              error && "border-destructive focus:border-destructive focus:ring-destructive/20",
              success && "border-success focus:border-success focus:ring-success/20",
              !error && !success && "border-border focus:border-accent",
              sizeClasses[size]
            )}
            whileHover={!disabled ? { borderColor: "hsl(var(--accent))" } : {}}
            disabled={disabled}
          >
            <span className={cn(!selectedValue && "text-muted-foreground")}>
              {selectedOption?.label || placeholder}
            </span>
            <motion.div
              animate={{ rotate: isOpen ? 180 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronDown className="w-5 h-5 text-muted-foreground" />
            </motion.div>
          </motion.button>

          {/* Status icons */}
          {error && (
            <AlertCircle className="absolute right-12 top-1/2 -translate-y-1/2 w-5 h-5 text-destructive" />
          )}
          {success && (
            <CheckCircle2 className="absolute right-12 top-1/2 -translate-y-1/2 w-5 h-5 text-success" />
          )}

          {/* Dropdown menu */}
          <AnimatePresence>
            {isOpen && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                className="absolute z-50 w-full mt-2 bg-card border border-border rounded-xl shadow-elevated overflow-hidden"
              >
                <div className="max-h-60 overflow-y-auto py-1">
                  {options.map((option, index) => (
                    <motion.button
                      key={option.value}
                      type="button"
                      onClick={() => !option.disabled && handleSelect(option.value)}
                      disabled={option.disabled}
                      className={cn(
                        "w-full flex items-center justify-between px-4 py-3 text-left transition-colors",
                        "hover:bg-accent/10 focus:bg-accent/10 focus:outline-none",
                        option.disabled && "opacity-50 cursor-not-allowed",
                        selectedValue === option.value && "bg-accent/20 text-accent-foreground font-medium"
                      )}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.03 }}
                      whileHover={!option.disabled ? { x: 4 } : {}}
                    >
                      <span>{option.label}</span>
                      {selectedValue === option.value && (
                        <motion.div
                          initial={{ scale: 0, rotate: -180 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{ type: "spring", stiffness: 300, damping: 20 }}
                        >
                          <Check className="w-4 h-4 text-accent" />
                        </motion.div>
                      )}
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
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

SelectField.displayName = "SelectField";
