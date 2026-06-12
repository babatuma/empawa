import { useState, useEffect, useRef } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Heart, MessageCircle, Share2, ShoppingCart, Play, Pause, Volume2, VolumeX, Bookmark, Send, Plus, MoreHorizontal, Copy, ExternalLink } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface SocialPost {
  id: number;
  type: 'product' | 'video' | 'story';
  caption: string;
  price?: number;
  mediaUrl: string;
  isVideo: boolean;
  isLive?: boolean;
  likes: number;
  comments: number;
  shares: number;
  isLiked: boolean;
  isSaved: boolean;
  seller: {
    id: number;
    name: string;
    handle: string;
    avatar: string;
    isVerified: boolean;
    followers: number;
  };
  location: string;
  createdAt: string;
  tags: string[];
}

function FloatingHearts({ show, onAnimationComplete }: { show: boolean; onAnimationComplete: () => void }) {
  useEffect(() => {
    if (show) {
      const timer = setTimeout(onAnimationComplete, 1000);
      return () => clearTimeout(timer);
    }
  }, [show, onAnimationComplete]);

  if (!show) return null;

  return (
    <div className="absolute inset-0 pointer-events-none z-50 flex items-center justify-center">
      <div className="heart-float text-red-500 text-4xl animate-pulse">
        ❤️
      </div>
    </div>
  );
}

