import { useState } from "react";
import { useParams, Link, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import PremiumInnerLayout from "@/components/PremiumInnerLayout";
import { useAuth } from "@/hooks/use-auth";
import { useIsMobile } from "@/hooks/use-mobile";
import { useToast } from "@/hooks/use-toast";
import { authenticatedApiRequest } from "@/hooks/use-auth";
import { formatCurrency } from "@/lib/auth-utils";
import { 
  Heart, 
  Share2, 
  ShoppingCart, 
  CreditCard,
  MessageCircle,
  Phone,
  MapPin,
  Star,
  Shield,
  ArrowLeft,
  Loader2
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import type { Product } from "@shared/schema";

// Extended product interface with seller and category data
interface ProductWithDetails extends Product {
  seller?: {
    id: number;
    name: string;
    businessName?: string;
    businessAddress?: string;
    isVerified: boolean;
  };
  category?: {
    id: number;
    name: string;
  };
}

export default function ProductDetails() {
  const { id } = useParams();
  const [location, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isMobile = useIsMobile();
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  const { data: product, isLoading, error } = useQuery<ProductWithDetails>({
    queryKey: ["/api/products", id],
    enabled: !!id,
  });

  const transactionMutation = useMutation({
    mutationFn: async (transactionData: {
      sellerId: number;
      productId: number;
      quantity: number;
      totalAmount: string;
      paymentType: 'cash' | 'credit' | 'mobile_money';
      paymentStatus: 'pending' | 'paid';
      orderStatus: 'pending';
    }) => {
      const response = await authenticatedApiRequest("POST", "/api/transactions", transactionData);
      return response.json();
    },
    onSuccess: (transaction) => {
      toast({
        title: "Order placed successfully! 🎉",
        description: "Need delivery? Tap below to arrange pickup."
      });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
    },
    onError: (error) => {
      toast({
        title: "Order failed",
        description: error instanceof Error ? error.message : "Failed to place order",
        variant: "destructive",
      });
    },
  });

  const handlePurchase = async (paymentType: 'cash' | 'credit' | 'mobile_money') => {
    if (!user) {
      toast({
        title: "Please login",
        description: "You need to login to make a purchase",
        variant: "destructive",
      });
      return;
    }

    if (!product) return;

    if (user.role !== 'buyer') {
      toast({
        title: "Access denied",
        description: "Only buyers can make purchases",
        variant: "destructive",
      });
      return;
    }

    setIsAddingToCart(true);

    try {
      await transactionMutation.mutateAsync({
        sellerId: product.sellerId,
        productId: product.id,
        quantity: 1,
        totalAmount: product.price,
        paymentType,
        paymentStatus: paymentType === 'cash' ? 'pending' : 'pending',
        orderStatus: 'pending',
      });
    } finally {
      setIsAddingToCart(false);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: product?.name,
        text: product?.description,
        url: window.location.href,
      });
    } else {
      // Fallback for browsers without Web Share API
      navigator.clipboard.writeText(window.location.href);
      toast({
        title: "Link copied!",
        description: "Product link has been copied to clipboard",
      });
    }
  };

  if (isLoading) {
    return (
      <PremiumInnerLayout
        title="Product Details"
        subtitle="Loading product information..."
        backUrl="/shop"
        backLabel="Back to Shop"
        isLoading={true}
      >
        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8">
            <Skeleton className="h-80 md:h-96 rounded-lg" />
            <div className="space-y-4">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        </div>
      </PremiumInnerLayout>
    );
  }

  if (error || !product) {
    return (
      <PremiumInnerLayout
        title="Product Not Found"
        subtitle="The product you're looking for doesn't exist"
        backUrl="/shop"
        backLabel="Back to Shop"
      >
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardContent className="p-12 text-center">
              <h2 className="text-xl font-semibold mb-2">Product not found</h2>
              <p className="text-muted-foreground mb-6">The product you're looking for doesn't exist.</p>
              <Link href="/shop">
                <Button>Back to Shop</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </PremiumInnerLayout>
    );
  }

  return (
    <PremiumInnerLayout
      title={product.name}
      subtitle={`${formatCurrency(Number(product.price))} • ${product.category?.name || 'Product'}`}
      backUrl="/shop"
      backLabel="Back to Shop"
      seo={{
        description: product.description || `Buy ${product.name} for ${formatCurrency(Number(product.price))} from verified sellers in Ghana`,
        keywords: `${product.name}, Ghana, buy online, ${product.category?.name || 'products'}`,
        ogTitle: `${product.name} - ${formatCurrency(Number(product.price))} | Empawa`,
        ogDescription: product.description || `Buy ${product.name} from verified sellers`
      }}
      headerActions={
        <div className="flex space-x-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleShare}
            data-testid="share-button"
          >
            <Share2 className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            data-testid="favorite-button"
          >
            <Heart className="w-4 h-4 text-gray-400 hover:text-ghana-red transition-colors" />
          </Button>
        </div>
      }
    >
      <div className="max-w-4xl mx-auto">

        <div className="grid md:grid-cols-2 gap-8">
          {/* Product Image */}
          <div className="relative">
            <img
              src={product.imageUrl || '/api/placeholder/400/400'}
              alt={product.name}
              className="w-full h-80 md:h-96 object-cover rounded-lg"
              data-testid="product-image"
            />
            <div className="absolute top-4 right-4 flex space-x-2">
              <Button
                variant="ghost"
                size="icon"
                className="bg-white/80 hover:bg-white backdrop-blur-sm"
                onClick={handleShare}
                data-testid="share-button"
              >
                <Share2 className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="bg-white/80 hover:bg-white backdrop-blur-sm"
                data-testid="favorite-button"
              >
                <Heart className="w-4 h-4 text-gray-400 hover:text-ghana-red transition-colors" />
              </Button>
            </div>
            {!product.isAvailable && (
              <Badge variant="destructive" className="absolute top-4 left-4" data-testid="sold-out-badge">
                Sold Out
              </Badge>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="product-name">
                {product.name}
              </h1>
              <p className="text-2xl font-bold text-ghana-green" data-testid="product-price">
                {formatCurrency(Number(product.price))}
              </p>
              <div className="flex items-center space-x-2 mt-2">
                <div className="flex items-center space-x-1">
                  <Star className="w-4 h-4 text-yellow-400 fill-current" />
                  <span className="text-sm text-muted-foreground">4.8 (24 reviews)</span>
                </div>
                <Badge className="bg-ghana-green/10 text-ghana-green">
                  {product.category?.name || 'Product'}
                </Badge>
              </div>
            </div>

            {/* Seller Info */}
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-ghana-green rounded-full flex items-center justify-center">
                    <span className="text-white font-semibold">
                      {(product.seller?.businessName || product.seller?.name || 'S').charAt(0)}
                    </span>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground" data-testid="seller-name">
                      {product.seller?.businessName || product.seller?.name || 'Seller'}
                    </h3>
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                      <div className="flex items-center space-x-1">
                        <Star className="w-3 h-3 text-yellow-400 fill-current" />
                        <span>4.8 (120 reviews)</span>
                      </div>
                      {product.seller?.isVerified && (
                        <>
                          <span>•</span>
                          <div className="flex items-center space-x-1">
                            <Shield className="w-3 h-3 text-ghana-green" />
                            <span className="text-ghana-green">Verified</span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    data-testid="contact-seller-button"
                    onClick={async () => {
                      try {
                        // Create or find existing conversation with seller about this product
                        const response = await authenticatedApiRequest('POST', '/api/conversations', {
                          participantId: product.sellerId || product.seller?.id,
                          productId: product.id,
                          initialMessage: `Hi! I'm interested in "${product.name}". Is it still available?`
                        });
                        
                        const data = await response.json();
                        if (data.success) {
                          // Navigate to the conversation
                          setLocation(`/messages/${data.conversationId}`);
                        }
                      } catch (error) {
                        console.error('Error starting conversation:', error);
                        toast({
                          title: "Connection Error",
                          description: "Unable to start conversation. Please try again.",
                          variant: "destructive"
                        });
                      }
                    }}
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Chat
                  </Button>
                </div>
                {product.seller?.businessAddress && (
                  <div className="flex items-center space-x-1 text-sm text-muted-foreground mt-2">
                    <MapPin className="w-3 h-3" />
                    <span>{product.seller.businessAddress}</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Product Description */}
            <div>
              <h3 className="font-semibold text-foreground mb-2">Product Description</h3>
              <p className="text-muted-foreground leading-relaxed" data-testid="product-description">
                {product.description}
              </p>
            </div>

            <Separator />

            {/* Purchase Options */}
            {product.isAvailable && user?.role === 'buyer' ? (
              <div className="space-y-3">
                <Button
                  className="w-full bg-ghana-green hover:bg-ghana-green/90 text-white py-3"
                  onClick={() => handlePurchase('cash')}
                  disabled={isAddingToCart}
                  data-testid="buy-cash-button"
                >
                  {isAddingToCart ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <ShoppingCart className="w-4 h-4 mr-2" />
                  )}
                  Buy Now - Cash Payment
                </Button>
                
                <Button
                  variant="outline"
                  className="w-full border-ghana-gold text-ghana-gold hover:bg-ghana-gold hover:text-white py-3"
                  onClick={() => handlePurchase('credit')}
                  disabled={isAddingToCart}
                  data-testid="buy-credit-button"
                >
                  <CreditCard className="w-4 h-4 mr-2" />
                  Buy on Credit
                </Button>

                {/* Mobile Money Options */}
                <div className="grid grid-cols-3 gap-2">
                  <Button
                    variant="outline"
                    className="bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100"
                    onClick={() => handlePurchase('mobile_money')}
                    disabled={isAddingToCart}
                    data-testid="pay-mtn-button"
                  >
                    <Phone className="w-4 h-4 mr-1" />
                    MTN
                  </Button>
                  <Button
                    variant="outline"
                    className="bg-red-50 border-red-200 text-red-700 hover:bg-red-100"
                    onClick={() => handlePurchase('mobile_money')}
                    disabled={isAddingToCart}
                    data-testid="pay-vodafone-button"
                  >
                    <Phone className="w-4 h-4 mr-1" />
                    Vodafone
                  </Button>
                  <Button
                    variant="outline"
                    className="bg-orange-50 border-orange-200 text-orange-700 hover:bg-orange-100"
                    onClick={() => handlePurchase('mobile_money')}
                    disabled={isAddingToCart}
                    data-testid="pay-airteltigo-button"
                  >
                    <Phone className="w-4 h-4 mr-1" />
                    AirtelTigo
                  </Button>
                </div>
              </div>
            ) : !product.isAvailable ? (
              <Card>
                <CardContent className="p-4 text-center">
                  <h3 className="font-semibold text-muted-foreground mb-2">Product Unavailable</h3>
                  <p className="text-sm text-muted-foreground">This product is currently out of stock.</p>
                </CardContent>
              </Card>
            ) : !user ? (
              <Card>
                <CardContent className="p-4 text-center">
                  <h3 className="font-semibold text-foreground mb-2">Login Required</h3>
                  <p className="text-sm text-muted-foreground mb-4">Please login to purchase this product.</p>
                  <div className="flex space-x-2">
                    <Link href="/login" className="flex-1">
                      <Button variant="outline" className="w-full">Login</Button>
                    </Link>
                    <Link href="/signup" className="flex-1">
                      <Button className="w-full bg-ghana-green hover:bg-ghana-green/90">Sign Up</Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="p-4 text-center">
                  <h3 className="font-semibold text-muted-foreground mb-2">Seller Account</h3>
                  <p className="text-sm text-muted-foreground">Switch to a buyer account to purchase products.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </PremiumInnerLayout>
  );
}
