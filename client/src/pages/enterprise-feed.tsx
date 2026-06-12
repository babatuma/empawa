import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useQuery } from "@tanstack/react-query";
import { 
  Heart, 
  MessageCircle, 
  Share2, 
  ShoppingCart, 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Bookmark, 
  Send, 
  Plus, 
  MoreHorizontal,
  MapPin,
  Clock,
  Star,
  TrendingUp,
  Award,
  Shield
} from "lucide-react";
import { Link } from "wouter";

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

function EnterprisePostCard({ post, isActive }: { post: SocialPost; isActive: boolean }) {
  const [isLiked, setIsLiked] = useState(post.isLiked);
  const [isSaved, setIsSaved] = useState(post.isSaved);
  const [isPlaying, setIsPlaying] = useState(isActive);
  const [isMuted, setIsMuted] = useState(true);
  const [showComments, setShowComments] = useState(false);
  const [likesCount, setLikesCount] = useState(post.likes);
  const [comment, setComment] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      if (isActive && isPlaying) {
        videoRef.current.play().catch(() => {
          // Graceful error handling for autoplay issues
        });
      } else {
        videoRef.current.pause();
      }
    }
  }, [isActive, isPlaying]);

  const handleLike = () => {
    setIsLiked(!isLiked);
    setLikesCount(prev => isLiked ? prev - 1 : prev + 1);
  };

  const handleSave = () => {
    setIsSaved(!isSaved);
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  return (
    <Card className="w-full max-w-md mx-auto bg-white dark:bg-gray-900 shadow-xl border-0 overflow-hidden">
      {/* Header */}
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Avatar className="w-12 h-12 ring-2 ring-ghana-green/20">
              <AvatarImage src={post.seller.avatar} />
              <AvatarFallback className="bg-gradient-to-br from-ghana-green to-ghana-gold text-white font-semibold">
                {post.seller.name.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  {post.seller.name}
                </h3>
                {post.seller.isVerified && (
                  <Shield className="w-4 h-4 text-blue-500 fill-current" />
                )}
                {post.isLive && (
                  <Badge variant="destructive" className="text-xs font-medium">
                    LIVE
                  </Badge>
                )}
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <span>@{post.seller.handle}</span>
                <span>•</span>
                <span className="flex items-center">
                  <MapPin className="w-3 h-3 mr-1" />
                  {post.location}
                </span>
              </div>
            </div>
          </div>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <MoreHorizontal className="w-5 h-5" />
          </Button>
        </div>
      </CardHeader>

      {/* Media Content */}
      <div className="relative">
        {post.isVideo ? (
          <div className="relative">
            <video
              ref={videoRef}
              src={post.mediaUrl}
              className="w-full aspect-[4/5] object-cover"
              loop
              muted={isMuted}
              playsInline
              data-testid={`video-${post.id}`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
            
            {/* Video Controls */}
            <div className="absolute bottom-4 left-4 flex space-x-2">
              <Button
                size="icon"
                variant="secondary"
                className="h-10 w-10 bg-black/50 hover:bg-black/70 backdrop-blur-sm border-0"
                onClick={() => setIsPlaying(!isPlaying)}
                data-testid={`play-pause-${post.id}`}
              >
                {isPlaying ? <Pause className="w-5 h-5 text-white" /> : <Play className="w-5 h-5 text-white" />}
              </Button>
              <Button
                size="icon"
                variant="secondary"
                className="h-10 w-10 bg-black/50 hover:bg-black/70 backdrop-blur-sm border-0"
                onClick={() => setIsMuted(!isMuted)}
                data-testid={`mute-${post.id}`}
              >
                {isMuted ? <VolumeX className="w-5 h-5 text-white" /> : <Volume2 className="w-5 h-5 text-white" />}
              </Button>
            </div>
          </div>
        ) : (
          <img
            src={post.mediaUrl}
            alt={post.caption}
            className="w-full aspect-[4/5] object-cover"
            data-testid={`image-${post.id}`}
          />
        )}

        {/* Price Tag */}
        {post.price && (
          <div className="absolute top-4 right-4">
            <Badge className="bg-white/90 text-gray-900 hover:bg-white font-semibold px-3 py-1">
              ₵{post.price.toFixed(2)}
            </Badge>
          </div>
        )}
      </div>

      {/* Content */}
      <CardContent className="p-4">
        {/* Action Buttons */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex space-x-4">
            <Button
              variant="ghost"
              size="sm"
              className={`p-0 h-auto ${isLiked ? 'text-red-500' : 'text-gray-600 dark:text-gray-400'}`}
              onClick={handleLike}
              data-testid={`like-button-${post.id}`}
            >
              <Heart className={`w-6 h-6 mr-1 ${isLiked ? 'fill-current' : ''}`} />
              <span className="font-medium">{formatNumber(likesCount)}</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="p-0 h-auto text-gray-600 dark:text-gray-400"
              onClick={() => setShowComments(!showComments)}
              data-testid={`comment-button-${post.id}`}
            >
              <MessageCircle className="w-6 h-6 mr-1" />
              <span className="font-medium">{formatNumber(post.comments)}</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="p-0 h-auto text-gray-600 dark:text-gray-400"
              data-testid={`share-button-${post.id}`}
            >
              <Share2 className="w-6 h-6 mr-1" />
              <span className="font-medium">{formatNumber(post.shares)}</span>
            </Button>
          </div>
          <div className="flex space-x-2">
            <Button
              variant="ghost"
              size="icon"
              className={`h-8 w-8 ${isSaved ? 'text-ghana-green' : 'text-gray-600 dark:text-gray-400'}`}
              onClick={handleSave}
              data-testid={`save-button-${post.id}`}
            >
              <Bookmark className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`} />
            </Button>
            {post.type === 'product' && (
              <Button
                size="sm"
                className="bg-ghana-green hover:bg-ghana-green/90 text-white"
                data-testid={`buy-button-${post.id}`}
              >
                <ShoppingCart className="w-4 h-4 mr-1" />
                Buy Now
              </Button>
            )}
          </div>
        </div>

        {/* Caption */}
        <div className="mb-3">
          <p className="text-gray-900 dark:text-white leading-relaxed">
            <span className="font-medium">@{post.seller.handle}</span>{" "}
            {post.caption}
          </p>
        </div>

        {/* Tags */}
        {post.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {post.tags.map((tag, index) => (
              <Badge
                key={index}
                variant="secondary"
                className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300"
              >
                #{tag}
              </Badge>
            ))}
          </div>
        )}

        {/* Timestamp and Engagement */}
        <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
          <div className="flex items-center space-x-1">
            <Clock className="w-3 h-3" />
            <span>{new Date(post.createdAt).toLocaleDateString()}</span>
          </div>
          <div className="flex items-center space-x-3">
            <span className="flex items-center">
              <TrendingUp className="w-3 h-3 mr-1" />
              {formatNumber(post.seller.followers)} followers
            </span>
          </div>
        </div>

        {/* Comments Section */}
        {showComments && (
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex space-x-2 mb-3">
              <Input
                placeholder="Add a comment..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="flex-1 h-9"
                data-testid={`comment-input-${post.id}`}
              />
              <Button
                size="sm"
                className="h-9 bg-ghana-green hover:bg-ghana-green/90"
                disabled={!comment.trim()}
                data-testid={`send-comment-${post.id}`}
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
            <div className="text-sm text-gray-500 text-center py-4">
              No comments yet. Be the first to comment!
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function EnterpriseFeed() {
  const { data: feedData, isLoading } = useQuery({
    queryKey: ['/api/feed'],
    retry: 1
  });

  const [currentIndex, setCurrentIndex] = useState(0);

  // Transform API data to match our interface
  const posts: SocialPost[] = (feedData as any[])?.map((item: any) => ({
    id: item.id,
    type: item.type || 'product',
    caption: item.caption,
    price: parseFloat(item.price) || undefined,
    mediaUrl: item.mediaUrls?.[0] || '/api/placeholder/400/600',
    isVideo: Math.random() > 0.7, // Simulate some videos
    isLive: Math.random() > 0.9, // Simulate some live content
    likes: Math.floor(Math.random() * 1000),
    comments: Math.floor(Math.random() * 100),
    shares: Math.floor(Math.random() * 50),
    isLiked: false,
    isSaved: false,
    seller: {
      id: item.channel?.seller?.userId || 1,
      name: item.channel?.seller?.displayName || "Seller",
      handle: item.channel?.seller?.handle || "seller",
      avatar: "/api/placeholder/100/100",
      isVerified: item.channel?.seller?.isVerified || Math.random() > 0.7,
      followers: Math.floor(Math.random() * 10000)
    },
    location: item.channel?.seller?.location || "Accra, Ghana",
    createdAt: item.createdAt || new Date().toISOString(),
    tags: item.tags || []
  })) || [];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-ghana-green border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-300 font-medium">Loading your feed...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-md mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-ghana-green to-ghana-gold bg-clip-text text-transparent">
              Empawa
            </h1>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                className="border-ghana-green text-ghana-green hover:bg-ghana-green hover:text-white"
                data-testid="create-post-button"
              >
                <Plus className="w-4 h-4 mr-1" />
                Create
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Stories Bar */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 py-4">
        <div className="max-w-md mx-auto px-4">
          <div className="flex space-x-4 overflow-x-auto scrollbar-hide">
            <Link href="/stories">
              <div className="flex-shrink-0 text-center cursor-pointer">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 p-1">
                  <div className="w-full h-full rounded-full bg-white dark:bg-gray-900 flex items-center justify-center">
                    <Plus className="w-6 h-6 text-gray-600 dark:text-gray-300" />
                  </div>
                </div>
                <p className="text-xs mt-1 text-gray-600 dark:text-gray-300 font-medium">Your Story</p>
              </div>
            </Link>
            {[1, 2, 3, 4, 5].map((i) => (
              <Link key={i} href="/stories">
                <div className="flex-shrink-0 text-center cursor-pointer">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-ghana-green to-ghana-gold p-1">
                    <Avatar className="w-full h-full">
                      <AvatarImage src={`/api/placeholder/100/100`} />
                      <AvatarFallback className="bg-gray-200 dark:bg-gray-700">
                        S{i}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                  <p className="text-xs mt-1 text-gray-600 dark:text-gray-300 font-medium truncate w-16">
                    Seller {i}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Feed Content */}
      <div className="py-6">
        <div className="space-y-6">
          {posts.map((post, index) => (
            <EnterprisePostCard
              key={post.id}
              post={post}
              isActive={index === currentIndex}
            />
          ))}
        </div>
      </div>

      {/* Professional Footer */}
      <div className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 py-8 mt-8">
        <div className="max-w-md mx-auto px-4 text-center">
          <div className="flex items-center justify-center space-x-1 mb-2">
            <Award className="w-4 h-4 text-ghana-gold" />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Empowering Ghanaian Commerce
            </span>
          </div>
          <p className="text-xs text-gray-500">
            © 2024 Empawa. Building financial futures through social commerce.
          </p>
        </div>
      </div>
    </div>
  );
}