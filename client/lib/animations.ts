/**
 * AUTHΞR Animation System
 * 
 * A comprehensive animation library using Framer Motion
 * Provides consistent, performance-optimized animations across the platform
 */

import { Variants, Transition } from "framer-motion";

// ======================
// SPRING PHYSICS PRESETS
// ======================

export const springs = {
  // Gentle, smooth spring for UI elements
  gentle: {
    type: "spring" as const,
    stiffness: 100,
    damping: 15,
    mass: 0.8,
  },
  // Bouncy spring for playful interactions
  bouncy: {
    type: "spring" as const,
    stiffness: 300,
    damping: 20,
    mass: 1,
  },
  // Snappy spring for quick responses
  snappy: {
    type: "spring" as const,
    stiffness: 400,
    damping: 30,
    mass: 0.5,
  },
  // Smooth spring for page transitions
  smooth: {
    type: "spring" as const,
    stiffness: 80,
    damping: 20,
    mass: 1,
  },
  // Soft spring for subtle movements
  soft: {
    type: "spring" as const,
    stiffness: 60,
    damping: 15,
    mass: 1.2,
  },
} as const;

// ======================
// EASING FUNCTIONS
// ======================

export const easings = {
  easeOut: [0.16, 1, 0.3, 1],
  easeIn: [0.7, 0, 0.84, 0],
  easeInOut: [0.87, 0, 0.13, 1],
  smooth: [0.25, 0.46, 0.45, 0.94],
  anticipate: [0.68, -0.55, 0.265, 1.55],
} as const;

// ======================
// PAGE TRANSITIONS
// ======================

export const pageTransition: Variants = {
  initial: {
    opacity: 0,
    y: 20,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: easings.easeOut,
    },
  },
  exit: {
    opacity: 0,
    y: -20,
    transition: {
      duration: 0.3,
      ease: easings.easeIn,
    },
  },
};

export const fadeTransition: Variants = {
  initial: { opacity: 0 },
  animate: { 
    opacity: 1,
    transition: {
      duration: 0.3,
      ease: easings.easeOut,
    },
  },
  exit: { 
    opacity: 0,
    transition: {
      duration: 0.2,
      ease: easings.easeIn,
    },
  },
};

export const slideUpTransition: Variants = {
  initial: {
    opacity: 0,
    y: 40,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: springs.gentle,
  },
  exit: {
    opacity: 0,
    y: -20,
    transition: {
      duration: 0.2,
      ease: easings.easeIn,
    },
  },
};

export const scaleTransition: Variants = {
  initial: {
    opacity: 0,
    scale: 0.95,
  },
  animate: {
    opacity: 1,
    scale: 1,
    transition: springs.gentle,
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    transition: {
      duration: 0.2,
      ease: easings.easeIn,
    },
  },
};

// ======================
// MICRO-INTERACTIONS
// ======================

export const hoverScale = {
  rest: { scale: 1 },
  hover: { 
    scale: 1.02,
    transition: springs.snappy,
  },
  tap: { 
    scale: 0.98,
    transition: springs.snappy,
  },
};

export const hoverLift = {
  rest: { 
    y: 0,
    boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)",
  },
  hover: { 
    y: -4,
    boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
    transition: springs.gentle,
  },
};

export const pulseAnimation = {
  scale: [1, 1.05, 1],
  transition: {
    duration: 2,
    repeat: Infinity,
    ease: "easeInOut",
  },
};

export const glowAnimation = {
  boxShadow: [
    "0 0 0 0 rgba(192, 58, 46, 0)",
    "0 0 0 4px rgba(192, 58, 46, 0.1)",
    "0 0 0 0 rgba(192, 58, 46, 0)",
  ],
  transition: {
    duration: 2,
    repeat: Infinity,
    ease: "easeInOut",
  },
};

// ======================
// STAGGER ANIMATIONS
// ======================

export const staggerContainer: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
};

export const staggerItem: Variants = {
  initial: {
    opacity: 0,
    y: 20,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: springs.gentle,
  },
};

export const staggerFast: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.05,
    },
  },
};

export const staggerSlow: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.2,
    },
  },
};

// ======================
// MODAL ANIMATIONS
// ======================

export const modalBackdrop: Variants = {
  initial: { opacity: 0 },
  animate: { 
    opacity: 1,
    transition: { duration: 0.2 },
  },
  exit: { 
    opacity: 0,
    transition: { duration: 0.2 },
  },
};

export const modalContent: Variants = {
  initial: {
    opacity: 0,
    scale: 0.95,
    y: 20,
  },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: springs.gentle,
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    y: 10,
    transition: {
      duration: 0.2,
      ease: easings.easeIn,
    },
  },
};

export const drawerSlide: Variants = {
  initial: {
    x: "100%",
  },
  animate: {
    x: 0,
    transition: springs.smooth,
  },
  exit: {
    x: "100%",
    transition: springs.snappy,
  },
};

// ======================
// SCROLL ANIMATIONS
// ======================

export const scrollReveal: Variants = {
  hidden: {
    opacity: 0,
    y: 50,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: springs.gentle,
  },
};

export const parallaxConfig = {
  slow: { y: [0, 30] },
  medium: { y: [0, 50] },
  fast: { y: [0, 80] },
};

// ======================
// LOADING ANIMATIONS
// ======================

export const spinnerVariants: Variants = {
  animate: {
    rotate: 360,
    transition: {
      duration: 1,
      repeat: Infinity,
      ease: "linear",
    },
  },
};

export const skeletonPulse: Variants = {
  animate: {
    opacity: [0.5, 1, 0.5],
    transition: {
      duration: 1.5,
      repeat: Infinity,
      ease: "easeInOut",
    },
  },
};

export const dotsLoading: Variants = {
  animate: {
    y: [0, -10, 0],
    transition: {
      duration: 0.6,
      repeat: Infinity,
      ease: "easeInOut",
    },
  },
};

// ======================
// CARD ANIMATIONS
// ======================

export const cardHover: Variants = {
  rest: {
    scale: 1,
    y: 0,
  },
  hover: {
    scale: 1.02,
    y: -4,
    transition: springs.snappy,
  },
};

export const cardExpand: Variants = {
  collapsed: {
    height: 0,
    opacity: 0,
    transition: springs.gentle,
  },
  expanded: {
    height: "auto",
    opacity: 1,
    transition: springs.gentle,
  },
};

// ======================
// UTILITY FUNCTIONS
// ======================

/**
 * Get reduced motion preference
 */
export const prefersReducedMotion = () => {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

/**
 * Conditional animation - respects user's motion preferences
 */
export const conditionalAnimation = (animation: Variants): Variants => {
  if (prefersReducedMotion()) {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
    };
  }
  return animation;
};

/**
 * Create stagger delay
 */
export const staggerDelay = (index: number, baseDelay = 0.05): number => {
  return index * baseDelay;
};

/**
 * Smooth scroll to element
 */
export const smoothScrollTo = (elementId: string) => {
  const element = document.getElementById(elementId);
  if (element) {
    element.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }
};

// ======================
// PERFORMANCE CONFIGS
// ======================

export const performanceConfig = {
  // Use GPU acceleration
  style: {
    willChange: "transform, opacity",
  },
  // Optimize layout calculations
  layout: true,
  // Use transform instead of position
  layoutId: undefined,
};
