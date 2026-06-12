import { useState, useEffect, useRef, useCallback } from 'react';
import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Heart, 
  MessageCircle, 
  Share2, 
  Bookmark,
  Play,
  Pause,
  Volume2,
  VolumeX,
  MoreHorizontal,
  MapPin,
  Verified,
  ShoppingBag,
  Eye,
  User
} from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { motion, AnimatePresence } from 'framer-motion';
import { formatCurrency } from '@/lib/auth-utils';
import { useLocation } from 'wouter';
import { apiRequest } from '@/lib/queryClient';
import { Navigation } from '@/components/navigation';
import { useToast } from '@/hooks/use-toast';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { DataEfficientImage } from '@/components/DataEfficientImage';
import { GhanaOfflineIndicator } from '@/components/GhanaOfflineIndicator';

interface VisualPost {
  id: number;
  mediaType: 'image' | 'video' | 'carousel';
  videoDuration?: number;
  thumbnailUrl: string;
  mediaUrls: string[];
  caption: string;
  price: number;
  originalPrice?: number;
  category: string;
  seller: {
    id: number;
    displayName: string;
    handle: string;
    isVerified: boolean;
    location: string;
  };
  channel?: {
    id: number;
    name: string;
    handle: string;
    isVerified: boolean;
    isFollowing?: boolean;
  };
  engagement: {
    likes: number;
    comments: number;
    shares: number;
    views: number;
  };
  tags: string[];
  isLiked?: boolean;
  isSaved?: boolean;
  createdAt: string;
}

interface VisualFeedResponse {
  posts: VisualPost[];
  nextCursor: string | null;
  hasMore: boolean;
  totalAvailable: number;
}

function VideoPlayer({ 
  src, 
  isActive, 
  isMuted, 
  onToggleMute 
}: { 
  src: string; 
  isActive: boolean; 
  isMuted: boolean; 
  onToggleMute: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [canPlay, setCanPlay] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleCanPlay = () => {
      setCanPlay(true);
    };

    const handlePlay = () => {
      setIsPlaying(true);
    };

    const handlePause = () => {
      setIsPlaying(false);
    };

    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);

    return () => {
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !canPlay) return;

    if (isActive && hasInteracted) {
      video.play().catch(() => {
        // Silent fail - autoplay might be blocked
        setIsPlaying(false);
      });
    } else if (!isActive) {
      video.pause();
    }
  }, [isActive, hasInteracted, canPlay]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video || !canPlay) return;

    setHasInteracted(true);
    
    if (isPlaying) {
      video.pause();
    } else {
      video.play().catch(() => {
        // Handle play failure gracefully
        setIsPlaying(false);
      });
    }
  };

  return (
    <div className="relative w-full h-full">
      <video
        ref={videoRef}
        src={src}
        className="w-full h-full object-cover"
        loop
        muted={isMuted}
        playsInline
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          console.log('🎥 Video clicked, toggling play');
          togglePlay();
        }}
      />
      
      {/* Play/Pause Overlay */}
      <AnimatePresence>
        {!isPlaying && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            className="absolute inset-0 flex items-center justify-center bg-black/20"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              console.log('▶️ Play button clicked');
              togglePlay();
            }}
          >
            <Play className="w-16 h-16 text-white" fill="white" />
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Mute Button */}
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-4 right-4 bg-black/50 text-white hover:bg-black/70"
        onClick={onToggleMute}
      >
        {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
      </Button>
    </div>
  );
}

