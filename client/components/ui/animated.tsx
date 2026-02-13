/**
 * AUTHΞR Animated Components
 * 
 * Reusable wrapper components for consistent animations
 */

import { motion, HTMLMotionProps, MotionProps } from "framer-motion";
import { ReactNode } from "react";
import {
  fadeTransition,
  slideUpTransition,
  scaleTransition,
  staggerContainer,
  staggerItem,
  scrollReveal,
  conditionalAnimation,
  springs,
  staggerDelay,
} from "@/lib/animations";

// ======================
// BASE ANIMATION WRAPPERS
// ======================

interface AnimatedProps extends HTMLMotionProps<"div"> {
  children: ReactNode;
  delay?: number;
  duration?: number;
  className?: string;
}

/**
 * FadeIn - Smooth opacity fade
 */
export function FadeIn({ children, delay = 0, className, ...props }: AnimatedProps) {
  return (
    <motion.div
      initial="initial"
      animate="animate"
      exit="exit"
      variants={conditionalAnimation(fadeTransition)}
      transition={{ delay }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

/**
 * SlideIn - Slide up with fade
 */
export function SlideIn({ children, delay = 0, className, ...props }: AnimatedProps) {
  return (
    <motion.div
      initial="initial"
      animate="animate"
      exit="exit"
      variants={conditionalAnimation(slideUpTransition)}
      transition={{ delay }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

/**
 * ScaleIn - Scale with fade
 */
export function ScaleIn({ children, delay = 0, className, ...props }: AnimatedProps) {
  return (
    <motion.div
      initial="initial"
      animate="animate"
      exit="exit"
      variants={conditionalAnimation(scaleTransition)}
      transition={{ delay }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

// ======================
// STAGGER ANIMATIONS
// ======================

interface StaggerProps extends AnimatedProps {
  staggerDelay?: number;
}

/**
 * StaggerContainer - Animates children in sequence
 */
export function StaggerContainer({ 
  children, 
  staggerDelay: customDelay,
  className,
  ...props 
}: StaggerProps) {
  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={staggerContainer}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

/**
 * StaggerItem - Individual item in stagger sequence
 */
export function StaggerItem({ 
  children, 
  className,
  ...props 
}: AnimatedProps) {
  return (
    <motion.div
      variants={conditionalAnimation(staggerItem)}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

// ======================
// SCROLL ANIMATIONS
// ======================

interface ScrollRevealProps extends AnimatedProps {
  threshold?: number;
  once?: boolean;
}

/**
 * ScrollReveal - Animates when element enters viewport
 */
export function ScrollReveal({ 
  children, 
  threshold = 0.2,
  once = true,
  className,
  ...props 
}: ScrollRevealProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount: threshold }}
      variants={conditionalAnimation(scrollReveal)}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

// ======================
// HOVER INTERACTIONS
// ======================

interface HoverProps extends AnimatedProps {
  scaleOnHover?: number;
  liftOnHover?: boolean;
}

/**
 * HoverScale - Scales element on hover
 */
export function HoverScale({ 
  children, 
  scaleOnHover = 1.05,
  className,
  ...props 
}: HoverProps) {
  return (
    <motion.div
      whileHover={{ scale: scaleOnHover }}
      whileTap={{ scale: scaleOnHover - 0.05 }}
      transition={springs.snappy}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

/**
 * HoverLift - Lifts element on hover with shadow
 */
export function HoverLift({ 
  children, 
  className,
  ...props 
}: AnimatedProps) {
  return (
    <motion.div
      initial={{ y: 0 }}
      whileHover={{ 
        y: -4,
        transition: springs.gentle,
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

// ======================
// SPECIAL EFFECTS
// ======================

interface PulseProps extends AnimatedProps {
  scale?: number;
  duration?: number;
}

/**
 * Pulse - Continuous pulse animation
 */
export function Pulse({ 
  children, 
  scale = 1.05,
  duration = 2,
  className,
  ...props 
}: PulseProps) {
  return (
    <motion.div
      animate={{
        scale: [1, scale, 1],
      }}
      transition={{
        duration,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

/**
 * Glow - Pulsing glow effect
 */
export function Glow({ 
  children, 
  className,
  color = "rgba(192, 58, 46, 0.3)",
  ...props 
}: AnimatedProps & { color?: string }) {
  return (
    <motion.div
      animate={{
        boxShadow: [
          `0 0 0 0 ${color.replace('0.3', '0')}`,
          `0 0 0 8px ${color}`,
          `0 0 0 0 ${color.replace('0.3', '0')}`,
        ],
      }}
      transition={{
        duration: 2,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

// ======================
// PAGE TRANSITIONS
// ======================

/**
 * PageTransition - Smooth page entrance/exit
 */
export function PageTransition({ 
  children, 
  className,
  ...props 
}: AnimatedProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

// ======================
// LOADING STATES
// ======================

/**
 * Skeleton - Loading skeleton with pulse
 */
export function Skeleton({ className, ...props }: AnimatedProps) {
  return (
    <motion.div
      animate={{
        opacity: [0.5, 1, 0.5],
      }}
      transition={{
        duration: 1.5,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      className={`bg-muted rounded ${className}`}
      {...props}
    />
  );
}

/**
 * Spinner - Loading spinner
 */
export function Spinner({ 
  className,
  size = 24,
  ...props 
}: AnimatedProps & { size?: number }) {
  return (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{
        duration: 1,
        repeat: Infinity,
        ease: "linear",
      }}
      className={className}
      style={{ width: size, height: size }}
      {...props}
    >
      <svg
        className="w-full h-full"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
    </motion.div>
  );
}

// ======================
// UTILITY COMPONENTS
// ======================

/**
 * AnimatedNumber - Animates number changes
 */
interface AnimatedNumberProps {
  value: number;
  duration?: number;
  className?: string;
  prefix?: string;
  suffix?: string;
}

export function AnimatedNumber({ 
  value, 
  duration = 0.5,
  className,
  prefix = "",
  suffix = "",
}: AnimatedNumberProps) {
  return (
    <motion.span
      key={value}
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ duration }}
      className={className}
    >
      {prefix}{value.toLocaleString()}{suffix}
    </motion.span>
  );
}

/**
 * PresenceWrapper - Adds exit animations
 */
import { AnimatePresence } from "framer-motion";

export function PresenceWrapper({ 
  children,
  mode = "wait",
}: { 
  children: ReactNode;
  mode?: "wait" | "sync" | "popLayout";
}) {
  return (
    <AnimatePresence mode={mode}>
      {children}
    </AnimatePresence>
  );
}