function SocialPostCard({ post, isActive }: { post: SocialPost; isActive: boolean }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isLiked, setIsLiked] = useState(post.isLiked);
  const [isSaved, setIsSaved] = useState(post.isSaved);
  const [isPlaying, setIsPlaying] = useState(isActive);
  const [isMuted, setIsMuted] = useState(true);
  const [showHearts, setShowHearts] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [likesCount, setLikesCount] = useState(post.likes);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [shareLink, setShareLink] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      if (isActive && isPlaying) {
        videoRef.current.play();
      } else {
        videoRef.current.pause();
      }
    }
  }, [isActive, isPlaying]);

  const handleDoubleClick = () => {
    if (!isLiked) {
      setIsLiked(true);
      setLikesCount(prev => prev + 1);
      setShowHearts(true);
    }
  };

  const handleLike = async () => {
    console.log('🔥 Like button clicked!', { postId: post.id, isLiked, user });
    
    if (!user) {
      console.log('❌ User not logged in');
      toast({
        title: "Login required",
        description: "Please login to like posts",
        variant: "destructive"
      });
      return;
    }

    try {
      console.log('🚀 Making like API request...');
      const endpoint = isLiked ? 'DELETE' : 'POST';
      await apiRequest(`/api/posts/${post.id}/like`, endpoint);
      console.log('✅ Like API request successful');
      
      setIsLiked(!isLiked);
      setLikesCount(prev => isLiked ? prev - 1 : prev + 1);
      if (!isLiked) {
        setShowHearts(true);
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

  const formatCount = (count: number) => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
    return count.toString();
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
    console.log('🔥 Share button clicked!', { postId: post.id, user });
    
    if (!user) {
      console.log('❌ User not logged in for share');
      toast({
        title: "Login required",
        description: "Please login to share products",
        variant: "destructive"
      });
      return;
    }
    
    console.log('🚀 Creating share link...');
    createShareLinkMutation.mutate('social-feed');
  };

  const copyShareLink = () => {
    navigator.clipboard.writeText(shareLink);
    toast({
      title: "Link copied!",
      description: "Share link copied to clipboard",
    });
  };

  const shareViaWhatsApp = () => {
    const text = `Check out this amazing product on Empawa: ${post.caption.substring(0, 100)}... ${shareLink}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="relative h-screen w-full snap-start snap-always">
      {/* Background Media */}
      <div className="absolute inset-0 bg-black">
        {post.isVideo ? (
          <video
            ref={videoRef}
            src={post.mediaUrl}
            className="w-full h-full object-cover"
            loop
            muted={isMuted}
            playsInline
            onDoubleClick={handleDoubleClick}
          />
        ) : (
          <div 
            className="w-full h-full bg-cover bg-center"
            style={{ backgroundImage: `url(${post.mediaUrl})` }}
            onDoubleClick={handleDoubleClick}
          />
        )}
        
        {/* Gradient Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black/80 to-transparent" />
      </div>

      {/* Live Badge */}
      {post.isLive && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute top-6 left-4 z-40"
        >
          <Badge className="bg-red-500 text-white px-3 py-1 rounded-full">
            <div className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse" />
            LIVE
          </Badge>
        </motion.div>
      )}

      {/* Video Controls */}
      {post.isVideo && (
        <div className="absolute top-6 right-4 z-40 flex space-x-2">
          <Button
            variant="ghost"
            size="icon"
            className="bg-black/30 text-white backdrop-blur-sm rounded-full"
            onClick={() => setIsPlaying(!isPlaying)}
          >
            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="bg-black/30 text-white backdrop-blur-sm rounded-full"
            onClick={() => setIsMuted(!isMuted)}
          >
            {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </Button>
        </div>
      )}

      {/* Right Action Bar */}
      <div className="absolute right-4 bottom-32 z-40 flex flex-col space-y-6">
        {/* Seller Avatar */}
        <Link href={`/seller/${post.seller.id}`}>
          <div className="relative">
            <Avatar className="w-14 h-14 border-2 border-white">
              <AvatarFallback className="bg-ghana-green text-white text-lg font-bold">
                {post.seller.name.charAt(0)}
              </AvatarFallback>
            </Avatar>
            {post.seller.isVerified && (
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs">✓</span>
              </div>
            )}
            <Button
              size="icon"
              className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-6 h-6 bg-red-500 hover:bg-red-600 rounded-full"
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>
        </Link>

        {/* Like Button */}
        <motion.div
          whileTap={{ scale: 0.8 }}
          className="flex flex-col items-center"
        >
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-white/20 rounded-full p-3"
            onClick={handleLike}
          >
            <Heart 
              className={`w-7 h-7 ${isLiked ? 'fill-red-500 text-red-500' : ''}`} 
            />
          </Button>
          <span className="text-white text-sm font-medium mt-1">
            {formatCount(likesCount)}
          </span>
        </motion.div>

        {/* Comment Button */}
        <motion.div
          whileTap={{ scale: 0.8 }}
          className="flex flex-col items-center"
        >
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-white/20 rounded-full p-3"
            onClick={() => {
              console.log('🔥 Comment button clicked!');
              setShowComments(true);
            }}
          >
            <MessageCircle className="w-7 h-7" />
          </Button>
          <span className="text-white text-sm font-medium mt-1">
            {formatCount(post.comments)}
          </span>
        </motion.div>

        {/* Share Button */}
        <motion.div
          whileTap={{ scale: 0.8 }}
          className="flex flex-col items-center"
        >
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-white/20 rounded-full p-3"
            onClick={handleShare}
          >
            <Share2 className="w-7 h-7" />
          </Button>
          <span className="text-white text-sm font-medium mt-1">
            {formatCount(post.shares)}
          </span>
        </motion.div>

        {/* Share Dialog */}
        <Dialog open={shareDialogOpen} onOpenChange={setShareDialogOpen}>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="flex items-center text-ghana-green">
                  <Share2 className="w-5 h-5 mr-2" />
                  Share Product
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                  <p className="text-sm font-medium mb-2">Product: {post.caption.substring(0, 50)}...</p>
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

        {/* Save Button */}
        <motion.div
          whileTap={{ scale: 0.8 }}
          className="flex flex-col items-center"
        >
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-white/20 rounded-full p-3"
            onClick={() => setIsSaved(!isSaved)}
          >
            <Bookmark className={`w-7 h-7 ${isSaved ? 'fill-white' : ''}`} />
          </Button>
        </motion.div>

        {/* Buy Button */}
        {post.type === 'product' && post.price && (
          <motion.div
            whileTap={{ scale: 0.9 }}
            className="mt-4"
          >
            <Button
              className="bg-ghana-green hover:bg-ghana-green/90 text-white rounded-full px-6 py-3 shadow-lg"
              onClick={() => {}}
            >
              <ShoppingCart className="w-5 h-5 mr-2" />
              Buy
            </Button>
          </motion.div>
        )}
      </div>

      {/* Bottom Content */}
      <div className="absolute bottom-6 left-4 right-20 z-40 text-white">
        {/* Seller Info */}
        <div className="flex items-center space-x-3 mb-3">
          <Link href={`/seller/${post.seller.handle}`} className="flex items-center space-x-2">
            <span className="font-bold text-lg">@{post.seller.handle}</span>
            {post.seller.isVerified && (
              <span className="text-blue-400">✓</span>
            )}
          </Link>
          <Button
            variant="outline"
            size="sm"
            className="border-white text-white hover:bg-white hover:text-black rounded-full px-4"
          >
            Follow
          </Button>
        </div>

        {/* Caption */}
        <p className="text-white text-lg font-medium mb-2 leading-tight">
          {post.caption}
        </p>

        {/* Price */}
        {post.type === 'product' && post.price && (
          <div className="flex items-center space-x-2 mb-2">
            <span className="text-2xl font-bold text-ghana-gold">
              GH₵{post.price.toLocaleString()}
            </span>
            <Badge className="bg-red-500 text-white">HOT DEAL</Badge>
          </div>
        )}

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-3">
          {post.tags.slice(0, 3).map((tag, index) => (
            <span key={index} className="text-blue-300 font-medium">
              #{tag}
            </span>
          ))}
        </div>

        {/* Location */}
        <p className="text-white/80 text-sm">📍 {post.location}</p>
      </div>

      {/* Floating Hearts Animation */}
      <FloatingHearts 
        show={showHearts} 
        onAnimationComplete={() => setShowHearts(false)} 
      />

      {/* Comments Modal would go here */}
      <AnimatePresence>
        {showComments && (
          <motion.div
            initial={{ opacity: 0, y: "100%" }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: "100%" }}
            className="absolute inset-0 z-50 bg-black/90 backdrop-blur-sm"
            onClick={() => setShowComments(false)}
          >
            <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl p-6 max-h-[60vh] overflow-y-auto">
              <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-4">Comments</h3>
              <div className="space-y-4">
                {/* Comment components would go here */}
                <p className="text-gray-500 text-center py-8">No comments yet. Be the first!</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function SocialFeed() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const feedRef = useRef<HTMLDivElement>(null);

  const { data: feedData = [], isLoading } = useQuery({
    queryKey: ["/api/feed"],
  });

  // Transform API data into social posts
  const socialPosts: SocialPost[] = (feedData as any[]).map((item: any, index: number) => ({
    id: item.id,
    type: 'product',
    caption: item.caption || "Check out this amazing product! 🔥",
    price: item.price ? parseInt(item.price.replace('GH₵', '').replace(',', '')) : undefined,
    mediaUrl: item.mediaUrls?.[0] || '/api/placeholder/400/600',
    isVideo: Math.random() > 0.6,
    isLive: index === 0 && Math.random() > 0.7,
    likes: Math.floor(Math.random() * 10000) + 100,
    comments: Math.floor(Math.random() * 500) + 10,
    shares: Math.floor(Math.random() * 100) + 5,
    isLiked: false,
    isSaved: false,
    seller: {
      id: Math.floor(Math.random() * 1000),
      name: `Seller ${index + 1}`,
      handle: `seller${index + 1}`,
      avatar: '/api/placeholder/100/100',
      isVerified: Math.random() > 0.5,
      followers: Math.floor(Math.random() * 50000) + 1000
    },
    location: [
      "Accra, Ghana", 
      "Kumasi, Ghana", 
      "Tamale, Ghana", 
      "Cape Coast, Ghana",
      "Sekondi-Takoradi, Ghana"
    ][Math.floor(Math.random() * 5)],
    createdAt: new Date().toISOString(),
    tags: ["ghana", "shopping", "deals", "authentic", "local"].slice(0, Math.floor(Math.random() * 3) + 1)
  }));

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const container = e.currentTarget;
    const scrollTop = container.scrollTop;
    const itemHeight = container.clientHeight;
    const newIndex = Math.round(scrollTop / itemHeight);
    
    if (newIndex !== currentIndex && newIndex < socialPosts.length) {
      setCurrentIndex(newIndex);
    }
  };

  if (isLoading) {
    return (
      <div className="h-screen bg-black flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-16 h-16 border-4 border-ghana-green border-t-transparent rounded-full animate-spin" />
          <p className="text-white text-lg">Loading amazing content...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-screen bg-black overflow-hidden">
      {/* Stories Bar */}
      <div className="absolute top-0 left-0 right-0 z-50 bg-gradient-to-b from-black/60 to-transparent p-4">
        <div className="flex space-x-3 overflow-x-auto scrollbar-hide">
          <div className="flex-shrink-0">
            <div className="relative">
              <Avatar className="w-16 h-16 border-3 border-ghana-green">
                <AvatarFallback className="bg-gray-600 text-white">
                  <Plus className="w-6 h-6" />
                </AvatarFallback>
              </Avatar>
              <span className="text-white text-xs mt-1 block text-center">Your Story</span>
            </div>
          </div>
          {[...Array(6)].map((_, i) => (
            <div key={i} className="flex-shrink-0">
              <div className="relative">
                <Avatar className="w-16 h-16 border-3 border-gradient-to-r from-purple-500 to-pink-500">
                  <AvatarFallback className="bg-ghana-green text-white">
                    S{i + 1}
                  </AvatarFallback>
                </Avatar>
                <span className="text-white text-xs mt-1 block text-center truncate w-16">
                  Seller {i + 1}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Feed */}
      <div
        ref={feedRef}
        className="h-full overflow-y-scroll snap-y snap-mandatory scrollbar-hide"
        onScroll={handleScroll}
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {socialPosts.map((post, index) => (
          <SocialPostCard
            key={post.id}
            post={post}
            isActive={index === currentIndex}
          />
        ))}
      </div>

      {/* Floating Action Button */}
      <motion.div
        className="absolute bottom-24 right-6 z-50"
        whileTap={{ scale: 0.9 }}
      >
        <Link href="/add-product">
          <Button
            size="icon"
            className="w-16 h-16 bg-gradient-to-r from-ghana-green to-ghana-gold hover:from-ghana-green/90 hover:to-ghana-gold/90 text-white rounded-full shadow-2xl"
          >
            <Plus className="w-8 h-8" />
          </Button>
        </Link>
      </motion.div>
    </div>
  );
}