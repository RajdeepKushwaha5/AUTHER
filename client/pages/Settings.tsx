import { useState, useEffect } from "react";
import { useUser } from "@clerk/clerk-react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { ButtonLoading } from "@/components/ui/loading";
import { ErrorBoundary } from "@/components/ui/error";
import { apiClient } from "@/lib/api-client";
import {
  AlertCircle,
  Bell,
  Lock,
  Eye,
  Share2,
  Trash2,
  ChevronRight,
  User,
  Shield,
  Puzzle,
  Loader2,
  Twitter,
  Github,
  MessageCircle,
  Wallet,
} from "lucide-react";

export default function Settings() {
  return (
    <ErrorBoundary>
      <SettingsContent />
    </ErrorBoundary>
  );
}

function SettingsContent() {
  const { user: clerkUser } = useUser();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<
    "account" | "security" | "privacy" | "notifications" | "integrations"
  >("account");
  
  // Account state
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [bio, setBio] = useState("");
  const [website, setWebsite] = useState("");
  const [twitter, setTwitter] = useState("");
  const [github, setGithub] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Privacy state
  const [publicProfile, setPublicProfile] = useState(true);
  const [showEmail, setShowEmail] = useState(false);
  const [allowDMs, setAllowDMs] = useState(true);
  const [allowComments, setAllowComments] = useState(true);

  // Notification state
  const [notifyFollowers, setNotifyFollowers] = useState(true);
  const [notifyComments, setNotifyComments] = useState(true);
  const [notifyTips, setNotifyTips] = useState(true);
  const [notifyWeekly, setNotifyWeekly] = useState(true);
  const [notifyOpportunities, setNotifyOpportunities] = useState(true);

  // Integration state
  const [twitterConnected, setTwitterConnected] = useState(false);
  const [twitterHandle, setTwitterHandle] = useState("");
  const [discordConnected, setDiscordConnected] = useState(false);
  const [discordUsername, setDiscordUsername] = useState("");
  const [githubConnected, setGithubConnected] = useState(false);
  const [githubUsername, setGithubUsername] = useState("");

  // Security state
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Wallet state
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");

  // Load user data on mount
  useEffect(() => {
    loadUserProfile();
    loadSettings();
  }, []);

  const loadUserProfile = async () => {
    try {
      const { data: userData } = await apiClient.get("/api/users/me");
      setEmail(userData.email || "");
      setFullName(userData.name || "");
      setBio(userData.bio || "");
      setWebsite(userData.website || "");
      setTwitter(userData.twitter || "");
      setGithub(userData.github || "");
      setLinkedin(userData.linkedin || "");
    } catch (error) {
      console.error("Error loading profile:", error);
    }
  };

  const loadSettings = async () => {
    try {
      const { data: settings } = await apiClient.get("/api/users/me/settings");
      // Privacy settings
      setPublicProfile(settings.publicProfile ?? true);
      setShowEmail(settings.showEmail ?? false);
      setAllowDMs(settings.allowDMs ?? true);
      setAllowComments(settings.allowComments ?? true);
      // Notification settings
      setNotifyFollowers(settings.notifyFollowers ?? true);
      setNotifyComments(settings.notifyComments ?? true);
      setNotifyTips(settings.notifyTips ?? true);
      setNotifyWeekly(settings.notifyWeekly ?? true);
      setNotifyOpportunities(settings.notifyOpportunities ?? true);
      // Integration settings
      setTwitterConnected(settings.twitterConnected ?? false);
      setTwitterHandle(settings.twitterHandle ?? "");
      setDiscordConnected(settings.discordConnected ?? false);
      setDiscordUsername(settings.discordUsername ?? "");
      setGithubConnected(settings.githubConnected ?? false);
      setGithubUsername(settings.githubUsername ?? "");
      // Security settings
      setTwoFactorEnabled(settings.twoFactorEnabled ?? false);
      // Wallet settings
      setWalletConnected(settings.walletConnected ?? false);
      setWalletAddress(settings.walletAddress ?? "");
    } catch (error) {
      console.error("Error loading settings:", error);
    }
  };

  const saveAccountSettings = async () => {
    setIsSaving(true);
    try {
      await apiClient.patch("/api/users/me", {
        name: fullName,
        bio,
        website,
        twitter,
        github,
        linkedin,
      });

      toast({
        title: "Success",
        description: "Your profile has been updated.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save changes. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const savePrivacySettings = async (settings: any) => {
    try {
      await apiClient.patch("/api/users/me/settings", settings);

      toast({
        title: "Privacy settings updated",
        description: "Your changes have been saved.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save privacy settings.",
        variant: "destructive",
      });
    }
  };

  const saveNotificationSettings = async (settings: any) => {
    try {
      await apiClient.patch("/api/users/me/settings", settings);

      toast({
        title: "Notification preferences updated",
        description: "Your changes have been saved.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save notification settings.",
        variant: "destructive",
      });
    }
  };

  const handlePrivacyToggle = (key: string, value: boolean) => {
    const settings = {
      publicProfile,
      showEmail,
      allowDMs,
      allowComments,
      [key]: value,
    };

    switch (key) {
      case "publicProfile":
        setPublicProfile(value);
        break;
      case "showEmail":
        setShowEmail(value);
        break;
      case "allowDMs":
        setAllowDMs(value);
        break;
      case "allowComments":
        setAllowComments(value);
        break;
    }

    savePrivacySettings(settings);
  };

  const handleNotificationToggle = (key: string, value: boolean) => {
    const settings = {
      notifyFollowers,
      notifyComments,
      notifyTips,
      notifyWeekly,
      notifyOpportunities,
      [key]: value,
    };

    switch (key) {
      case "notifyFollowers":
        setNotifyFollowers(value);
        break;
      case "notifyComments":
        setNotifyComments(value);
        break;
      case "notifyTips":
        setNotifyTips(value);
        break;
      case "notifyWeekly":
        setNotifyWeekly(value);
        break;
      case "notifyOpportunities":
        setNotifyOpportunities(value);
        break;
    }

    saveNotificationSettings(settings);
  };

  const handleIntegrationToggle = async (service: string) => {
    try {
      let updatedSettings: any = {};

      switch (service) {
        case "Twitter":
          const newTwitterStatus = !twitterConnected;
          setTwitterConnected(newTwitterStatus);
          updatedSettings = {
            twitterConnected: newTwitterStatus,
            ...(newTwitterStatus && { twitterHandle: twitter }),
          };
          break;
        case "Discord":
          const newDiscordStatus = !discordConnected;
          setDiscordConnected(newDiscordStatus);
          updatedSettings = {
            discordConnected: newDiscordStatus,
          };
          break;
        case "GitHub":
          const newGithubStatus = !githubConnected;
          setGithubConnected(newGithubStatus);
          updatedSettings = {
            githubConnected: newGithubStatus,
            ...(newGithubStatus && { githubUsername: github }),
          };
          break;
      }

      await apiClient.patch("/api/users/me/settings", updatedSettings);

      toast({
        title: `${service} ${updatedSettings[`${service.toLowerCase()}Connected`] ? "connected" : "disconnected"}`,
        description: "Your integration has been updated.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update integration.",
        variant: "destructive",
      });
    }
  };

  const copyProfileLink = () => {
    const username = clerkUser?.username || "yourhandle";
    navigator.clipboard.writeText(`https://authxer.io/@${username}`);
    toast({
      title: "Link copied!",
      description: "Your profile link has been copied to clipboard.",
    });
  };

  const handlePasswordChange = async () => {
    if (newPassword !== confirmPassword) {
      toast({
        title: "Error",
        description: "Passwords don't match",
        variant: "destructive",
      });
      return;
    }

    if (newPassword.length < 8) {
      toast({
        title: "Error",
        description: "Password must be at least 8 characters",
        variant: "destructive",
      });
      return;
    }

    setIsChangingPassword(true);
    try {
      await apiClient.post("/api/users/me/change-password", { currentPassword, newPassword });

      toast({
        title: "Password changed",
        description: "Your password has been updated successfully.",
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.error || error.message || "Failed to change password",
        variant: "destructive",
      });
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handle2FAToggle = async () => {
    try {
      const endpoint = twoFactorEnabled 
        ? "/api/users/me/2fa/disable" 
        : "/api/users/me/2fa/enable";
      
      const { data } = await apiClient.post(endpoint);
      setTwoFactorEnabled(!twoFactorEnabled);
      toast({
        title: twoFactorEnabled ? "2FA Disabled" : "2FA Enabled",
        description: data.message,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update 2FA settings",
        variant: "destructive",
      });
    }
  };

  const handleWalletConnect = async () => {
    try {
      // Check if MetaMask is installed
      if (typeof window.ethereum === 'undefined') {
        toast({
          title: "MetaMask not found",
          description: "Please install MetaMask to connect your wallet",
          variant: "destructive",
        });
        return;
      }

      // Request account access
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const address = accounts[0];

      // Send to backend
      await apiClient.post("/api/users/me/wallet/connect", { walletAddress: address });

      setWalletConnected(true);
      setWalletAddress(address);
      toast({
        title: "Wallet Connected",
        description: `Connected to ${address.slice(0, 6)}...${address.slice(-4)}`,
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to connect wallet",
        variant: "destructive",
      });
    }
  };

  const handleWalletDisconnect = async () => {
    try {
      await apiClient.post("/api/users/me/wallet/disconnect");

      setWalletConnected(false);
      setWalletAddress("");
      toast({
        title: "Wallet Disconnected",
        description: "Your wallet has been disconnected",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to disconnect wallet",
        variant: "destructive",
      });
    }
  };

  const tabs = [
    { id: "account", label: "Account", icon: User },
    { id: "security", label: "Security", icon: Lock },
    { id: "privacy", label: "Privacy", icon: Shield },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "integrations", label: "Integrations", icon: Puzzle },
  ];

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-serif text-h1 text-foreground mb-2">
            Settings
          </h1>
          <p className="text-lg text-muted-foreground">
            Manage your account, privacy, notifications, and integrations
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="flex flex-col gap-2 md:w-48">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-4 py-3 rounded-xl font-medium text-left transition-all flex items-center gap-3 ${
                    activeTab === tab.id
                      ? "bg-accent text-accent-foreground shadow-md"
                      : "bg-secondary hover:bg-secondary/80 text-foreground hover:shadow-sm"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab Content */}
          <div className="flex-1">
            {/* Account Settings */}
            {activeTab === "account" && (
              <div className="space-y-6">
                <Card className="p-6 border-2 border-border">
                  <h2 className="font-semibold text-foreground mb-6">
                    Profile Information
                  </h2>

                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-semibold text-foreground mb-2 block">
                        Full Name
                      </label>
                      <Input
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your full name"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-foreground mb-2 block">
                        Email Address
                      </label>
                      <Input
                        type="email"
                        value={email}
                        disabled
                        placeholder="your@email.com"
                        className="opacity-60 cursor-not-allowed"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Email is managed by your account provider
                      </p>
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-foreground mb-2 block">
                        Bio
                      </label>
                      <textarea
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder="Tell readers about yourself..."
                        maxLength={160}
                        className="w-full h-24 px-3 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-accent resize-none"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        {bio.length}/160 characters
                      </p>
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-foreground mb-2 block">
                        Website
                      </label>
                      <Input
                        type="url"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                        placeholder="https://yourwebsite.com"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-foreground mb-2 block">
                        Twitter Handle
                      </label>
                      <Input
                        value={twitter}
                        onChange={(e) => setTwitter(e.target.value)}
                        placeholder="@yourhandle"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-foreground mb-2 block">
                        GitHub Username
                      </label>
                      <Input
                        value={github}
                        onChange={(e) => setGithub(e.target.value)}
                        placeholder="yourusername"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-foreground mb-2 block">
                        LinkedIn Profile
                      </label>
                      <Input
                        value={linkedin}
                        onChange={(e) => setLinkedin(e.target.value)}
                        placeholder="linkedin.com/in/yourprofile"
                      />
                    </div>

                    <ButtonLoading
                      onClick={saveAccountSettings}
                      isLoading={isSaving}
                      loadingText="Saving..."
                      className="bg-accent hover:bg-accent/90 text-accent-foreground"
                    >
                      Save Changes
                    </ButtonLoading>
                  </div>
                </Card>

                <Card className="p-6 border-2 border-border">
                  <h2 className="font-semibold text-foreground mb-4">
                    Security
                  </h2>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-4 bg-secondary rounded-lg">
                      <div className="flex items-center gap-3">
                        <Lock className="w-5 h-5 text-accent" />
                        <div>
                          <p className="font-medium text-foreground">
                            Password
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Last changed 2 months ago
                          </p>
                        </div>
                      </div>
                      <Button variant="ghost" className="text-accent">
                        Change
                      </Button>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-secondary rounded-lg">
                      <div className="flex items-center gap-3">
                        <Eye className="w-5 h-5 text-accent" />
                        <div>
                          <p className="font-medium text-foreground">
                            Two-Factor Authentication
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Not enabled
                          </p>
                        </div>
                      </div>
                      <Button variant="ghost" className="text-accent">
                        Enable
                      </Button>
                    </div>
                  </div>
                </Card>

                <Card className="p-6 border-2 border-red-200/50 dark:border-red-900/30 bg-red-50/50 dark:bg-red-950/20">
                  <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-red-600" />
                    Danger Zone
                  </h2>

                  <Button
                    variant="destructive"
                    className="w-full justify-between"
                  >
                    <span>Delete Account</span>
                    <Trash2 className="w-4 h-4" />
                  </Button>

                  <p className="text-xs text-muted-foreground mt-3">
                    Permanently delete your account and all associated data.
                    This action cannot be undone.
                  </p>
                </Card>
              </div>
            )}

            {/* Security Settings */}
            {activeTab === "security" && (
              <div className="space-y-6">
                <Card className="p-6 border-2 border-border">
                  <h2 className="font-semibold text-foreground mb-6">
                    Password & Authentication
                  </h2>

                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-semibold text-foreground mb-2 block">
                        Current Password
                      </label>
                      <Input
                        type="password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="Enter current password"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-foreground mb-2 block">
                        New Password
                      </label>
                      <Input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Enter new password"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-foreground mb-2 block">
                        Confirm New Password
                      </label>
                      <Input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Confirm new password"
                      />
                    </div>

                    <ButtonLoading
                      onClick={handlePasswordChange}
                      isLoading={isChangingPassword}
                      loadingText="Changing..."
                      className="bg-accent hover:bg-accent/90 text-accent-foreground"
                      disabled={!currentPassword || !newPassword || !confirmPassword}
                    >
                      Change Password
                    </ButtonLoading>

                    <p className="text-xs text-muted-foreground">
                      Password must be at least 8 characters long
                    </p>
                  </div>
                </Card>

                <Card className="p-6 border-2 border-border">
                  <h2 className="font-semibold text-foreground mb-6">
                    Two-Factor Authentication (2FA)
                  </h2>

                  <div className="flex items-center justify-between p-4 bg-secondary rounded-lg mb-4">
                    <div>
                      <p className="font-medium text-foreground">
                        2FA Status
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {twoFactorEnabled
                          ? "Two-factor authentication is enabled"
                          : "Add an extra layer of security to your account"}
                      </p>
                    </div>
                    <Badge variant={twoFactorEnabled ? "default" : "secondary"}>
                      {twoFactorEnabled ? "Enabled" : "Disabled"}
                    </Badge>
                  </div>

                  <Button
                    onClick={handle2FAToggle}
                    variant={twoFactorEnabled ? "destructive" : "default"}
                    className="w-full"
                  >
                    {twoFactorEnabled ? "Disable 2FA" : "Enable 2FA"}
                  </Button>

                  {twoFactorEnabled && (
                    <div className="mt-4 p-4 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900/30 rounded-lg">
                      <div className="flex items-start gap-3">
                        <Shield className="w-5 h-5 text-green-600 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-green-900 dark:text-green-100">
                            Your account is protected
                          </p>
                          <p className="text-xs text-green-700 dark:text-green-300 mt-1">
                            Two-factor authentication adds an extra layer of security to your account
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </Card>

                <Card className="p-6 border-2 border-border">
                  <h2 className="font-semibold text-foreground mb-4">
                    Active Sessions
                  </h2>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-4 bg-secondary rounded-lg">
                      <div>
                        <p className="font-medium text-foreground">
                          Current Device
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Windows • Chrome • Last active now
                        </p>
                      </div>
                      <Badge variant="default">Active</Badge>
                    </div>
                  </div>

                  <Button variant="outline" className="w-full mt-4">
                    Sign Out All Other Sessions
                  </Button>
                </Card>
              </div>
            )}

            {/* Privacy Settings */}
            {activeTab === "privacy" && (
              <div className="space-y-6">
                <Card className="p-6 border-2 border-border">
                  <h2 className="font-semibold text-foreground mb-6">
                    Profile Visibility
                  </h2>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-secondary rounded-lg">
                      <div>
                        <p className="font-medium text-foreground">
                          Public Profile
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Your profile is visible to everyone
                        </p>
                      </div>
                      <input 
                        type="checkbox" 
                        checked={publicProfile}
                        onChange={(e) => handlePrivacyToggle("publicProfile", e.target.checked)}
                        className="w-4 h-4 cursor-pointer" 
                        aria-label="Public Profile"
                      />
                    </div>

                    <div className="flex items-center justify-between p-4 bg-secondary rounded-lg">
                      <div>
                        <p className="font-medium text-foreground">
                          Show Email
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Display email on your public profile
                        </p>
                      </div>
                      <input 
                        type="checkbox" 
                        checked={showEmail}
                        onChange={(e) => handlePrivacyToggle("showEmail", e.target.checked)}
                        className="w-4 h-4 cursor-pointer" 
                        aria-label="Show Email"
                      />
                    </div>

                    <div className="flex items-center justify-between p-4 bg-secondary rounded-lg">
                      <div>
                        <p className="font-medium text-foreground">
                          Allow Direct Messages
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Let readers send you private messages
                        </p>
                      </div>
                      <input 
                        type="checkbox" 
                        checked={allowDMs}
                        onChange={(e) => handlePrivacyToggle("allowDMs", e.target.checked)}
                        className="w-4 h-4 cursor-pointer" 
                        aria-label="Allow Direct Messages"
                      />
                    </div>

                    <div className="flex items-center justify-between p-4 bg-secondary rounded-lg">
                      <div>
                        <p className="font-medium text-foreground">
                          Allow Comments
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Readers can comment on your stories
                        </p>
                      </div>
                      <input 
                        type="checkbox" 
                        checked={allowComments}
                        onChange={(e) => handlePrivacyToggle("allowComments", e.target.checked)}
                        className="w-4 h-4 cursor-pointer" 
                        aria-label="Allow Comments"
                      />
                    </div>
                  </div>
                </Card>

                <Card className="p-6 border-2 border-border">
                  <h2 className="font-semibold text-foreground mb-4">
                    Blocking & Reporting
                  </h2>

                  <Button
                    variant="outline"
                    className="w-full border-border hover:border-accent justify-between"
                  >
                    <span>Manage Blocked Users</span>
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </Card>
              </div>
            )}

            {/* Notification Settings */}
            {activeTab === "notifications" && (
              <div className="space-y-6">
                <Card className="p-6 border-2 border-border">
                  <h2 className="font-semibold text-foreground mb-6">
                    Email Notifications
                  </h2>

                  <div className="space-y-4">
                    {[
                      {
                        title: "New Followers",
                        description: "When someone follows your profile",
                        key: "notifyFollowers",
                        value: notifyFollowers,
                      },
                      {
                        title: "Story Comments",
                        description: "When readers comment on your stories",
                        key: "notifyComments",
                        value: notifyComments,
                      },
                      {
                        title: "Tips & Tips",
                        description: "When you receive tips from readers",
                        key: "notifyTips",
                        value: notifyTips,
                      },
                      {
                        title: "Weekly Digest",
                        description: "Summary of your stats and engagement",
                        key: "notifyWeekly",
                        value: notifyWeekly,
                      },
                      {
                        title: "New Opportunities",
                        description: "Challenges, collaborations, and campaigns",
                        key: "notifyOpportunities",
                        value: notifyOpportunities,
                      },
                    ].map((item) => (
                      <div
                        key={item.title}
                        className="flex items-center justify-between p-4 bg-secondary rounded-lg"
                      >
                        <div>
                          <p className="font-medium text-foreground">
                            {item.title}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {item.description}
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          checked={item.value}
                          onChange={(e) => handleNotificationToggle(item.key, e.target.checked)}
                          className="w-4 h-4 cursor-pointer"
                          aria-label={item.title}
                        />
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            )}

            {/* Integrations */}
            {activeTab === "integrations" && (
              <div className="space-y-6">
                <Card className="p-6 border-2 border-border">
                  <h2 className="font-semibold text-foreground mb-6">
                    Connected Services
                  </h2>

                  <div className="space-y-4">
                    {[
                      {
                        name: "MetaMask",
                        icon: Wallet,
                        status: walletConnected 
                          ? `Connected: ${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`
                          : "Not connected",
                        connected: walletConnected,
                        color: "text-orange-500",
                        canToggle: true,
                        isWallet: true,
                      },
                      { 
                        name: "Twitter", 
                        icon: Twitter, 
                        status: twitterConnected ? "Connected" : "Not connected",
                        connected: twitterConnected,
                        color: "text-[#1DA1F2]",
                        canToggle: true,
                        isWallet: false,
                      },
                      {
                        name: "Discord",
                        icon: MessageCircle,
                        status: discordConnected ? "Connected" : "Not connected",
                        connected: discordConnected,
                        color: "text-[#5865F2]",
                        canToggle: true,
                        isWallet: false,
                      },
                      {
                        name: "GitHub",
                        icon: Github,
                        status: githubConnected ? "Connected" : "Not connected",
                        connected: githubConnected,
                        color: "text-foreground",
                        canToggle: true,
                        isWallet: false,
                      },
                    ].map((service) => (
                      <div
                        key={service.name}
                        className="flex items-center justify-between p-4 bg-secondary rounded-lg border border-border/50 hover:border-accent/50 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg bg-background border border-border ${service.color}`}>
                            <service.icon className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-medium text-foreground">
                              {service.name}
                            </p>
                            <Badge
                              variant={
                                service.connected ? "default" : "secondary"
                              }
                              className="text-xs mt-1"
                            >
                              {service.status}
                            </Badge>
                          </div>
                        </div>
                        {service.canToggle && (
                          <Button
                            variant="ghost"
                            className="text-accent hover:bg-accent/10"
                            onClick={() => 
                              service.isWallet 
                                ? (service.connected ? handleWalletDisconnect() : handleWalletConnect())
                                : handleIntegrationToggle(service.name)
                            }
                          >
                            {service.connected ? "Disconnect" : "Connect"}
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </Card>

                <Card className="p-6 border-2 border-border">
                  <h2 className="font-semibold text-foreground mb-4">
                    Share Your Profile
                  </h2>

                  <div className="space-y-3">
                    <Input
                      value={`https://authxer.io/@${clerkUser?.username || "yourhandle"}`}
                      readOnly
                      className="text-sm"
                    />
                    <Button
                      onClick={copyProfileLink}
                      variant="outline"
                      className="w-full border-accent text-accent hover:bg-accent/5 flex items-center gap-2"
                    >
                      <Share2 className="w-4 h-4" />
                      Copy Link
                    </Button>
                  </div>
                </Card>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
