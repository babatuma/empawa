import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Heart, Share2, MessageCircle, ShoppingCart, Sparkles, TrendingUp, Gift, Star, Bookmark, Eye, Clock, Plus, Camera, Copy, ExternalLink } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface PostWithChannel {
  id: number;
  type: 'product' | 'status' | 'story';
  caption: string | null;
  price: string | null;
  quantity: number | null;
  mediaUrls: string[];
  tags: string[];
  likesCount: number;
  sharesCount: number;
  createdAt: string;
  isLiked?: boolean;
  channel: {
    id: number;
    name: string;
    description: string | null;
    isVerified: boolean;
    followersCount: number;
    seller: {
      displayName: string;
      handle: string;
      bio: string | null;
      location: string | null;
      isVerified: boolean;
    };
  };
}

function PostCard({ post }: { post: PostWithChannel }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isLiked, setIsLiked] = useState(post.isLiked || false);
  const [isSaved, setIsSaved] = useState(false);
  const [likesCount, setLikesCount] = useState(post.likesCount || 0);
  const [showLikeAnimation, setShowLikeAnimation] = useState(false);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [shareLink, setShareLink] = useState('');

  const handleLike = async () => {
    if (!user) {
      toast({
        title: "Login required",
        description: "Please login to like posts",
        variant: "destructive"
      });
      return;
    }

    try {
      const endpoint = isLiked ? 'DELETE' : 'POST';
      await apiRequest(`/api/posts/${post.id}/like`, endpoint);
      
      setIsLiked(!isLiked);
      setLikesCount(prev => isLiked ? prev - 1 : prev + 1);
      
      // Show heart animation for new likes
      if (!isLiked) {
        setShowLikeAnimation(true);
        setTimeout(() => setShowLikeAnimation(false), 1000);
      }
    } catch (error) {
      console.error('Failed to like post:', error);
      toast({
        title: "Like failed",
        description: "Could not like post. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleSave = () => {
    setIsSaved(!isSaved);
  };

  // Share link generation mutation (Priority 1: Share & Sell Links)
  const createShareLinkMutation = useMutation({
    mutationFn: async (medium: string) => {
      const response = await apiRequest('/api/share', 'POST', {
        productId: post.id,
        medium
      });
      return response.json();
    },
    onSuccess: (data) => {
      setShareLink(data.url);
      setShareDialogOpen(true);
    },
    onError: () => {
      toast({
        title: "Share failed",
        description: "Could not create share link. Please try again.",
        variant: "destructive"
      });
    }
  });

  const handleShare = () => {
    if (!user) {
      toast({
        title: "Login required",
        description: "Please login to share products",
        variant: "destructive"
      });
      return;
    }
    
    createShareLinkMutation.mutate('feed');
  };

  const copyShareLink = () => {
    navigator.clipboard.writeText(shareLink);
    toast({
      title: "Link copied!",
      description: "Share link copied to clipboard",
    });
  };

  const shareViaWhatsApp = () => {
    const text = `Check out this amazing product on Empawa: ${post.caption?.substring(0, 100)}... ${shareLink}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const getTimeAgo = (dateString: string) => {
    const now = new Date();
    const postDate = new Date(dateString);
    const diffMs = now.getTime() - postDate.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffDays > 0) return `${diffDays}d ago`;
    if (diffHours > 0) return `${diffHours}h ago`;
    return 'Now';
  };

  const formatPrice = (price: string | null) => {
    if (!price) return null;
    return `GH₵ ${parseFloat(price).toFixed(2)}`;
  };

  return (
    <Card className="mb-6 border-0 bg-white dark:bg-gray-900 shadow-lg hover:shadow-xl transition-all duration-300 rounded-2xl overflow-hidden relative" data-testid={`post-card-${post.id}`}>
      {showLikeAnimation && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none">
          <Heart className="w-16 h-16 text-red-500 animate-ping" fill="currentColor" />
        </div>
      )}
      <CardContent className="p-0">
        {/* Channel Header */}
        <div className="p-4 pb-2">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <Avatar className="h-12 w-12 border-2 border-ghana-green/20">
                  <AvatarFallback className="bg-gradient-to-br from-ghana-green to-ghana-gold text-white font-semibold">
                    {post.channel.seller.displayName.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                {post.channel.seller.isVerified && (
                  <div className="absolute -bottom-1 -right-1 bg-blue-500 text-white rounded-full p-1">
                    <Star className="w-3 h-3" />
                  </div>
                )}
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-semibold text-base" data-testid={`channel-name-${post.channel.id}`}>
                    {post.channel.seller.displayName}
                  </span>
                  {post.channel.seller.isVerified && (
                    <Badge className="bg-gradient-to-r from-ghana-green to-ghana-gold text-white text-xs px-2">
                      <Sparkles className="w-3 h-3 mr-1" />Verified
                    </Badge>
                  )}
                </div>
                <div className="flex items-center space-x-2 text-xs text-gray-500">
                  <span>@{post.channel.seller.handle}</span>
                  <span>•</span>
                  <span className="flex items-center space-x-1">
                    <Clock className="w-3 h-3" />
                    <span>{getTimeAgo(post.createdAt)}</span>
                  </span>
                </div>
              </div>
            </div>
            <Button size="sm" className="bg-gradient-to-r from-ghana-green to-ghana-gold text-white hover:shadow-lg transition-all duration-300 px-4 py-2 rounded-full" data-testid={`follow-button-${post.channel.id}`}>
              <Sparkles className="w-4 h-4 mr-1" />
              Follow
            </Button>
          </div>
        </div>

        {/* Post Content */}
        <div className="mb-3">
          {post.caption && (
            <p className="text-gray-800 dark:text-gray-200 mb-2" data-testid={`post-caption-${post.id}`}>
              {post.caption}
            </p>
          )}
          
          {/* Media */}
          {post.mediaUrls && post.mediaUrls.length > 0 && (
            <div className="rounded-lg overflow-hidden mb-3">
              <img 
                src={post.mediaUrls[0]} 
                alt="Post media"
                className="w-full h-64 object-cover"
                data-testid={`post-image-${post.id}`}
              />
            </div>
          )}

          {/* Product Info */}
          {post.type === 'product' && post.price && (
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 mb-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-lg font-bold text-ghana-green" data-testid={`product-price-${post.id}`}>
                    {formatPrice(post.price)}
                  </span>
                  {post.quantity && (
                    <span className="text-sm text-gray-500 ml-2">
                      {post.quantity} available
                    </span>
                  )}
                </div>
                <Button size="sm" className="bg-ghana-green hover:bg-ghana-green/90" data-testid={`buy-now-${post.id}`}>
                  <ShoppingCart className="h-4 w-4 mr-1" />
                  Buy Now
                </Button>
              </div>
            </div>
          )}

          {/* Tags */}
          {post.tags && Array.isArray(post.tags) && post.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-2">
              {post.tags.map((tag, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  #{tag}
                </Badge>
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-700">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLike}
              className={`${isLiked ? 'text-red-500' : 'text-gray-500'}`}
              data-testid={`like-button-${post.id}`}
            >
              <Heart className={`h-4 w-4 mr-1 ${isLiked ? 'fill-current' : ''}`} />
              {likesCount}
            </Button>
            <Button variant="ghost" size="sm" className="text-gray-500" data-testid={`comment-button-${post.id}`}>
              <MessageCircle className="h-4 w-4 mr-1" />
              Comment
            </Button>
            <Dialog open={shareDialogOpen} onOpenChange={setShareDialogOpen}>
              <DialogTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="text-gray-500 hover:text-ghana-green" 
                  onClick={handleShare}
                  disabled={createShareLinkMutation.isPending}
                  data-testid={`share-button-${post.id}`}
                >
                  <Share2 className="h-4 w-4 mr-1" />
                  {createShareLinkMutation.isPending ? 'Creating...' : 'Share'}
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle className="flex items-center text-ghana-green">
                    <Share2 className="w-5 h-5 mr-2" />
                    Share Product
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                    <p className="text-sm font-medium mb-2">Product: {post.caption?.substring(0, 50)}...</p>
                    <p className="text-xs text-gray-500">Share this branded link to earn attribution credits!</p>
                  </div>
                  
                  {shareLink && (
                    <div className="space-y-3">
                      <div>
                        <Label htmlFor="share-url" className="text-sm font-medium">Share Link</Label>
                        <div className="flex mt-1">
                          <Input
                            id="share-url"
                            value={shareLink}
                            readOnly
                            className="flex-1"
                          />
                          <Button
                            onClick={copyShareLink}
                            size="sm"
                            className="ml-2"
                            variant="outline"
                          >
                            <Copy className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      
                      <div className="flex space-x-2">
                        <Button
                          onClick={shareViaWhatsApp}
                          className="flex-1 bg-green-600 hover:bg-green-700"
                          size="sm"
                        >
                          Share on WhatsApp
                        </Button>
                        <Button
                          onClick={() => window.open(shareLink, '_blank')}
                          variant="outline"
                          size="sm"
                          className="flex-1"
                        >
                          <ExternalLink className="w-4 h-4 mr-1" />
                          Open Link
                        </Button>
                      </div>
                      
                      <div className="text-xs text-gray-500 bg-blue-50 dark:bg-blue-900/20 p-2 rounded">
                        💡 <strong>Anti-bypass protection:</strong> All purchases through this link will be tracked to you for attribution and rewards!
                      </div>
                    </div>
                  )}
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Feed() {
  const { user } = useAuth();
  const [activeView, setActiveView] = useState<'trending' | 'following' | 'nearby'>('trending');

  const { data: posts = [], isLoading } = useQuery<PostWithChannel[]>({
    queryKey: ["/api/feed"],
    staleTime: 30 * 1000, // 30 seconds
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-ghana-green/5 to-ghana-gold/5 dark:bg-gray-900 pb-nav">
        <div className="max-w-2xl mx-auto p-4">
          <div className="text-center py-8">
            <div className="relative">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-ghana-green/20 border-t-ghana-green mx-auto"></div>
              <Sparkles className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-ghana-green animate-pulse" />
            </div>
            <p className="mt-4 text-gray-600 dark:text-gray-400 font-medium">Discovering amazing deals for you...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-ghana-green/5 to-ghana-gold/5 dark:bg-gray-900 pb-nav" data-testid="feed-page">
      <div className="max-w-2xl mx-auto">
        {/* Feed Header with Tabs */}
        <div className="sticky top-0 z-10 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700">
          <div className="px-4 py-3">
            <div className="flex items-center justify-between mb-3">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-ghana-green to-ghana-gold bg-clip-text text-transparent">
                Empawa
              </h1>
              {user?.role === 'buyer' && (
                <Badge className="bg-gradient-to-r from-ghana-green to-ghana-gold text-white">
                  <Gift className="w-4 h-4 mr-1" />
                  Buyer Rewards Active
                </Badge>
              )}
            </div>
            
            <div className="flex space-x-1 bg-gray-100 dark:bg-gray-800 rounded-full p-1">
              {(['trending', 'following', 'nearby'] as const).map((view) => (
                <button
                  key={view}
                  onClick={() => setActiveView(view)}
                  className={`flex-1 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 capitalize ${
                    activeView === view
                      ? 'bg-white dark:bg-gray-700 shadow-sm text-ghana-green'
                      : 'text-gray-600 dark:text-gray-400 hover:text-ghana-green'
                  }`}
                >
                  {view === 'trending' && <TrendingUp className="w-4 h-4 mr-1 inline" />}
                  {view === 'following' && <Heart className="w-4 h-4 mr-1 inline" />}
                  {view === 'nearby' && <Eye className="w-4 h-4 mr-1 inline" />}
                  {view}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-4 space-y-6">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
          
          {posts.length === 0 && (
            <div className="text-center py-12">
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg">
                <Sparkles className="w-16 h-16 text-ghana-green mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">
                  Welcome to Empawa!
                </h3>
                <p className="text-gray-500 dark:text-gray-400 mb-6">
                  Follow some amazing sellers to see their latest products and deals
                </p>
                <Button className="bg-gradient-to-r from-ghana-green to-ghana-gold text-white">
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Discover Sellers
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}