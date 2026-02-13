import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { useUser } from "@clerk/clerk-react";
import {
  Home,
  Compass,
  Users,
  BookOpen,
  Trophy,
  Wallet,
  Settings,
  PenSquare,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  UserCircle,
} from "lucide-react";
import { Button } from "./ui/button";

const navItems = [
  { label: "Home", icon: Home, href: "/" },
  { label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
  { label: "Explore", icon: Compass, href: "/explore" },
  { label: "Community", icon: Users, href: "/community" },
  { label: "Library", icon: BookOpen, href: "/library" },
  { label: "Challenges", icon: Trophy, href: "/challenges" },
  { label: "Trending", icon: TrendingUp, href: "/trending" },
];

export function LeftNav() {
  const location = useLocation();
  const { user, isSignedIn } = useUser();
  const [isCollapsed, setIsCollapsed] = useState(false);
  
  // Secondary items with dynamic profile link
  const secondaryItems = [
    { label: "Profile", icon: UserCircle, href: "/profile" }, // Always go to own profile
    { label: "Wallet", icon: Wallet, href: "/wallet" },
    { label: "Settings", icon: Settings, href: "/settings" },
  ];

  const isActive = (href: string) => {
    if (href === "/") {
      return location.pathname === "/";
    }
    return location.pathname.startsWith(href);
  };

  return (
    <motion.nav
      className="flex flex-col h-full bg-gradient-to-b from-card to-background border-r border-border relative"
      initial={false}
      animate={{ width: isCollapsed ? "5rem" : "16rem" }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      {/* Toggle Button */}
      <motion.button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-6 z-50 w-6 h-6 rounded-full bg-accent text-accent-foreground shadow-lg hover:shadow-xl transition-shadow flex items-center justify-center"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {isCollapsed ? (
          <ChevronRight className="w-3 h-3" />
        ) : (
          <ChevronLeft className="w-3 h-3" />
        )}
      </motion.button>

      {/* Create Story Button */}
      <div className="p-4">
        <Link to="/editor">
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button className="w-full bg-gradient-to-r from-accent to-accent/80 hover:from-accent/90 hover:to-accent/70 text-accent-foreground shadow-lg justify-center">
              <PenSquare className={`w-4 h-4 ${!isCollapsed ? "mr-2" : ""}`} />
              <AnimatePresence>
                {!isCollapsed && (
                  <motion.span
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: "auto" }}
                    exit={{ opacity: 0, width: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    New Story
                  </motion.span>
                )}
              </AnimatePresence>
            </Button>
          </motion.div>
        </Link>
      </div>

      {/* Primary Navigation */}
      <div className="flex-1 overflow-y-auto px-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          
          return (
            <Link key={item.href} to={item.href}>
              <motion.div
                className={`group relative flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? "bg-accent/10 text-accent shadow-sm"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                } ${isCollapsed ? "justify-center" : ""}`}
                whileHover={{ x: isCollapsed ? 0 : 4 }}
                whileTap={{ scale: 0.98 }}
                title={isCollapsed ? item.label : ""}
              >
                {/* Active indicator */}
                {active && (
                  <motion.div
                    layoutId="activeNav"
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-accent rounded-r-full"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                
                <Icon className={`w-5 h-5 transition-transform group-hover:scale-110 ${
                  active ? "text-accent" : ""
                } ${isCollapsed ? "mx-auto" : ""}`} />
                
                <AnimatePresence>
                  {!isCollapsed && (
                    <motion.span
                      className={active ? "font-semibold" : ""}
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: "auto" }}
                      exit={{ opacity: 0, width: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
                
                {/* Hover effect */}
                {!isCollapsed && (
                  <motion.div
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-accent/0 to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity"
                    initial={false}
                  />
                )}
              </motion.div>
            </Link>
          );
        })}
      </div>

      {/* Fixed Bottom Secondary Navigation */}
      <div className="border-t border-border p-3 space-y-1 bg-gradient-to-t from-background to-card/50">
        {secondaryItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          
          return (
            <Link key={item.href} to={item.href}>
              <motion.div
                className={`group relative flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? "bg-accent/10 text-accent shadow-sm"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                } ${isCollapsed ? "justify-center" : ""}`}
                whileHover={{ x: isCollapsed ? 0 : 4 }}
                whileTap={{ scale: 0.98 }}
                title={isCollapsed ? item.label : ""}
              >
                {active && (
                  <motion.div
                    layoutId="activeSecondary"
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-accent rounded-r-full"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                
                <Icon className={`w-5 h-5 transition-transform group-hover:scale-110 ${
                  active ? "text-accent" : ""
                } ${isCollapsed ? "mx-auto" : ""}`} />
                
                <AnimatePresence>
                  {!isCollapsed && (
                    <motion.span
                      className={active ? "font-semibold" : ""}
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: "auto" }}
                      exit={{ opacity: 0, width: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.div>
            </Link>
          );
        })}
      </div>
    </motion.nav>
  );
}
