import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useUser, UserButton, SignedIn, SignedOut } from "@clerk/clerk-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Menu, Search, Moon, Sun, Bell, Wallet } from "lucide-react";
import { ConnectWallet } from "./ConnectWallet";
import { NotificationsPanel } from "./NotificationsPanel";
import { LocaleSwitcher } from "./LocaleSwitcher";
import { springs } from "@/lib/animations";

interface HeaderProps {
  onToggleNav?: () => void;
}

export function Header({ onToggleNav }: HeaderProps) {
  const navigate = useNavigate();
  const { user } = useUser();
  const [isDark, setIsDark] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const isDarkMode = document.documentElement.classList.contains("dark");
    setIsDark(isDarkMode);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleTheme = () => {
    const isDarkMode = document.documentElement.classList.contains("dark");
    if (isDarkMode) {
      document.documentElement.classList.remove("dark");
      setIsDark(false);
    } else {
      document.documentElement.classList.add("dark");
      setIsDark(true);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/explore?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  return (
    <motion.header 
      className={`sticky top-0 z-40 border-b transition-all duration-300 ${
        scrolled 
          ? "glass border-border/50 shadow-lg" 
          : "bg-background border-border"
      }`}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={springs.smooth}
    >
      <div className="px-4 md:px-8 py-3 max-w-7xl mx-auto">
        <div className="flex items-center justify-between gap-3 md:gap-6">
          {/* Left: Menu + Logo */}
          <div className="flex items-center gap-2 md:gap-4">
            <motion.button
              onClick={onToggleNav}
              className="md:hidden p-2 hover:bg-secondary rounded-lg transition-colors"
              aria-label="Toggle navigation menu"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Menu className="w-5 h-5" />
            </motion.button>
            
            <motion.div 
              className="flex items-baseline gap-2 cursor-pointer"
              onClick={() => navigate("/")}
              whileHover={{ scale: 1.02 }}
              transition={springs.snappy}
            >
              <h1 className="text-xl md:text-2xl font-serif font-bold text-foreground">
                AUTHΞR
              </h1>
              <p className="text-xs text-muted-foreground hidden lg:block">
                Own Your Words
              </p>
            </motion.div>
          </div>

          {/* Center: Search */}
          <motion.div
            className="hidden lg:flex flex-1 max-w-md relative"
            animate={{ maxWidth: isSearchFocused ? "32rem" : "28rem" }}
            transition={springs.gentle}
          >
            <form onSubmit={handleSearch} className="relative w-full">
              <motion.div
                animate={{ 
                  scale: isSearchFocused ? 1.02 : 1,
                }}
                transition={springs.snappy}
              >
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                <Input
                  type="search"
                  placeholder="Search stories, authors, tags..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`pl-10 pr-3 py-2 h-9 rounded-lg border transition-all duration-300 ${
                    isSearchFocused
                      ? "bg-background ring-2 ring-accent border-transparent shadow-lg"
                      : "bg-secondary border-border"
                  }`}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setIsSearchFocused(false)}
                />
              </motion.div>
            </form>
          </motion.div>

          {/* Right: Actions */}
          <div className="flex items-center gap-1 md:gap-2">
            {/* Notifications - Only show when signed in */}
            <SignedIn>
              <motion.button 
                className="p-2 hover:bg-secondary rounded-lg relative transition-colors"
                aria-label="Notifications"
                onClick={() => setIsNotificationsOpen(true)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Bell className="w-4 h-4 md:w-5 md:h-5 text-foreground" />
                <motion.span 
                  className="absolute top-1 right-1 w-2 h-2 bg-accent rounded-full"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              </motion.button>
            </SignedIn>

            {/* Theme Toggle */}
            <motion.button
              onClick={toggleTheme}
              className="p-2 hover:bg-secondary rounded-lg transition-colors"
              aria-label="Toggle theme"
              whileHover={{ scale: 1.05, rotate: 15 }}
              whileTap={{ scale: 0.95 }}
            >
              <AnimatePresence mode="wait">
                {isDark ? (
                  <motion.div
                    key="sun"
                    initial={{ rotate: -180, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 180, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Sun className="w-4 h-4 md:w-5 md:h-5 text-foreground" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="moon"
                    initial={{ rotate: 180, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: -180, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Moon className="w-4 h-4 md:w-5 md:h-5 text-foreground" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>

            {/* Language Switcher */}
            <LocaleSwitcher />

            {/* Web3 Wallet Connection */}
            <SignedIn>
              <ConnectWallet />
            </SignedIn>

            {/* Start Writing Button - Only show when signed in */}
            <SignedIn>
              <motion.div
                className="hidden sm:block"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Button 
                  size="sm"
                  className="bg-accent hover:bg-accent/90 text-accent-foreground px-3 md:px-4 h-9 text-sm font-medium"
                  onClick={() => navigate('/editor')}
                >
                  <span className="hidden md:inline">Start Writing</span>
                  <span className="md:hidden">Write</span>
                </Button>
              </motion.div>
            </SignedIn>

            {/* Auth Buttons - Show when signed out */}
            <SignedOut>
              <motion.div
                className="hidden sm:block"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Button 
                  variant="ghost"
                  size="sm"
                  className="h-9 px-3 text-sm font-medium"
                  onClick={() => navigate('/sign-in')}
                >
                  Sign In
                </Button>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Button 
                  size="sm"
                  className="bg-accent hover:bg-accent/90 text-accent-foreground px-3 md:px-4 h-9 text-sm font-medium"
                  onClick={() => navigate('/sign-up')}
                >
                  Sign Up
                </Button>
              </motion.div>
            </SignedOut>

            {/* User Button - Clerk's built-in user menu */}
            <SignedIn>
              <UserButton 
                afterSignOutUrl="/"
                appearance={{
                  elements: {
                    avatarBox: "w-8 h-8 md:w-9 md:h-9",
                    userButtonPopoverCard: "bg-card border border-border",
                    userButtonPopoverActionButton: "hover:bg-secondary",
                  },
                }}
              />
            </SignedIn>
          </div>
        </div>
      </div>

      {/* Notifications Panel */}
      <NotificationsPanel 
        isOpen={isNotificationsOpen} 
        onClose={() => setIsNotificationsOpen(false)} 
      />
    </motion.header>
  );
}
