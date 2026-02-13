import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useUser } from "@clerk/clerk-react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import {
  Edit,
  MapPin,
  Link as LinkIcon,
  Calendar,
  BookOpen,
  Users,
  Heart,
  MessageSquare,
  Share2,
  Settings,
  Upload,
  Camera,
  Twitter,
  Github,
  Linkedin,
  Globe,
} from "lucide-react";
import { EditProfileModal } from "@/components/EditProfileModal";
import { apiClient } from "@/lib/api-client";
import { ProfileSkeleton } from "@/components/ui/loading";
import { ErrorMessage, EmptyState, NotFound } from "@/components/ui/error";
import { BookIcon } from "@/components/ui/icons";

interface UserProfile {
  id: string;
  clerkId: string;
  username: string;
  name: string | null;
  bio: string | null;
  avatar: string | null;
  coverImage: string | null;
  website: string | null;
  twitter: string | null;
  github: string | null;
  linkedin: string | null;
  createdAt: string;
  lastUsernameChange: string | null;
  _count: {
    posts: number;
    followers: number;
    following: number;
  };
  isFollowing?: boolean;
}

interface Post {
  id: string;
  title: string;
  excerpt: string;
  coverImage: string | null;
  publishedAt: string;
  slug: string;
  _count: {
    claps: number;
    comments: number;
  };
}

