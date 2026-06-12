import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Heart, 
  MessageCircle, 
  Share2, 
  ShoppingBag,
  Star,
  MapPin,
  Clock,
  Eye,
  TrendingUp,
  Users,
  Verified,
  Camera,
  Plus,
  Grid3x3,
  Play
} from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import VisualFeed from "./visual-feed";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";
import { formatCurrency } from "@/lib/auth-utils";
import { useLocation } from "wouter";

interface FeedPost {
  id: number;
  sellerId: number;
  seller: {
    id: number;
    name: string;
    handle: string;
    avatarUrl?: string;
    isVerified: boolean;
    location?: string;
  };
  type: 'product' | 'story';
  content: {
    text?: string;
    images: string[];
    price?: number;
    originalPrice?: number;
    category: string;
    inStock: boolean;
    productName?: string;
  };
  engagement: {
    likes: number;
    comments: number;
    shares: number;
    views: number;
    isLiked: boolean;
  };
  createdAt: string;
  location?: string;
  tags: string[];
}

export default function HomeFeed() {
  const [activeStoryIndex, setActiveStoryIndex] = useState(0);
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  // Helper function to start a conversation with a seller
  const startConversation = async (sellerId: number, productName?: string) => {
    try {
      if (!user) {
        setLocation('/login');
        return;
      }

      // Create conversation with the seller
      const response = await fetch('/api/conversations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('sessionId')}`
        },
        body: JSON.stringify({
          participantId: sellerId,
          userRole: user.role
        })
      });
      const conversation = await response.json();

      // Send initial message about the product if provided
      if (productName && conversation?.id) {
        await fetch(`/api/conversations/${conversation.id}/messages`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('sessionId')}`
          },
          body: JSON.stringify({
            content: `Hi! I'm interested in your ${productName}. Is it still available?`,
            senderId: user.id
          })
        });
      }

      // Navigate to messages page
      setLocation('/messages');
    } catch (error) {
      console.error('Failed to start conversation:', error);
    }
  };

  // Social commerce data - daily engagement hooks
  const [dailyDeals] = useState([
    { id: 1, product: "Kente Cloth", seller: "Afia Textiles", discount: 30, timeLeft: "2h 15m", originalPrice: 150, salePrice: 105, buyers: 24 },
    { id: 2, product: "Shea Butter", seller: "Northern Gold", discount: 25, timeLeft: "45m", originalPrice: 40, salePrice: 30, buyers: 12 },
    { id: 3, product: "Plantain Chips", seller: "Tasty Snacks", discount: 20, timeLeft: "1h 30m", originalPrice: 25, salePrice: 20, buyers: 8 }
  ]);

  const [trendingNow] = useState([
    { id: 1, product: "Pure Honey", seller: "Bee Farmers Co", views: "2.3k", likes: 456, price: 35, image: "/api/placeholder/200/200" },
    { id: 2, product: "Waist Beads", seller: "Royal Beads", views: "1.8k", likes: 321, price: 18, image: "/api/placeholder/200/200" },
    { id: 3, product: "Coconut Oil", seller: "Coastal Oils", views: "1.5k", likes: 298, price: 28, image: "/api/placeholder/200/200" }
  ]);

  // Fetch feed data
  const { data: feedPosts, isLoading } = useQuery<FeedPost[]>({
    queryKey: ["/api/social-feed"],
  });

  // Fetch stories
  const { data: stories } = useQuery<any[]>({
    queryKey: ["/api/stories"],
  });

  // Like post mutation
  const likeMutation = useMutation({
    mutationFn: async ({ postId, isLiked }: { postId: number; isLiked: boolean }) => {
      console.log('🚀 Making like API request from HomeFeed...', { postId, isLiked });
      return apiRequest(`/api/posts/${postId}/like`, isLiked ? "DELETE" : "POST");
    },
    onSuccess: () => {
      console.log('✅ Like API request successful from HomeFeed');
      queryClient.invalidateQueries({ queryKey: ["/api/social-feed"] });
    },
    onError: (error) => {
      console.error('❌ Like API request failed from HomeFeed:', error);
    }
  });

  // Share link generation mutation
  const shareMutation = useMutation({
    mutationFn: async (postId: number) => {
      console.log('🚀 Making share API request from HomeFeed...', { postId });
      const response = await apiRequest('/api/share', 'POST', {
        productId: postId,
        medium: 'home-feed'
      });
      return response.json();
    },
    onSuccess: (data) => {
      console.log('✅ Share link created from HomeFeed:', data);
      // You can add toast notification here
    },
    onError: (error) => {
      console.error('❌ Share API request failed from HomeFeed:', error);
    }
  });

  const handleLike = (postId: number, isCurrentlyLiked: boolean) => {
    console.log('🔥 Like button clicked on HomeFeed!', { postId, isCurrentlyLiked });
    likeMutation.mutate({ postId, isLiked: isCurrentlyLiked });
  };

  const handleShare = (postId: number) => {
    console.log('🔥 Share button clicked on HomeFeed!', { postId });
    shareMutation.mutate(postId);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🏪</div>
          <div className="text-lg text-gray-600 dark:text-gray-400">Loading your feed...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header with Ghana branding */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="text-2xl">🏪</div>
            <div>
              <div className="font-bold text-lg text-gray-900 dark:text-white">Empawa</div>
              <div className="text-xs text-gray-500">Ghana's Marketplace</div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-400 rounded-full"></div>
            <span className="text-sm text-gray-600 dark:text-gray-400">Live</span>
          </div>
        </div>
      </div>

      {/* Stories Section */}
      {stories && stories.length > 0 && (
        <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
          <div className="max-w-md mx-auto px-4 py-4">
            <div className="flex space-x-4 overflow-x-auto">
              {/* Add Your Story */}
              <div className="flex flex-col items-center min-w-[80px]">
                <div className="w-16 h-16 rounded-full bg-gradient-to-r from-purple-400 to-pink-400 p-0.5">
                  <div className="w-full h-full rounded-full bg-white dark:bg-gray-800 flex items-center justify-center">
                    <Plus className="w-6 h-6 text-gray-400" />
                  </div>
                </div>
                <span className="text-xs text-gray-600 dark:text-gray-400 mt-2">Your Story</span>
              </div>
              
              {/* Other Stories */}
              {stories.slice(0, 8).map((story, index) => (
                <div key={story.id} className="flex flex-col items-center min-w-[80px]">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 p-0.5">
                    <Avatar className="w-full h-full">
                      <AvatarImage src={story.seller?.avatarUrl} />
                      <AvatarFallback className="bg-blue-500 text-white">
                        {story.seller?.name?.[0]?.toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                  <span className="text-xs text-gray-600 dark:text-gray-400 mt-2 truncate w-full text-center">
                    {story.seller?.name || 'Seller'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Flash Deals - Addictive Daily Hook */}
      <div className="bg-gradient-to-r from-red-500/10 to-orange-500/10 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-md mx-auto p-4">
          <div className="flex items-center space-x-2 mb-3">
            <span className="text-2xl">⚡</span>
            <h3 className="font-bold text-lg text-gray-900 dark:text-white">Flash Deals</h3>
            <Badge className="bg-red-500 text-white animate-pulse">ENDING SOON</Badge>
          </div>
          <div className="flex space-x-3 overflow-x-auto pb-2">
            {dailyDeals.map((deal) => (
              <div key={deal.id} className="flex-shrink-0 bg-white dark:bg-gray-800 rounded-lg p-3 shadow-sm border w-40">
                <div className="text-center">
                  <div className="bg-red-500 text-white text-xs px-2 py-1 rounded-full mb-2">
                    -{deal.discount}%
                  </div>
                  <p className="font-semibold text-sm line-clamp-2 text-gray-900 dark:text-white">{deal.product}</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">{deal.seller}</p>
                  <div className="space-y-1">
                    <p className="text-lg font-bold text-ghana-green">GHS {deal.salePrice}</p>
                    <p className="text-xs text-gray-500 line-through">GHS {deal.originalPrice}</p>
                    <p className="text-xs text-red-600 font-medium">⏰ {deal.timeLeft}</p>
                    <p className="text-xs text-blue-600">{deal.buyers} bought today</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Trending Now - Social Proof */}
      <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-md mx-auto p-4">
          <div className="flex items-center space-x-2 mb-3">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            <h3 className="font-bold text-lg text-gray-900 dark:text-white">Trending Now</h3>
            <Badge variant="outline">🔥 Hot</Badge>
          </div>
          <div className="flex space-x-3 overflow-x-auto pb-2">
            {trendingNow.map((item) => (
              <div key={item.id} className="flex-shrink-0 bg-white dark:bg-gray-800 rounded-lg p-3 shadow-sm border w-36">
                <div className="text-center">
                  <div className="w-16 h-16 bg-gray-200 rounded-lg mx-auto mb-2">
                    <img src={item.image} alt={item.product} className="w-full h-full object-cover rounded-lg" />
                  </div>
                  <p className="font-semibold text-sm line-clamp-2 text-gray-900 dark:text-white">{item.product}</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">{item.seller}</p>
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-ghana-green">GHS {item.price}</p>
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center text-gray-600 dark:text-gray-400">
                        <Eye className="w-3 h-3 mr-1" />
                        {item.views}
                      </span>
                      <span className="flex items-center text-red-500">
                        <Heart className="w-3 h-3 mr-1" />
                        {item.likes}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Daily Challenges - Addiction Hook */}
      <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-md mx-auto p-4">
          <div className="flex items-center space-x-2 mb-3">
            <span className="text-2xl">🎯</span>
            <h3 className="font-bold text-lg text-gray-900 dark:text-white">Today's Challenges</h3>
            <Badge className="bg-purple-500 text-white">+50 XP</Badge>
          </div>
          <div className="space-y-2">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center">
                    <Heart className="w-4 h-4 text-purple-600" />
                  </div>
                  <div>
                    <p className="font-medium text-sm text-gray-900 dark:text-white">Like 5 products</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Progress: 2/5</p>
                  </div>
                </div>
                <div className="w-12 h-2 bg-gray-200 dark:bg-gray-700 rounded-full">
                  <div className="w-5 h-2 bg-purple-500 rounded-full"></div>
                </div>
              </div>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                    <Users className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <p className="font-medium text-sm text-gray-900 dark:text-white">Follow 2 sellers</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">+100 Empawa Coins</p>
                  </div>
                </div>
                <Button size="sm" variant="outline" className="text-xs">
                  Start
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Discovery View Toggle */}
      <Tabs defaultValue="feed" className="w-full">
        <div className="sticky top-16 z-30 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
          <div className="max-w-md mx-auto px-4 py-3">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="feed" className="flex items-center gap-2">
                <Grid3x3 className="w-4 h-4" />
                Feed
              </TabsTrigger>
              <TabsTrigger value="videos" className="flex items-center gap-2">
                <Play className="w-4 h-4" />
                Videos
              </TabsTrigger>
            </TabsList>
          </div>
        </div>

        <TabsContent value="feed" className="mt-0">
          {/* Main Feed */}
          <div className="max-w-md mx-auto">
        {feedPosts && feedPosts.length > 0 ? (
          <div className="space-y-0">
            {feedPosts.map((post) => (
              <Card key={post.id} className="rounded-none border-l-0 border-r-0 border-t-0 bg-white dark:bg-gray-800">
                {/* Post Header */}
                <div className="flex items-center justify-between p-4 pb-3">
                  <div className="flex items-center space-x-3">
                    <Avatar className="w-10 h-10">
                      <AvatarImage src={post.seller.avatarUrl} />
                      <AvatarFallback className="bg-blue-500 text-white">
                        {post.seller.name[0].toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center space-x-1">
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {post.seller.name}
                        </span>
                        {post.seller.isVerified && (
                          <Verified className="w-4 h-4 text-blue-500" />
                        )}
                      </div>
                      <div className="flex items-center space-x-2 text-xs text-gray-500">
                        {post.location && (
                          <div className="flex items-center space-x-1">
                            <MapPin className="w-3 h-3" />
                            <span>{post.location}</span>
                          </div>
                        )}
                        <div className="flex items-center space-x-1">
                          <Clock className="w-3 h-3" />
                          <span>2h ago</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-gray-400">
                    <Button variant="ghost" size="sm">⋯</Button>
                  </div>
                </div>

                {/* Post Content */}
                <CardContent className="px-0 py-0">
                  {/* Product Image */}
                  <div className="relative">
                    <img
                      src={post.content.images[0] || `/api/placeholder/400/400`}
                      alt={post.content.productName || "Product"}
                      className="w-full aspect-square object-cover"
                    />
                    
                    {/* Product overlay info */}
                    <div className="absolute top-4 right-4">
                      <Badge variant="secondary" className="bg-black/70 text-white">
                        {post.content.category}
                      </Badge>
                    </div>
                    
                    {post.content.price && (
                      <div className="absolute bottom-4 left-4">
                        <div className="bg-black/70 text-white px-3 py-2 rounded-full">
                          <div className="font-bold text-lg">
                            {formatCurrency(post.content.price)}
                          </div>
                          {post.content.originalPrice && post.content.originalPrice > post.content.price && (
                            <div className="text-sm line-through text-gray-300">
                              {formatCurrency(post.content.originalPrice)}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                    
                    {!post.content.inStock && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <div className="bg-red-600 text-white px-4 py-2 rounded-full font-semibold">
                          Sold Out
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Engagement Actions */}
                  <div className="px-4 py-3">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-4">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="p-0 h-auto"
                          onClick={() => handleLike(post.id, post.engagement.isLiked)}
                        >
                          <Heart
                            className={`w-6 h-6 ${
                              post.engagement.isLiked 
                                ? 'text-red-500 fill-current' 
                                : 'text-gray-700 dark:text-gray-300'
                            }`}
                          />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="p-0 h-auto"
                          onClick={() => startConversation(post.sellerId, post.content.productName)}
                          data-testid={`message-seller-${post.id}`}
                        >
                          <MessageCircle className="w-6 h-6 text-gray-700 dark:text-gray-300" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="p-0 h-auto"
                          onClick={() => handleShare(post.id)}
                        >
                          <Share2 className="w-6 h-6 text-gray-700 dark:text-gray-300" />
                        </Button>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        {post.content.inStock && (
                          <Button size="sm" className="bg-green-600 hover:bg-green-700">
                            <ShoppingBag className="w-4 h-4 mr-2" />
                            Buy Now
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Engagement Stats */}
                    <div className="space-y-1 mb-3">
                      <div className="font-semibold text-gray-900 dark:text-white">
                        {post.engagement.likes.toLocaleString()} likes
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <div className="flex items-center space-x-1">
                          <Eye className="w-4 h-4" />
                          <span>{post.engagement.views.toLocaleString()} views</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <MessageCircle className="w-4 h-4" />
                          <span>{post.engagement.comments} comments</span>
                        </div>
                      </div>
                    </div>

                    {/* Social Commerce Engagement Hooks */}
                    {post.type === 'product' && (
                      <div className="space-y-2 mb-3">
                        {/* FOMO & Social Proof */}
                        <div className="flex items-center space-x-4 text-xs text-gray-600 dark:text-gray-400">
                          <span className="flex items-center">
                            <Users className="w-3 h-3 mr-1" />
                            {Math.floor(Math.random() * 50) + 10} saved this
                          </span>
                          <span className="text-red-600">
                            {Math.floor(Math.random() * 20) + 5} people viewing now
                          </span>
                          {Math.random() > 0.6 && (
                            <Badge className="bg-orange-500 text-white text-xs">
                              🔥 {Math.floor(Math.random() * 20) + 5} sold today
                            </Badge>
                          )}
                        </div>

                        {/* Credit Payment Option */}
                        {post.content.price && post.content.price > 50 && (
                          <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 p-3 rounded-lg border border-blue-200 dark:border-blue-700">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-sm font-medium text-blue-700 dark:text-blue-300">
                                  💳 Pay Weekly Available
                                </p>
                                <p className="text-xs text-blue-600 dark:text-blue-400">
                                  Build credit score • Just GHS {Math.ceil(post.content.price / 4)}/week
                                </p>
                              </div>
                              <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white">
                                Credit Buy
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Product Description */}
                    <div className="text-gray-900 dark:text-white">
                      <span className="font-semibold">{post.seller.name}</span>
                      <span className="ml-2">{post.content.text}</span>
                    </div>
                    
                    {/* Tags */}
                    {post.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {post.tags.map((tag, index) => (
                          <span
                            key={index}
                            className="text-blue-600 dark:text-blue-400 text-sm"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
            <div className="text-6xl mb-4">🛍️</div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Welcome to Empawa!
            </h3>
            <p className="text-gray-600 dark:text-gray-400 text-center mb-6">
              Follow some sellers to see their latest products and stories in your feed.
            </p>
            
            <div className="space-y-3 w-full max-w-sm">
              <Button className="w-full bg-blue-600 hover:bg-blue-700">
                <Users className="w-4 h-4 mr-2" />
                Discover Sellers
              </Button>
              <Button variant="outline" className="w-full">
                <TrendingUp className="w-4 h-4 mr-2" />
                Explore Categories
              </Button>
            </div>
          </div>
        )}
          </div>
        </TabsContent>

        <TabsContent value="videos" className="mt-0">
          {/* Visual Feed Integration */}
          <div className="relative h-screen">
            <VisualFeed />
          </div>
        </TabsContent>
      </Tabs>

      {/* Floating Action Button for Sellers */}
      {user?.role === 'seller' && (
        <div className="fixed bottom-20 right-4 z-30">
          <Button
            size="lg"
            className="rounded-full w-14 h-14 bg-blue-600 hover:bg-blue-700 shadow-lg"
          >
            <Plus className="w-6 h-6" />
          </Button>
        </div>
      )}
    </div>
  );
}