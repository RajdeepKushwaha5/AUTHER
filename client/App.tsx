import "./global.css";

import { Toaster } from "@/components/ui/toaster";
import { createRoot } from "react-dom/client";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ClerkProvider, SignedIn, SignedOut, RedirectToSignIn } from "@clerk/clerk-react";
import { WagmiProvider } from "wagmi";
import { config } from "./lib/wagmi-config";
import { SocketProvider } from "./lib/socket-context";
import Index from "./pages/Index";
import Explore from "./pages/Explore";
import Trending from "./pages/Trending";
import Community from "./pages/Community";
import Library from "./pages/Library";
import Challenges from "./pages/Challenges";
import WalletPage from "./pages/Wallet";
import Settings from "./pages/Settings";
import Editor from "./pages/Editor";
import Onboarding from "./pages/Onboarding";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import FormShowcase from "./pages/FormShowcase";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import NotFound from "./pages/NotFound";
import Testimonials from "./pages/Testimonials";
import About from "./pages/About";
import Team from "./pages/Team";
import Press from "./pages/Press";
import ForCreators from "./pages/ForCreators";
import CreatorFund from "./pages/CreatorFund";
import Monetization from "./pages/Monetization";
import Guidelines from "./pages/Guidelines";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import Support from "./pages/Support";
import Feed from "./pages/Feed";
import Story from "./pages/Story";
import Cookies from "./pages/Cookies";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      refetchOnWindowFocus: false,
    },
  },
});

const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!clerkPubKey) {
  throw new Error("Missing Clerk Publishable Key");
}

const App = () => (
  <ClerkProvider 
    publishableKey={clerkPubKey}
    signInFallbackRedirectUrl="/dashboard"
    signUpFallbackRedirectUrl="/onboarding"
  >
    <SocketProvider>
      <WagmiProvider config={config}>
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Index />} />
            <Route path="/sign-in/*" element={<SignIn />} />
            <Route path="/sign-up/*" element={<SignUp />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/trending" element={<Trending />} />
            <Route path="/community" element={<Community />} />
            <Route path="/testimonials" element={<Testimonials />} />
            <Route path="/about" element={<About />} />
            <Route path="/team" element={<Team />} />
              <Route path="/press" element={<Press />} />
              <Route path="/for-creators" element={<ForCreators />} />
              <Route path="/creator-fund" element={<CreatorFund />} />
              <Route path="/monetization" element={<Monetization />} />
              <Route path="/guidelines" element={<Guidelines />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/support" element={<Support />} />
              <Route path="/cookies" element={<Cookies />} />
              <Route path="/feed" element={<Feed />} />            {/* Protected Routes */}
            <Route
              path="/onboarding"
              element={
                <>
                  <SignedIn>
                    <Onboarding />
                  </SignedIn>
                  <SignedOut>
                    <RedirectToSignIn />
                  </SignedOut>
                </>
              }
            />
            <Route
              path="/dashboard"
              element={
                <>
                  <SignedIn>
                    <Dashboard />
                  </SignedIn>
                  <SignedOut>
                    <RedirectToSignIn />
                  </SignedOut>
                </>
              }
            />
            <Route
              path="/editor"
              element={
                <>
                  <SignedIn>
                    <Editor />
                  </SignedIn>
                  <SignedOut>
                    <RedirectToSignIn />
                  </SignedOut>
                </>
              }
            />
            <Route
              path="/library"
              element={
                <>
                  <SignedIn>
                    <Library />
                  </SignedIn>
                  <SignedOut>
                    <RedirectToSignIn />
                  </SignedOut>
                </>
              }
            />
            <Route path="/challenges" element={<Challenges />} />
            <Route
              path="/wallet"
              element={
                <>
                  <SignedIn>
                    <WalletPage />
                  </SignedIn>
                  <SignedOut>
                    <RedirectToSignIn />
                  </SignedOut>
                </>
              }
            />
            <Route
              path="/settings"
              element={
                <>
                  <SignedIn>
                    <Settings />
                  </SignedIn>
                  <SignedOut>
                    <RedirectToSignIn />
                  </SignedOut>
                </>
              }
            />
            <Route path="/forms" element={<FormShowcase />} />
            
            {/* Profile Routes */}
            <Route path="/profile" element={<Profile />} />
            <Route path="/profile/:username" element={<Profile />} />
            <Route path="/@:username" element={<Profile />} />
            
            {/* Story Route */}
            <Route path="/story/:slug" element={<Story />} />
            
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
    </WagmiProvider>
    </SocketProvider>
  </ClerkProvider>
);

createRoot(document.getElementById("root")!).render(<App />);