export default function Profile() {
  const { username: urlUsername } = useParams<{ username: string }>();
  const { user: clerkUser, isLoaded: isClerkLoaded } = useUser();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("stories");
  const [isFollowing, setIsFollowing] = useState(false);

  // Check if this is the current user's profile
  // Use useMemo to compute this after profile loads
  const isOwnProfile = !urlUsername || (profile && clerkUser && profile.clerkId === clerkUser.id) || false;

  useEffect(() => {
    // Wait for Clerk to load before fetching profile
    if (!isClerkLoaded) return;
    
    // If no username in URL and no Clerk user, redirect to sign in
    if (!urlUsername && !clerkUser) {
      navigate("/sign-in");
      return;
    }
    
    // Load profile data
    loadProfile();
    loadPosts();
  }, [urlUsername, isClerkLoaded, clerkUser]);

  const loadProfile = async () => {
    try {
      setIsLoading(true);
      
      // If no username in URL, load own profile
      if (!urlUsername) {
        try {
          const { data } = await apiClient.get("/api/users/me");
          setProfile(data);
          setIsFollowing(false);
        } catch (error: any) {
          if (error.response?.status === 401) {
            toast({
              title: "Authentication Required",
              description: "Please sign in to view your profile.",
              variant: "destructive",
            });
            navigate("/sign-in");
          } else {
            console.error("Error loading own profile:", error.response?.data);
            toast({
              title: "Profile Error",
              description: error.response?.data?.error || "Unable to load your profile. Please try again.",
              variant: "destructive",
            });
          }
        }
        return;
      }

      // For other users' profiles, use username from URL
      const { data } = await apiClient.get(`/api/users/${urlUsername}`);
      setProfile(data);
      setIsFollowing(data.isFollowing || false);
    } catch (error: any) {
      if (error.response?.status === 404) {
        toast({
          title: "Profile not found",
          description: "This user doesn't exist.",
          variant: "destructive",
        });
        navigate("/");
      } else {
        console.error("Error loading profile:", error);
      
        const errorMessage = error.response?.data?.message || error.message || "An unexpected error occurred";
      
        toast({
          title: "Profile Load Failed",
          description: errorMessage,
          variant: "destructive",
          action: (
            <button
              onClick={() => window.location.reload()}
              className="px-3 py-1 text-xs bg-white text-black rounded hover:bg-gray-100"
            >
              Refresh
            </button>
          ),
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const loadPosts = async () => {
    try {
      // If no username in URL, use current user endpoint (will use their actual username)
      if (!urlUsername) {
        // First need to get the user's actual username from their profile
        const { data: profileData } = await apiClient.get("/api/users/me");
        const { data } = await apiClient.get(`/api/users/${profileData.username}/posts`);
        setPosts(data.posts || []);
        return;
      }

      // For other users, use their username from URL
      const { data } = await apiClient.get(`/api/users/${urlUsername}/posts`);
      setPosts(data.posts || []);
    } catch (error) {
      console.error("Error loading posts:", error);
    }
  };

  const handleFollow = async () => {
    if (!profile) return;

    try {
      // Toggle follow via the standardized endpoint
      const { data } = await apiClient.post(`/api/users/${profile.username}/follow`);

      setIsFollowing(data.following);
      toast({
        title: data.following ? "Following" : "Unfollowed",
        description: `You ${data.following ? "are now following" : "unfollowed"} ${profile.username}`,
      });
      loadProfile(); // Reload to update follower count
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update follow status.",
        variant: "destructive",
      });
    }
  };

  const handleShare = () => {
    const url = `${window.location.origin}/@${profile?.username}`;
    navigator.clipboard.writeText(url);
    toast({
      title: "Link copied!",
      description: "Profile link copied to clipboard.",
    });
  };

  const handleProfileUpdate = () => {
    setIsEditModalOpen(false);
    loadProfile();
  };

  if (isLoading) {
    return (
      <Layout>
        <ProfileSkeleton />
      </Layout>
    );
  }

  if (!profile) {
    return (
      <Layout>
        <NotFound
          title="Profile Not Found"
          description="This user doesn't exist or may have been deleted."
          action={
            <Button onClick={() => navigate("/explore")}>
              Explore Creators
            </Button>
          }
        />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-5xl mx-auto">
        {/* Cover Image */}
        <div className="relative h-64 md:h-80 bg-gradient-to-br from-accent/20 via-purple-500/20 to-pink-500/20 rounded-xl overflow-hidden mb-6">
          {profile.coverImage ? (
            <img
              src={profile.coverImage}
              alt="Cover"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <Camera className="w-12 h-12 mx-auto mb-2 opacity-30" />
              </div>
            </div>
          )}
          
          {isOwnProfile && (
            <Button
              size="sm"
              variant="secondary"
              className="absolute top-4 right-4 backdrop-blur-sm bg-background/80"
              onClick={() => setIsEditModalOpen(true)}
            >
              <Upload className="w-4 h-4 mr-2" />
              Change Cover
            </Button>
          )}
        </div>

        {/* Profile Header */}
        <div className="relative px-4 md:px-8 -mt-20 mb-8">
          <div className="flex flex-col md:flex-row gap-6 items-start md:items-end">
            {/* Avatar */}
            <div className="relative group">
              <div className="w-32 h-32 rounded-full border-4 border-background bg-secondary overflow-hidden shadow-xl">
                {profile.avatar ? (
                  <img
                    src={profile.avatar}
                    alt={profile.name || profile.username}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-accent to-purple-600 text-white text-4xl font-bold">
                    {(profile.name || profile.username).charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              {isOwnProfile && (
                <Button
                  size="sm"
                  variant="secondary"
                  className="absolute bottom-0 right-0 rounded-full w-10 h-10 p-0 shadow-lg"
                  onClick={() => setIsEditModalOpen(true)}
                >
                  <Camera className="w-4 h-4" />
                </Button>
              )}
            </div>

            {/* Profile Info */}
            <div className="flex-1">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-1">
                    {profile.name || profile.username}
                  </h1>
                  <p className="text-muted-foreground">@{profile.username}</p>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 flex-wrap">
                  {isOwnProfile ? (
                    <>
                      <Button
                        variant="outline"
                        onClick={() => setIsEditModalOpen(true)}
                      >
                        <Edit className="w-4 h-4 mr-2" />
                        Edit Profile
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => navigate("/settings")}
                      >
                        <Settings className="w-4 h-4 mr-2" />
                        Settings
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        onClick={handleFollow}
                        className={
                          isFollowing
                            ? "bg-secondary hover:bg-secondary/80 text-foreground"
                            : "bg-accent hover:bg-accent/90 text-accent-foreground"
                        }
                      >
                        {isFollowing ? "Following" : "Follow"}
                      </Button>
                      <Button variant="outline" size="icon">
                        <MessageSquare className="w-4 h-4" />
                      </Button>
                    </>
                  )}
                  <Button variant="outline" size="icon" onClick={handleShare}>
                    <Share2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Bio */}
              {profile.bio && (
                <p className="text-foreground mt-4 max-w-2xl">{profile.bio}</p>
              )}

              {/* Meta Info */}
              <div className="flex flex-wrap gap-4 mt-4 text-sm text-muted-foreground">
                {profile.website && (
                  <a
                    href={profile.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 hover:text-accent transition"
                  >
                    <Globe className="w-4 h-4" />
                    Website
                  </a>
                )}
                {profile.twitter && (
                  <a
                    href={`https://twitter.com/${profile.twitter.replace("@", "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 hover:text-accent transition"
                  >
                    <Twitter className="w-4 h-4" />
                    Twitter
                  </a>
                )}
                {profile.github && (
                  <a
                    href={`https://github.com/${profile.github}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 hover:text-accent transition"
                  >
                    <Github className="w-4 h-4" />
                    GitHub
                  </a>
                )}
                {profile.linkedin && (
                  <a
                    href={profile.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 hover:text-accent transition"
                  >
                    <Linkedin className="w-4 h-4" />
                    LinkedIn
                  </a>
                )}
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  Joined {new Date(profile.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
                </div>
              </div>

              {/* Stats */}
              <div className="flex gap-6 mt-4">
                <div className="text-center">
                  <div className="font-bold text-xl text-foreground">{profile._count.posts}</div>
                  <div className="text-sm text-muted-foreground">Stories</div>
                </div>
                <button
                  className="text-center hover:opacity-80 transition"
                  onClick={() => setActiveTab("followers")}
                >
                  <div className="font-bold text-xl text-foreground">{profile._count.followers}</div>
                  <div className="text-sm text-muted-foreground">Followers</div>
                </button>
                <button
                  className="text-center hover:opacity-80 transition"
                  onClick={() => setActiveTab("following")}
                >
                  <div className="font-bold text-xl text-foreground">{profile._count.following}</div>
                  <div className="text-sm text-muted-foreground">Following</div>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-8">
          <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent">
            <TabsTrigger
              value="stories"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-accent data-[state=active]:bg-transparent"
            >
              <BookOpen className="w-4 h-4 mr-2" />
              Stories
            </TabsTrigger>
            <TabsTrigger
              value="about"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-accent data-[state=active]:bg-transparent"
            >
              About
            </TabsTrigger>
          </TabsList>

          <TabsContent value="stories" className="mt-6">
            {posts.length === 0 ? (
              <EmptyState
                icon={<BookIcon size={48} />}
                title="No stories yet"
                description={
                  isOwnProfile
                    ? "Start writing your first story and share it with the world!"
                    : "This user hasn't published any stories yet."
                }
                action={
                  isOwnProfile ? (
                    <Button onClick={() => navigate("/editor")}>
                      Write Your First Story
                    </Button>
                  ) : undefined
                }
              />
            ) : (
              <div className="grid gap-6">
                {posts.map((post) => (
                  <Card
                    key={post.id}
                    className="p-6 hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={() => navigate(`/story/${post.slug}`)}
                  >
                    <div className="flex gap-6">
                      {post.coverImage && (
                        <div className="w-48 h-32 flex-shrink-0 rounded-lg overflow-hidden bg-secondary">
                          <img
                            src={post.coverImage}
                            alt={post.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="flex-1">
                        <h3 className="font-serif text-xl font-bold mb-2 hover:text-accent transition">
                          {post.title}
                        </h3>
                        {post.excerpt && (
                          <p className="text-muted-foreground line-clamp-2 mb-3">
                            {post.excerpt}
                          </p>
                        )}
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>{new Date(post.publishedAt).toLocaleDateString()}</span>
                          <div className="flex items-center gap-1">
                            <Heart className="w-4 h-4" />
                            {post._count.claps}
                          </div>
                          <div className="flex items-center gap-1">
                            <MessageSquare className="w-4 h-4" />
                            {post._count.comments}
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="about" className="mt-6">
            <Card className="p-6">
              <h3 className="font-semibold text-lg mb-4">About {profile.name || profile.username}</h3>
              <div className="space-y-4">
                {profile.bio ? (
                  <p className="text-foreground">{profile.bio}</p>
                ) : (
                  <p className="text-muted-foreground italic">No bio added yet.</p>
                )}
                
                <div className="pt-4 border-t border-border">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Member since:</span>
                      <p className="font-medium">
                        {new Date(profile.createdAt).toLocaleDateString("en-US", {
                          month: "long",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Total stories:</span>
                      <p className="font-medium">{profile._count.posts}</p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Edit Profile Modal */}
      {isOwnProfile && (
        <EditProfileModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          profile={profile}
          onUpdate={handleProfileUpdate}
        />
      )}
    </Layout>
  );
}
