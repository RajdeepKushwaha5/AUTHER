import { motion } from "framer-motion";
import { LucideIcon, TrendingUp, TrendingDown, Minus, Info } from "lucide-react";
import { Card } from "./card";
import { Badge } from "./badge";
import { CountUp } from "./animated-counter";
import { HoverLift } from "./animated";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface AnalyticsCardProps {
  title: string;
  value: number;
  change?: number;
  changeLabel?: string;
  icon: LucideIcon;
  iconColor?: string;
  description?: string;
  trend?: "up" | "down" | "neutral";
  variant?: "default" | "compact" | "detailed";
  prefix?: string;
  suffix?: string;
  decimals?: number;
  className?: string;
  onClick?: () => void;
}

export function AnalyticsCard({
  title,
  value,
  change,
  changeLabel = "vs last period",
  icon: Icon,
  iconColor = "text-accent",
  description,
  trend = "neutral",
  variant = "default",
  prefix = "",
  suffix = "",
  decimals = 0,
  className,
  onClick,
}: AnalyticsCardProps) {
  const [showInfo, setShowInfo] = useState(false);

  const getTrendIcon = () => {
    switch (trend) {
      case "up":
        return <TrendingUp className="w-4 h-4" />;
      case "down":
        return <TrendingDown className="w-4 h-4" />;
      default:
        return <Minus className="w-4 h-4" />;
    }
  };

  const getTrendColor = () => {
    switch (trend) {
      case "up":
        return "text-success";
      case "down":
        return "text-destructive";
      default:
        return "text-muted-foreground";
    }
  };

  if (variant === "compact") {
    return (
      <HoverLift>
        <Card
          className={cn(
            "p-4 cursor-pointer border-2 border-border hover:border-accent/50 transition-all",
            className
          )}
          onClick={onClick}
        >
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm text-muted-foreground mb-1">{title}</p>
              <p className="text-2xl font-bold text-foreground">
                <CountUp end={value} prefix={prefix} suffix={suffix} decimals={decimals} />
              </p>
            </div>
            <motion.div
              className={cn("p-3 rounded-xl bg-accent/10", iconColor)}
              whileHover={{ scale: 1.1, rotate: 5 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <Icon className="w-6 h-6" />
            </motion.div>
          </div>

          {change !== undefined && (
            <div className={cn("flex items-center gap-1 mt-2 text-sm", getTrendColor())}>
              {getTrendIcon()}
              <span className="font-medium">
                {change > 0 ? "+" : ""}
                {change}%
              </span>
              <span className="text-muted-foreground text-xs">{changeLabel}</span>
            </div>
          )}
        </Card>
      </HoverLift>
    );
  }

  if (variant === "detailed") {
    return (
      <HoverLift>
        <Card
          className={cn(
            "p-6 cursor-pointer border-2 border-border hover:border-accent/50 transition-all",
            className
          )}
          onClick={onClick}
        >
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
                {description && (
                  <motion.button
                    className="text-muted-foreground hover:text-foreground transition-colors"
                    onHoverStart={() => setShowInfo(true)}
                    onHoverEnd={() => setShowInfo(false)}
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowInfo(!showInfo);
                    }}
                  >
                    <Info className="w-4 h-4" />
                  </motion.button>
                )}
              </div>
              <p className="text-4xl font-bold text-foreground">
                <CountUp end={value} prefix={prefix} suffix={suffix} decimals={decimals} />
              </p>
            </div>

            <motion.div
              className={cn("p-4 rounded-2xl bg-gradient-to-br shadow-lg", iconColor)}
              style={{
                background: "linear-gradient(135deg, hsl(var(--accent) / 0.1) 0%, hsl(var(--accent) / 0.05) 100%)",
              }}
              whileHover={{ scale: 1.1, rotate: 5 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <Icon className="w-8 h-8" />
            </motion.div>
          </div>

          {showInfo && description && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-4 p-3 bg-secondary/50 rounded-lg"
            >
              <p className="text-sm text-muted-foreground">{description}</p>
            </motion.div>
          )}

          {change !== undefined && (
            <div className="flex items-center justify-between pt-4 border-t border-border">
              <div className={cn("flex items-center gap-2", getTrendColor())}>
                <motion.div
                  animate={{ y: trend === "up" ? [-2, 0] : trend === "down" ? [2, 0] : 0 }}
                  transition={{ repeat: Infinity, duration: 1.5, repeatType: "reverse" }}
                >
                  {getTrendIcon()}
                </motion.div>
                <span className="font-semibold">
                  {change > 0 ? "+" : ""}
                  {change}%
                </span>
              </div>
              <span className="text-sm text-muted-foreground">{changeLabel}</span>
            </div>
          )}
        </Card>
      </HoverLift>
    );
  }

  // Default variant
  return (
    <HoverLift>
      <Card
        className={cn(
          "p-6 cursor-pointer border-2 border-border hover:border-accent/50 transition-all",
          className
        )}
        onClick={onClick}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
          <motion.div
            className={cn("p-2 rounded-lg bg-accent/10", iconColor)}
            whileHover={{ scale: 1.1, rotate: 5 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <Icon className="w-5 h-5" />
          </motion.div>
        </div>

        <div className="mb-2">
          <p className="text-3xl font-bold text-foreground">
            <CountUp end={value} prefix={prefix} suffix={suffix} decimals={decimals} />
          </p>
        </div>

        {change !== undefined && (
          <div className={cn("flex items-center gap-1 text-sm", getTrendColor())}>
            {getTrendIcon()}
            <span className="font-medium">
              {change > 0 ? "+" : ""}
              {change}%
            </span>
            <span className="text-muted-foreground">{changeLabel}</span>
          </div>
        )}

        {description && (
          <p className="mt-3 text-xs text-muted-foreground">{description}</p>
        )}
      </Card>
    </HoverLift>
  );
}

// Skeleton loader
export function AnalyticsCardSkeleton({
  variant = "default",
}: {
  variant?: AnalyticsCardProps["variant"];
}) {
  return (
    <Card className={cn("p-6", variant === "compact" && "p-4")}>
      <div className="animate-pulse">
        <div className="flex items-center justify-between mb-4">
          <div className={cn("h-4 bg-secondary rounded", variant === "compact" ? "w-20" : "w-24")} />
          <div
            className={cn(
              "bg-secondary rounded-lg",
              variant === "compact" ? "w-12 h-12" : variant === "detailed" ? "w-16 h-16" : "w-10 h-10"
            )}
          />
        </div>
        <div
          className={cn(
            "h-8 bg-secondary rounded mb-2",
            variant === "compact" ? "w-24" : variant === "detailed" ? "w-32" : "w-28"
          )}
        />
        <div className="h-3 bg-secondary rounded w-32" />
        {variant === "detailed" && (
          <div className="mt-4 pt-4 border-t border-border">
            <div className="h-3 bg-secondary rounded w-40" />
          </div>
        )}
      </div>
    </Card>
  );
}

// Grid container for multiple analytics cards
export function AnalyticsGrid({
  children,
  columns = 4,
  className,
}: {
  children: React.ReactNode;
  columns?: 1 | 2 | 3 | 4;
  className?: string;
}) {
  const gridCols = {
    1: "grid-cols-1",
    2: "grid-cols-1 md:grid-cols-2",
    3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 md:grid-cols-2 lg:grid-cols-4",
  };

  return (
    <div className={cn("grid gap-4", gridCols[columns], className)}>
      {children}
    </div>
  );
}