function VisualPostCard({ 
  post, 
  isActive, 
  onLike, 
  onShare, 
  onComment,
  onMessageSeller,
  setLocation
}: { 
  post: VisualPost; 
  isActive: boolean;
  onLike: (postId: number) => void;
  onShare: (postId: number) => void;
  onComment: (postId: number) => void;
  onMessageSeller: (sellerId: number, caption: string) => void;
  setLocation: (path: string) => void;
}) {
  const [isMuted, setIsMuted] = useState(true);
  const [isLiked, setIsLiked] = useState(post.isLiked || false);
  const [isSaved, setIsSaved] = useState(post.isSaved || false);

  const handleLike = () => {
    setIsLiked(!isLiked);
    onLike(post.id);
  };

  const handleSave = () => {
    setIsSaved(!isSaved);
    console.log('💾 Post saved state changed:', !isSaved);
  };

  const hasDiscount = post.originalPrice && post.originalPrice > post.price;
  const discountPercent = hasDiscount 
    ? Math.round(((post.originalPrice! - post.price) / post.originalPrice!) * 100)
    : 0;

  return (
    <Card className="relative w-full h-screen max-h-[600px] overflow-hidden bg-black">
      <CardContent className="relative p-0 h-full">
        {/* Media Content */}
        <div className="relative w-full h-full">
          {post.mediaType === 'video' ? (
            <VideoPlayer
              src={post.mediaUrls[0]}
              isActive={isActive}
              isMuted={isMuted}
              onToggleMute={() => setIsMuted(!isMuted)}
            />
          ) : (
            <div className="relative w-full h-full">
              <DataEfficientImage
                src={post.thumbnailUrl}
                alt={post.caption}
                className="w-full h-full object-cover"
                priority="high"
              />
              {post.mediaType === 'carousel' && (
                <Badge className="absolute top-4 right-4 bg-black/70 text-white">
                  1/{post.mediaUrls.length}
                </Badge>
              )}
            </div>
          )}
          
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none z-0" />
        </div>

        {/* Right Side Actions */}
        <div className="absolute right-4 bottom-20 flex flex-col space-y-6 z-10">
          {/* Like */}
          <motion.div 
            className="flex flex-col items-center"
            whileTap={{ scale: 0.9 }}
          >
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full bg-black/50 hover:bg-black/70 text-white w-12 h-12 relative z-20 pointer-events-auto"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('❤️ Like clicked for post:', post.id);
                handleLike();
              }}
              data-testid={`like-visual-${post.id}`}
            >
              <Heart
                className={`w-7 h-7 ${isLiked ? 'fill-red-500 text-red-500' : 'text-white'}`}
              />
            </Button>
            <span className="text-white text-sm font-medium mt-1">
              {post.engagement.likes + (isLiked && !post.isLiked ? 1 : 0)}
            </span>
          </motion.div>

          {/* Comment */}
          <motion.div 
            className="flex flex-col items-center"
            whileTap={{ scale: 0.9 }}
          >
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full bg-black/50 hover:bg-black/70 text-white w-12 h-12 relative z-20 pointer-events-auto"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('💬 Comment clicked for post:', post.id);
                onComment(post.id);
              }}
              data-testid={`comment-visual-${post.id}`}
            >
              <MessageCircle className="w-7 h-7" />
            </Button>
            <span className="text-white text-sm font-medium mt-1">
              {post.engagement.comments}
            </span>
          </motion.div>

          {/* Share */}
          <motion.div 
            className="flex flex-col items-center"
            whileTap={{ scale: 0.9 }}
          >
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full bg-black/50 hover:bg-black/70 text-white w-12 h-12 relative z-20 pointer-events-auto"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('📤 Share clicked for post:', post.id);
                onShare(post.id);
              }}
              data-testid={`share-visual-${post.id}`}
            >
              <Share2 className="w-7 h-7" />
            </Button>
            <span className="text-white text-sm font-medium mt-1">
              {post.engagement.shares}
            </span>
          </motion.div>

          {/* Save */}
          <motion.div whileTap={{ scale: 0.9 }}>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full bg-black/50 hover:bg-black/70 text-white w-12 h-12 relative z-20 pointer-events-auto"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('🔖 Save clicked for post:', post.id);
                handleSave();
              }}
              data-testid={`save-visual-${post.id}`}
            >
              <Bookmark
                className={`w-7 h-7 ${isSaved ? 'fill-yellow-500 text-yellow-500' : 'text-white'}`}
              />
            </Button>
          </motion.div>

          {/* Message Seller */}
          <motion.div whileTap={{ scale: 0.9 }}>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full bg-ghana-gold/80 hover:bg-ghana-gold text-black w-12 h-12 relative z-20 pointer-events-auto"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('👤 Message seller clicked for post:', post.id, 'seller:', post.seller.id);
                onMessageSeller(post.seller.id, post.caption);
              }}
              data-testid={`message-seller-visual-${post.id}`}
            >
              <User className="w-7 h-7" />
            </Button>
          </motion.div>
        </div>

        {/* Bottom Content */}
        <div className="absolute bottom-0 left-0 right-16 p-4 text-white">
          {/* Channel Info */}
          {post.channel && (
            <div className="flex items-center justify-between mb-2 bg-black/30 rounded-lg p-2">
              <div className="flex items-center space-x-2">
                <Badge variant="secondary" className="bg-ghana-green/90 text-white text-xs">
                  📺 {post.channel.name}
                </Badge>
                {post.channel.isVerified && (
                  <Verified className="w-3 h-3 text-blue-500 fill-current" />
                )}
              </div>
              {!post.channel.isFollowing && (
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-xs px-3 py-1 h-auto text-white border border-white/50 hover:bg-white/20"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleFollowChannel(post.channel!.id, post.channel!.name);
                  }}
                  data-testid={`follow-channel-${post.channel.id}`}
                >
                  Follow
                </Button>
              )}
            </div>
          )}
          
          {/* Seller Info */}
          <div className="flex items-center space-x-3 mb-3">
            <Avatar className="w-10 h-10 border-2 border-white">
              <AvatarImage src={`/api/placeholder/40/40`} />
              <AvatarFallback>{post.seller.displayName[0]}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center space-x-2">
                <span className="font-semibold text-sm">@{post.seller.handle}</span>
                {post.seller.isVerified && (
                  <Verified className="w-4 h-4 text-blue-500 fill-current" />
                )}
              </div>
              <div className="flex items-center space-x-1 text-xs text-gray-300">
                <MapPin className="w-3 h-3" />
                <span>{post.seller.location}</span>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="bg-white/20 border-white/30 text-white hover:bg-white/30"
            >
              Follow
            </Button>
          </div>

          {/* Price & Discount */}
          <div className="flex items-center space-x-3 mb-2">
            <div className="flex items-baseline space-x-2">
              <span className="text-2xl font-bold text-ghana-gold">
                {formatCurrency(post.price)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-sm text-gray-300 line-through">
                    {formatCurrency(post.originalPrice!)}
                  </span>
                  <Badge variant="secondary" className="bg-red-500 text-white">
                    -{discountPercent}%
                  </Badge>
                </>
              )}
            </div>
            <Badge variant="outline" className="border-white/50 text-white">
              {post.category}
            </Badge>
          </div>

          {/* Caption */}
          <p className="text-sm leading-relaxed mb-2 line-clamp-3">
            {post.caption}
          </p>

          {/* Tags */}
          <div className="flex flex-wrap gap-1 mb-3">
            {post.tags.slice(0, 3).map((tag, index) => (
              <span key={index} className="text-xs text-ghana-gold">
                #{tag}
              </span>
            ))}
          </div>

          {/* Shop Button */}
          <Button 
            className="w-full bg-ghana-gold hover:bg-ghana-gold/90 text-black font-semibold"
            onClick={() => setLocation(`/product/${post.id}`)}
            data-testid={`shop-now-visual-${post.id}`}
          >
            <ShoppingBag className="w-4 h-4 mr-2" />
            Shop Now
          </Button>
        </div>

        {/* Video Duration Indicator */}
        {post.mediaType === 'video' && (
          <div className="absolute top-4 left-4 flex items-center space-x-1 bg-black/50 rounded-full px-2 py-1">
            <Play className="w-3 h-3 text-white" />
            <span className="text-xs text-white">{post.videoDuration}s</span>
          </div>
        )}

        {/* Views Counter */}
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 flex items-center space-x-1 bg-black/50 rounded-full px-3 py-1">
          <Eye className="w-4 h-4 text-white" />
          <span className="text-sm text-white font-medium">
            {post.engagement.views > 1000 
              ? `${(post.engagement.views / 1000).toFixed(1)}k` 
              : post.engagement.views}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

