import { useState, useEffect } from "react";
import { useParams, useLocation, Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  ShoppingCart,
  Heart,
  Share2,
  MessageCircle,
  Star,
  MapPin,
  Shield,
  Truck,
  CreditCard,
  ArrowLeft,
  Copy,
  ExternalLink,
  CheckCircle,
  Sparkles
} from "lucide-react";

interface ShareableProduct {
  id: number;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  images: string[];
  inStock: boolean;
  quantity: number;
  category: string;
  tags: string[];
  seller: {
    id: number;
    name: string;
    handle: string;
    location: string;
    rating: number;
    totalSales: number;
    isVerified: boolean;
    avatarUrl?: string;
  };
  engagement: {
    likes: number;
    shares: number;
    views: number;
  };
  shareData: {
    shareId: string;
    originalShareUrl: string;
    createdAt: string;
    sharedBy?: {
      id: number;
      name: string;
    };
  };
}

export default function ShareLink() {
  const params = useParams();
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const shareId = params.shareId;
  const [quantity, setQuantity] = useState(1);
  const [selectedPayment, setSelectedPayment] = useState<'momo' | 'cod' | 'credit'>('momo');

  // Fetch shared product data (Priority 1: Share & Sell Links - preserve transaction data)
  const { data: product, isLoading } = useQuery<ShareableProduct>({
    queryKey: [`/api/share/${shareId}`],
    enabled: !!shareId,
  });

  // Add to cart mutation
  const addToCartMutation = useMutation({
    mutationFn: ({ productId, quantity }: { productId: number; quantity: number }) => {
      return apiRequest('/api/cart/add', 'POST', {
        productId,
        quantity,
        shareId: shareId // Track the share source
      });
    },
    onSuccess: () => {
      toast({
        description: "✅ Added to cart! Transaction data preserved.",
        duration: 3000
      });
    }
  });

  // Direct buy mutation (preserves share attribution)
  const buyNowMutation = useMutation({
    mutationFn: ({ productId, quantity, paymentMethod }: { 
      productId: number; 
      quantity: number; 
      paymentMethod: string;
    }) => {
      return apiRequest('/api/orders', 'POST', {
        productId,
        quantity,
        paymentMethod,
        shareId: shareId, // Critical: preserve transaction attribution
        totalAmount: (product!.price * quantity).toString()
      });
    },
    onSuccess: (order) => {
      toast({
        description: "🎉 Order placed! Share attribution tracked.",
        duration: 3000
      });
      navigate(`/orders/${order.id}`);
    }
  });

  // Like product mutation
  const likeMutation = useMutation({
    mutationFn: () => apiRequest(`/api/products/${product!.id}/like`, 'POST'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/share/${shareId}`] });
      toast({ description: "❤️ Liked!", duration: 1500 });
    }
  });

  const handleBuyNow = () => {
    if (!product) return;
    
    buyNowMutation.mutate({
      productId: product.id,
      quantity,
      paymentMethod: selectedPayment
    });
  };

  const handleAddToCart = () => {
    if (!product) return;
    
    addToCartMutation.mutate({
      productId: product.id,
      quantity
    });
  };

  const handleShareAgain = () => {
    if (!product) return;
    
    const newShareUrl = `https://empawa.app/s/${Date.now()}?original=${shareId}`;
    navigator.clipboard.writeText(newShareUrl);
    
    toast({
      description: "🔗 New share link created! Original attribution preserved.",
      duration: 3000
    });
  };

  const handleContactSeller = () => {
    if (!product) return;
    navigate(`/messages?sellerId=${product.seller.id}&sellerName=${product.seller.name}`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🔗</div>
          <div className="text-lg text-gray-600 dark:text-gray-400">Loading shared product...</div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <Card className="max-w-md mx-auto text-center p-8">
          <CardContent>
            <div className="text-4xl mb-4">❌</div>
            <h2 className="text-xl font-semibold mb-2">Share link not found</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              This shared product link may have expired or been removed.
            </p>
            <Link href="/home">
              <Button className="bg-ghana-green hover:bg-ghana-green/90">
                Browse Products
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const totalPrice = product.price * quantity;
  const savings = product.originalPrice ? (product.originalPrice - product.price) * quantity : 0;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900" data-testid="share-link-page">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/home')}
              data-testid="back-button"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex items-center space-x-2">
              <Sparkles className="h-5 w-5 text-ghana-gold" />
              <span className="font-semibold text-ghana-green">Empawa Share</span>
              <Badge variant="secondary" className="text-xs">
                Works Everywhere
              </Badge>
            </div>
          </div>
          
          <Button
            variant="outline"
            size="sm"
            onClick={handleShareAgain}
            data-testid="reshare-button"
          >
            <Share2 className="h-4 w-4 mr-2" />
            Share Again
          </Button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4 pb-32">
        {/* Share Attribution Banner */}
        {product.shareData.sharedBy && (
          <Card className="mb-6 bg-gradient-to-r from-ghana-green/10 to-ghana-gold/10 border-ghana-green/20">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-ghana-green/20 rounded-full">
                  <Share2 className="h-4 w-4 text-ghana-green" />
                </div>
                <div>
                  <p className="text-sm font-medium">
                    Shared by {product.shareData.sharedBy.name}
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    {new Date(product.shareData.createdAt).toLocaleDateString()} • 
                    All sales are credited to the original seller
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Product Images */}
        <Card className="mb-6">
          <CardContent className="p-0">
            <div className="aspect-square bg-gray-100 rounded-t-lg overflow-hidden">
              <img 
                src={product.images[0] || '/api/placeholder/400/400'} 
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            
            {/* Image indicators */}
            {product.images.length > 1 && (
              <div className="flex justify-center space-x-2 py-3">
                {product.images.map((_, index) => (
                  <div
                    key={index}
                    className={`w-2 h-2 rounded-full ${
                      index === 0 ? 'bg-ghana-green' : 'bg-gray-300'
                    }`}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Product Info */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  {product.name}
                </h1>
                <div className="flex items-center space-x-4 mb-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-3xl font-bold text-ghana-green">₵{product.price}</span>
                    {product.originalPrice && (
                      <span className="text-lg text-gray-500 line-through">
                        ₵{product.originalPrice}
                      </span>
                    )}
                  </div>
                  {savings > 0 && (
                    <Badge className="bg-red-100 text-red-800 hover:bg-red-100">
                      Save ₵{savings.toFixed(2)}
                    </Badge>
                  )}
                </div>
              </div>
              
              <Button
                variant="ghost"
                size="icon"
                onClick={() => likeMutation.mutate()}
                className="text-gray-500 hover:text-red-500"
                data-testid="like-button"
              >
                <Heart className="h-6 w-6" />
              </Button>
            </div>

            <p className="text-gray-600 dark:text-gray-400 mb-4">
              {product.description}
            </p>

            {/* Engagement Stats */}
            <div className="flex items-center space-x-6 text-sm text-gray-500 mb-4">
              <div className="flex items-center space-x-1">
                <Heart className="h-4 w-4" />
                <span>{product.engagement.likes} likes</span>
              </div>
              <div className="flex items-center space-x-1">
                <Share2 className="h-4 w-4" />
                <span>{product.engagement.shares} shares</span>
              </div>
              <div className="flex items-center space-x-1">
                <Eye className="h-4 w-4" />
                <span>{product.engagement.views} views</span>
              </div>
            </div>

            {/* Stock Status */}
            <div className="flex items-center justify-between">
              <Badge variant={product.inStock ? "default" : "secondary"}>
                {product.inStock ? `${product.quantity} in stock` : 'Out of stock'}
              </Badge>
              <div className="flex flex-wrap gap-1">
                {product.tags.slice(0, 3).map((tag, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    #{tag}
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Seller Info */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={product.seller.avatarUrl} />
                  <AvatarFallback className="bg-ghana-green text-white">
                    {product.seller.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="font-semibold">{product.seller.name}</h3>
                    {product.seller.isVerified && (
                      <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">
                        ✓ Verified
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <div className="flex items-center space-x-1">
                      <MapPin className="h-3 w-3" />
                      <span>{product.seller.location}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Star className="h-3 w-3" />
                      <span>{product.seller.rating.toFixed(1)}</span>
                    </div>
                    <span>{product.seller.totalSales} sales</span>
                  </div>
                </div>
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={handleContactSeller}
                data-testid="contact-seller"
              >
                <MessageCircle className="h-4 w-4 mr-2" />
                Message
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Quantity and Payment Selection */}
        {product.inStock && (
          <Card className="mb-6">
            <CardContent className="p-6 space-y-4">
              <div>
                <Label htmlFor="quantity">Quantity</Label>
                <div className="flex items-center space-x-3 mt-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                  >
                    -
                  </Button>
                  <Input
                    id="quantity"
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-20 text-center"
                    min="1"
                    max={product.quantity}
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(Math.min(product.quantity, quantity + 1))}
                    disabled={quantity >= product.quantity}
                  >
                    +
                  </Button>
                  <span className="text-sm text-gray-500">
                    Max: {product.quantity}
                  </span>
                </div>
              </div>

              <Separator />

              <div>
                <Label>Payment Method</Label>
                <div className="grid grid-cols-3 gap-3 mt-2">
                  <Button
                    variant={selectedPayment === 'momo' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedPayment('momo')}
                    className={selectedPayment === 'momo' ? 'bg-ghana-green hover:bg-ghana-green/90' : ''}
                  >
                    <CreditCard className="h-4 w-4 mr-2" />
                    Mobile Money
                  </Button>
                  <Button
                    variant={selectedPayment === 'cod' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedPayment('cod')}
                    className={selectedPayment === 'cod' ? 'bg-ghana-green hover:bg-ghana-green/90' : ''}
                  >
                    <Truck className="h-4 w-4 mr-2" />
                    Cash on Delivery
                  </Button>
                  <Button
                    variant={selectedPayment === 'credit' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedPayment('credit')}
                    className={selectedPayment === 'credit' ? 'bg-ghana-green hover:bg-ghana-green/90' : ''}
                  >
                    <Shield className="h-4 w-4 mr-2" />
                    Credit
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Trust Features */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <h3 className="font-semibold mb-4 flex items-center">
              <Shield className="h-5 w-5 mr-2 text-ghana-green" />
              Empawa Protection
            </h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>Secure checkout</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>Transaction tracking</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>Seller verification</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>Share attribution</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sticky Bottom Actions */}
      <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t p-4 z-50">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="text-lg font-bold text-ghana-green">
                Total: ₵{totalPrice.toFixed(2)}
              </div>
              {savings > 0 && (
                <div className="text-sm text-green-600">
                  You save ₵{savings.toFixed(2)}!
                </div>
              )}
            </div>
            <div className="text-xs text-gray-500 text-right">
              <div>🔗 Shared checkout</div>
              <div>Attribution preserved</div>
            </div>
          </div>
          
          {product.inStock ? (
            <div className="flex space-x-3">
              <Button
                variant="outline"
                onClick={handleAddToCart}
                disabled={addToCartMutation.isPending}
                className="flex-1"
                data-testid="add-to-cart"
              >
                {addToCartMutation.isPending ? "Adding..." : "Add to Cart"}
              </Button>
              <Button
                onClick={handleBuyNow}
                disabled={buyNowMutation.isPending}
                className="flex-1 bg-ghana-green hover:bg-ghana-green/90"
                data-testid="buy-now"
              >
                {buyNowMutation.isPending ? "Processing..." : "Buy Now"}
              </Button>
            </div>
          ) : (
            <Button disabled className="w-full">
              Out of Stock
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

// Fix missing Eye import
function Eye({ className }: { className?: string }) {
  return <div className={`${className} text-gray-500`}>👁</div>;
}