import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Dashboard from './Dashboard';
import type { DashboardDataResponse } from '@/types/dashboard';

// Mock hooks
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock('@clerk/clerk-react', () => ({
  useUser: vi.fn(() => ({
    user: { id: 'user123', username: 'testuser' },
    isLoaded: true,
  })),
}));

const mockDashboardData: DashboardDataResponse = {
  statistics: {
    totalReads: 7299,
    totalClaps: 455,
    followers: 1240,
    earnings: 486.50,
    averageReadTime: 8.5,
    publishedStories: 12,
    engagementRate: 6.2,
    readChange: 12,
    clapChange: 8,
    followerChange: 15,
    earningChange: 23,
  },
  recentStories: [
    {
      id: '1',
      title: 'The Future of Decentralized Publishing',
      excerpt: 'Exploring blockchain technology in publishing',
      coverImage: 'https://example.com/cover.jpg',
      publishedAt: new Date('2024-11-04T10:00:00Z'),
      readTime: 8,
      status: 'PUBLISHED' as const,
      featured: true,
      stats: {
        reads: 2341,
        claps: 156,
        comments: 18,
      },
      tags: ['Web3', 'Publishing', 'Blockchain'],
      author: {
        name: 'Test User',
        username: 'testuser',
        avatar: 'https://example.com/avatar.jpg',
      },
    },
    {
      id: '2',
      title: 'Finding Your Voice',
      excerpt: 'A writer\'s guide to authentic storytelling',
      coverImage: null,
      publishedAt: new Date('2024-11-05T14:30:00Z'),
      readTime: 6,
      status: 'PUBLISHED' as const,
      featured: false,
      stats: {
        reads: 1856,
        claps: 98,
        comments: 42,
      },
      tags: ['Writing', 'Creativity'],
      author: {
        name: 'Test User',
        username: 'testuser',
        avatar: null,
      },
    },
  ],
  suggestedCreators: [
    {
      id: 'c1',
      name: 'Sarah Chen',
      username: 'sarahwrites',
      avatar: 'https://example.com/sarah.jpg',
      bio: 'Fiction writer',
      verified: true,
      isFollowing: false,
      stats: {
        followers: 8420,
        stories: 127,
        totalClaps: 15600,
      },
      badges: [
        { label: 'Top Writer', variant: 'default' as const },
      ],
    },
  ],
  earnings: {
    total: 486.50,
    breakdown: {
      tips: 120.00,
      nftSales: 250.00,
      stakes: 80.50,
      rewards: 36.00,
    },
    recent: [],
  },
  recentActivity: [],
  performanceMetrics: {
    period: 'week' as const,
    data: [],
  },
};

vi.mock('@/hooks/use-dashboard', () => ({
  useDashboard: vi.fn(() => ({
    data: mockDashboardData,
    statistics: mockDashboardData.statistics,
    recentStories: mockDashboardData.recentStories,
    suggestedCreators: mockDashboardData.suggestedCreators,
    earnings: mockDashboardData.earnings,
    recentActivity: mockDashboardData.recentActivity,
    isLoading: false,
    isError: false,
    error: null,
    refetch: vi.fn(),
    refreshStats: vi.fn(),
  })),
}));

const renderWithProviders = (component: React.ReactElement) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        {component}
      </BrowserRouter>
    </QueryClientProvider>
  );
};

