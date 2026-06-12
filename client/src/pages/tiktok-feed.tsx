import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { 
  Heart, 
  MessageCircle, 
  Share2, 
  ShoppingCart, 
  Volume2, 
  VolumeX, 
  Plus,
  Search,
  User,
  Home,
  Compass,
  Bookmark,
  Zap,
  UserPlus,
  ExternalLink,
  Copy
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

interface TikTokPost {
  id: number;
  videoUrl: string;
  caption: string;
  price?: number;
  sellerId: number;
  channelId: number;
  seller: {
    id: number;
    username: string;
    displayName: string;
    avatar: string;
    isVerified: boolean;
    isFollowing: boolean;
  };
  stats: {
    likes: number;
    comments: number;
    shares: number;
    isLiked: boolean;
  };
  music: {
    title: string;
    artist: string;
  };
  hashtags: string[];
  shareUrl: string; // Share & Sell Link
  originalPrice?: number;
}

function TikTokVideoPlayer({ 
  post, 
  isActive, 
  onLike, 
  onComment, 
  onShare, 
  onBuy,
  onFollow,
  onProfile 
}: { 
  post: TikTokPost; 
  isActive: boolean;
  onLike: () => void;
  onComment: () => void;
  onShare: () => void;
  onBuy: () => void;
  onFollow: () => void;
  onProfile: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [showHearts, setShowHearts] = useState(false);

  useEffect(() => {
    if (videoRef.current) {
      if (isActive) {
        videoRef.current.play().catch(() => {});
      } else {
        videoRef.current.pause();
      }
    }
  }, [isActive]);

  const handleDoubleClick = useCallback(() => {
    onLike();
    setShowHearts(true);
    setTimeout(() => setShowHearts(false), 1000);
  }, [onLike]);

  const formatCount = (count: number) => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
    return count.toString();
  };

  return (
    <div className="relative w-full h-screen bg-gradient-to-br from-ghana-gold to-ghana-green">
      {/* Video or Image with guaranteed visibility */}
      {post.videoUrl?.includes('/api/placeholder/') ? (
        <img
          src={post.videoUrl + '?t=' + Date.now()}
          alt="Product"
          className="w-full h-full object-cover bg-ghana-gold"
          onDoubleClick={handleDoubleClick}
          onError={(e) => {
            // Fallback if image fails to load
            const target = e.target as HTMLImageElement;
            target.style.backgroundColor = '#F59E0B';
            target.style.display = 'flex';
            target.style.alignItems = 'center';
            target.style.justifyContent = 'center';
            target.innerHTML = '<div style="color: white; font-size: 24px; font-weight: bold;">🛍️ Product Image</div>';
          }}
          data-testid={`image-${post.id}`}
        />
      ) : (
        <video
          ref={videoRef}
          src={post.videoUrl}
          className="w-full h-full object-cover bg-black"
          loop
          muted={isMuted}
          playsInline
          onDoubleClick={handleDoubleClick}
          data-testid={`video-${post.id}`}
        />
      )}

      {/* Floating Hearts Animation */}
      {showHearts && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          <div className="text-6xl text-red-500 animate-ping">❤️</div>
        </div>
      )}

      {/* Right Side Actions */}
      <div className="absolute right-3 bottom-20 flex flex-col items-center space-y-6">
        {/* Seller Avatar with Follow */}
        <div className="relative">
          <Avatar 
            className="w-12 h-12 border-2 border-white cursor-pointer hover:scale-110 transition-transform"
            onClick={onProfile}
            data-testid={`profile-${post.id}`}
          >
            <AvatarImage src={post.seller.avatar} />
            <AvatarFallback className="bg-ghana-green text-white">
              {post.seller.username.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          {!post.seller.isFollowing && (
            <Button
              size="icon"
              className="absolute -bottom-1 -right-1 w-6 h-6 bg-red-500 hover:bg-red-600 rounded-full"
              onClick={onFollow}
              data-testid={`follow-${post.id}`}
            >
              <Plus className="w-3 h-3 text-white" />
            </Button>
          )}
        </div>

        {/* Like Button */}
        <div className="flex flex-col items-center">
          <Button
            variant="ghost"
            size="icon"
            className={`w-12 h-12 rounded-full ${post.stats.isLiked ? 'text-red-500' : 'text-white'} hover:bg-white/20`}
            onClick={onLike}
            data-testid={`like-${post.id}`}
          >
            <Heart className={`w-8 h-8 ${post.stats.isLiked ? 'fill-current' : ''}`} />
          </Button>
          <span className="text-white text-xs font-medium mt-1">
            {formatCount(post.stats.likes)}
          </span>
        </div>

        {/* Comment Button */}
        <div className="flex flex-col items-center">
          <Button
            variant="ghost"
            size="icon"
            className="w-12 h-12 rounded-full text-white hover:bg-white/20"
            onClick={onComment}
            data-testid={`comment-${post.id}`}
          >
            <MessageCircle className="w-8 h-8" />
          </Button>
          <span className="text-white text-xs font-medium mt-1">
            {formatCount(post.stats.comments)}
          </span>
        </div>

        {/* Share Button */}
        <div className="flex flex-col items-center">
          <Button
            variant="ghost"
            size="icon"
            className="w-12 h-12 rounded-full text-white hover:bg-white/20"
            onClick={onShare}
            data-testid={`share-${post.id}`}
          >
            <Share2 className="w-8 h-8" />
          </Button>
          <span className="text-white text-xs font-medium mt-1">
            {formatCount(post.stats.shares)}
          </span>
        </div>

        {/* Buy Button (if product) */}
        {post.price && (
          <div className="flex flex-col items-center">
            <Button
              size="icon"
              className="w-12 h-12 rounded-full bg-ghana-green hover:bg-ghana-green/90 shadow-lg"
              onClick={onBuy}
              data-testid={`buy-${post.id}`}
            >
              <ShoppingCart className="w-6 h-6" />
            </Button>
            <div className="flex flex-col items-center mt-1">
              <span className="text-white text-xs font-bold">
                ₵{post.price}
              </span>
              {post.originalPrice && post.originalPrice > post.price && (
                <span className="text-white/70 text-xs line-through">
                  ₵{post.originalPrice}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Volume Button */}
        <Button
          variant="ghost"
          size="icon"
          className="w-12 h-12 rounded-full text-white hover:bg-white/20"
          onClick={() => setIsMuted(!isMuted)}
          data-testid={`volume-${post.id}`}
        >
          {isMuted ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
        </Button>
      </div>

      {/* Bottom Content */}
      <div className="absolute bottom-20 left-4 right-20">
        {/* Seller Info */}
        <div className="flex items-center space-x-2 mb-3">
          <span className="text-white font-semibold text-lg">
            @{post.seller.username}
          </span>
          {post.seller.isVerified && (
            <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
              <span className="text-white text-xs">✓</span>
            </div>
          )}
        </div>

        {/* Caption with Share Link */}
        <p className="text-white text-base leading-relaxed mb-2">
          {post.caption}
        </p>

        {/* Hashtags */}
        <div className="flex flex-wrap gap-1 mb-3">
          {post.hashtags.map((tag, index) => (
            <span key={index} className="text-white font-medium hover:text-ghana-gold cursor-pointer">
              #{tag}
            </span>
          ))}
        </div>

        {/* Share & Sell Link Preview */}
        <div className="bg-black/30 rounded-lg p-2 mb-2 border border-white/20">
          <div className="flex items-center justify-between">
            <span className="text-white/80 text-xs font-medium">
              🔗 Empawa Link - Works everywhere
            </span>
            <Button
              size="sm"
              variant="ghost"
              className="text-white hover:bg-white/20 h-6 px-2"
              onClick={() => navigator.clipboard.writeText(post.shareUrl)}
              data-testid={`copy-link-${post.id}`}
            >
              <Copy className="w-3 h-3" />
            </Button>
          </div>
          <span className="text-white/60 text-xs truncate block">
            {post.shareUrl}
          </span>
        </div>

        {/* Music */}
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full animate-spin flex items-center justify-center">
            <div className="w-2 h-2 bg-white rounded-full"></div>
          </div>
          <span className="text-white text-sm">
            {post.music.title} - {post.music.artist}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function TikTokFeed() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();
  
  const { data: feedData } = useQuery({
    queryKey: ['/api/social-feed'],
    retry: 1
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [posts, setPosts] = useState<TikTokPost[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Like/Unlike mutation
  const likeMutation = useMutation({
    mutationFn: ({ postId, action }: { postId: number; action: 'like' | 'unlike' }) => {
      if (action === 'like') {
        return apiRequest(`/api/posts/${postId}/like`, 'POST');
      } else {
        return apiRequest(`/api/posts/${postId}/like`, 'DELETE');
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/social-feed'] });
    }
  });
  
  // Follow/Unfollow mutation
  const followMutation = useMutation({
    mutationFn: ({ channelId, action }: { channelId: number; action: 'follow' | 'unfollow' }) => {
      if (action === 'follow') {
        return apiRequest(`/api/channels/${channelId}/follow`, 'POST');
      } else {
        return apiRequest(`/api/channels/${channelId}/follow`, 'DELETE');
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/social-feed'] });
    }
  });

  // Transform API data to TikTok format
  useEffect(() => {
    if (feedData) {
      const tiktokPosts: TikTokPost[] = (feedData as any[]).map((item: any) => ({
        id: item.id,
        sellerId: item.sellerId,
        channelId: item.sellerId, // Using sellerId as channelId for now
        videoUrl: item.content?.images?.[0] || '/api/placeholder/400/600',
        caption: item.content?.text || '',
        price: item.content?.price,
        originalPrice: item.content?.originalPrice,
        seller: {
          id: item.seller.id,
          username: item.seller.handle || `seller${item.seller.id}`,
          displayName: item.seller.name,
          avatar: item.seller.avatarUrl || '/api/placeholder/100/100',
          isVerified: item.seller.isVerified,
          isFollowing: false // Will be updated by real API
        },
        stats: {
          likes: item.engagement?.likes || 0,
          comments: item.engagement?.comments || 0,
          shares: item.engagement?.shares || 0,
          isLiked: item.engagement?.isLiked || false
        },
        music: {
          title: 'Original Sound',
          artist: item.seller.name
        },
        hashtags: item.tags || ['ghana', 'shopping', 'empawa'],
        shareUrl: `https://empawa.app/p/${item.id}?seller=${item.seller.handle}` // Share & Sell Link
      }));
      setPosts(tiktokPosts);
    }
  }, [feedData]);

  // Handle scroll for pagination
  const handleScroll = useCallback((e: WheelEvent) => {
    e.preventDefault();
    if (e.deltaY > 0 && currentIndex < posts.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else if (e.deltaY < 0 && currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  }, [currentIndex, posts.length]);

  // Handle touch/swipe for mobile
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientY);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientY);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isDownSwipe = distance > 50;
    const isUpSwipe = distance < -50;

    if (isDownSwipe && currentIndex < posts.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
    if (isUpSwipe && currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  useEffect(() => {
    const container = containerRef.current;
    if (container) {
      container.addEventListener('wheel', handleScroll, { passive: false });
      return () => container.removeEventListener('wheel', handleScroll);
    }
  }, [handleScroll]);

  const handleLike = (postId: number) => {
    const post = posts.find(p => p.id === postId);
    if (!post) return;
    
    // Optimistic update
    setPosts(prev => prev.map(p => 
      p.id === postId 
        ? { 
            ...p, 
            stats: { 
              ...p.stats, 
              isLiked: !p.stats.isLiked,
              likes: p.stats.isLiked ? p.stats.likes - 1 : p.stats.likes + 1
            }
          }
        : p
    ));
    
    // API call
    const action = post.stats.isLiked ? 'unlike' : 'like';
    likeMutation.mutate({ postId, action });
    
    // Show toast feedback
    toast({
      description: post.stats.isLiked ? 
        `Removed like from ${post.seller.displayName}'s post` : 
        `❤️ Liked ${post.seller.displayName}'s post!`,
      duration: 2000
    });
  };

  const handleComment = (postId: number) => {
    const post = posts.find(p => p.id === postId);
    if (!post) return;
    
    // Direct message navigation (Priority 1: Direct Messaging)
    navigate(`/messages?sellerId=${post.sellerId}&sellerName=${post.seller.displayName}`);
    
    toast({
      description: `💬 Opening chat with ${post.seller.displayName}`,
      duration: 2000
    });
  };

  const handleShare = (postId: number) => {
    const post = posts.find(p => p.id === postId);
    if (!post) return;
    
    // Priority 1: Share & Sell Links - Always preserve transaction data
    const shareUrl = post.shareUrl;
    
    if (navigator.share) {
      navigator.share({
        title: `${post.seller.displayName} on Empawa`,
        text: `${post.caption}${post.price ? ` - ₵${post.price}` : ''}`,
        url: shareUrl
      }).then(() => {
        setPosts(prev => prev.map(p => 
          p.id === postId 
            ? { ...p, stats: { ...p.stats, shares: p.stats.shares + 1 } }
            : p
        ));
        toast({
          description: "🔗 Shared! Link preserves all transaction data",
          duration: 3000
        });
      }).catch(() => {
        navigator.clipboard.writeText(shareUrl);
        toast({
          description: "📋 Empawa link copied! Works everywhere",
          duration: 3000
        });
      });
    } else {
      navigator.clipboard.writeText(shareUrl);
      toast({
        description: "📋 Empawa link copied! Checkout works from any app",
        duration: 3000
      });
      setPosts(prev => prev.map(p => 
        p.id === postId 
          ? { ...p, stats: { ...p.stats, shares: p.stats.shares + 1 } }
          : p
      ));
    }
  };

  const handleBuy = (postId: number) => {
    const post = posts.find(p => p.id === postId);
    if (post && post.price) {
      const confirmPurchase = confirm(
        `Buy ${post.seller.displayName}'s product for ₵${post.price}?\n\nThis will redirect to mobile money checkout.`
      );
      if (confirmPurchase) {
        alert(`Redirecting to MTN Mobile Money for ₵${post.price} payment...`);
        console.log(`Purchase initiated for post ${postId}`);
      }
    }
  };

  const handleFollow = (postId: number) => {
    const post = posts.find(p => p.id === postId);
    if (!post) return;
    
    // Optimistic update
    setPosts(prev => prev.map(p => 
      p.id === postId 
        ? { ...p, seller: { ...p.seller, isFollowing: true } }
        : p
    ));
    
    // API call
    followMutation.mutate({ channelId: post.channelId, action: 'follow' });
    
    toast({
      description: `✅ Following ${post.seller.displayName}! You'll see their products first`,
      duration: 3000
    });
  };
  
  const handleProfile = (postId: number) => {
    const post = posts.find(p => p.id === postId);
    if (!post) return;
    
    navigate(`/seller/${post.seller.username}`);
  };

  if (posts.length === 0) {
    return (
      <div className="h-screen bg-black flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="relative bg-black overflow-hidden h-screen">
      {/* Video Container */}
      <div
        ref={containerRef}
        className="relative h-full transition-transform duration-300 ease-out"
        style={{ transform: `translateY(-${currentIndex * 100}vh)` }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {posts.map((post, index) => (
          <div key={post.id} className="absolute top-0 left-0 w-full h-screen" style={{ transform: `translateY(${index * 100}vh)` }}>
            <TikTokVideoPlayer
              post={post}
              isActive={index === currentIndex}
              onLike={() => handleLike(post.id)}
              onComment={() => handleComment(post.id)}
              onShare={() => handleShare(post.id)}
              onBuy={() => handleBuy(post.id)}
              onFollow={() => handleFollow(post.id)}
              onProfile={() => handleProfile(post.id)}
            />
          </div>
        ))}
      </div>

      {/* Top Navigation */}
      <div className="absolute top-0 left-0 right-0 z-50 flex justify-between items-center p-4 pt-12">
        <div className="flex space-x-6">
          <Button
            variant="ghost"
            className="text-white text-lg font-medium opacity-60 hover:opacity-100 hover:bg-white/20 px-3 py-1 h-auto"
            onClick={() => alert('Switch to Following feed - see only sellers you follow')}
          >
            Following
          </Button>
          <span className="text-white text-lg font-bold border-b-2 border-white pb-1">
            For You
          </span>
        </div>
        <div className="flex items-center space-x-2">
          <Link href="/features">
            <Button
              variant="ghost"
              size="sm"
              className="text-white bg-purple-600 hover:bg-purple-700 rounded-full px-4 py-2 h-auto text-sm font-bold animate-pulse shadow-lg"
            >
              ✨ All Features
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-white/20 rounded-full"
            data-testid="search-button"
            onClick={() => alert('Search for products, sellers, or hashtags...')}
          >
            <Search className="w-6 h-6" />
          </Button>
        </div>
      </div>


      {/* Progress Indicators */}
      <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex flex-col space-y-2">
        {posts.map((_, index) => (
          <div
            key={index}
            className={`w-1 h-8 rounded-full transition-colors ${
              index === currentIndex ? 'bg-white' : 'bg-white/30'
            }`}
          />
        ))}
      </div>

    </div>
  );
}