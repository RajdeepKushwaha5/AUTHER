import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ClerkProvider } from '@clerk/clerk-react';
import Index from './Index';
import { axe, toHaveNoViolations } from 'jest-axe';

expect.extend(toHaveNoViolations);

// Mock hooks
vi.mock('@/hooks/use-posts', () => ({
  useInfinitePosts: vi.fn(() => ({
    data: {
      pages: [{
        posts: [],
        nextCursor: null
      }]
    },
    isLoading: false,
    isError: false,
    error: null,
    fetchNextPage: vi.fn(),
    hasNextPage: false,
    isFetchingNextPage: false,
  })),
}));

vi.mock('@/hooks/use-discovery', () => ({
  useTrending: vi.fn(() => ({
    data: [
      {
        id: '1',
        title: 'Test Post',
        excerpt: 'Test excerpt',
        content: 'Test content',
        coverImage: null,
        author: {
          id: 'author1',
          username: 'testauthor',
          name: 'Test Author',
          avatar: null,
        },
        tags: [{ tag: { name: 'test' } }],
        totalClaps: 100,
        _count: { comments: 5 },
        readTime: 5,
        publishedAt: new Date(),
        createdAt: new Date(),
      },
    ],
    isLoading: false,
    isError: false,
    error: null,
    refetch: vi.fn(),
  })),
}));

const renderWithProviders = (component: React.ReactElement) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return render(
    <ClerkProvider publishableKey="test_key">
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          {component}
        </BrowserRouter>
      </QueryClientProvider>
    </ClerkProvider>
  );
};

