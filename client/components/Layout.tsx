import { ReactNode, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Header } from "./Header";
import { LeftNav } from "./LeftNav";
import { Footer } from "./Footer";
import { PageTransition } from "./ui/animated";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [navOpen, setNavOpen] = useState(true); // Start open by default
  const [isDesktop, setIsDesktop] = useState(window.innerWidth >= 768);

  // Handle responsive breakpoint
  useEffect(() => {
    const handleResize = () => {
      const desktop = window.innerWidth >= 768;
      setIsDesktop(desktop);
      // Auto-open nav on desktop, auto-close on mobile when resizing
      if (desktop) {
        setNavOpen(true);
      } else {
        setNavOpen(false);
      }
    };

    // Set initial state
    handleResize();

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
      <Header onToggleNav={() => setNavOpen(!navOpen)} />
      
      {/* Mobile Overlay */}
      <AnimatePresence>
        {navOpen && !isDesktop && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setNavOpen(false)}
            className="fixed inset-0 bg-black/50 z-40 md:hidden"
          />
        )}
      </AnimatePresence>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Navigation Rail */}
        <AnimatePresence>
          {(navOpen || isDesktop) && (
            <motion.aside
              initial={{ x: -280, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -280, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className={`
                flex flex-col border-r border-border bg-sidebar h-full
                ${isDesktop ? 'relative' : 'fixed shadow-2xl'}
                z-50 md:z-auto
              `}
            >
              <LeftNav />
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Main Content - Scrollable */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden">
          <div className="flex flex-col min-h-full">
            <main className="flex-1 px-4 md:px-8 py-8 max-w-7xl mx-auto w-full">
              <PageTransition>
                {children}
              </PageTransition>
            </main>
            <Footer />
          </div>
        </div>
      </div>
    </div>
  );
}
