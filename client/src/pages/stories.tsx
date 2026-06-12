import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  Plus, 
  Play, 
  Heart, 
  MessageCircle, 
  Share2, 
  ShoppingCart,
  Eye,
  Clock,
  Sparkles,
  Gift,
  TrendingUp
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

interface Story {
  id: number;
  sellerId: number;
  sellerName: string;
  sellerHandle: string;
  isVerified: boolean;
  mediaUrl: string;
  caption: string;
  productId?: number;
  productPrice?: number;
  createdAt: string;
  expiresAt: string;
  viewsCount: number;
  likesCount: number;
  isViewed?: boolean;
  isLive?: boolean;
}

export default function Stories() {
  const { user } = useAuth();
  const [selectedStory, setSelectedStory] = useState<Story | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Mock stories data - TikTok/WhatsApp inspired
  const stories: Story[] = [
    {
      id: 1,
      sellerId: 1,
      sellerName: "Ama's Fashion",
      sellerHandle: "@ama_fashion",
      isVerified: true,
      mediaUrl: "/api/placeholder/400/600",
      caption: "🔥 Just restocked! New kente designs from Kumasi. Limited quantities! Swipe up to buy 👆",
      productId: 1,
      productPrice: 150.00,
      createdAt: "2024-08-26T10:30:00Z",
      expiresAt: "2024-08-27T10:30:00Z",
      viewsCount: 1234,
      likesCount: 89,
      isViewed: false,
      isLive: false
    },
    {
      id: 2,
      sellerId: 2,
      sellerName: "Kofi Electronics",
      sellerHandle: "@kofi_tech",
      isVerified: true,
      mediaUrl: "/api/placeholder/400/600",
      caption: "📱 iPhone 15 Pro Max unboxing! Best prices in Accra. DM for instant delivery",
      productId: 2,
      productPrice: 8500.00,
      createdAt: "2024-08-26T09:15:00Z",
      expiresAt: "2024-08-27T09:15:00Z",
      viewsCount: 2156,
      likesCount: 145,
      isViewed: true,
      isLive: false
    },
    {
      id: 3,
      sellerId: 3,
      sellerName: "Abena's Kitchen",
      sellerHandle: "@abena_cooks",
      isVerified: false,
      mediaUrl: "/api/placeholder/400/600",
      caption: "🍲 Live cooking session! Making authentic banku with tilapia. Order fresh from my kitchen!",
      createdAt: "2024-08-26T12:00:00Z",
      expiresAt: "2024-08-27T12:00:00Z",
      viewsCount: 456,
      likesCount: 32,
      isViewed: false,
      isLive: true
    }
  ];

  const getTimeAgo = (dateString: string) => {
    const now = new Date();
    const postDate = new Date(dateString);
    const diffMs = now.getTime() - postDate.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    
    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours}h ago`;
    return 'Yesterday';
  };

  const handleStoryClick = (story: Story, index: number) => {
    setSelectedStory(story);
    setCurrentIndex(index);
  };

  const nextStory = () => {
    if (currentIndex < stories.length - 1) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      setSelectedStory(stories[nextIndex]);
    } else {
      setSelectedStory(null);
    }
  };

  const prevStory = () => {
    if (currentIndex > 0) {
      const prevIndex = currentIndex - 1;
      setCurrentIndex(prevIndex);
      setSelectedStory(stories[prevIndex]);
    }
  };

  useEffect(() => {
    if (!selectedStory) return;

    const timer = setTimeout(() => {
      nextStory();
    }, 5000); // Auto-advance after 5 seconds

    return () => clearTimeout(timer);
  }, [selectedStory, currentIndex]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-ghana-green/5 to-ghana-gold/5 dark:bg-gray-900">
      {/* Stories Grid View */}
      {!selectedStory && (
        <div className="p-4">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-ghana-green to-ghana-gold bg-clip-text text-transparent">
              Stories
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              See what sellers are sharing today
            </p>
          </div>

          {/* Add Your Story (for sellers) */}
          {user?.role === 'seller' && (
            <Card className="mb-6 border-0 shadow-lg bg-gradient-to-r from-ghana-green to-ghana-gold">
              <CardContent className="p-6">
                <div className="flex items-center justify-between text-white">
                  <div className="flex items-center space-x-4">
                    <div className="relative">
                      <Avatar className="h-12 w-12 border-2 border-white">
                        <AvatarFallback className="bg-white text-ghana-green font-semibold">
                          {user.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="absolute -bottom-1 -right-1 bg-white text-ghana-green rounded-full p-1">
                        <Plus className="w-4 h-4" />
                      </div>
                    </div>
                    <div>
                      <h3 className="font-semibold">Share your story</h3>
                      <p className="text-white/80 text-sm">Show your latest products</p>
                    </div>
                  </div>
                  <Button variant="outline" className="bg-white text-ghana-green border-white hover:bg-gray-100">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Story
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Stories Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {stories.map((story, index) => (
              <Card 
                key={story.id} 
                className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer group overflow-hidden"
                onClick={() => handleStoryClick(story, index)}
              >
                <div className="relative aspect-[3/4]">
                  {/* Story Image */}
                  <img 
                    src={story.mediaUrl} 
                    alt="Story"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  
                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30"></div>
                  
                  {/* Live Badge */}
                  {story.isLive && (
                    <div className="absolute top-3 left-3">
                      <Badge className="bg-red-500 text-white animate-pulse">
                        <div className="w-2 h-2 bg-white rounded-full mr-1"></div>
                        LIVE
                      </Badge>
                    </div>
                  )}

                  {/* Verification Badge */}
                  {story.isVerified && (
                    <div className="absolute top-3 right-3">
                      <div className="bg-blue-500 text-white rounded-full p-1">
                        <Sparkles className="w-4 h-4" />
                      </div>
                    </div>
                  )}

                  {/* Seller Info */}
                  <div className="absolute bottom-3 left-3 right-3">
                    <div className="flex items-center space-x-2 mb-2">
                      <Avatar className="h-8 w-8 border-2 border-white">
                        <AvatarFallback className="bg-ghana-green text-white text-xs">
                          {story.sellerName.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-medium text-sm truncate">
                          {story.sellerName}
                        </p>
                        <p className="text-white/80 text-xs">
                          {getTimeAgo(story.createdAt)}
                        </p>
                      </div>
                    </div>
                    
                    {/* Story Stats */}
                    <div className="flex items-center justify-between text-white/80 text-xs">
                      <div className="flex items-center space-x-3">
                        <span className="flex items-center space-x-1">
                          <Eye className="w-3 h-3" />
                          <span>{story.viewsCount.toLocaleString()}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <Heart className="w-3 h-3" />
                          <span>{story.likesCount}</span>
                        </span>
                      </div>
                      
                      {story.productPrice && (
                        <Badge className="bg-ghana-green text-white text-xs">
                          GH₵ {story.productPrice.toFixed(2)}
                        </Badge>
                      )}
                    </div>
                  </div>

                  {/* Viewed Indicator */}
                  {story.isViewed && (
                    <div className="absolute inset-0 bg-black/20">
                      <div className="absolute bottom-3 right-3">
                        <div className="bg-green-500 text-white rounded-full p-1">
                          <Eye className="w-4 h-4" />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Play Button */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="bg-white/20 backdrop-blur-sm rounded-full p-4">
                      <Play className="w-8 h-8 text-white" />
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Full Screen Story Viewer */}
      {selectedStory && (
        <div className="fixed inset-0 bg-black z-50 flex items-center justify-center">
          {/* Story Content */}
          <div className="relative w-full max-w-md h-full">
            {/* Story Image */}
            <img 
              src={selectedStory.mediaUrl} 
              alt="Story"
              className="w-full h-full object-cover"
            />
            
            {/* Navigation Areas */}
            <div className="absolute inset-0 flex">
              <div className="w-1/2 h-full" onClick={prevStory}></div>
              <div className="w-1/2 h-full" onClick={nextStory}></div>
            </div>

            {/* Progress Bars */}
            <div className="absolute top-4 left-4 right-4 flex space-x-1">
              {stories.map((_, index) => (
                <div key={index} className="flex-1 h-1 bg-white/30 rounded">
                  <div 
                    className={`h-full bg-white rounded transition-all duration-300 ${
                      index < currentIndex ? 'w-full' : 
                      index === currentIndex ? 'w-1/2' : 'w-0'
                    }`}
                  ></div>
                </div>
              ))}
            </div>

            {/* Header */}
            <div className="absolute top-8 left-4 right-4 flex items-center justify-between text-white">
              <div className="flex items-center space-x-3">
                <Avatar className="h-10 w-10 border-2 border-white">
                  <AvatarFallback className="bg-ghana-green text-white">
                    {selectedStory.sellerName.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-medium">{selectedStory.sellerName}</span>
                    {selectedStory.isVerified && <Sparkles className="w-4 h-4" />}
                  </div>
                  <span className="text-sm text-white/80">{getTimeAgo(selectedStory.createdAt)}</span>
                </div>
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setSelectedStory(null)}
                className="text-white hover:bg-white/20"
              >
                ✕
              </Button>
            </div>

            {/* Caption */}
            <div className="absolute bottom-20 left-4 right-4">
              <p className="text-white text-sm mb-4 bg-black/30 backdrop-blur-sm rounded-lg p-3">
                {selectedStory.caption}
              </p>
              
              {/* Product CTA */}
              {selectedStory.productPrice && (
                <Button className="w-full bg-gradient-to-r from-ghana-green to-ghana-gold text-white">
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  Buy Now - GH₵ {selectedStory.productPrice.toFixed(2)}
                </Button>
              )}
            </div>

            {/* Action Buttons */}
            <div className="absolute bottom-4 right-4 flex flex-col space-y-3">
              <Button size="sm" variant="ghost" className="text-white hover:bg-white/20 rounded-full p-3">
                <Heart className="w-6 h-6" />
              </Button>
              <Button size="sm" variant="ghost" className="text-white hover:bg-white/20 rounded-full p-3">
                <MessageCircle className="w-6 h-6" />
              </Button>
              <Button size="sm" variant="ghost" className="text-white hover:bg-white/20 rounded-full p-3">
                <Share2 className="w-6 h-6" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}