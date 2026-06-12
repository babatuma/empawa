import { useParams, useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Star, MapPin, Calendar, Shield, Award, Heart, MessageCircle, Phone, Users, TrendingUp, Verified } from 'lucide-react';
import { isFeatureEnabled } from '@/lib/feature-flags';
import { useConversionGate } from '@/hooks/use-conversion-gate';
import { OTPModal } from '@/components/otp-modal';
import { useToast } from '@/hooks/use-toast';
import { triggerConfetti, checkFirstTimeAction } from '@/lib/confetti';
import { analytics } from '@/lib/analytics';

interface SellerStand {
  handle: string;
  displayName: string;
  description: string;
  profileImageUrl: string | null;
  coverImageUrl: string | null;
  city: string;
  verified: boolean;
  joinDate: string;
  ratingAvg: string;
  followersCount: number;
  totalSales: number;
  responseTime: string;
  trustBadges: {
    verified: boolean;
    rapidShipper: boolean;
    qualityGuarantee: boolean;
    communityFavorite: boolean;
  };
  products: Array<{
    id: number;
    name: string;
    price: number;
    imageUrl: string;
    inStock: boolean;
    category: string;
  }>;
  reviews: Array<{
    id: number;
    buyerName: string;
    rating: number;
    comment: string;
    createdAt: string;
    productName: string;
  }>;
  stats: {
    totalOrders: number;
    repeatCustomers: number;
    avgRating: number;
    onTimeDelivery: number;
  };
}

