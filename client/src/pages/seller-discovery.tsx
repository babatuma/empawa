import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation, Link } from "wouter";
import { 
  ArrowLeft, 
  MapPin, 
  Star, 
  Phone, 
  MessageCircle, 
  Filter, 
  Search, 
  Store, 
  Clock, 
  Shield, 
  Zap,
  Navigation,
  Heart,
  Users
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

// Format currency helper
const formatCurrency = (amount: number) => `GH₵${amount.toFixed(2)}`;

interface Seller {
  id: number;
  name: string;
  handle: string;
  location: string;
  distance: number;
  rating: number;
  reviewCount: number;
  avatar?: string;
  productCount: number;
  averagePrice: number;
  responseTime: string;
  isVerified: boolean;
  specialties: string[];
  lastActive: string;
  phoneNumber?: string;
  trustScore?: number;
  isFollowed?: boolean;
}

// Trust Score Badge System - consistent with global design
const getTrustScoreBadge = (score: number = 75) => {
  if (score >= 80) return { 
    color: 'bg-green-500', 
    text: 'text-white', 
    label: 'Excellent', 
    icon: '🟢' 
  };
  if (score >= 60) return { 
    color: 'bg-yellow-500', 
    text: 'text-white', 
    label: 'Good', 
    icon: '🟡' 
  };
  return { 
    color: 'bg-red-500', 
    text: 'text-white', 
    label: 'Caution', 
    icon: '🔴' 
  };
};

export default function SellerDiscovery() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // CRITICAL SECURITY FEATURE FLAG: Use real API to enforce seller status filtering
  const FF_USE_REAL_SELLER_DATA = true;
  
  // Get URL params for product and city
  const urlParams = new URLSearchParams(window.location.search);
  const productSlug = urlParams.get('prod') || urlParams.get('product') || '';
  const city = urlParams.get('city') || 'Accra';
  
  const [searchQuery, setSearchQuery] = useState(productSlug);
  const [selectedLocation, setSelectedLocation] = useState(city);

  // Enhanced demo sellers with trust scores
  const demoSellers: Seller[] = [
    {
      id: 1,
      name: "Akosua Market",
      handle: "akosua-market",
      location: "Madina Market",
      distance: 0.8,
      rating: 4.8,
      reviewCount: 127,
      avatar: "/api/placeholder/80/80",
      productCount: 45,
      averagePrice: 6.50,
      responseTime: "< 1 hour",
      isVerified: true,
      specialties: ["Fresh Produce", "Bulk Orders"],
      lastActive: new Date().toISOString(),
      phoneNumber: "+233244123456",
      trustScore: 92
    },
    {
      id: 2,
      name: "Kwame's Store",
      handle: "kwame-store",
      location: "Kaneshie Market",
      distance: 2.3,
      rating: 4.6,
      reviewCount: 89,
      productCount: 32,
      averagePrice: 6.25,
      responseTime: "< 2 hours",
      isVerified: false,
      specialties: ["Household Items"],
      lastActive: new Date(Date.now() - 3600000).toISOString(),
      phoneNumber: "+233555987654",
      trustScore: 73
    },
    {
      id: 3,
      name: "Ama's Fresh Foods",
      handle: "ama-fresh",
      location: "Osu Market",
      distance: 1.5,
      rating: 4.9,
      reviewCount: 203,
      productCount: 67,
      averagePrice: 7.20,
      responseTime: "< 30 min",
      isVerified: true,
      specialties: ["Organic Produce", "Quick Delivery"],
      lastActive: new Date().toISOString(),
      phoneNumber: "+233276543210",
      trustScore: 96
    },
    {
      id: 4,
      name: "Peace Fashion",
      handle: "peace-fashion",
      location: "Makola Market",
      distance: 3.1,
      rating: 4.4,
      reviewCount: 156,
      productCount: 89,
      averagePrice: 25.80,
      responseTime: "< 3 hours",
      isVerified: true,
      specialties: ["Clothing", "Fabrics"],
      lastActive: new Date(Date.now() - 7200000).toISOString(),
      phoneNumber: "+233247890123",
      trustScore: 68,
      isFollowed: false
    }
  ];

  // CRITICAL SECURITY: Fetch real seller data from secured endpoint
  const { data: sellersResponse, isLoading, error } = useQuery({
    queryKey: ['/api/sellers', { city: selectedLocation, search: searchQuery }],
    queryFn: () => apiRequest(`/api/sellers?city=${encodeURIComponent(selectedLocation)}&search=${encodeURIComponent(searchQuery)}`),
    enabled: FF_USE_REAL_SELLER_DATA,
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
  });

  // Follow mutation
  const followMutation = useMutation({
    mutationFn: ({ sellerId, action }: { sellerId: number; action: 'follow' | 'unfollow' }) =>
      apiRequest(`/api/sellers/${sellerId}/${action}`, 'POST'),
    onSuccess: (data, { action, sellerId }) => {
      toast({
        title: action === 'follow' ? 'Following!' : 'Unfollowed',
        description: action === 'follow' 
          ? 'You\'ll get notifications for new products' 
          : 'You won\'t receive notifications anymore',
      });
      
      queryClient.invalidateQueries({ queryKey: ['/api/sellers'] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleFollow = (e: React.MouseEvent, seller: Seller) => {
    e.stopPropagation();
    followMutation.mutate({ 
      sellerId: seller.id, 
      action: seller.isFollowed ? 'unfollow' : 'follow' 
    });
  };

  // CRITICAL SECURITY: Use real sellers data with server-side filtering for suspended sellers
  let filteredSellers: Seller[] = [];
  
  if (FF_USE_REAL_SELLER_DATA) {
    // Real API data - already filtered by server for ACTIVE sellers only
    filteredSellers = sellersResponse?.sellers || [];
  } else {
    // Legacy demo data (only for development)
    filteredSellers = demoSellers
      .filter(seller => 
        !searchQuery || 
        seller.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        seller.specialties.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()))
      )
      .sort((a, b) => a.distance - b.distance);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 pb-24">
      <div className="max-w-md mx-auto">
        
        {/* Header - Like Uber's driver discovery */}
        <Card className="bg-gradient-to-r from-green-500 to-blue-500 text-white border-0 rounded-none md:rounded-b-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <Link href="/price-check-hub">
                <Button variant="ghost" size="sm" className="text-white hover:bg-white/20">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <h1 className="text-xl font-bold">Find Sellers</h1>
              <Button variant="ghost" size="sm" className="text-white hover:bg-white/20">
                <Filter className="w-5 h-5" />
              </Button>
            </div>
            
            <div className="text-center mb-4">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
                <Store className="w-8 h-8" />
                {isLoading && FF_USE_REAL_SELLER_DATA && (
                  <div className="absolute animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                )}
              </div>
              <p className="text-green-100 text-sm">
                {isLoading ? 'Finding sellers...' : `${filteredSellers.length} active sellers near you`}
                {FF_USE_REAL_SELLER_DATA && sellersResponse?.security?.activeOnly && (
                  <span className="block text-xs text-green-200">✅ Security verified</span>
                )}
              </p>
            </div>
            
            {/* Enhanced Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Search for sellers, products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-white/20 border-white/30 text-white placeholder:text-white/70 focus:bg-white/30"
                data-testid="search-sellers"
              />
            </div>
            
            {/* Location Display */}
            <div className="flex items-center justify-center mt-3 space-x-2">
              <MapPin className="w-4 h-4 text-green-200" />
              <span className="text-green-200 text-sm">{selectedLocation}</span>
            </div>
          </CardContent>
        </Card>

        <div className="p-4 space-y-4">
          
          {/* Loading State */}
          {isLoading && FF_USE_REAL_SELLER_DATA && (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-4">
                    <div className="flex space-x-4">
                      <div className="w-16 h-16 bg-gray-200 rounded-full"></div>
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                        <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Error State */}
          {error && FF_USE_REAL_SELLER_DATA && (
            <Card className="border-red-200 bg-red-50">
              <CardContent className="p-4 text-center">
                <div className="text-red-600 mb-2">⚠️ Unable to load sellers</div>
                <p className="text-sm text-red-500 mb-3">
                  Please check your connection and try again.
                </p>
                <Button 
                  onClick={() => queryClient.invalidateQueries({ queryKey: ['/api/sellers'] })}
                  size="sm"
                  className="bg-red-500 hover:bg-red-600"
                >
                  Retry
                </Button>
              </CardContent>
            </Card>
          )}
          
          {/* Sellers List - Like Uber's driver cards with enhanced design */}
          {!isLoading && filteredSellers.map((seller) => {
            const trustBadge = getTrustScoreBadge(seller.trustScore);
            const isOnline = new Date().getTime() - new Date(seller.lastActive).getTime() < 3600000; // 1 hour
            
            return (
              <Card 
                key={seller.id} 
                className="relative border-2 border-gray-200 hover:border-green-300 transition-all hover:shadow-lg cursor-pointer"
                onClick={() => setLocation(`/seller/${seller.handle}`)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start space-x-4">
                    
                    {/* Seller Avatar with Online Status */}
                    <div className="relative flex-shrink-0">
                      <Avatar className="w-16 h-16 border-2 border-gray-200">
                        <AvatarImage src={seller.avatar} alt={seller.name} />
                        <AvatarFallback className="bg-green-100 text-green-600 text-lg font-semibold">
                          {seller.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      
                      {/* Online Status Indicator */}
                      <div className={`absolute -bottom-1 -right-1 w-5 h-5 ${
                        isOnline ? 'bg-green-500' : 'bg-gray-400'
                      } rounded-full border-2 border-white flex items-center justify-center`}>
                        {isOnline && <div className="w-2 h-2 bg-white rounded-full"></div>}
                      </div>
                    </div>
                    
                    {/* Follow Button - Top Right of Card */}
                    <div className="absolute top-2 right-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        className={`p-2 h-8 w-8 rounded-full border-2 ${
                          seller.isFollowed 
                            ? 'bg-red-500 border-red-500 text-white hover:bg-red-600' 
                            : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'
                        }`}
                        onClick={(e) => handleFollow(e, seller)}
                        disabled={followMutation.isPending}
                        data-testid={`follow-seller-${seller.id}`}
                      >
                        <Heart className={`w-3 h-3 ${seller.isFollowed ? 'fill-current' : ''}`} />
                      </Button>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      
                      {/* Seller Header */}
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <h3 className="font-bold text-lg text-foreground truncate">
                            {seller.name}
                          </h3>
                          {seller.isVerified && (
                            <Shield className="w-4 h-4 text-blue-500" />
                          )}
                        </div>
                        
                        {/* Trust Score Badge */}
                        <Badge className={`${trustBadge.color} ${trustBadge.text} text-xs`}>
                          {trustBadge.icon} {seller.trustScore}
                        </Badge>
                      </div>
                      
                      {/* Location & Distance */}
                      <div className="flex items-center space-x-1 mb-2">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">
                          {seller.location} • {seller.distance}km away
                        </span>
                      </div>
                      
                      {/* Rating & Reviews */}
                      <div className="flex items-center space-x-4 mb-3">
                        <div className="flex items-center space-x-1">
                          <Star className="w-4 h-4 text-yellow-500 fill-current" />
                          <span className="font-semibold text-sm">{seller.rating}</span>
                          <span className="text-sm text-muted-foreground">
                            ({seller.reviewCount} reviews)
                          </span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">
                            {seller.responseTime}
                          </span>
                        </div>
                      </div>
                      
                      {/* Specialties */}
                      <div className="flex flex-wrap gap-1 mb-3">
                        {seller.specialties.slice(0, 2).map((specialty, index) => (
                          <Badge 
                            key={index} 
                            variant="secondary" 
                            className="text-xs bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300"
                          >
                            {specialty}
                          </Badge>
                        ))}
                        {seller.specialties.length > 2 && (
                          <Badge variant="secondary" className="text-xs">
                            +{seller.specialties.length - 2} more
                          </Badge>
                        )}
                      </div>
                      
                      {/* Price & Products Info */}
                      <div className="flex items-center justify-between text-sm text-muted-foreground mb-3">
                        <span>{seller.productCount} products available</span>
                        <span>Avg. {formatCurrency(seller.averagePrice)}</span>
                      </div>
                      
                      {/* Action Buttons - Like Uber's contact options */}
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1 border-blue-200 text-blue-600 hover:bg-blue-50"
                          onClick={(e) => {
                            e.stopPropagation();
                            setLocation(`/messages/new?sellerId=${seller.id}`);
                          }}
                          data-testid="message-seller-button"
                        >
                          <MessageCircle className="w-4 h-4 mr-1" />
                          Message
                        </Button>
                        
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-green-200 text-green-600 hover:bg-green-50"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (seller.phoneNumber) {
                              window.location.href = `tel:${seller.phoneNumber}`;
                            }
                          }}
                          data-testid="call-seller-button"
                        >
                          <Phone className="w-4 h-4 mr-1" />
                          Call
                        </Button>
                        
                        <Button
                          size="sm"
                          className="bg-green-500 hover:bg-green-600"
                          onClick={(e) => {
                            e.stopPropagation();
                            setLocation(`/seller/${seller.handle}`);
                          }}
                          data-testid="view-shop-button"
                        >
                          <Store className="w-4 h-4 mr-1" />
                          Shop
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}

          {!isLoading && filteredSellers.length === 0 && (
            <div className="text-center py-12">
              <Store className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="text-lg font-semibold mb-2">No Active Sellers Found</h3>
              <p className="text-muted-foreground mb-4">
                {FF_USE_REAL_SELLER_DATA 
                  ? "All sellers in this area may be temporarily unavailable. Try adjusting your search or check a different location."
                  : "Try adjusting your search or check a different location."
                }
              </p>
              <div className="space-y-2">
                <Button 
                  onClick={() => setSearchQuery('')}
                  className="bg-green-500 hover:bg-green-600 mr-2"
                >
                  Clear Search
                </Button>
                {FF_USE_REAL_SELLER_DATA && (
                  <Button 
                    onClick={() => queryClient.invalidateQueries({ queryKey: ['/api/sellers'] })}
                    variant="outline"
                  >
                    Refresh
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* Quick Filters */}
          <Card className="bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900/20 dark:to-blue-900/20 border-purple-200">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center">
                  <Zap className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-purple-800 dark:text-purple-200">Quick Delivery</h3>
                  <p className="text-sm text-purple-700 dark:text-purple-300">
                    Find sellers with fastest response times
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}