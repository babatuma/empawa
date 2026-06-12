import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { 
  Users, 
  Heart,
  MessageCircle,
  Share2,
  ArrowLeft,
  Star,
  MapPin,
  Clock,
  TrendingUp,
  CheckCircle,
  Camera,
  Plus
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';

interface CommunityPost {
  id: string;
  user: {
    name: string;
    avatar: string;
    level: number;
    verified: boolean;
  };
  type: 'deal' | 'savings' | 'achievement';
  title: string;
  content: string;
  product: string;
  savings: number;
  location: string;
  timeAgo: string;
  likes: number;
  comments: number;
  isLiked: boolean;
  dealDetails?: {
    vendor: string;
    originalPrice: number;
    paidPrice: number;
    imageUrl?: string;
  };
}

export default function SocialFlow() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [selectedPost, setSelectedPost] = useState<CommunityPost | null>(null);

  // Sample community posts
  const communityPosts: CommunityPost[] = [
    {
      id: '1',
      user: {
        name: 'Ama Osei',
        avatar: '/api/placeholder/40/40',
        level: 8,
        verified: true
      },
      type: 'deal',
      title: 'Amazing plantain deal!',
      content: 'Just saved ₵12 on plantain at Kaneshie Market! Fresh bunches from Maame Serwaa\'s stall.',
      product: 'Plantain (bunch)',
      savings: 12,
      location: 'Kaneshie Market',
      timeAgo: '15 min ago',
      likes: 24,
      comments: 8,
      isLiked: false,
      dealDetails: {
        vendor: 'Maame Serwaa\'s Stall',
        originalPrice: 18,
        paidPrice: 6,
        imageUrl: '/api/placeholder/200/150'
      }
    },
    {
      id: '2',
      user: {
        name: 'Kwame Asante',
        avatar: '/api/placeholder/40/40',
        level: 12,
        verified: true
      },
      type: 'savings',
      title: 'Weekly savings milestone!',
      content: 'Hit ₵50 saved this week using Empawa! Rice prices dropped just as predicted 📈',
      product: 'Rice (5kg)',
      savings: 15,
      location: 'Makola Market',
      timeAgo: '1 hour ago',
      likes: 42,
      comments: 15,
      isLiked: true
    },
    {
      id: '3',
      user: {
        name: 'Fatima Ibrahim',
        avatar: '/api/placeholder/40/40',
        level: 5,
        verified: false
      },
      type: 'achievement',
      title: 'First big savings!',
      content: 'Thanks to timing alerts, I saved ₵8 on tomatoes! Waited 2 days as suggested 🍅',
      product: 'Tomatoes (3kg)',
      savings: 8,
      location: 'Central Market',
      timeAgo: '3 hours ago',
      likes: 18,
      comments: 6,
      isLiked: false,
      dealDetails: {
        vendor: 'Fresh Vegetables Corner',
        originalPrice: 16,
        paidPrice: 8
      }
    },
    {
      id: '4',
      user: {
        name: 'Akosua Mensah',
        avatar: '/api/placeholder/40/40',
        level: 15,
        verified: true
      },
      type: 'deal',
      title: 'Gari bulk deal alert!',
      content: 'Found bulk gari at amazing prices! Sharing the vendor details for the community 🙏',
      product: 'Gari (10kg)',
      savings: 25,
      location: 'Kejetia Market',
      timeAgo: '6 hours ago',
      likes: 67,
      comments: 23,
      isLiked: false,
      dealDetails: {
        vendor: 'Auntie Grace Provisions',
        originalPrice: 60,
        paidPrice: 35
      }
    }
  ];

  const getPostIcon = (type: string) => {
    switch (type) {
      case 'deal':
        return '🛍️';
      case 'savings':
        return '💰';
      case 'achievement':
        return '🏆';
      default:
        return '📢';
    }
  };

  const likePost = (postId: string) => {
    toast({
      title: "❤️ Liked!",
      description: "You liked this community win"
    });
  };

  const tryDeal = (post: CommunityPost) => {
    toast({
      title: "🗺️ Navigating to deal",
      description: `Heading to ${post.location} for ${post.product}`
    });
    setLocation('/at-market');
  };

  const shareWin = () => {
    toast({
      title: "📤 Win shared",
      description: "Your savings story inspired the community!"
    });
  };

  const addComment = (postId: string) => {
    toast({
      title: "💬 Comment added",
      description: "Thanks for engaging with the community!"
    });
  };

  const sharePost = (post: CommunityPost) => {
    toast({
      title: "📤 Post shared",
      description: `Shared ${post.user.name}'s ${post.product} deal`
    });
  };

  const openPostDetails = (post: CommunityPost) => {
    setSelectedPost(post);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-md mx-auto bg-white">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-pink-500 to-purple-600 text-white p-4">
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-white hover:bg-white/20 p-2"
              onClick={() => selectedPost ? setSelectedPost(null) : setLocation('/instant-buyer-home')}
              data-testid="back-button"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex-1">
              <h1 className="text-xl font-bold flex items-center gap-2">
                <Users className="w-5 h-5" />
                {selectedPost ? 'Deal Details' : 'Community Feed'}
              </h1>
              <p className="text-pink-100 text-sm">
                {selectedPost ? selectedPost.user.name : 'See what others saved'}
              </p>
            </div>
            {!selectedPost && (
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-white hover:bg-white/20 p-2"
                onClick={shareWin}
                data-testid="share-win"
              >
                <Plus className="w-5 h-5" />
              </Button>
            )}
          </div>
        </div>

        {!selectedPost ? (
          /* COMMUNITY FEED VIEW */
          <div className="space-y-4 p-4">
            
            {/* Share Your Win Prompt */}
            <Card className="border-2 border-dashed border-pink-300 bg-pink-50">
              <CardContent className="p-4 text-center">
                <Camera className="w-8 h-8 mx-auto text-pink-500 mb-2" />
                <h3 className="font-semibold text-pink-800 mb-1">Share Your Win!</h3>
                <p className="text-sm text-pink-600 mb-3">
                  Inspire others with your smart shopping success
                </p>
                <Button 
                  size="sm" 
                  className="bg-pink-500 hover:bg-pink-600"
                  onClick={shareWin}
                  data-testid="share-your-win"
                >
                  + Share Deal
                </Button>
              </CardContent>
            </Card>

            {/* Community Posts */}
            {communityPosts.map((post) => (
              <Card 
                key={post.id} 
                className="border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => openPostDetails(post)}
                data-testid={`post-${post.id}`}
              >
                <CardHeader className="p-4 pb-3">
                  <div className="flex items-center gap-3">
                    <Avatar className="w-10 h-10">
                      <AvatarImage src={post.user.avatar} />
                      <AvatarFallback>{post.user.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-sm">{post.user.name}</h4>
                        {post.user.verified && (
                          <CheckCircle className="w-4 h-4 text-blue-500" />
                        )}
                        <Badge variant="secondary" className="text-xs">
                          Level {post.user.level}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-500">{post.timeAgo}</p>
                    </div>
                    <div className="text-2xl">{getPostIcon(post.type)}</div>
                  </div>
                </CardHeader>
                
                <CardContent className="p-4 pt-0">
                  <h3 className="font-semibold mb-2">{post.title}</h3>
                  <p className="text-gray-700 text-sm mb-3">{post.content}</p>
                  
                  {/* Deal Highlight */}
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-green-600" />
                        <span className="font-semibold text-green-800">
                          Saved ₵{post.savings}
                        </span>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">{post.product}</p>
                        <div className="flex items-center gap-1 text-xs text-gray-600">
                          <MapPin className="w-3 h-3" />
                          {post.location}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Engagement Actions */}
                  <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                    <div className="flex items-center gap-4">
                      <button 
                        className={`flex items-center gap-1 text-sm ${post.isLiked ? 'text-red-500' : 'text-gray-500'} hover:text-red-500`}
                        onClick={(e) => {
                          e.stopPropagation();
                          likePost(post.id);
                        }}
                        data-testid={`like-${post.id}`}
                      >
                        <Heart className={`w-4 h-4 ${post.isLiked ? 'fill-current' : ''}`} />
                        {post.likes}
                      </button>
                      
                      <button 
                        className="flex items-center gap-1 text-sm text-gray-500 hover:text-blue-500"
                        onClick={(e) => {
                          e.stopPropagation();
                          addComment(post.id);
                        }}
                        data-testid={`comment-${post.id}`}
                      >
                        <MessageCircle className="w-4 h-4" />
                        {post.comments}
                      </button>

                      <button 
                        className="flex items-center gap-1 text-sm text-gray-500 hover:text-green-500"
                        onClick={(e) => {
                          e.stopPropagation();
                          sharePost(post);
                        }}
                        data-testid={`share-${post.id}`}
                      >
                        <Share2 className="w-4 h-4" />
                        Share
                      </button>
                    </div>
                    
                    <Button 
                      size="sm" 
                      variant="outline"
                      className="text-xs"
                      onClick={(e) => {
                        e.stopPropagation();
                        tryDeal(post);
                      }}
                      data-testid={`try-deal-${post.id}`}
                    >
                      Try Deal
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}

            {/* Load More */}
            <div className="text-center py-4">
              <Button variant="outline" className="w-full">
                Load More Stories
              </Button>
            </div>
          </div>
        ) : (
          /* POST DETAILS VIEW */
          <div className="p-4 space-y-6">
            
            {/* User Info */}
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3 mb-4">
                  <Avatar className="w-12 h-12">
                    <AvatarImage src={selectedPost.user.avatar} />
                    <AvatarFallback>{selectedPost.user.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{selectedPost.user.name}</h3>
                      {selectedPost.user.verified && (
                        <CheckCircle className="w-4 h-4 text-blue-500" />
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-xs">
                        Level {selectedPost.user.level}
                      </Badge>
                      <span className="text-xs text-gray-500">{selectedPost.timeAgo}</span>
                    </div>
                  </div>
                </div>
                
                <h2 className="text-xl font-bold mb-2">{selectedPost.title}</h2>
                <p className="text-gray-700 mb-4">{selectedPost.content}</p>
              </CardContent>
            </Card>

            {/* Deal Details */}
            {selectedPost.dealDetails && (
              <Card className="border-2 border-green-200 bg-green-50">
                <CardContent className="p-4">
                  <h3 className="font-semibold text-green-800 mb-3 flex items-center gap-2">
                    <Star className="w-5 h-5" />
                    Deal Details
                  </h3>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-green-700">Product:</span>
                      <span className="font-semibold">{selectedPost.product}</span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span className="text-green-700">Vendor:</span>
                      <span className="font-semibold">{selectedPost.dealDetails.vendor}</span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span className="text-green-700">Location:</span>
                      <span className="font-semibold">{selectedPost.location}</span>
                    </div>
                    
                    <div className="bg-white rounded-lg p-3 border border-green-200">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-green-700">Original Price:</span>
                        <span className="text-gray-500 line-through">₵{selectedPost.dealDetails.originalPrice}</span>
                      </div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-green-700">Paid Price:</span>
                        <span className="font-bold text-green-600">₵{selectedPost.dealDetails.paidPrice}</span>
                      </div>
                      <div className="border-t border-green-200 pt-2">
                        <div className="flex justify-between items-center">
                          <span className="text-green-700 font-semibold">Total Savings:</span>
                          <span className="font-bold text-green-600 text-lg">₵{selectedPost.savings}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Action Buttons */}
            <div className="space-y-3">
              <Button 
                className="w-full h-16 text-xl bg-blue-500 hover:bg-blue-600 font-semibold"
                onClick={() => tryDeal(selectedPost)}
                data-testid="try-same-deal"
              >
                <MapPin className="w-6 h-6 mr-3" />
                Try Same Deal
              </Button>
              
              <div className="grid grid-cols-2 gap-3">
                <Button 
                  variant="outline" 
                  className="h-12 border-2"
                  onClick={() => likePost(selectedPost.id)}
                  data-testid="like-post"
                >
                  <Heart className="w-4 h-4 mr-2" />
                  Like ({selectedPost.likes})
                </Button>
                
                <Button 
                  variant="outline" 
                  className="h-12 border-2"
                  onClick={() => sharePost(selectedPost)}
                  data-testid="share-post"
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  Share
                </Button>
              </div>
            </div>

            {/* Community Tip */}
            <Card className="bg-purple-50 border-purple-200">
              <CardContent className="p-4 text-center">
                <Users className="w-5 h-5 mx-auto text-purple-500 mb-2" />
                <p className="text-sm font-medium text-purple-800">
                  💡 Community Power: Share your wins to help others save!
                </p>
                <p className="text-xs text-purple-600">
                  Users save 40% more when following community deals
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}