export default function VisualFeed() {
  const { user } = useAuth();
  const [currentIndex, setCurrentIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Helper function to follow/unfollow a channel
  const followChannelMutation = useMutation({
    mutationFn: async (channelId: number) => {
      const response = await fetch(`/api/channels/${channelId}/follow`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('sessionId')}`,
        },
      });
      if (!response.ok) throw new Error('Failed to follow channel');
      return response.json();
    },
    onSuccess: (data, channelId) => {
      queryClient.invalidateQueries({ queryKey: ['/api/channels'] });
      queryClient.invalidateQueries({ queryKey: ['/api/visual-feed'] });
      
      if (data.isNewFollow && user) {
        import('@/lib/confetti').then(({ triggerConfetti, checkFirstTimeAction, unlockAchievement }) => {
          const isFirstFollow = checkFirstTimeAction('channel_follow', user.id);
          if (isFirstFollow) {
            triggerConfetti('achievement');
            unlockAchievement('first_follow', 'First Follow', 25, user.id);
            toast({
              title: "🎉 First Channel Follow!",
              description: "You earned +25 Empawa Coins! Keep following channels to unlock more rewards.",
              className: "bg-ghana-green text-white"
            });
          } else {
            triggerConfetti('success');
            toast({
              title: "✅ Channel Followed!",
              description: "Their posts will now appear in your feed.",
            });
          }
        });
      }
    },
  });

  const handleFollowChannel = (channelId: number, channelName: string) => {
    if (!user) {
      setLocation('/login');
      return;
    }
    followChannelMutation.mutate(channelId);
  };

  // Helper function to start a conversation with a seller
  const startConversation = async (sellerId: number, productCaption?: string) => {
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
      if (productCaption && conversation?.id) {
        await fetch(`/api/conversations/${conversation.id}/messages`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('sessionId')}`
          },
          body: JSON.stringify({
            content: `Hi! I'm interested in your product. ${productCaption.substring(0, 100)}... Is it still available?`,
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

  // Infinite scroll query for visual feed
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    error,
  } = useInfiniteQuery<VisualFeedResponse>({
    queryKey: ['/api/visual-feed'],
    queryFn: async ({ pageParam = null }) => {
      try {
        const params = new URLSearchParams();
        if (pageParam) params.set('cursor', String(pageParam));
        params.set('limit', '5'); // Load 5 posts at a time for smooth scrolling
        
        const response = await fetch(`/api/visual-feed?${params}`);
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        return data as VisualFeedResponse;
      } catch (error) {
        console.error('❌ Visual feed fetch error:', error);
        throw error;
      }
    },
    initialPageParam: null,
    getNextPageParam: (lastPage: VisualFeedResponse) => lastPage.nextCursor,
    staleTime: 30000, // 30 seconds
    retry: (failureCount, error) => {
      console.error(`❌ Query retry ${failureCount}:`, error);
      return failureCount < 2; // Retry up to 2 times
    },
  });

  const allPosts = data?.pages.flatMap((page: VisualFeedResponse) => page.posts) || [];

  // Intersection Observer for infinite scroll
  const observerRef = useRef<IntersectionObserver>();
  const lastPostRef = useCallback((node: HTMLDivElement) => {
    if (isLoading || isFetchingNextPage) return;
    if (observerRef.current) observerRef.current.disconnect();
    
    observerRef.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasNextPage) {
        fetchNextPage();
      }
    });
    
    if (node) observerRef.current.observe(node);
  }, [isLoading, isFetchingNextPage, hasNextPage, fetchNextPage]);

  // Handle scroll snapping
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const scrollTop = container.scrollTop;
      const itemHeight = container.clientHeight;
      const newIndex = Math.round(scrollTop / itemHeight);
      setCurrentIndex(newIndex);
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => container.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLike = async (postId: number) => {
    try {
      if (!user) {
        setLocation('/login');
        return;
      }
      
      const response = await fetch(`/api/posts/${postId}/like`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('sessionId') || ''}`
        }
      });
      
      if (response.ok) {
        console.log('✅ Post liked successfully');
      } else {
        console.log('❌ Like failed:', response.status);
      }
    } catch (error) {
      console.log('❌ Network error liking post');
    }
  };

  const handleShare = async (postId: number) => {
    try {
      const response = await apiRequest('/api/share/create', 'POST', {
        productId: postId,
        medium: 'visual-feed'
      }) as { shareId?: string };
      
      if (response?.shareId) {
        const shareUrl = `https://empawa.app/s/${response.shareId}`;
        try {
          if (navigator.share) {
            await navigator.share({
              title: 'Check out this product on Empawa',
              url: shareUrl
            });
            console.log('✅ Product shared successfully');
          } else {
            // Fallback for browsers without Web Share API
            await navigator.clipboard.writeText(shareUrl);
            console.log('✅ Share URL copied to clipboard');
          }
        } catch (shareError) {
          // User cancelled share or clipboard failed
          console.log('Share cancelled or failed, using fallback');
          try {
            await navigator.clipboard.writeText(shareUrl);
            console.log('✅ Fallback clipboard successful');
          } catch (clipboardError) {
            console.error('❌ Clipboard fallback failed:', clipboardError);
          }
        }
      }
    } catch (error) {
      console.error('❌ Failed to share post:', error);
      // Fallback: copy to clipboard
      try {
        const fallbackUrl = `${window.location.origin}/visual-feed?post=${postId}`;
        await navigator.clipboard.writeText(fallbackUrl);
        console.log('✅ Fallback URL copied to clipboard');
      } catch (clipboardError) {
        console.error('❌ Clipboard fallback also failed:', clipboardError);
      }
    }
  };

  const handleComment = (postId: number) => {
    setLocation(`/product/${postId}`);
  };

  if (isLoading) {
    return (
      <div className="h-screen bg-black flex items-center justify-center">
        <div className="text-white text-center">
          <div className="w-8 h-8 border-2 border-ghana-gold border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p>Loading visual feed...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen bg-black flex items-center justify-center">
        <div className="text-white text-center p-6">
          <h2 className="text-xl font-bold mb-4">Unable to Load Stories</h2>
          <p className="text-gray-300 mb-6">
            {error instanceof Error ? error.message : 'Something went wrong'}
          </p>
          <Button 
            onClick={() => window.location.reload()} 
            className="bg-ghana-gold text-black hover:bg-ghana-gold/90"
          >
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-screen bg-black overflow-hidden">
      {/* Desktop Top Navigation */}
      <div className="hidden md:block absolute top-0 left-0 right-0 z-50">
        <Navigation />
      </div>
      
      <div
        ref={containerRef}
        className="h-full overflow-y-scroll snap-y snap-mandatory scrollbar-hide"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {allPosts.map((post, index) => (
          <div
            key={post.id}
            ref={index === allPosts.length - 1 ? lastPostRef : undefined}
            className="snap-start h-screen"
          >
            <VisualPostCard
              post={post}
              isActive={index === currentIndex}
              onLike={handleLike}
              onShare={handleShare}
              onComment={handleComment}
              onMessageSeller={startConversation}
              setLocation={setLocation}
            />
          </div>
        ))}
        
        {/* Loading indicator for infinite scroll */}
        {isFetchingNextPage && (
          <div className="h-screen bg-black flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-ghana-gold border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}
      </div>
      
      {/* Mobile Bottom Navigation */}
      <div className="md:hidden absolute bottom-0 left-0 right-0 z-50">
        <Navigation />
      </div>
      
      {/* Custom styles */}
      <style>{`
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .line-clamp-3 {
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
}