import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ChevronRight, Upload, Check, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useUser } from "@clerk/clerk-react";
import { toast } from "@/hooks/use-toast";
import { apiClient } from "@/lib/api-client";

type OnboardingStep = 1 | 2 | 3;

export default function Onboarding() {
  const navigate = useNavigate();
  const { user: clerkUser } = useUser();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [step, setStep] = useState<OnboardingStep>(1);
  const [username, setUsername] = useState("");
  const [usernameAvailable, setUsernameAvailable] = useState<
    boolean | null
  >(null);
  const [fullName, setFullName] = useState("");
  const [bio, setBio] = useState("");
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [walletConnected, setWalletConnected] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  const genres = [
    "Fiction",
    "Non-fiction",
    "Poetry",
    "Technology",
    "Business",
    "Health",
    "Travel",
    "Personal",
  ];

  const checkUsername = async (value: string) => {
    setUsername(value);
    if (value.length > 2) {
      try {
        const { data } = await apiClient.get(`/api/users/check-username?username=${value}`);
        setUsernameAvailable(data.available);
      } catch (error) {
        console.error("Error checking username:", error);
        setUsernameAvailable(null);
      }
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Invalid file type",
        description: "Please upload an image file",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Image must be less than 5MB",
        variant: "destructive",
      });
      return;
    }

    setUploadingImage(true);
    try {
      // Convert to base64
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        
        // Upload to server
        const { data } = await apiClient.post("/api/upload", { image: base64String });
        setProfileImage(data.url);
        toast({
          title: "Success",
          description: "Profile picture uploaded successfully",
        });
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error("Error uploading image:", error);
      toast({
        title: "Upload failed",
        description: "Failed to upload image. Please try again.",
        variant: "destructive",
      });
    } finally {
      setUploadingImage(false);
    }
  };

  const saveProfileData = async () => {
    if (!clerkUser) {
      toast({
        title: "Error",
        description: "You must be signed in to complete onboarding",
        variant: "destructive",
      });
      return;
    }

    setSavingProfile(true);
    try {
      await apiClient.post("/api/users/me/onboarding", {
        username,
        name: fullName,
        bio,
        avatar: profileImage,
        genres: selectedGenres,
      });

      toast({
        title: "Success",
        description: "Profile created successfully!",
      });
      
      navigate("/");
    } catch (error) {
      console.error("Error saving profile:", error);
      toast({
        title: "Error",
        description: "Failed to save profile. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const toggleGenre = (genre: string) => {
    setSelectedGenres((prev) =>
      prev.includes(genre)
        ? prev.filter((g) => g !== genre)
        : [...prev, genre]
    );
  };

  const canContinue = () => {
    if (step === 1) return username && usernameAvailable;
    if (step === 2) return fullName && selectedGenres.length > 0;
    return true;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary flex items-center justify-center p-3 sm:p-4 md:p-6">
      <Card className="w-full max-w-2xl border-2 border-border shadow-lg">
        {/* Header */}
        <div className="bg-accent/5 px-4 sm:px-6 md:px-8 py-4 sm:py-5 md:py-6 border-b border-border">
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <h1 className="font-serif text-xl sm:text-2xl md:text-h2 text-foreground">
              Welcome to AUTHΞR
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground whitespace-nowrap">Step {step} of 3</p>
          </div>
          <Progress value={(step / 3) * 100} className="h-2" />
        </div>

        {/* Content */}
        <div className="px-4 sm:px-6 md:px-8 py-6 sm:py-8 md:py-12">
          {step === 1 && (
            <div className="space-y-4 sm:space-y-6">
              <div>
                <h2 className="font-serif text-lg sm:text-xl md:text-h3 text-foreground mb-2">
                  Claim Your Handle
                </h2>
                <p className="text-sm sm:text-base text-muted-foreground mb-4 sm:mb-6">
                  Choose a unique username. You can change it later once verified.
                </p>
              </div>

              <div>
                <label className="text-xs sm:text-sm font-semibold text-foreground mb-2 block">
                  Username
                </label>
                <div className="relative">
                  <Input
                    value={username}
                    onChange={(e) => checkUsername(e.target.value)}
                    placeholder="yourhandle"
                    className="pl-7 sm:pl-8 text-base sm:text-lg h-11 sm:h-12 touch-manipulation"
                  />
                  <span className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm sm:text-base">
                    @
                  </span>
                </div>
                {username && usernameAvailable === true && (
                  <p className="text-xs sm:text-sm text-green-600 mt-2 flex items-center gap-1">
                    <Check className="w-3 h-3 sm:w-4 sm:h-4" /> Handle available!
                  </p>
                )}
                {username && usernameAvailable === false && (
                  <p className="text-xs sm:text-sm text-destructive mt-2">
                    This handle is taken. Try another.
                  </p>
                )}
              </div>

              <div className="p-3 sm:p-4 bg-secondary rounded-lg border border-border">
                <p className="text-xs sm:text-sm text-muted-foreground">
                  💡 <strong>Tip:</strong> Keep it short, memorable, and
                  easy to spell. You'll use this in your author bio.
                </p>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-serif text-h3 text-foreground mb-2">
                  Set Up Your Profile
                </h2>
                <p className="text-muted-foreground mb-6">
                  Tell us about yourself so readers can connect with you.
                </p>
              </div>

              <div>
                <label className="text-sm font-semibold text-foreground mb-2 block">
                  Full Name
                </label>
                <Input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="John Doe"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-foreground mb-2 block">
                  Profile Picture
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-border rounded-lg p-6 hover:border-accent hover:bg-accent/5 transition-colors cursor-pointer text-center"
                >
                  {uploadingImage ? (
                    <>
                      <Loader2 className="w-6 h-6 text-accent mx-auto mb-2 animate-spin" />
                      <p className="text-sm text-muted-foreground">Uploading...</p>
                    </>
                  ) : profileImage ? (
                    <>
                      <img 
                        src={profileImage} 
                        alt="Profile preview" 
                        className="w-20 h-20 rounded-full mx-auto mb-2 object-cover"
                      />
                      <p className="text-sm text-accent">Click to change</p>
                    </>
                  ) : (
                    <>
                      <Upload className="w-6 h-6 text-muted-foreground mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">
                        Click to upload your avatar
                      </p>
                    </>
                  )}
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-foreground mb-2 block">
                  Bio
                </label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="A one-line bio about yourself..."
                  maxLength={160}
                  className="w-full h-20 px-3 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-accent resize-none"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {bio.length}/160 characters
                </p>
              </div>

              <div>
                <label className="text-sm font-semibold text-foreground mb-3 block">
                  Writing Genres (Select at least one)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {genres.map((genre) => (
                    <button
                      key={genre}
                      onClick={() => toggleGenre(genre)}
                      className={`px-4 py-2 rounded-lg border-2 transition-all text-sm font-medium ${
                        selectedGenres.includes(genre)
                          ? "border-accent bg-accent/10 text-accent"
                          : "border-border hover:border-accent/50 text-foreground"
                      }`}
                    >
                      {genre}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-serif text-h3 text-foreground mb-2">
                  Ready to Write
                </h2>
                <p className="text-muted-foreground mb-6">
                  Connect your wallet (optional) or continue with fiat. You can
                  set it up later.
                </p>
              </div>

              {/* Wallet Connect Option */}
              <div className="space-y-3">
                <Button
                  variant="outline"
                  className="w-full h-16 flex items-center justify-center gap-3 border-2 hover:border-accent hover:bg-accent/5"
                  onClick={() => setWalletConnected(!walletConnected)}
                >
                  {walletConnected ? (
                    <>
                      <Check className="w-5 h-5 text-green-600" />
                      <span className="font-semibold">Wallet Connected</span>
                    </>
                  ) : (
                    <>
                      <svg
                        className="w-5 h-5"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-1 10h-8v2h8v-2z" />
                      </svg>
                      <span className="font-semibold">Connect MetaMask</span>
                    </>
                  )}
                </Button>

                <Button
                  variant="ghost"
                  className="w-full"
                  onClick={() => setWalletConnected(false)}
                >
                  Skip for Now
                </Button>
              </div>

              {/* Benefits */}
              <div className="p-4 bg-accent/5 rounded-lg border border-accent/20">
                <h4 className="font-semibold text-foreground mb-3">
                  Why Connect?
                </h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex gap-2">
                    <Check className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
                    <span>Mint stories as NFTs</span>
                  </li>
                  <li className="flex gap-2">
                    <Check className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
                    <span>Earn crypto from tips and sales</span>
                  </li>
                  <li className="flex gap-2">
                    <Check className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
                    <span>Participate in governance</span>
                  </li>
                </ul>
              </div>

              {/* Checklist */}
              <div className="p-4 bg-secondary rounded-lg border border-border">
                <h4 className="font-semibold text-foreground mb-3">
                  Onboarding Checklist
                </h4>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-600" />
                    <span className="text-foreground">Username claimed</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-600" />
                    <span className="text-foreground">Profile created</span>
                  </li>
                  <li className="flex items-center gap-2">
                    {walletConnected ? (
                      <Check className="w-4 h-4 text-green-600" />
                    ) : (
                      <div className="w-4 h-4 rounded border border-border" />
                    )}
                    <span
                      className={
                        walletConnected ? "text-foreground" : "text-muted-foreground"
                      }
                    >
                      Wallet connected (optional)
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-8 py-6 bg-secondary border-t border-border flex items-center justify-between">
          <Button
            variant="ghost"
            disabled={step === 1}
            onClick={() => setStep((step - 1) as OnboardingStep)}
          >
            Back
          </Button>

          {step < 3 ? (
            <Button
              disabled={!canContinue()}
              onClick={() => setStep((step + 1) as OnboardingStep)}
              className="bg-accent hover:bg-accent/90 text-accent-foreground flex items-center gap-2"
            >
              Continue
              <ChevronRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button
              onClick={saveProfileData}
              disabled={savingProfile}
              className="bg-accent hover:bg-accent/90 text-accent-foreground flex items-center gap-2"
            >
              {savingProfile ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Get Started Writing"
              )}
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
