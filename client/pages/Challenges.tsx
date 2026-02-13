import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { 
  Trophy, 
  Target, 
  Zap, 
  Clock, 
  Users, 
  Award,
  TrendingUp,
  Calendar,
  CheckCircle2,
  Flame,
  Crown,
  Medal,
  Gift,
  ArrowRight
} from "lucide-react";
import { useState } from "react";

export default function Challenges() {
  const [activeTab, setActiveTab] = useState("active");

  // Mock data - replace with actual API calls
  const activeChallenges = [
    {
      id: 1,
      title: "NaNoWriMo Sprint",
      description: "Write 50,000 words in 30 days and join thousands of writers worldwide",
      type: "Word Count",
      difficulty: "Hard",
      duration: "30 days",
      timeRemaining: "14 days left",
      participants: 12453,
      prize: "$1,000 + Publishing Deal",
      progress: 62,
      currentCount: 31000,
      targetCount: 50000,
      image: "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=400",
      tags: ["Writing", "Novel", "Contest"],
      featured: true,
    },
    {
      id: 2,
      title: "Flash Fiction Friday",
      description: "Weekly micro-fiction challenge: Tell a complete story in 500 words",
      type: "Weekly Challenge",
      difficulty: "Medium",
      duration: "7 days",
      timeRemaining: "3 days left",
      participants: 3421,
      prize: "$250 + Feature",
      progress: 100,
      currentCount: 1,
      targetCount: 1,
      image: "https://images.unsplash.com/photo-1471107340929-a87cd0f5b5f3?w=400",
      tags: ["Flash Fiction", "Weekly"],
      featured: false,
    },
    {
      id: 3,
      title: "Poetry Marathon",
      description: "Create one poem per day for 14 consecutive days",
      type: "Daily Challenge",
      difficulty: "Medium",
      duration: "14 days",
      timeRemaining: "8 days left",
      participants: 5678,
      prize: "$500 + Anthology Publication",
      progress: 43,
      currentCount: 6,
      targetCount: 14,
      image: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=400",
      tags: ["Poetry", "Daily"],
      featured: false,
    },
  ];

  const completedChallenges = [
    {
      id: 1,
      title: "October Horror Sprint",
      completedDate: "Oct 31, 2025",
      rank: 12,
      participants: 8934,
      reward: "Achievement Badge + 500 pts",
    },
    {
      id: 2,
      title: "Character Development Workshop",
      completedDate: "Oct 15, 2025",
      rank: 5,
      participants: 2341,
      reward: "Gold Badge + 1000 pts",
    },
    {
      id: 3,
      title: "Dialogue Mastery Challenge",
      completedDate: "Sep 28, 2025",
      rank: 1,
      participants: 4567,
      reward: "Winner Badge + $100",
    },
  ];

  const leaderboard = [
    {
      rank: 1,
      name: "Alexandra Rivera",
      avatar: "AR",
      score: 125430,
      challengesWon: 23,
      streak: 45,
    },
    {
      rank: 2,
      name: "Marcus Chen",
      avatar: "MC",
      score: 118920,
      challengesWon: 19,
      streak: 38,
    },
    {
      rank: 3,
      name: "Emily Thompson",
      avatar: "ET",
      score: 112340,
      challengesWon: 21,
      streak: 42,
    },
    {
      rank: 4,
      name: "David Park",
      avatar: "DP",
      score: 108760,
      challengesWon: 18,
      streak: 35,
    },
    {
      rank: 5,
      name: "Sarah Johnson",
      avatar: "SJ",
      score: 105420,
      challengesWon: 17,
      streak: 31,
    },
  ];

  const upcomingChallenges = [
    {
      id: 1,
      title: "December Writing Fest",
      startDate: "Dec 1, 2025",
      prize: "$2,000",
      slots: "Unlimited",
    },
    {
      id: 2,
      title: "Holiday Short Story Contest",
      startDate: "Dec 10, 2025",
      prize: "$500",
      slots: "500 participants",
    },
    {
      id: 3,
      title: "New Year Resolution Sprint",
      startDate: "Jan 1, 2026",
      prize: "$1,500",
      slots: "Unlimited",
    },
  ];

  const achievements = [
    { icon: Trophy, name: "First Win", count: 1, color: "text-yellow-500" },
    { icon: Flame, name: "30-Day Streak", count: 3, color: "text-orange-500" },
    { icon: Target, name: "Goals Met", count: 45, color: "text-green-500" },
    { icon: Crown, name: "Top 10 Finish", count: 8, color: "text-purple-500" },
  ];

  const getRankBadge = (rank: number) => {
    if (rank === 1) return <Crown className="w-5 h-5 text-yellow-500" />;
    if (rank === 2) return <Medal className="w-5 h-5 text-gray-400" />;
    if (rank === 3) return <Medal className="w-5 h-5 text-amber-600" />;
    return null;
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Easy": return "bg-green-500/10 text-green-600 border-green-500/20";
      case "Medium": return "bg-yellow-500/10 text-yellow-600 border-yellow-500/20";
      case "Hard": return "bg-red-500/10 text-red-600 border-red-500/20";
      default: return "bg-secondary";
    }
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-br from-accent/10 via-background to-accent/5 border-b border-border">
          <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative z-10">
            <div className="text-center max-w-3xl mx-auto">
              <Badge className="mb-4 bg-accent/10 text-accent border-accent/20">
                <Trophy className="w-3 h-3 mr-1" />
                Compete & Grow
              </Badge>
              <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl text-foreground mb-6">
                Creator <span className="text-accent">Challenges</span>
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground mb-8 leading-relaxed">
                Test your skills, compete with writers worldwide, and win prizes.
                Push your boundaries and level up your craft through engaging challenges.
              </p>

              {/* Quick Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
                {achievements.map((achievement, index) => (
                  <Card key={index} className="border-2 bg-background/50 backdrop-blur">
                    <CardContent className="p-4 text-center">
                      <achievement.icon className={`w-6 h-6 mx-auto mb-2 ${achievement.color}`} />
                      <div className="text-xl font-bold text-foreground">{achievement.count}</div>
                      <div className="text-xs text-muted-foreground">{achievement.name}</div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Main Content Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
            <TabsList className="grid w-full max-w-2xl mx-auto grid-cols-3 h-14 bg-secondary/50 p-1 rounded-xl">
              <TabsTrigger value="active" className="rounded-lg data-[state=active]:bg-accent data-[state=active]:text-accent-foreground">
                <Zap className="w-4 h-4 mr-2" />
                Active
              </TabsTrigger>
              <TabsTrigger value="leaderboard" className="rounded-lg data-[state=active]:bg-accent data-[state=active]:text-accent-foreground">
                <TrendingUp className="w-4 h-4 mr-2" />
                Leaderboard
              </TabsTrigger>
              <TabsTrigger value="upcoming" className="rounded-lg data-[state=active]:bg-accent data-[state=active]:text-accent-foreground">
                <Calendar className="w-4 h-4 mr-2" />
                Upcoming
              </TabsTrigger>
            </TabsList>

            {/* Active Challenges Tab */}
            <TabsContent value="active" className="space-y-8">
              {/* Featured Challenge */}
              {activeChallenges.filter(c => c.featured).map((challenge) => (
                <Card key={challenge.id} className="border-2 border-accent/50 shadow-2xl overflow-hidden relative">
                  <div className="absolute top-4 right-4 z-10">
                    <Badge className="bg-accent text-accent-foreground font-bold">
                      <Trophy className="w-3 h-3 mr-1" />
                      FEATURED
                    </Badge>
                  </div>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="h-64 md:h-auto bg-secondary overflow-hidden">
                      <img 
                        src={challenge.image} 
                        alt={challenge.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-8">
                      <div className="flex items-center gap-2 mb-4">
                        <Badge className={getDifficultyColor(challenge.difficulty)}>
                          {challenge.difficulty}
                        </Badge>
                        <Badge variant="secondary">{challenge.type}</Badge>
                      </div>
                      <h2 className="font-serif text-3xl text-foreground mb-3">
                        {challenge.title}
                      </h2>
                      <p className="text-muted-foreground mb-6 leading-relaxed">
                        {challenge.description}
                      </p>
                      
                      <div className="space-y-4 mb-6">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Progress</span>
                          <span className="font-semibold text-foreground">
                            {challenge.currentCount.toLocaleString()} / {challenge.targetCount.toLocaleString()} words
                          </span>
                        </div>
                        <Progress value={challenge.progress} className="h-3" />
                      </div>

                      <div className="grid grid-cols-3 gap-4 mb-6">
                        <div className="text-center p-3 bg-secondary/50 rounded-lg">
                          <Clock className="w-5 h-5 mx-auto mb-1 text-accent" />
                          <div className="text-xs text-muted-foreground">Time Left</div>
                          <div className="text-sm font-semibold text-foreground">{challenge.timeRemaining}</div>
                        </div>
                        <div className="text-center p-3 bg-secondary/50 rounded-lg">
                          <Users className="w-5 h-5 mx-auto mb-1 text-accent" />
                          <div className="text-xs text-muted-foreground">Participants</div>
                          <div className="text-sm font-semibold text-foreground">{challenge.participants.toLocaleString()}</div>
                        </div>
                        <div className="text-center p-3 bg-secondary/50 rounded-lg">
                          <Gift className="w-5 h-5 mx-auto mb-1 text-accent" />
                          <div className="text-xs text-muted-foreground">Prize</div>
                          <div className="text-sm font-semibold text-foreground text-xs">{challenge.prize}</div>
                        </div>
                      </div>

                      <Button className="w-full bg-accent hover:bg-accent/90 h-12 text-base font-bold">
                        Continue Challenge
                        <ArrowRight className="w-5 h-5 ml-2" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}

              {/* Other Active Challenges */}
              <div className="grid md:grid-cols-2 gap-6">
                {activeChallenges.filter(c => !c.featured).map((challenge) => (
                  <Card key={challenge.id} className="border-2 hover:border-accent/50 hover:shadow-xl transition-all group">
                    <div className="h-48 bg-secondary overflow-hidden">
                      <img 
                        src={challenge.image} 
                        alt={challenge.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    </div>
                    <CardContent className="p-6">
                      <div className="flex items-center gap-2 mb-3">
                        <Badge className={getDifficultyColor(challenge.difficulty)}>
                          {challenge.difficulty}
                        </Badge>
                        <Badge variant="secondary">{challenge.type}</Badge>
                      </div>
                      <h3 className="font-serif text-xl text-foreground mb-2 group-hover:text-accent transition-colors">
                        {challenge.title}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                        {challenge.description}
                      </p>

                      <div className="space-y-2 mb-4">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">Progress</span>
                          <span className="font-semibold">{challenge.currentCount}/{challenge.targetCount}</span>
                        </div>
                        <Progress value={challenge.progress} className="h-2" />
                      </div>

                      <div className="flex items-center justify-between text-xs text-muted-foreground mb-4 pb-4 border-b border-border">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {challenge.timeRemaining}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {challenge.participants.toLocaleString()}
                        </span>
                      </div>

                      <Button className="w-full bg-accent hover:bg-accent/90">
                        View Challenge
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Completed Challenges */}
              <div className="space-y-4">
                <h2 className="font-serif text-2xl text-foreground">Completed Challenges</h2>
                <div className="space-y-3">
                  {completedChallenges.map((challenge) => (
                    <Card key={challenge.id} className="border-2">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <CheckCircle2 className="w-8 h-8 text-green-500" />
                            <div>
                              <h4 className="font-semibold text-foreground">{challenge.title}</h4>
                              <p className="text-sm text-muted-foreground">
                                Completed {challenge.completedDate} • Rank #{challenge.rank} of {challenge.participants.toLocaleString()}
                              </p>
                            </div>
                          </div>
                          <Badge className="bg-accent/10 text-accent border-accent/20">
                            {challenge.reward}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </TabsContent>

            {/* Leaderboard Tab */}
            <TabsContent value="leaderboard" className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl text-foreground">Global Leaderboard</h2>
                <Badge variant="secondary">Updated daily</Badge>
              </div>

              <Card className="border-2">
                <CardContent className="p-0">
                  <div className="divide-y divide-border">
                    {leaderboard.map((user) => (
                      <div key={user.rank} className="p-6 hover:bg-secondary/50 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className="w-12 text-center">
                            {getRankBadge(user.rank) || (
                              <span className="text-2xl font-bold text-muted-foreground">
                                {user.rank}
                              </span>
                            )}
                          </div>
                          <Avatar className="h-12 w-12 border-2 border-accent/20">
                            <AvatarFallback className="bg-accent/10 text-accent font-bold text-lg">
                              {user.avatar}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <h4 className="font-semibold text-foreground text-lg">{user.name}</h4>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Trophy className="w-3 h-3" />
                                {user.challengesWon} wins
                              </span>
                              <span className="flex items-center gap-1">
                                <Flame className="w-3 h-3" />
                                {user.streak} day streak
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-2xl font-bold text-accent">
                              {user.score.toLocaleString()}
                            </div>
                            <div className="text-xs text-muted-foreground">points</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Upcoming Challenges Tab */}
            <TabsContent value="upcoming" className="space-y-6">
              <h2 className="font-serif text-2xl text-foreground">Coming Soon</h2>
              
              <div className="grid md:grid-cols-3 gap-6">
                {upcomingChallenges.map((challenge) => (
                  <Card key={challenge.id} className="border-2 hover:border-accent/50 hover:shadow-xl transition-all">
                    <CardHeader>
                      <div className="flex items-center justify-between mb-2">
                        <Badge variant="secondary">Upcoming</Badge>
                        <Calendar className="w-5 h-5 text-accent" />
                      </div>
                      <CardTitle className="text-lg">{challenge.title}</CardTitle>
                      <CardDescription>
                        Starts {challenge.startDate}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Prize Pool</span>
                          <span className="font-bold text-accent">{challenge.prize}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Available Slots</span>
                          <span className="font-semibold text-foreground">{challenge.slots}</span>
                        </div>
                        <Button className="w-full bg-accent hover:bg-accent/90 mt-4">
                          Set Reminder
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
}