export default function SellerStandPage() {
  const { handle } = useParams<{ handle: string }>();
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  
  const { data: stand, isLoading, error } = useQuery<SellerStand>({
    queryKey: ['/api/seller-stands', handle],
    enabled: !!handle,
  });

  const {
    executeWithGate,
    otpModalOpen,
    currentAction,
    userPhone,
    handleOTPSuccess,
    handleOTPClose,
    isConversionEnforcementEnabled
  } = useConversionGate();

  const isStandPolishEnabled = isFeatureEnabled('FF_STAND_POLISH');

  // Track seller stand view analytics event
  useEffect(() => {
    if (stand && handle) {
      analytics.logStandView(handle);
    }
  }, [stand, handle]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="animate-pulse">
          <div className="h-48 bg-gray-200 dark:bg-gray-800"></div>
          <div className="max-w-4xl mx-auto px-4 py-6">
            <div className="h-8 bg-gray-200 dark:bg-gray-800 rounded mb-4"></div>
            <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded mb-2"></div>
            <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-3/4"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !stand) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-semibold mb-2">Seller Not Found</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              The seller "{handle}" could not be found.
            </p>
            <Button onClick={() => setLocation('/price-check')}>
              Back to Price Check
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const trustBadgesList = [
    { key: 'verified', label: 'Verified Seller', icon: Shield, enabled: stand.trustBadges.verified },
    { key: 'rapidShipper', label: 'Rapid Shipper', icon: TrendingUp, enabled: stand.trustBadges.rapidShipper },
    { key: 'qualityGuarantee', label: 'Quality Guarantee', icon: Award, enabled: stand.trustBadges.qualityGuarantee },
    { key: 'communityFavorite', label: 'Community Favorite', icon: Heart, enabled: stand.trustBadges.communityFavorite }
  ].filter(badge => badge.enabled);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero Section */}
      <div 
        className="relative h-48 md:h-64 bg-gradient-to-r from-blue-600 to-purple-600"
        style={{
          backgroundImage: stand.coverImageUrl ? `url(${stand.coverImageUrl})` : undefined,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-black bg-opacity-40"></div>
        <div className="absolute bottom-0 left-0 right-0 p-6">
          <div className="max-w-4xl mx-auto flex items-end gap-4">
            <Avatar className="h-20 w-20 border-4 border-white">
              <AvatarImage src={stand.profileImageUrl || undefined} />
              <AvatarFallback className="text-lg">
                {stand.displayName.split(' ').map(n => n[0]).join('').toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 text-white">
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-2xl md:text-3xl font-bold">{stand.displayName}</h1>
                {stand.verified && <Verified className="h-6 w-6 text-blue-400" />}
                {/* Ambassador Partnership Badge */}
                <div className="flex items-center gap-1 bg-purple-600/20 backdrop-blur-sm border border-purple-300/30 px-2 py-1 rounded-full">
                  <div className="w-4 h-4 bg-purple-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs font-bold">J</span>
                  </div>
                  <span className="text-xs font-medium text-purple-100">Ambassador Verified</span>
                </div>
              </div>
              <p className="text-blue-100 mb-2">@{stand.handle}</p>
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  {stand.city}
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  Joined {new Date(stand.joinDate).toLocaleDateString()}
                </div>
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  {stand.ratingAvg} rating
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="products" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="products">Products</TabsTrigger>
                <TabsTrigger value="reviews">Reviews</TabsTrigger>
                <TabsTrigger value="about">About</TabsTrigger>
              </TabsList>

              <TabsContent value="products" className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold">Product Catalog</h3>
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {stand.products.length} products
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {stand.products.map((product) => (
                    <Card key={product.id} className="overflow-hidden hover:shadow-md transition-shadow">
                      <div className="aspect-square bg-gray-100 dark:bg-gray-800 relative">
                        {product.imageUrl ? (
                          <img 
                            src={product.imageUrl} 
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400">
                            No Image
                          </div>
                        )}
                        {!product.inStock && (
                          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                            <Badge variant="secondary">Out of Stock</Badge>
                          </div>
                        )}
                      </div>
                      <CardContent className="p-4">
                        <h4 className="font-medium mb-1">{product.name}</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{product.category}</p>
                        <div className="flex justify-between items-center">
                          <span className="font-semibold text-lg">GH₵{product.price.toFixed(2)}</span>
                          <Button 
                            size="sm" 
                            disabled={!product.inStock}
                            onClick={() => product.inStock && executeWithGate('contact_seller', async () => {
                              toast({
                                title: "Product Inquiry",
                                description: `Contacting seller about ${product.name}`,
                              });
                            })}
                          >
                            {product.inStock ? 'Contact Seller' : 'Out of Stock'}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="reviews" className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold">Customer Reviews</h3>
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {stand.reviews.length} reviews
                  </span>
                </div>
                <div className="space-y-4">
                  {stand.reviews.map((review) => (
                    <Card key={review.id}>
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <p className="font-medium">{review.buyerName}</p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">{review.productName}</p>
                          </div>
                          <div className="flex items-center gap-1">
                            {[...Array(5)].map((_, i) => (
                              <Star 
                                key={i} 
                                className={`h-4 w-4 ${i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} 
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-sm mb-2">{review.comment}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="about" className="space-y-4">
                <Card>
                  <CardContent className="p-6">
                    <h3 className="text-lg font-semibold mb-3">About {stand.displayName}</h3>
                    <p className="text-gray-700 dark:text-gray-300 mb-4">{stand.description}</p>
                    
                    {isStandPolishEnabled && trustBadgesList.length > 0 && (
                      <div className="border-t pt-4">
                        <h4 className="font-medium mb-3">Trust Badges</h4>
                        <div className="grid grid-cols-2 gap-3">
                          {trustBadgesList.map((badge) => {
                            const IconComponent = badge.icon;
                            return (
                              <div key={badge.key} className="flex items-center gap-2 p-2 bg-green-50 dark:bg-green-900/20 rounded-lg">
                                <IconComponent className="h-4 w-4 text-green-600" />
                                <span className="text-sm font-medium text-green-700 dark:text-green-400">
                                  {badge.label}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Quick Actions */}
            <Card>
              <CardContent className="p-4">
                <h4 className="font-semibold mb-3">Contact Seller</h4>
                <div className="space-y-2">
                  <Button 
                    className="w-full" 
                    data-testid="button-message-seller"
                    onClick={() => executeWithGate('contact_seller', async () => {
                      try {
                        // Create or find existing conversation with seller
                        const response = await apiRequest('/api/conversations', 'POST', {
                          participantId: stand?.id,
                          productId: null,
                          initialMessage: `Hi! I'm interested in your products.`
                        });
                        
                        if (response.success) {
                          // Check if first time messaging a seller
                          const isFirstMessage = checkFirstTimeAction('message_seller', user?.id);
                          
                          if (isFirstMessage) {
                            triggerConfetti('milestone');
                            toast({
                              title: "🚀 First Contact Made!",
                              description: `You earned 10 coins for your first seller message! Chat with ${stand?.displayName} started.`,
                              duration: 5000,
                            });
                          }
                          
                          // Navigate to the conversation
                          navigate(`/messages/${response.conversationId}`);
                        }
                      } catch (error) {
                        console.error('Error starting conversation:', error);
                        toast({
                          title: "Connection Error",
                          description: "Unable to start conversation. Please try again.",
                          variant: "destructive"
                        });
                      }
                    })}
                  >
                    <MessageCircle className="h-4 w-4 mr-2" />
                    Send Message
                  </Button>
                  <Button variant="outline" className="w-full" data-testid="button-call-seller">
                    <Phone className="h-4 w-4 mr-2" />
                    Call Seller
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full" 
                    data-testid="button-follow-seller"
                    onClick={() => executeWithGate('follow_seller', async () => {
                      // Check if first time following
                      const isFirstFollow = checkFirstTimeAction('follow_seller', user?.id);
                      
                      if (isFirstFollow) {
                        triggerConfetti('achievement');
                        toast({
                          title: "🎉 First Follow Achievement!",
                          description: `You earned 5 coins for following ${stand?.displayName}!`,
                          duration: 4000,
                        });
                      } else {
                        toast({
                          title: "✅ Following!",
                          description: `You are now following ${stand?.displayName}`,
                          duration: 3000,
                        });
                      }
                    })}
                  >
                    <Heart className="h-4 w-4 mr-2" />
                    Follow Store
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Seller Stats */}
            <Card>
              <CardContent className="p-4">
                <h4 className="font-semibold mb-3">Seller Statistics</h4>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Total Orders</span>
                    <span className="font-medium">{stand.stats.totalOrders}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Followers</span>
                    <span className="font-medium">{stand.followersCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Avg Rating</span>
                    <span className="font-medium">{stand.stats.avgRating}/5</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Response Time</span>
                    <span className="font-medium">{stand.responseTime}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">On-time Delivery</span>
                    <span className="font-medium">{stand.stats.onTimeDelivery}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardContent className="p-4">
                <h4 className="font-semibold mb-3">Recent Activity</h4>
                <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                  <p>• Added 3 new products this week</p>
                  <p>• Received 5-star review 2 days ago</p>
                  <p>• Last active: Today</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* OTP Modal for Conversion Enforcement */}
      {isConversionEnforcementEnabled && (
        <OTPModal
          isOpen={otpModalOpen}
          onClose={handleOTPClose}
          phone={userPhone}
          action={currentAction?.description || ''}
          onSuccess={handleOTPSuccess}
          title="Verify to Continue"
          description={`We need to verify your phone number to continue with ${currentAction?.description || 'this action'}. This helps keep our marketplace secure.`}
        />
      )}
    </div>
  );
}