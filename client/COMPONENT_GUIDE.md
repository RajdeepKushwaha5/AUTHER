/**
 * AUTHΞR Component Usage Guide
 * Quick reference for using the enhanced component library
 */

// ============================================
// ICONS - Use SVG icons instead of emojis
// ============================================

import {
  // Social & Interaction
  HeartIcon,
  CommentIcon,
  ShareIcon,
  BookmarkIcon,
  TrendingIcon,
  FireIcon,
  
  // Content & Media
  ImageIcon,
  VideoIcon,
  FileIcon,
  LinkIcon,
  
  // User & Profile
  UserIcon,
  UsersIcon,
  VerifiedIcon,
  BadgeIcon,
  
  // Navigation
  HomeIcon,
  CompassIcon,
  LayoutDashboardIcon,
  LibraryIcon,
  
  // Actions
  SettingsIcon,
  EditIcon,
  TrashIcon,
  MoreIcon,
  PlusIcon,
  
  // Blockchain & Wallet
  WalletIcon,
  CoinIcon,
  NftIcon,
  
  // Status & Feedback
  CheckIcon,
  XIcon,
  AlertIcon,
  InfoIcon,
  LoaderIcon,
  
  // Stats & Analytics
  BarChartIcon,
  EyeIcon,
  CalendarIcon,
  ClockIcon,
  
  // Feature Icons
  PenIcon,
  BookIcon,
  SparkleIcon,
  PaletteIcon,
} from '@/components/ui/icons';

// Usage:
<HeartIcon size={24} className="text-red-500" />
<VerifiedIcon size={16} className="text-accent" />

// ============================================
// LOADING STATES - Show loading indicators
// ============================================

import {
  Loading,
  LoadingSpinner,
  LoadingDots,
  LoadingPulse,
  Skeleton,
  CardSkeleton,
  PostSkeleton,
  ProfileSkeleton,
  DashboardSkeleton,
  GridSkeleton,
  ListSkeleton,
  TableSkeleton,
  PageLoading,
  FullPageLoading,
  InlineLoading,
} from '@/components/ui/loading';

// Full page loading
if (isLoading) {
  return <PageLoading text="Loading posts..." />;
}

// Inline loading
<Button disabled={isSubmitting}>
  {isSubmitting ? <InlineLoading text="Saving..." /> : "Save Post"}
</Button>

// Skeleton for specific layouts
if (isLoading) {
  return <ProfileSkeleton />;
}

// Grid of skeletons
if (isLoading) {
  return <GridSkeleton count={6} />;
}

// ============================================
// ERROR HANDLING - Show helpful errors
// ============================================

import {
  ErrorMessage,
  InlineError,
  EmptyState,
  NotFound,
  NoResults,
  ErrorBoundary,
  FieldError,
} from '@/components/ui/error';

// Full error with retry
if (isError) {
  return (
    <ErrorMessage
      title="Failed to load data"
      message={error.message}
      retry={() => refetch()}
    />
  );
}

// Empty state with action
if (items.length === 0) {
  return (
    <EmptyState
      icon={<BookIcon size={48} />}
      title="No stories yet"
      description="Start writing your first story"
      action={
        <Button onClick={() => navigate('/editor')}>
          Create Story
        </Button>
      }
    />
  );
}

// Form field error
<Input {...field} />
<FieldError error={errors.email?.message} />

// Error boundary for entire section
<ErrorBoundary>
  <ComplexComponent />
</ErrorBoundary>

// No search results
if (searchResults.length === 0 && query) {
  return <NoResults query={query} suggestions={["try different keywords"]} />;
}

// ============================================
// BUTTONS - Use consistent button styles
// ============================================

import { Button } from '@/components/ui/button';

// Primary action
<Button onClick={handleClick}>
  <PlusIcon size={16} />
  Create Story
</Button>

// Secondary action
<Button variant="outline" onClick={handleClick}>
  Cancel
</Button>

// Destructive action
<Button variant="destructive" onClick={handleDelete}>
  <TrashIcon size={16} />
  Delete
</Button>

// Loading state
<Button disabled={isLoading}>
  {isLoading ? (
    <>
      <LoaderIcon size={16} />
      Saving...
    </>
  ) : (
    'Save'
  )}
</Button>

// Gradient button (special CTA)
<Button variant="gradient" size="lg">
  Start Writing
</Button>

// ============================================
// RESPONSIVE DESIGN - Mobile-first approach
// ============================================

