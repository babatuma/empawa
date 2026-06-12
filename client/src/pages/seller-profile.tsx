import { useState } from "react";
import { useParams, Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  ArrowLeft, 
  Star, 
  MapPin, 
  Phone, 
  MessageCircle, 
  Heart, 
  Store, 
  Clock, 
  Shield,
  Users,
  Package,
  TrendingUp,
  Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

const formatCurrency = (amount: number) => `GH₵${amount.toFixed(2)}`;

interface Product {
  id: string;
  name: string;
  price: number;
  image?: string;
  inStock: boolean;
}

interface SellerProfile {
  id: number;
  name: string;
  handle: string;
  location: string;
  rating: number;
  reviewCount: number;
  avatar?: string;
  isVerified: boolean;
  trustScore: number;
  joinedDate: string;
  responseTime: string;
  isFollowed: boolean;
  followerCount: number;
  totalSales: number;
  bio: string;
  specialties: string[];
  phoneNumber: string;
}

export default function SellerProfile() {
  const { handle } = useParams();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('products');

  // Demo seller data
  const demoSeller: SellerProfile = {
    id: 1,
    name: 'Kwame Store',
    handle: handle || 'kwame-store',
    location: 'Kaneshie Market, Accra',
    rating: 4.8,
    reviewCount: 142,
    isVerified: true,
    trustScore: 85,
    joinedDate: '2023-05-15',
    responseTime: '< 5 mins',
    isFollowed: false,
    followerCount: 234,
    totalSales: 1250,
    bio: 'Family-owned business selling fresh produce and local foods since 2019. We pride ourselves on quality and fair prices.',
    specialties: ['Gari', 'Rice', 'Plantain', 'Tomato'],
    phoneNumber: '+233 24 123 4567'
  };

  const demoProducts: Product[] = [
    { id: '1', name: 'Gari (1kg)', price: 6.45, inStock: true },
    { id: '2', name: 'Rice - Local (1kg)', price: 8.50, inStock: true },
    { id: '3', name: 'Plantain (bunch)', price: 12.00, inStock: false },
    { id: '4', name: 'Tomato (1kg)', price: 4.20, inStock: true }
  ];

  const { data: seller = demoSeller } = useQuery({
    queryKey: ['/api/sellers', handle],
    queryFn: () => Promise.resolve(demoSeller),
  });

  const { data: products = demoProducts } = useQuery({
    queryKey: ['/api/sellers', handle, 'products'],
    queryFn: () => Promise.resolve(demoProducts),
  });

  // Fetch real ratings for this seller
  const { data: ratingsData } = useQuery({
    queryKey: ['/api/ratings/user', seller.id],
    enabled: !!seller.id,
  });

  // Calculate average rating from real data
  const ratingsArray = (ratingsData as any)?.ratings || [];
  const averageRating = ratingsArray.length > 0 
    ? ratingsArray.reduce((sum: number, rating: any) => sum + rating.score, 0) / ratingsArray.length
    : seller.rating; // fallback to demo rating
  
  const reviewCount = ratingsArray.length || seller.reviewCount;

  const followMutation = useMutation({
    mutationFn: (action: 'follow' | 'unfollow') => 
      apiRequest(`/api/sellers/${seller.id}/${action}`, 'POST'),
    onSuccess: (data, action) => {
      toast({
        title: action === 'follow' ? 'Following!' : 'Unfollowed',
        description: action === 'follow' 
          ? `You're now following ${seller.name}` 
          : `You unfollowed ${seller.name}`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/sellers', handle] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleFollow = () => {
    followMutation.mutate(seller.isFollowed ? 'unfollow' : 'follow');
  };

  const handleMessage = () => {
    window.location.href = `/messages/new?seller=${seller.id}`;
  };

  const handleCall = () => {
    window.open(`tel:${seller.phoneNumber}`, '_self');
  };

  const getTrustScoreBadge = (score: number) => {
    if (score >= 80) return { color: 'bg-green-500', text: 'text-white', label: 'Excellent' };
    if (score >= 60) return { color: 'bg-blue-500', text: 'text-white', label: 'Good' };
    if (score >= 40) return { color: 'bg-yellow-500', text: 'text-black', label: 'Fair' };
    return { color: 'bg-red-500', text: 'text-white', label: 'Poor' };
  };

  // Sample Reviews Data
  const getSampleReviews = () => [
    {
      buyerName: "Akosua M.",
      rating: 5,
      comment: "Excellent quality tomatoes! Fresh and exactly as shown in photos. Quick pickup too.",
      date: "2 days ago",
      photos: ["📸"]
    },
    {
      buyerName: "Kwame O.",
      rating: 4,
      comment: "Good prices and fair quantities. Seller was very helpful and responsive.",
      date: "1 week ago",
      photos: []
    },
    {
      buyerName: "Ama T.",
      rating: 5,
      comment: "Best plantain in the area! Always fresh and well-priced. Highly recommend 👍",
      date: "2 weeks ago",
      photos: ["📸", "📸"]
    }
  ];

  // Uber-style Seller Level Badges
  const getSellerLevelBadge = (totalSales: number, avgRating: number) => {
    if (totalSales >= 500 && avgRating >= 4.9) {
      return (
        <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-bold">
          💎 Diamond Vendor
        </Badge>
      );
    } else if (totalSales >= 200 && avgRating >= 4.8) {
      return (
        <Badge className="bg-gradient-to-r from-yellow-400 to-yellow-600 text-black text-xs font-bold">
          🥇 Gold Trader  
        </Badge>
      );
    } else if (totalSales >= 50 && avgRating >= 4.5) {
      return (
        <Badge className="bg-gradient-to-r from-gray-300 to-gray-500 text-black text-xs font-bold">
          🥈 Silver Merchant
        </Badge>
      );
    } else {
      return (
        <Badge className="bg-gradient-to-r from-orange-400 to-orange-600 text-white text-xs font-bold">
          🥉 Bronze Seller
        </Badge>
      );
    }
  };

  const trustBadge = getTrustScoreBadge(seller.trustScore);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 pb-24">
      <div className="max-w-md mx-auto">
        
        {/* Uber-style Header - Consistent with Shop & Cart */}
        <Card className="bg-gradient-to-r from-green-500 to-blue-500 text-white border-0 rounded-none md:rounded-b-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <Link href="/shop">
                <Button variant="ghost" size="sm" className="text-white hover:bg-white/20">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <h1 className="text-xl font-bold">{seller.name}</h1>
              <div className="w-9"></div>
            </div>
            
            <div className="text-center">
              <Avatar className="w-20 h-20 mx-auto mb-3 border-4 border-white/20">
                <AvatarFallback className="bg-white/20 text-white font-bold text-2xl">
                  {seller.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex items-center justify-center space-x-2 text-green-100 text-sm mb-3">
                <MapPin className="w-4 h-4" />
                <span>{seller.location}</span>
                {seller.isVerified && <Shield className="w-4 h-4" />}
              </div>
              
              <div className="flex items-center justify-center space-x-4 text-white">
                {/* 5-Star Rating Display */}
                <div className="flex items-center space-x-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${
                        star <= Math.floor(averageRating)
                          ? 'text-yellow-300 fill-current'
                          : star <= averageRating
                          ? 'text-yellow-300 fill-current opacity-50'
                          : 'text-gray-400'
                      }`}
                    />
                  ))}
                  <span className="font-bold ml-2">{averageRating.toFixed(1)}</span>
                  <span className="text-sm opacity-80">({reviewCount} reviews)</span>
                </div>
                
                <div className="text-sm opacity-80">•</div>
                
                {/* Trust Score + Seller Level Badge */}
                <div className="flex items-center space-x-2">
                  <Badge className={`${trustBadge.color} ${trustBadge.text} text-xs`}>
                    {seller.trustScore} Trust
                  </Badge>
                  {getSellerLevelBadge(seller.totalSales, averageRating)}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="p-4 space-y-4">
          {/* Quick Stats Card */}
          <Card className="overflow-hidden">
            <CardContent className="p-4">
              {/* Quick Stats Row */}
              <div className="grid grid-cols-3 gap-4 mb-4 text-center">
                <div>
                  <div className="font-bold text-2xl text-green-600">{seller.followerCount}</div>
                  <div className="text-xs text-muted-foreground">Followers</div>
                </div>
                <div>
                  <div className="font-bold text-2xl text-blue-600">{seller.totalSales}</div>
                  <div className="text-xs text-muted-foreground">Sales</div>
                </div>
                <div>
                  <div className="font-bold text-2xl text-purple-600">{seller.responseTime}</div>
                  <div className="text-xs text-muted-foreground">Response</div>
                </div>
              </div>

              {/* CTA Buttons - More Prominent */}
              <div className="grid grid-cols-3 gap-2">
                <Button 
                  onClick={handleFollow}
                  disabled={followMutation.isPending}
                  variant={seller.isFollowed ? "outline" : "default"}
                  className={seller.isFollowed ? "" : "bg-green-500 hover:bg-green-600"}
                  data-testid="follow-seller-button"
                >
                  <Heart className={`w-4 h-4 mr-1 ${seller.isFollowed ? 'fill-current text-red-500' : ''}`} />
                  {seller.isFollowed ? 'Following' : 'Follow'}
                </Button>
                
                <Button onClick={handleMessage} variant="outline" data-testid="message-seller-button">
                  <MessageCircle className="w-4 h-4 mr-1" />
                  Chat
                </Button>
                
                <Button onClick={handleCall} variant="outline" data-testid="call-seller-button">
                  <Phone className="w-4 h-4 mr-1" />
                  Call
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Tabs */}
          <Tabs defaultValue="products" className="space-y-4">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="products">Products</TabsTrigger>
              <TabsTrigger value="reviews">Reviews</TabsTrigger>
              <TabsTrigger value="about">About</TabsTrigger>
            </TabsList>

            <TabsContent value="products" className="space-y-3">
              {/* Visual Product Grid */}
              <div className="grid grid-cols-2 gap-3">
                {products.map((product) => (
                  <Card key={product.id} className="overflow-hidden">
                    <div className="relative h-24 bg-gradient-to-br from-green-100 to-blue-100 flex items-center justify-center">
                      <div className="text-2xl">
                        {product.name.toLowerCase().includes('rice') && '🍚'}
                        {product.name.toLowerCase().includes('gari') && '🥛'}
                        {product.name.toLowerCase().includes('plantain') && '🍌'}
                        {product.name.toLowerCase().includes('tomato') && '🍅'}
                        {!['rice', 'gari', 'plantain', 'tomato'].some(item => product.name.toLowerCase().includes(item)) && '🛒'}
                      </div>
                      
                      {/* Price Tag */}
                      <div className="absolute bottom-1 left-1 bg-white/95 rounded-full px-2 py-1">
                        <span className="font-bold text-green-600 text-sm">
                          {formatCurrency(product.price)}
                        </span>
                      </div>
                      
                      {/* Stock Badge */}
                      <div className="absolute top-1 right-1">
                        <Badge variant={product.inStock ? "default" : "secondary"} className="text-xs">
                          {product.inStock ? '✓' : '✗'}
                        </Badge>
                      </div>
                    </div>
                    
                    <CardContent className="p-3">
                      <h4 className="font-semibold text-sm mb-1 truncate">{product.name}</h4>
                      {product.inStock ? (
                        <Button size="sm" className="w-full bg-green-500 hover:bg-green-600 h-8" data-testid={`order-product-${product.id}`}>
                          <Zap className="w-3 h-3 mr-1" />
                          Add to Cart
                        </Button>
                      ) : (
                        <Button size="sm" className="w-full h-8" variant="outline" disabled>
                          Out of Stock
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            {/* Reviews Tab */}
            <TabsContent value="reviews" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Star className="w-5 h-5 mr-2 text-yellow-500" />
                      Reviews ({reviewCount})
                    </div>
                    <Button size="sm" className="bg-green-500 hover:bg-green-600">
                      Write Review
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Real Reviews from Database */}
                  {ratingsArray?.map((rating: any) => (
                    <div key={rating.id} className="border-b pb-4 last:border-b-0">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center space-x-3">
                          <Avatar className="w-8 h-8">
                            <AvatarFallback className="bg-blue-500 text-white text-sm">
                              {rating.raterName?.split(' ').map((n: string) => n[0]).join('') || 'B'}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium text-sm">{rating.raterName || 'Anonymous Buyer'}</div>
                            <div className="flex items-center space-x-2">
                              <div className="flex">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <Star
                                    key={star}
                                    className={`w-3 h-3 ${
                                      star <= rating.score
                                        ? 'text-yellow-400 fill-current'
                                        : 'text-gray-300'
                                    }`}
                                  />
                                ))}
                              </div>
                              <span className="text-xs text-muted-foreground">
                                {new Date(rating.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                      {rating.comment && (
                        <p className="text-sm text-muted-foreground ml-11">{rating.comment}</p>
                      )}
                    </div>
                  )) || getSampleReviews().map((review, index) => (
                    <div key={index} className="border-b pb-4 last:border-b-0">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center space-x-3">
                          <Avatar className="w-8 h-8">
                            <AvatarFallback className="bg-blue-500 text-white text-sm">
                              {review.buyerName.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium text-sm">{review.buyerName}</div>
                            <div className="flex items-center space-x-2">
                              <div className="flex">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <Star
                                    key={star}
                                    className={`w-3 h-3 ${
                                      star <= review.rating
                                        ? 'text-yellow-400 fill-current'
                                        : 'text-gray-300'
                                    }`}
                                  />
                                ))}
                              </div>
                              <span className="text-xs text-muted-foreground">{review.date}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground ml-11">{review.comment}</p>
                    </div>
                  ))}
                  
                  {reviewCount === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <Star className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                      <p>No reviews yet. Be the first to review!</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="about" className="space-y-3">
              <Card>
                <CardContent className="p-4 space-y-3">
                  <div>
                    <h4 className="font-semibold mb-2">Specialties</h4>
                    <div className="flex flex-wrap gap-2">
                      {seller.specialties.map((specialty, index) => (
                        <Badge key={index} variant="outline">{specialty}</Badge>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold mb-1">Member Since</h4>
                    <p className="text-sm text-muted-foreground">
                      {new Date(seller.joinedDate).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'long' 
                      })}
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold mb-1">Contact</h4>
                    <p className="text-sm text-muted-foreground">{seller.phoneNumber}</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}