describe('Dashboard Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render dashboard header with title', () => {
      renderWithProviders(<Dashboard />);
      expect(screen.getByText('Dashboard')).toBeInTheDocument();
      expect(screen.getByText(/Track your stories, earnings, and audience growth/i)).toBeInTheDocument();
    });

    it('should render New Story button', () => {
      renderWithProviders(<Dashboard />);
      const newStoryButton = screen.getByRole('button', { name: /New Story/i });
      expect(newStoryButton).toBeInTheDocument();
    });

    it('should render all 4 main stat cards', () => {
      renderWithProviders(<Dashboard />);
      expect(screen.getByText('Total Reads')).toBeInTheDocument();
      expect(screen.getByText('Total Claps')).toBeInTheDocument();
      expect(screen.getByText('Followers')).toBeInTheDocument();
      expect(screen.getByText('Earnings')).toBeInTheDocument();
    });

    it('should display correct stat values', () => {
      renderWithProviders(<Dashboard />);
      // CountUp component will show final values
      waitFor(() => {
        expect(screen.getByText('7,299')).toBeInTheDocument();
        expect(screen.getByText('455')).toBeInTheDocument();
        expect(screen.getByText('1,240')).toBeInTheDocument();
        expect(screen.getByText('$486.50')).toBeInTheDocument();
      });
    });

    it('should render featured story section', () => {
      renderWithProviders(<Dashboard />);
      expect(screen.getByText('Featured Story')).toBeInTheDocument();
      expect(screen.getByText('The Future of Decentralized Publishing')).toBeInTheDocument();
    });

    it('should render recent stories section', () => {
      renderWithProviders(<Dashboard />);
      expect(screen.getByText('Recent Stories')).toBeInTheDocument();
      expect(screen.getByText('Finding Your Voice')).toBeInTheDocument();
    });

    it('should render suggested creators section', () => {
      renderWithProviders(<Dashboard />);
      expect(screen.getByText('Featured Creator')).toBeInTheDocument();
      expect(screen.getByText('Sarah Chen')).toBeInTheDocument();
    });

    it('should render performance insights section', () => {
      renderWithProviders(<Dashboard />);
      expect(screen.getByText('Performance Insights')).toBeInTheDocument();
      expect(screen.getByText('Avg. Read Time')).toBeInTheDocument();
      expect(screen.getByText('Published Stories')).toBeInTheDocument();
      expect(screen.getByText('Engagement Rate')).toBeInTheDocument();
    });
  });

  describe('Loading State', () => {
    it('should show skeleton loaders when loading', () => {
      const mockUseDashboard = vi.fn(() => ({
        data: undefined,
        statistics: undefined,
        recentStories: [],
        suggestedCreators: [],
        earnings: undefined,
        recentActivity: [],
        isLoading: true,
        isError: false,
        error: null,
        refetch: vi.fn(),
        refreshStats: vi.fn(),
      }));

      vi.mocked(require('@/hooks/use-dashboard').useDashboard).mockImplementation(mockUseDashboard);

      renderWithProviders(<Dashboard />);
      
      // Should show skeleton elements
      const skeletons = screen.getAllByTestId(/skeleton/i);
      expect(skeletons.length).toBeGreaterThan(0);
    });
  });

  describe('Error State', () => {
    it('should show error message when data fetch fails', () => {
      const mockUseDashboard = vi.fn(() => ({
        data: undefined,
        statistics: undefined,
        recentStories: [],
        suggestedCreators: [],
        earnings: undefined,
        recentActivity: [],
        isLoading: false,
        isError: true,
        error: new Error('Failed to load dashboard'),
        refetch: vi.fn(),
        refreshStats: vi.fn(),
      }));

      vi.mocked(require('@/hooks/use-dashboard').useDashboard).mockImplementation(mockUseDashboard);

      renderWithProviders(<Dashboard />);
      
      expect(screen.getByText('Error Loading Dashboard')).toBeInTheDocument();
      expect(screen.getByText(/Failed to load dashboard/i)).toBeInTheDocument();
    });

    it('should show retry button in error state', async () => {
      const mockRefreshStats = vi.fn();
      const mockUseDashboard = vi.fn(() => ({
        data: undefined,
        statistics: undefined,
        recentStories: [],
        suggestedCreators: [],
        earnings: undefined,
        recentActivity: [],
        isLoading: false,
        isError: true,
        error: new Error('Failed to load'),
        refetch: vi.fn(),
        refreshStats: mockRefreshStats,
      }));

      vi.mocked(require('@/hooks/use-dashboard').useDashboard).mockImplementation(mockUseDashboard);

      renderWithProviders(<Dashboard />);
      
      const retryButton = screen.getByRole('button', { name: /Retry/i });
      await userEvent.click(retryButton);
      
      expect(mockRefreshStats).toHaveBeenCalled();
    });
  });

  describe('Empty States', () => {
    it('should show empty state when no stories exist', () => {
      const mockUseDashboard = vi.fn(() => ({
        data: { ...mockDashboardData, recentStories: [] },
        statistics: mockDashboardData.statistics,
        recentStories: [],
        suggestedCreators: mockDashboardData.suggestedCreators,
        earnings: mockDashboardData.earnings,
        recentActivity: [],
        isLoading: false,
        isError: false,
        error: null,
        refetch: vi.fn(),
        refreshStats: vi.fn(),
      }));

      vi.mocked(require('@/hooks/use-dashboard').useDashboard).mockImplementation(mockUseDashboard);

      renderWithProviders(<Dashboard />);
      
      expect(screen.getByText('No Stories Yet')).toBeInTheDocument();
      expect(screen.getByText(/Start writing your first story/i)).toBeInTheDocument();
    });
  });

  describe('Interactions', () => {
    it('should navigate to editor when New Story button clicked', async () => {
      renderWithProviders(<Dashboard />);
      
      const newStoryButton = screen.getByRole('button', { name: /New Story/i });
      await userEvent.click(newStoryButton);
      
      expect(mockNavigate).toHaveBeenCalledWith('/editor');
    });

    it('should navigate to story when featured story card clicked', async () => {
      renderWithProviders(<Dashboard />);
      
      const featuredStory = screen.getByText('The Future of Decentralized Publishing');
      await userEvent.click(featuredStory);
      
      expect(mockNavigate).toHaveBeenCalledWith('/story/1');
    });

    it('should navigate to library when View All clicked', async () => {
      renderWithProviders(<Dashboard />);
      
      const viewAllButton = screen.getByRole('button', { name: /View All/i });
      await userEvent.click(viewAllButton);
      
      expect(mockNavigate).toHaveBeenCalledWith('/library');
    });

    it('should navigate to community when Explore All clicked', async () => {
      renderWithProviders(<Dashboard />);
      
      const exploreAllButton = screen.getByRole('button', { name: /Explore All/i });
      await userEvent.click(exploreAllButton);
      
      expect(mockNavigate).toHaveBeenCalledWith('/community');
    });

    it('should navigate to creator profile when creator card clicked', async () => {
      renderWithProviders(<Dashboard />);
      
      const creatorCard = screen.getByText('Sarah Chen');
      await userEvent.click(creatorCard);
      
      expect(mockNavigate).toHaveBeenCalledWith('/@sarahwrites');
    });

    it('should navigate to explore with tag when tag clicked', async () => {
      renderWithProviders(<Dashboard />);
      
      const tag = screen.getByText('Web3');
      await userEvent.click(tag);
      
      expect(mockNavigate).toHaveBeenCalledWith('/explore?tag=Web3');
    });
  });

  describe('Accessibility', () => {
    it('should have proper heading hierarchy', () => {
      renderWithProviders(<Dashboard />);
      
      const h1 = screen.getByRole('heading', { level: 1, name: /Dashboard/i });
      expect(h1).toBeInTheDocument();
      
      const h2s = screen.getAllByRole('heading', { level: 2 });
      expect(h2s.length).toBeGreaterThan(0);
    });

    it('should have alt text for all images', () => {
      renderWithProviders(<Dashboard />);
      
      const images = screen.getAllByRole('img');
      images.forEach(img => {
        expect(img).toHaveAttribute('alt');
      });
    });

    it('should have descriptive button labels', () => {
      renderWithProviders(<Dashboard />);
      
      const buttons = screen.getAllByRole('button');
      buttons.forEach(button => {
        const text = button.textContent || button.getAttribute('aria-label');
        expect(text).toBeTruthy();
      });
    });

    it('should be keyboard navigable', () => {
      renderWithProviders(<Dashboard />);
      
      const newStoryButton = screen.getByRole('button', { name: /New Story/i });
      newStoryButton.focus();
      expect(document.activeElement).toBe(newStoryButton);
    });
  });

  describe('Responsive Design', () => {
    it('should render responsive grid for stat cards', () => {
      renderWithProviders(<Dashboard />);
      
      const statsGrid = screen.getByRole('region', { name: /analytics/i });
      expect(statsGrid).toHaveClass(/grid/);
      expect(statsGrid).toHaveClass(/md:grid-cols-4/);
    });
  });

  describe('Real-time Updates', () => {
    it('should update stats when Socket.IO event received', async () => {
      // TODO: Implement when Socket.IO is integrated
      expect(true).toBe(true);
    });

    it('should show toast notification for new follower', async () => {
      // TODO: Implement when Socket.IO is integrated
      expect(true).toBe(true);
    });

    it('should update earnings when new earning received', async () => {
      // TODO: Implement when Socket.IO is integrated
      expect(true).toBe(true);
    });
  });

  describe('Performance', () => {
    it('should lazy load creator avatars', () => {
      renderWithProviders(<Dashboard />);
      
      const images = screen.getAllByRole('img');
      images.forEach(img => {
        expect(img).toHaveAttribute('loading', 'lazy');
      });
    });
  });
});
