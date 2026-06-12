import React, { useState, useEffect, useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { 
  Heart, 
  Share2, 
  MessageCircle, 
  Eye,
  TrendingUp,
  Clock,
  Star,
  Users,
  ShoppingCart,
  Flame,
  Zap,
  Award,
  MapPin,
  ChevronRight,
  Package
} from 'lucide-react';

interface SocialProduct {
  id: number;
  sellerId: number;
  sellerName: string;
  sellerAvatar?: string;
  sellerVerified: boolean;
  name: string;
  description: string;
  category: string;
  cashPrice: number;
  creditPrice?: number;
  imageUrl?: string;
  
  // Social metrics
  likes: number;
  shares: number;
  comments: number;
  views: number;
  purchases: number;
  trending: boolean;
  
  // Engagement
  isLiked?: boolean;
  isFollowingSeller?: boolean;
  
  // Market data
  marketPrice?: {
    lowest: number;
    average: number;
    highest: number;
    marketTrend: 'up' | 'down' | 'stable';
  };
  
  // Location context
  location?: {
    market: string;
    distance: string;
  };
  
  // Social proof
  recentBuyers?: string[];
  testimonials?: {
    text: string;
    buyerName: string;
  }[];
}

interface SocialProductDiscoveryProps {
  onProductSelect?: (product: SocialProduct) => void;
  mode?: 'discovery' | 'trending' | 'following' | 'nearby';
}

export function SocialProductDiscovery({ 
  onProductSelect,
  mode = 'discovery'
}: SocialProductDiscoveryProps) {
  const [activeTab, setActiveTab] = useState<'discovery' | 'trending' | 'following' | 'nearby'>(mode);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch social products with enhanced data
  const { data: products = [], isLoading } = useQuery<SocialProduct[]>({
    queryKey: ['/api/social/products', activeTab, selectedCategory, searchQuery],
    refetchInterval: 30000, // Refresh every 30 seconds for real-time updates
  });

  // Mock trending products for demo
  const mockTrendingProducts: SocialProduct[] = [
    {
      id: 1,
      sellerId: 1,
      sellerName: "Afia's Fresh Market",
      sellerAvatar: "👩🏾‍🌾",
      sellerVerified: true,
      name: "Premium Rice - Jasmine",
      description: "Freshly imported premium jasmine rice from Thailand. Perfect for jollof!",
      category: "grains",
      cashPrice: 85.00,
      creditPrice: 95.00,
      imageUrl: "🍚",
      likes: 156,
      shares: 23,
      comments: 45,
      views: 1240,
      purchases: 89,
      trending: true,
      isLiked: false,
      isFollowingSeller: true,
      marketPrice: {
        lowest: 75.00,
        average: 82.00,
        highest: 90.00,
        marketTrend: 'up'
      },
      location: {
        market: "Makola Market",
        distance: "0.2 km"
      },
      recentBuyers: ["Kwame A.", "Sarah M.", "John D."],
      testimonials: [
        {
          text: "Best rice for jollof! Always fresh and clean.",
          buyerName: "Akosua B."
        }
      ]
    },
    {
      id: 2,
      sellerId: 2,
      sellerName: "Kofi's Spice Corner",
      sellerAvatar: "👨🏾‍🍳",
      sellerVerified: true,
      name: "Authentic Shito Pepper",
      description: "Homemade shito with fresh peppers and spices. Family recipe!",
      category: "spices",
      cashPrice: 15.00,
      creditPrice: 18.00,
      imageUrl: "🌶️",
      likes: 234,
      shares: 67,
      comments: 89,
      views: 2100,
      purchases: 145,
      trending: true,
      isLiked: true,
      isFollowingSeller: false,
      marketPrice: {
        lowest: 12.00,
        average: 15.00,
        highest: 20.00,
        marketTrend: 'stable'
      },
      location: {
        market: "Kejetia Market",
        distance: "1.1 km"
      },
      recentBuyers: ["Mary K.", "Peter O.", "Grace A."],
      testimonials: [
        {
          text: "So spicy and delicious! Reminds me of my grandmother's shito.",
          buyerName: "Emmanuel T."
        }
      ]
    }
  ];

  // Product engagement mutations
  const likeMutation = useMutation({
    mutationFn: async ({ productId, action }: { productId: number, action: 'like' | 'unlike' }) => {
      return apiRequest('POST', `/api/social/products/${productId}/${action}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/social/products'] });
      toast({
        title: "👍 Liked!",
        description: "Product added to your favorites",
      });
    }
  });

  const shareMutation = useMutation({
    mutationFn: async (productId: number) => {
      return apiRequest('POST', `/api/social/products/${productId}/share`, {});
    },
    onSuccess: () => {
      toast({
        title: "📤 Shared!",
        description: "Product shared with your network",
      });
    }
  });

  const followSellerMutation = useMutation({
    mutationFn: async ({ sellerId, action }: { sellerId: number, action: 'follow' | 'unfollow' }) => {
      return apiRequest('POST', `/api/social/sellers/${sellerId}/${action}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/social/products'] });
      toast({
        title: "✅ Following!",
        description: "You'll get updates from this seller",
      });
    }
  });

  const displayProducts = products.length > 0 ? products : mockTrendingProducts;

  const filteredProducts = useMemo(() => {
    return displayProducts.filter(product => {
      const matchesSearch = searchQuery === '' || 
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
      
      return matchesSearch && matchesCategory;
    });
  }, [displayProducts, searchQuery, selectedCategory]);

  const categories = [
    { id: 'all', name: 'All', icon: '🛍️' },
    { id: 'grains', name: 'Grains', icon: '🌾' },
    { id: 'vegetables', name: 'Vegetables', icon: '🥬' },
    { id: 'spices', name: 'Spices', icon: '🌶️' },
    { id: 'fruits', name: 'Fruits', icon: '🍌' },
  ];

  const SocialProductCard = ({ product }: { product: SocialProduct }) => (
    <Card 
      className="group hover:shadow-lg transition-all duration-300 cursor-pointer border-l-4 border-l-blue-500"
      onClick={() => onProductSelect?.(product)}
      data-testid={`product-card-${product.id}`}
    >
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="text-2xl">{product.sellerAvatar}</div>
            <div>
              <div className="flex items-center space-x-1">
                <h4 className="font-medium text-sm">{product.sellerName}</h4>
                {product.sellerVerified && (
                  <Badge variant="secondary" className="text-xs">
                    <Award className="w-3 h-3 mr-1" />
                    Verified
                  </Badge>
                )}
              </div>
              <div className="flex items-center text-xs text-gray-500 space-x-2">
                <MapPin className="w-3 h-3" />
                <span>{product.location?.market} • {product.location?.distance}</span>
              </div>
            </div>
          </div>
          
          <Button
            variant={product.isFollowingSeller ? "default" : "outline"}
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              followSellerMutation.mutate({
                sellerId: product.sellerId,
                action: product.isFollowingSeller ? 'unfollow' : 'follow'
              });
            }}
            data-testid={`follow-seller-${product.sellerId}`}
          >
            <Users className="w-3 h-3 mr-1" />
            {product.isFollowingSeller ? 'Following' : 'Follow'}
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-3">
        {/* Product Info */}
        <div className="flex items-start space-x-3">
          <div className="text-4xl">{product.imageUrl}</div>
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-lg">{product.name}</h3>
              {product.trending && (
                <Badge className="bg-red-500 text-white">
                  <Flame className="w-3 h-3 mr-1" />
                  Trending
                </Badge>
              )}
            </div>
            <p className="text-gray-600 text-sm mt-1">{product.description}</p>
            
            {/* Pricing */}
            <div className="flex items-center space-x-4 mt-2">
              <div className="flex items-center space-x-2">
                <span className="text-xl font-bold text-green-600">
                  GH₵{product.cashPrice.toFixed(2)}
                </span>
                <span className="text-xs text-gray-500">cash</span>
              </div>
              {product.creditPrice && (
                <div className="flex items-center space-x-2">
                  <span className="text-lg font-semibold text-blue-600">
                    GH₵{product.creditPrice.toFixed(2)}
                  </span>
                  <span className="text-xs text-gray-500">credit</span>
                </div>
              )}
            </div>

            {/* Market Intelligence */}
            {product.marketPrice && (
              <div className="bg-gray-50 rounded-lg p-2 mt-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-600">Market Range:</span>
                  <div className="flex items-center space-x-1">
                    <TrendingUp className={`w-3 h-3 ${
                      product.marketPrice.marketTrend === 'up' ? 'text-red-500' :
                      product.marketPrice.marketTrend === 'down' ? 'text-green-500' :
                      'text-gray-500'
                    }`} />
                    <span className="font-medium">
                      GH₵{product.marketPrice.lowest} - GH₵{product.marketPrice.highest}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Social Proof */}
        {product.recentBuyers && product.recentBuyers.length > 0 && (
          <div className="bg-blue-50 rounded-lg p-2">
            <div className="flex items-center text-xs text-blue-700">
              <Users className="w-3 h-3 mr-1" />
              <span>{product.recentBuyers.join(', ')} recently bought this</span>
            </div>
          </div>
        )}

        {/* Testimonial */}
        {product.testimonials && product.testimonials.length > 0 && (
          <div className="bg-yellow-50 rounded-lg p-2">
            <div className="text-xs text-yellow-800">
              <span className="italic">"{product.testimonials[0].text}"</span>
              <span className="font-medium ml-1">- {product.testimonials[0].buyerName}</span>
            </div>
          </div>
        )}

        {/* Social Actions */}
        <div className="flex items-center justify-between pt-2 border-t">
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <div className="flex items-center space-x-1">
              <Eye className="w-4 h-4" />
              <span>{product.views}</span>
            </div>
            <div className="flex items-center space-x-1">
              <ShoppingCart className="w-4 h-4" />
              <span>{product.purchases}</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              className={product.isLiked ? 'text-red-500' : ''}
              onClick={(e) => {
                e.stopPropagation();
                likeMutation.mutate({
                  productId: product.id,
                  action: product.isLiked ? 'unlike' : 'like'
                });
              }}
              data-testid={`like-product-${product.id}`}
            >
              <Heart className={`w-4 h-4 mr-1 ${product.isLiked ? 'fill-current' : ''}`} />
              {product.likes}
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                shareMutation.mutate(product.id);
              }}
              data-testid={`share-product-${product.id}`}
            >
              <Share2 className="w-4 h-4 mr-1" />
              {product.shares}
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                // Navigate to comments
              }}
              data-testid={`comment-product-${product.id}`}
            >
              <MessageCircle className="w-4 h-4 mr-1" />
              {product.comments}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">🔥 Discover Products</h2>
        <Badge className="bg-blue-500 text-white">
          <Zap className="w-3 h-3 mr-1" />
          Live Updates
        </Badge>
      </div>

      {/* Search & Filters */}
      <div className="space-y-3">
        <Input
          placeholder="Search products, sellers, or categories..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full"
          data-testid="search-products"
        />
        
        <div className="flex space-x-2 overflow-x-auto pb-2">
          {categories.map((category) => (
            <Button
              key={category.id}
              variant={selectedCategory === category.id ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(category.id)}
              className="whitespace-nowrap"
              data-testid={`category-${category.id}`}
            >
              <span className="mr-1">{category.icon}</span>
              {category.name}
            </Button>
          ))}
        </div>
      </div>

      {/* Discovery Tabs */}
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'discovery' | 'trending' | 'following' | 'nearby')}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="discovery" data-testid="tab-discovery">
            <Star className="w-4 h-4 mr-1" />
            Discover
          </TabsTrigger>
          <TabsTrigger value="trending" data-testid="tab-trending">
            <TrendingUp className="w-4 h-4 mr-1" />
            Trending
          </TabsTrigger>
          <TabsTrigger value="following" data-testid="tab-following">
            <Users className="w-4 h-4 mr-1" />
            Following
          </TabsTrigger>
          <TabsTrigger value="nearby" data-testid="tab-nearby">
            <MapPin className="w-4 h-4 mr-1" />
            Nearby
          </TabsTrigger>
        </TabsList>

        <TabsContent value="discovery" className="space-y-4">
          <div className="text-sm text-gray-600 flex items-center">
            <Zap className="w-4 h-4 mr-1" />
            Smart recommendations based on your activity and popular trends
          </div>
          <div className="grid gap-4">
            {filteredProducts.map((product) => (
              <SocialProductCard key={product.id} product={product} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="trending" className="space-y-4">
          <div className="text-sm text-gray-600 flex items-center">
            <Flame className="w-4 h-4 mr-1" />
            Most popular products in Ghana today
          </div>
          <div className="grid gap-4">
            {filteredProducts
              .filter(p => p.trending)
              .sort((a, b) => (b.likes + b.shares + b.purchases) - (a.likes + a.shares + a.purchases))
              .map((product) => (
                <SocialProductCard key={product.id} product={product} />
              ))}
          </div>
        </TabsContent>

        <TabsContent value="following" className="space-y-4">
          <div className="text-sm text-gray-600 flex items-center">
            <Users className="w-4 h-4 mr-1" />
            Latest from sellers you follow
          </div>
          <div className="grid gap-4">
            {filteredProducts
              .filter(p => p.isFollowingSeller)
              .map((product) => (
                <SocialProductCard key={product.id} product={product} />
              ))}
          </div>
        </TabsContent>

        <TabsContent value="nearby" className="space-y-4">
          <div className="text-sm text-gray-600 flex items-center">
            <MapPin className="w-4 h-4 mr-1" />
            Products available near you
          </div>
          <div className="grid gap-4">
            {filteredProducts
              .sort((a, b) => parseFloat(a.location?.distance || '999') - parseFloat(b.location?.distance || '999'))
              .map((product) => (
                <SocialProductCard key={product.id} product={product} />
              ))}
          </div>
        </TabsContent>
      </Tabs>

      {filteredProducts.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <Package className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>No products found matching your criteria</p>
        </div>
      )}
    </div>
  );
}