// Use Tailwind responsive prefixes
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {/* Mobile: 1 column, Tablet: 2 columns, Desktop: 3 columns */}
</div>

// Hide on mobile, show on desktop
<div className="hidden md:block">Desktop only</div>

// Show on mobile, hide on desktop
<div className="block md:hidden">Mobile only</div>

// Responsive text sizes
<h1 className="text-2xl md:text-3xl lg:text-4xl font-bold">
  Responsive Heading
</h1>

// Responsive padding
<div className="p-4 md:p-6 lg:p-8">Content</div>

// ============================================
// ANIMATIONS - Use Framer Motion
// ============================================

import { motion } from 'framer-motion';
import { HoverLift, FadeIn, StaggerContainer, StaggerItem } from '@/components/ui/animated';

// Simple hover lift
<HoverLift>
  <Card>Content</Card>
</HoverLift>

// Fade in on mount
<FadeIn>
  <div>Content appears</div>
</FadeIn>

// Stagger children animations
<StaggerContainer>
  {items.map((item) => (
    <StaggerItem key={item.id}>
      <Card>{item.title}</Card>
    </StaggerItem>
  ))}
</StaggerContainer>

// Custom motion
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  whileHover={{ scale: 1.05 }}
  whileTap={{ scale: 0.95 }}
>
  Content
</motion.div>

// ============================================
// FORMS - Proper form handling
// ============================================

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { FieldError } from '@/components/ui/error';

const [email, setEmail] = useState('');
const [errors, setErrors] = useState({});
const [isSubmitting, setIsSubmitting] = useState(false);

<form onSubmit={handleSubmit}>
  <div className="space-y-2">
    <Label htmlFor="email">Email</Label>
    <Input
      id="email"
      type="email"
      value={email}
      onChange={(e) => setEmail(e.target.value)}
      placeholder="your@email.com"
    />
    <FieldError error={errors.email} />
  </div>
  
  <Button type="submit" disabled={isSubmitting}>
    {isSubmitting ? <InlineLoading text="Submitting..." /> : 'Submit'}
  </Button>
</form>

// ============================================
// CARDS - Consistent card styling
// ============================================

import { Card } from '@/components/ui/card';

<Card className="p-6 hover:border-accent transition-colors">
  <h3 className="font-bold text-lg mb-2">Card Title</h3>
  <p className="text-muted-foreground">Card content</p>
</Card>

// Glass effect card
<Card className="glass border-border/50">
  Content with glass morphism
</Card>

// ============================================
// MODALS/DIALOGS - Accessible modals
// ============================================

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

<Dialog open={isOpen} onOpenChange={setIsOpen}>
  <DialogTrigger asChild>
    <Button>Open Modal</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Modal Title</DialogTitle>
      <DialogDescription>
        Modal description text
      </DialogDescription>
    </DialogHeader>
    <div>Modal content</div>
  </DialogContent>
</Dialog>

// ============================================
// BADGES - Status indicators
// ============================================

import { Badge } from '@/components/ui/badge';

<Badge>Default</Badge>
<Badge variant="secondary">Secondary</Badge>
<Badge variant="destructive">Error</Badge>
<Badge variant="outline">Outline</Badge>

// With icon
<Badge>
  <CheckIcon size={12} />
  Verified
</Badge>

// ============================================
// TOOLTIPS - Helpful hints
// ============================================

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

<TooltipProvider>
  <Tooltip>
    <TooltipTrigger asChild>
      <Button variant="ghost" size="icon">
        <InfoIcon size={16} />
      </Button>
    </TooltipTrigger>
    <TooltipContent>
      <p>Helpful information</p>
    </TooltipContent>
  </Tooltip>
</TooltipProvider>

// ============================================
// ACCESSIBILITY - ARIA labels
// ============================================

// Buttons with icons only
<button aria-label="Delete post">
  <TrashIcon size={16} />
</button>

// Images
<img src={url} alt="Descriptive alt text" />

// Form inputs
<Label htmlFor="name">Name</Label>
<Input id="name" aria-describedby="name-error" />
<span id="name-error" role="alert">{error}</span>

// ============================================
// BEST PRACTICES
// ============================================

// 1. Always show loading states
// 2. Always handle errors gracefully
// 3. Always provide empty states
// 4. Always use semantic HTML
// 5. Always include accessibility attributes
// 6. Always test on mobile, tablet, and desktop
// 7. Always use TypeScript types
// 8. Always handle edge cases
// 9. Always provide user feedback
// 10. Always optimize performance