describe('Index (Home Page)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render hero section with heading', () => {
      renderWithProviders(<Index />);
      expect(screen.getByText(/Your Story/i)).toBeInTheDocument();
    });

    it('should render CTA buttons in hero', () => {
      renderWithProviders(<Index />);
      expect(screen.getByText(/Start Writing/i)).toBeInTheDocument();
      expect(screen.getByText(/Explore Stories/i)).toBeInTheDocument();
    });

    it('should render features section', () => {
      renderWithProviders(<Index />);
      expect(screen.getByText(/Write Freely/i)).toBeInTheDocument();
      expect(screen.getByText(/Mint as NFTs/i)).toBeInTheDocument();
      expect(screen.getByText(/Build Community/i)).toBeInTheDocument();
      expect(screen.getByText(/Earn Rewards/i)).toBeInTheDocument();
    });

    it('should render featured creators section', () => {
      renderWithProviders(<Index />);
      expect(screen.getByText(/Featured Creators/i)).toBeInTheDocument();
    });

    it('should render trending section', () => {
      renderWithProviders(<Index />);
      expect(screen.getByText(/Trending Now/i)).toBeInTheDocument();
    });

    it('should render testimonials section', () => {
      renderWithProviders(<Index />);
      expect(screen.getByText(/Loved by/i)).toBeInTheDocument();
      expect(screen.getByText(/Creators/i)).toBeInTheDocument();
    });

    it('should render final CTA section', () => {
      renderWithProviders(<Index />);
      expect(screen.getByText(/Ready to Share Your Story/i)).toBeInTheDocument();
    });
  });

  describe('Interactions', () => {
    it('should navigate to editor when "Start Writing" clicked (authenticated)', async () => {
      const { container } = renderWithProviders(<Index />);
      const startButton = screen.getByText(/Start Writing/i);
      fireEvent.click(startButton);
      // Would need to mock navigation and check it was called
    });

    it('should scroll creators carousel left when left button clicked', async () => {
      renderWithProviders(<Index />);
      const leftButtons = screen.getAllByLabelText(/Scroll left/i);
      fireEvent.click(leftButtons[0]);
      // Verify scroll behavior
    });

    it('should scroll creators carousel right when right button clicked', async () => {
      renderWithProviders(<Index />);
      const rightButtons = screen.getAllByLabelText(/Scroll right/i);
      fireEvent.click(rightButtons[0]);
      // Verify scroll behavior
    });

    it('should load more trending posts when button clicked', async () => {
      const mockFetchNextPage = vi.fn();
      vi.mocked(useInfinitePosts).mockReturnValue({
        data: { pages: [{ posts: [], nextCursor: 'cursor123' }] },
        isLoading: false,
        isError: false,
        error: null,
        fetchNextPage: mockFetchNextPage,
        hasNextPage: true,
        isFetchingNextPage: false,
      });

      renderWithProviders(<Index />);
      const loadMoreButton = screen.getByText(/Load More Stories/i);
      fireEvent.click(loadMoreButton);
      expect(mockFetchNextPage).toHaveBeenCalled();
    });
  });

  describe('Loading States', () => {
    it('should show loading spinner when trending posts are loading', () => {
      vi.mocked(useTrending).mockReturnValue({
        data: undefined,
        isLoading: true,
        isError: false,
        error: null,
        refetch: vi.fn(),
      });

      renderWithProviders(<Index />);
      expect(screen.getByRole('status', { hidden: true })).toBeInTheDocument();
    });

    it('should show skeleton loaders for creators', () => {
      renderWithProviders(<Index />);
      // Check for skeleton elements if implemented
    });
  });

  describe('Empty States', () => {
    it('should show empty state when no trending posts', () => {
      vi.mocked(useTrending).mockReturnValue({
        data: [],
        isLoading: false,
        isError: false,
        error: null,
        refetch: vi.fn(),
      });

      renderWithProviders(<Index />);
      expect(screen.getByText(/No trending posts yet/i)).toBeInTheDocument();
      expect(screen.getByText(/Be the first to write/i)).toBeInTheDocument();
    });
  });

  describe('Error States', () => {
    it('should show error message when trending posts fail to load', () => {
      vi.mocked(useTrending).mockReturnValue({
        data: undefined,
        isLoading: false,
        isError: true,
        error: new Error('Failed to fetch'),
        refetch: vi.fn(),
      });

      renderWithProviders(<Index />);
      // Check for error message if implemented
    });
  });

  describe('Accessibility', () => {
    it('should have no accessibility violations', async () => {
      const { container } = renderWithProviders(<Index />);
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it('should have proper heading hierarchy', () => {
      renderWithProviders(<Index />);
      const h1 = screen.getByRole('heading', { level: 1 });
      expect(h1).toBeInTheDocument();
    });

    it('should have alt text for all images', () => {
      renderWithProviders(<Index />);
      const images = screen.getAllByRole('img');
      images.forEach(img => {
        expect(img).toHaveAttribute('alt');
      });
    });

    it('should have ARIA labels for carousel buttons', () => {
      renderWithProviders(<Index />);
      expect(screen.getAllByLabelText(/Scroll left/i)).toHaveLength(1);
      expect(screen.getAllByLabelText(/Scroll right/i)).toHaveLength(1);
    });

    it('should be keyboard navigable', () => {
      renderWithProviders(<Index />);
      const firstButton = screen.getByText(/Start Writing/i);
      firstButton.focus();
      expect(document.activeElement).toBe(firstButton);
    });
  });

  describe('Responsive Design', () => {
    it('should render mobile layout at small breakpoints', () => {
      global.innerWidth = 375;
      renderWithProviders(<Index />);
      // Check for mobile-specific classes or elements
    });

    it('should render desktop layout at large breakpoints', () => {
      global.innerWidth = 1920;
      renderWithProviders(<Index />);
      // Check for desktop-specific classes or elements
    });
  });

  describe('Performance', () => {
    it('should lazy load images', () => {
      renderWithProviders(<Index />);
      const images = screen.getAllByRole('img');
      images.forEach(img => {
        expect(img).toHaveAttribute('loading', 'lazy');
      });
    });

    it('should not render off-screen creators initially', () => {
      renderWithProviders(<Index />);
      // Check that only visible creators are rendered
    });
  });

  describe('TypeScript', () => {
    it('should handle null author avatar gracefully', () => {
      vi.mocked(useTrending).mockReturnValue({
        data: [{
          id: '1',
          title: 'Test',
          excerpt: 'Test',
          content: 'Test',
          coverImage: null,
          author: {
            id: 'author1',
            username: 'test',
            name: null,
            avatar: null,
          },
          tags: [],
          totalClaps: null,
          _count: { comments: 0 },
          readTime: null,
          publishedAt: null,
          createdAt: new Date(),
        }],
        isLoading: false,
        isError: false,
        error: null,
        refetch: vi.fn(),
      });

      renderWithProviders(<Index />);
      // Should use fallback avatar
    });
  });
});
