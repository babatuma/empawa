import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, MapPin, Star, Search, Plus } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";

interface ChannelWithProfile {
  id: number;
  name: string;
  description: string | null;
  isVerified: boolean;
  followersCount: number;
  isFollowing?: boolean;
  seller: {
    displayName: string;
    handle: string;
    bio: string | null;
    location: string | null;
    categories: string[];
    ratingAvg: string;
    isVerified: boolean;
  };
}

function ChannelCard({ channel }: { channel: ChannelWithProfile }) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { toast } = useToast();

  const followMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/channels/${channel.id}/follow`, {
        method: channel.isFollowing ? 'DELETE' : 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('sessionId')}`,
        },
      });
      if (!response.ok) throw new Error('Failed to update follow status');
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/channels'] });
      queryClient.invalidateQueries({ queryKey: ['/api/channels/following'] });
      
      // Trigger first follow celebration and coin reward
      if (data.isNewFollow && user) {
        import('@/lib/confetti').then(({ triggerConfetti, checkFirstTimeAction, unlockAchievement }) => {
          const isFirstFollow = checkFirstTimeAction('channel_follow', user.id);
          if (isFirstFollow) {
            triggerConfetti('achievement');
            unlockAchievement('first_follow', 'First Follow', 25, user.id);
            // Show first follow toast with coins
            toast({
              title: "🎉 First Channel Follow!",
              description: "You earned +25 Empawa Coins! Keep following channels to unlock more rewards.",
              className: "bg-ghana-green text-white"
            });
          } else {
            triggerConfetti('success');
            toast({
              title: "✅ Channel Followed!",
              description: `You're now following ${channel.name}. Their posts will appear in your feed.`,
            });
          }
        });
      } else if (!channel.isFollowing) {
        // Regular follow toast
        toast({
          title: "✅ Channel Followed!",
          description: `You're now following ${channel.name}. Their posts will appear in your feed.`,
        });
      } else {
        // Unfollow toast
        toast({
          title: "Channel Unfollowed",
          description: `You've unfollowed ${channel.name}.`,
          variant: "destructive"
        });
      }
    },
  });

  const handleFollow = () => {
    if (!user) return;
    followMutation.mutate();
  };

  return (
    <Card className="hover:shadow-md transition-shadow" data-testid={`channel-card-${channel.id}`}>
      <CardContent className="p-6">
        <div className="flex items-start space-x-4">
          <Avatar className="h-16 w-16">
            <AvatarFallback className="bg-ghana-green text-white text-lg">
              {channel.seller.displayName.charAt(0)}
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-2">
              <div>
                <Link href={`/channels/${channel.id}`} className="hover:text-ghana-green transition-colors">
                  <h3 className="font-semibold text-lg truncate cursor-pointer" data-testid={`channel-name-${channel.id}`}>
                    {channel.name}
                  </h3>
                </Link>
                <div className="flex items-center space-x-2">
                  <span className="text-gray-600 text-sm">@{channel.seller.handle}</span>
                  {channel.seller.isVerified && (
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                      ✓ Verified
                    </Badge>
                  )}
                </div>
              </div>
              
              {user && (
                <Button
                  variant={channel.isFollowing ? "outline" : "default"}
                  size="sm"
                  onClick={handleFollow}
                  disabled={followMutation.isPending}
                  className={!channel.isFollowing ? "bg-ghana-green hover:bg-ghana-green/90" : ""}
                  data-testid={`follow-button-${channel.id}`}
                >
                  {followMutation.isPending ? "..." : (channel.isFollowing ? "Following" : "Follow")}
                </Button>
              )}
            </div>

            {channel.description && (
              <p className="text-gray-700 dark:text-gray-300 text-sm mb-3 line-clamp-2">
                {channel.description}
              </p>
            )}

            <div className="flex items-center space-x-4 text-sm text-gray-500 mb-3">
              <div className="flex items-center space-x-1">
                <Users className="h-4 w-4" />
                <span>{channel.followersCount.toLocaleString()} followers</span>
              </div>
              
              {channel.seller.location && (
                <div className="flex items-center space-x-1">
                  <MapPin className="h-4 w-4" />
                  <span>{channel.seller.location}</span>
                </div>
              )}
              
              <div className="flex items-center space-x-1">
                <Star className="h-4 w-4" />
                <span>{parseFloat(channel.seller.ratingAvg).toFixed(1)}</span>
              </div>
            </div>

            {channel.seller.categories && channel.seller.categories.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {channel.seller.categories.slice(0, 3).map((category, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {category}
                  </Badge>
                ))}
                {channel.seller.categories.length > 3 && (
                  <Badge variant="outline" className="text-xs">
                    +{channel.seller.categories.length - 3} more
                  </Badge>
                )}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Channels() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("discover");
  const { user } = useAuth();

  const { data: allChannels = [], isLoading: allChannelsLoading } = useQuery<ChannelWithProfile[]>({
    queryKey: ["/api/channels"],
  });

  const { data: followingChannels = [], isLoading: followingLoading } = useQuery<ChannelWithProfile[]>({
    queryKey: ["/api/channels/following"],
    enabled: !!user,
  });

  const { data: searchResults = [], isLoading: searchLoading } = useQuery<ChannelWithProfile[]>({
    queryKey: ["/api/search/channels", searchQuery],
    enabled: searchQuery.length > 2,
  });

  const displayChannels = searchQuery.length > 2 ? searchResults : allChannels;
  const isLoading = searchQuery.length > 2 ? searchLoading : allChannelsLoading;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20" data-testid="channels-page">
      <div className="max-w-4xl mx-auto p-4">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Discover Channels
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Follow amazing sellers and discover great products
              </p>
            </div>
            
            {user && user.role === 'seller' && (
              <Link href="/create-channel">
                <Button className="bg-ghana-green hover:bg-ghana-green/90" data-testid="create-channel-button">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Channel
                </Button>
              </Link>
            )}
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search channels, sellers, or products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="search-channels-input"
            />
          </div>
        </div>

        {/* Custom Tab Toggle */}
        <div className="w-full">
          <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1 mb-6">
            <button
              onClick={() => setActiveTab("following")}
              className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors ${
                activeTab === "following"
                  ? "bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm"
                  : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
              } cursor-pointer`}
              data-testid="following-tab"
            >
              Following {user && followingChannels.length > 0 && `(${followingChannels.length})`}
            </button>
            <button
              onClick={() => setActiveTab("discover")}
              className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors ${
                activeTab === "discover"
                  ? "bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm"
                  : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
              } cursor-pointer`}
              data-testid="explore-tab"
            >
              Explore
            </button>
          </div>

          {/* Tab Content */}
          <div className="mt-6">
            {activeTab === "following" ? (
              <div data-testid="following-content">
                {!user ? (
                  <div className="text-center py-12">
                    <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                      Sign in to follow channels
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                      Create an account to follow your favorite sellers and discover their latest products
                    </p>
                    <Button onClick={() => window.location.href = '/login'} className="bg-ghana-green hover:bg-ghana-green/90">
                      Sign In
                    </Button>
                  </div>
                ) : followingLoading ? (
                  <div className="grid gap-4 md:grid-cols-2">
                    {[...Array(4)].map((_, i) => (
                      <Card key={i} className="animate-pulse">
                        <CardContent className="p-6">
                          <div className="flex items-start space-x-4">
                            <div className="h-16 w-16 bg-gray-200 rounded-full"></div>
                            <div className="flex-1 space-y-2">
                              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                              <div className="h-3 bg-gray-200 rounded w-full"></div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : followingChannels.length === 0 ? (
                  <div className="text-center py-12">
                    <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                      No channels followed yet
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                      Discover amazing channels and follow your favorite sellers to see their latest products
                    </p>
                    <Button onClick={() => setActiveTab("discover")} className="bg-ghana-green hover:bg-ghana-green/90">
                      Discover Channels
                    </Button>
                  </div>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2">
                    {followingChannels.map((channel) => (
                      <ChannelCard key={channel.id} channel={channel} />
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div data-testid="explore-content">
                {isLoading ? (
                  <div className="grid gap-4 md:grid-cols-2">
                    {[...Array(6)].map((_, i) => (
                      <Card key={i} className="animate-pulse">
                        <CardContent className="p-6">
                          <div className="flex items-start space-x-4">
                            <div className="h-16 w-16 bg-gray-200 rounded-full"></div>
                            <div className="flex-1 space-y-2">
                              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                              <div className="h-3 bg-gray-200 rounded w-full"></div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : displayChannels.length === 0 ? (
                  <div className="text-center py-12">
                    <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                      {searchQuery ? "No channels found" : "No channels available"}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      {searchQuery ? "Try a different search term" : "Be the first to create a channel!"}
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2">
                    {displayChannels.map((channel) => (
                      <ChannelCard key={channel.id} channel={channel} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}