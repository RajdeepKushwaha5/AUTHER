/**
 * Index.tsx Enhancement Plan
 * 
 * FIXES TO IMPLEMENT:
 * 
 * 1. TYPESCRIPT IMPROVEMENTS:
 *    - Add FeaturedCreator, Testimonial type imports ✓
 *    - Type the FEATURED_CREATORS array properly
 *    - Type the TESTIMONIALS array properly
 *    - Add explicit return types to component functions
 *    - Add null-safety checks for API responses
 * 
 * 2. ACCESSIBILITY FIXES:
 *    - Add aria-label to carousel scroll buttons
 *    - Implement keyboard navigation (ArrowLeft/Right) for carousel
 *    - Add skip-to-content link at top
 *    - Improve alt text for creator avatars (use real names)
 *    - Add role="region" with aria-labelledby for major sections
 *    - Ensure focus indicators visible on all interactive elements
 *    - Add aria-live regions for dynamic content updates
 * 
 * 3. MISSING FUNCTIONALITY:
 *    - Create /testimonials route and page
 *    - Implement real loadMoreCreators API call
 *    - Add Socket.IO listener for real-time trending updates
 *    - Add search/filter capability
 * 
 * 4. PERFORMANCE OPTIMIZATIONS:
 *    - Lazy load images with loading="lazy"
 *    - Add intersection observer for scroll animations
 *    - Optimize animations with will-change CSS
 *    - Implement image srcset for responsive images
 *    - Prefetch trending posts data
 * 
 * 5. ERROR HANDLING:
 *    - Wrap API hooks in error boundaries
 *    - Add retry logic for failed requests
 *    - Improve error messaging
 *    - Add fallback UI for errors
 * 
 * 6. TESTING:
 *    - Create Index.test.tsx with RTL
 *    - Add tests for hero CTA clicks
 *    - Add tests for carousel navigation
 *    - Add tests for trending posts loading
 *    - Add accessibility tests with jest-axe
 * 
 * 7. API SCHEMA ALIGNMENT:
 *    - Verify useTrending returns correct Post type
 *    - Verify useInfinitePosts pagination structure
 *    - Add proper type guards for null checks
 * 
 * IMPLEMENTATION ORDER:
 * 1. Add TypeScript types first
 * 2. Add accessibility attributes
 * 3. Create missing pages/routes
 * 4. Add performance optimizations
 * 5. Implement error boundaries
 * 6. Write tests
 * 7. Generate completion report
 */

// SKIP-TO-CONTENT LINK (Add at very top of Layout component)
const SkipToContent = () => (
  <a
    href="#main-content"
    className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-accent focus:text-accent-foreground focus:rounded-md"
  >
    Skip to main content
  </a>
);

// KEYBOARD NAVIGATION HOOK FOR CAROUSEL
import { useEffect, useCallback } from 'react';

const useCarouselKeyboard = (scrollLeft: () => void, scrollRight: () => void) => {
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.target instanceof HTMLElement && e.target.closest('[role="region"]')) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        scrollLeft();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        scrollRight();
      }
    }
  }, [scrollLeft, scrollRight]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
};

// LAZY IMAGE COMPONENT
import { useState, useEffect, useRef } from 'react';

interface LazyImageProps {
  src: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
}

const LazyImage: React.FC<LazyImageProps> = ({ src, alt, className, width, height }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (!imgRef.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '50px' }
    );

    observer.observe(imgRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <img
      ref={imgRef}
      src={isInView ? src : undefined}
      alt={alt}
      className={`${className} ${!isLoaded ? 'opacity-0' : 'opacity-100 transition-opacity duration-300'}`}
      width={width}
      height={height}
      loading="lazy"
      onLoad={() => setIsLoaded(true)}
    />
  );
};

// ERROR BOUNDARY FOR API SECTIONS
import React, { Component, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

class IndexErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Index page error:', error, errorInfo);
    this.props.onError?.(error);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="text-center py-20">
          <p className="text-muted-foreground">Something went wrong. Please refresh the page.</p>
        </div>
      );
    }

    return this.props.children;
  }
}

export {
  SkipToContent,
  useCarouselKeyboard,
  LazyImage,
  IndexErrorBoundary
};
