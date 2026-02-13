import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Upload, Loader2, AlertCircle, Check } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { apiClient } from "@/lib/api-client";

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: any;
  onUpdate: () => void;
}

export function EditProfileModal({
  isOpen,
  onClose,
  profile,
  onUpdate,
}: EditProfileModalProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isUploadingCover, setIsUploadingCover] = useState(false);

  // Form state
  const [username, setUsername] = useState("");
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [website, setWebsite] = useState("");
  const [twitter, setTwitter] = useState("");
  const [github, setGithub] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [coverUrl, setCoverUrl] = useState("");

  // Username change cooldown
  const [canChangeUsername, setCanChangeUsername] = useState(true);
  const [daysUntilChange, setDaysUntilChange] = useState(0);

  useEffect(() => {
    if (profile) {
      setUsername(profile.username || "");
      setName(profile.name || "");
      setBio(profile.bio || "");
      setWebsite(profile.website || "");
      setTwitter(profile.twitter || "");
      setGithub(profile.github || "");
      setLinkedin(profile.linkedin || "");
      setAvatarUrl(profile.avatar || "");
      setCoverUrl(profile.coverImage || "");

      // Check username change cooldown
      if (profile.lastUsernameChange) {
        const lastChange = new Date(profile.lastUsernameChange);
        const now = new Date();
        const daysSinceChange = Math.floor(
          (now.getTime() - lastChange.getTime()) / (1000 * 60 * 60 * 24)
        );
        
        if (daysSinceChange < 14) {
          setCanChangeUsername(false);
          setDaysUntilChange(14 - daysSinceChange);
        } else {
          setCanChangeUsername(true);
          setDaysUntilChange(0);
        }
      }
    }
  }, [profile]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Invalid file",
        description: "Please upload an image file.",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please upload an image smaller than 5MB.",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsUploadingAvatar(true);

      // Convert to base64
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        
        const { data } = await apiClient.post("/api/upload", { image: base64String });
        setAvatarUrl(data.url);
        toast({
          title: "Avatar uploaded",
          description: "Your avatar has been updated.",
        });
        setIsUploadingAvatar(false);
      };
      
      reader.onerror = () => {
        toast({
          title: "Upload failed",
          description: "Failed to read file. Please try again.",
          variant: "destructive",
        });
        setIsUploadingAvatar(false);
      };
      
      reader.readAsDataURL(file);
    } catch (error) {
      toast({
        title: "Upload failed",
        description: "Failed to upload avatar. Please try again.",
        variant: "destructive",
      });
      setIsUploadingAvatar(false);
    }
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast({
        title: "Invalid file",
        description: "Please upload an image file.",
        variant: "destructive",
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please upload an image smaller than 5MB.",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsUploadingCover(true);

      // Convert to base64
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        
        const { data } = await apiClient.post("/api/upload", { image: base64String });
        setCoverUrl(data.url);
        toast({
          title: "Cover image uploaded",
          description: "Your cover image has been updated.",
        });
        setIsUploadingCover(false);
      };
      
      reader.onerror = () => {
        toast({
          title: "Upload failed",
          description: "Failed to read file. Please try again.",
          variant: "destructive",
        });
        setIsUploadingCover(false);
      };
      
      reader.readAsDataURL(file);
    } catch (error) {
      toast({
        title: "Upload failed",
        description: "Failed to upload cover image. Please try again.",
        variant: "destructive",
      });
      setIsUploadingCover(false);
    }
  };

  const handleSave = async () => {
    setIsLoading(true);

    try {
      // Check if username changed
      const usernameChanged = username !== profile.username;

      if (usernameChanged && !canChangeUsername) {
        toast({
          title: "Cannot change username",
          description: `You can change your username again in ${daysUntilChange} day${daysUntilChange === 1 ? "" : "s"}.`,
          variant: "destructive",
        });
        setIsLoading(false);
        return;
      }

      const updateData: any = {
        name,
        bio,
        website,
        twitter,
        github,
        linkedin,
      };

      // Only include avatar/cover if changed
      if (avatarUrl !== profile.avatar) {
        updateData.avatar = avatarUrl;
      }
      if (coverUrl !== profile.coverImage) {
        updateData.coverImage = coverUrl;
      }

      // Handle username change separately if changed
      if (usernameChanged) {
        await apiClient.patch("/api/users/me/username", { username });
      }

      // Update other profile fields
      await apiClient.patch("/api/users/me", updateData);
      toast({
        title: "Profile updated",
        description: "Your profile has been successfully updated.",
      });
      onUpdate();
      onClose();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.error || error.message || "Failed to update profile. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Profile</DialogTitle>
          <DialogDescription>
            Update your profile information and social links
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Avatar Upload */}
          <div>
            <Label>Profile Picture</Label>
            <div className="flex items-center gap-4 mt-2">
              <div className="w-20 h-20 rounded-full overflow-hidden bg-secondary flex items-center justify-center">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-2xl font-bold text-muted-foreground">
                    {(name || username).charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div>
                <Label htmlFor="avatar-upload" className="sr-only">Upload Avatar</Label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                  id="avatar-upload"
                  disabled={isUploadingAvatar}
                  aria-label="Upload avatar image"
                />
                <Label htmlFor="avatar-upload" className="cursor-pointer">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isUploadingAvatar}
                    onClick={() => document.getElementById("avatar-upload")?.click()}
                  >
                    {isUploadingAvatar ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 mr-2" />
                        Upload Image
                      </>
                    )}
                  </Button>
                </Label>
                <p className="text-xs text-muted-foreground mt-1">
                  JPG, PNG or GIF. Max 5MB.
                </p>
              </div>
            </div>
          </div>

          {/* Cover Image Upload */}
          <div>
            <Label>Cover Image</Label>
            <div className="mt-2">
              <div className="w-full h-32 rounded-lg overflow-hidden bg-secondary flex items-center justify-center">
                {coverUrl ? (
                  <img src={coverUrl} alt="Cover" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-muted-foreground">No cover image</span>
                )}
              </div>
              <div className="mt-2">
                <Label htmlFor="cover-upload" className="sr-only">Upload Cover Image</Label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleCoverUpload}
                  className="hidden"
                  id="cover-upload"
                  disabled={isUploadingCover}
                  aria-label="Upload cover image"
                />
                <Label htmlFor="cover-upload" className="cursor-pointer">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isUploadingCover}
                    onClick={() => document.getElementById("cover-upload")?.click()}
                  >
                    {isUploadingCover ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 mr-2" />
                        Upload Cover
                      </>
                    )}
                  </Button>
                </Label>
                <p className="text-xs text-muted-foreground mt-1">
                  Recommended: 1500x500px. Max 5MB.
                </p>
              </div>
            </div>
          </div>

          {/* Username */}
          <div>
            <Label htmlFor="username">Username</Label>
            <Input
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
              placeholder="username"
              disabled={!canChangeUsername}
              className={!canChangeUsername ? "opacity-60" : ""}
            />
            {!canChangeUsername && (
              <Alert className="mt-2 border-amber-500/50 bg-amber-500/10">
                <AlertCircle className="w-4 h-4 text-amber-600" />
                <AlertDescription className="text-xs text-amber-700 dark:text-amber-400">
                  You can change your username again in {daysUntilChange} day{daysUntilChange === 1 ? "" : "s"}
                </AlertDescription>
              </Alert>
            )}
            {canChangeUsername && username !== profile.username && (
              <Alert className="mt-2 border-green-500/50 bg-green-500/10">
                <Check className="w-4 h-4 text-green-600" />
                <AlertDescription className="text-xs text-green-700 dark:text-green-400">
                  Changing your username will reset the 14-day cooldown
                </AlertDescription>
              </Alert>
            )}
          </div>

          {/* Display Name */}
          <div>
            <Label htmlFor="name">Display Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your display name"
            />
          </div>

          {/* Bio */}
          <div>
            <Label htmlFor="bio">Bio</Label>
            <textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell the world about yourself..."
              maxLength={160}
              rows={3}
              className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-accent resize-none"
            />
            <p className="text-xs text-muted-foreground mt-1">
              {bio.length}/160 characters
            </p>
          </div>

          {/* Social Links */}
          <div className="space-y-4">
            <h4 className="font-semibold text-sm">Social Links</h4>
            
            <div>
              <Label htmlFor="website">Website</Label>
              <Input
                id="website"
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://yourwebsite.com"
              />
            </div>

            <div>
              <Label htmlFor="twitter">Twitter</Label>
              <Input
                id="twitter"
                value={twitter}
                onChange={(e) => setTwitter(e.target.value.replace("@", ""))}
                placeholder="username (without @)"
              />
            </div>

            <div>
              <Label htmlFor="github">GitHub</Label>
              <Input
                id="github"
                value={github}
                onChange={(e) => setGithub(e.target.value)}
                placeholder="username"
              />
            </div>

            <div>
              <Label htmlFor="linkedin">LinkedIn</Label>
              <Input
                id="linkedin"
                type="url"
                value={linkedin}
                onChange={(e) => setLinkedin(e.target.value)}
                placeholder="https://linkedin.com/in/yourprofile"
              />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              "Save Changes"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
