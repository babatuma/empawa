import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import PremiumInnerLayout from "@/components/PremiumInnerLayout";
import { 
  ArrowLeft,
  DollarSign, 
  Package, 
  MessageCircle,
  Check,
  AlertCircle,
  MapPin,
  Star,
  Store,
  Users
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface OrderData {
  productId?: number;
  productName: string;
  sellerId?: number;
  sellerName: string;
  quantity: number;
  paymentType: 'cash';
  notes: string;
  totalAmount: number;
}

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
}

export default function OrderCreate() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const [isConfirmed, setIsConfirmed] = useState(false);
  
  // Get URL params for product info
  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('productId');
  const prefilledProduct = urlParams.get('product') || '';
  const city = urlParams.get('city') || 'Accra';
  const suggestedPrice = urlParams.get('price') || '';
  
  const [selectedSeller, setSelectedSeller] = useState<Seller | null>(null);
  const [showSellerSelection, setShowSellerSelection] = useState(true);
  
  const [orderData, setOrderData] = useState<OrderData>({
    productId: productId ? parseInt(productId) : undefined,
    productName: prefilledProduct,
    sellerId: undefined,
    sellerName: '',
    quantity: 1,
    paymentType: 'cash',
    notes: '',
    totalAmount: parseFloat(suggestedPrice) || 0
  });
  
  // Fetch available sellers for the product
  const { data: sellers = [], isLoading: sellersLoading } = useQuery<Seller[]>({
    queryKey: ['/api/sellers', 'product', prefilledProduct, city],
    enabled: !!prefilledProduct && showSellerSelection,
  });

  // Create order mutation
  const createOrderMutation = useMutation({
    mutationFn: async (data: OrderData) => {
      const response = await apiRequest('/api/orders', 'POST', {
        productName: data.productName,
        sellerName: data.sellerName,
        quantity: data.quantity,
        paymentType: data.paymentType,
        notes: data.notes,
        totalAmount: data.totalAmount,
        orderStatus: 'pending'
      });
      return response.json();
    },
    onSuccess: (data) => {
      setIsConfirmed(true);
      toast({
        title: "✅ Order Created!",
        description: "Your order has been submitted successfully.",
        className: "bg-ghana-green text-white"
      });
      
      // Track analytics
      if (typeof window !== 'undefined' && (window as any).gtag) {
        (window as any).gtag('event', 'order_created', {
          productName: orderData.productName,
          paymentType: orderData.paymentType,
          amount: orderData.totalAmount
        });
      }
    },
    onError: (error: any) => {
      toast({
        title: "Error Creating Order",
        description: error.message || "Failed to create order",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    if (!user) {
      setLocation('/login');
      return;
    }
    
    if (!orderData.productName || !orderData.sellerName || orderData.quantity < 1) {
      toast({
        title: "Missing Information",
        description: "Please select a seller and fill in all required fields",
        variant: "destructive",
      });
      return;
    }
    
    createOrderMutation.mutate(orderData);
  };

  const updateOrderData = (field: keyof OrderData, value: any) => {
    setOrderData(prev => ({ ...prev, [field]: value }));
  };
  
  const handleSelectSeller = (seller: Seller) => {
    setSelectedSeller(seller);
    setOrderData(prev => ({
      ...prev,
      sellerId: seller.id,
      sellerName: seller.name,
      totalAmount: seller.averagePrice * prev.quantity
    }));
    setShowSellerSelection(false);
  };
  
  const goBackToSellerSelection = () => {
    setShowSellerSelection(true);
    setSelectedSeller(null);
    setOrderData(prev => ({ ...prev, sellerId: undefined, sellerName: '', totalAmount: 0 }));
  };

  // If order confirmed, show success screen
  if (isConfirmed) {
    return (
      <PremiumInnerLayout
        title="Order Confirmed!"
        subtitle={`Your order for ${orderData.productName} has been submitted`}
        backUrl="/"
        backLabel="Back to Home"
        seo={{
          description: `Order confirmed for ${orderData.productName}. Message your seller directly for updates and coordination.`,
          keywords: "Ghana order confirmed, seller messaging, marketplace order",
          ogTitle: `Order Confirmed - ${orderData.productName} | Empawa`,
          ogDescription: "Your order has been successfully submitted to the seller"
        }}
      >
        <div className="max-w-md mx-auto">
          <Card className="text-center border-0 shadow-lg">
            <CardContent className="p-8">
              <div className="w-20 h-20 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-6">
                <Check className="w-10 h-10 text-green-600" />
              </div>
              <h2 className="text-3xl font-bold mb-4 text-foreground">Order Confirmed!</h2>
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4 mb-6">
                <p className="text-green-700 dark:text-green-300 font-medium mb-2">
                  📦 {orderData.productName}
                </p>
                <p className="text-green-600 dark:text-green-400 text-sm">
                  Seller: {orderData.sellerName}
                </p>
                <p className="text-green-600 dark:text-green-400 text-sm">
                  Amount: GH₵{orderData.totalAmount.toFixed(2)}
                </p>
              </div>
              <p className="text-muted-foreground mb-8 leading-relaxed">
                Your order has been submitted successfully. The seller will be notified and will contact you to coordinate delivery or pickup.
              </p>
              <div className="space-y-3">
                <Button
                  onClick={() => setLocation('/messages')}
                  className="w-full bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white font-bold py-4 text-lg rounded-xl shadow-lg"
                  data-testid="message-seller-button"
                >
                  <MessageCircle className="w-5 h-5 mr-2" />
                  Message Seller
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setLocation('/shop')}
                  className="w-full py-3 rounded-xl"
                >
                  Continue Shopping
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </PremiumInnerLayout>
    );
  }

  // Show seller selection first
  if (showSellerSelection) {
    return (
      <PremiumInnerLayout
        title="Choose Seller"
        subtitle={`Find sellers for ${prefilledProduct} in ${city}`}
        backUrl="/prices"
        backLabel="Back to Prices"
        seo={{
          description: `Find verified sellers for ${prefilledProduct} in ${city}. Compare prices, ratings, and seller verification levels.`,
          keywords: `Ghana sellers, ${prefilledProduct}, ${city}, marketplace, verified sellers`,
          ogTitle: `${prefilledProduct} Sellers in ${city} - Empawa`,
          ogDescription: `Find the best sellers for ${prefilledProduct} in ${city} with verified ratings and competitive prices`
        }}
        headerActions={
          <Badge variant="secondary" className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-100">
            🏪 {sellers?.length || 0} sellers found
          </Badge>
        }
      >
        <div className="max-w-4xl mx-auto" data-testid="seller-selection-page">
          {/* Product Info Banner */}
          <Card className="mb-6 bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 border-0">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center">
                  <Package className="w-8 h-8 text-green-600" />
                </div>
                <div>
                  <h3 className="font-bold text-xl text-foreground">{prefilledProduct}</h3>
                  <p className="text-muted-foreground">📍 {city} • Average Price: GH₵{suggestedPrice}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="outline" className="text-xs">Active Market</Badge>
                    <Badge variant="outline" className="text-xs">Multiple Sellers</Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Sellers List */}
          <div className="space-y-4">
            {sellersLoading ? (
              // Loading skeletons
              Array(3).fill(0).map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      <Skeleton className="w-12 h-12 rounded-full" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-48" />
                      </div>
                      <Skeleton className="w-20 h-8" />
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : sellers.length > 0 ? (
              sellers.map((seller) => (
                <Card key={seller.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => handleSelectSeller(seller)}>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      <Avatar className="w-12 h-12">
                        <AvatarFallback className="bg-green-100 text-green-600">
                          {seller.name.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold">{seller.name}</h3>
                          {seller.isVerified && <Badge variant="secondary" className="text-xs">✓</Badge>}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {seller.distance}km away
                          </span>
                          <span className="flex items-center gap-1">
                            <Star className="w-3 h-3" />
                            {seller.rating} ({seller.reviewCount})
                          </span>
                        </div>
                        <p className="text-sm font-medium text-green-600 mt-1">GH₵{seller.averagePrice}</p>
                      </div>
                      <Button size="sm" className="bg-green-600 hover:bg-green-700">
                        Select
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <Store className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="font-semibold mb-2">No sellers found</h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    We couldn't find sellers for {prefilledProduct} in {city}
                  </p>
                  <Button variant="outline" onClick={() => setLocation('/seller-discovery')}>
                    Browse All Sellers
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </PremiumInnerLayout>
    );
  }

  return (
    <PremiumInnerLayout
      title="Create Order"
      subtitle={selectedSeller ? `Order from ${selectedSeller.name}` : "Complete your order details"}
      backUrl="/prices"
      backLabel="Back to Prices"
      seo={{
        description: `Create your order for ${orderData.productName} with secure payment options. Complete order details and confirm purchase.`,
        keywords: `Ghana order, ${orderData.productName}, cash payment, marketplace order`,
        ogTitle: `Create Order - ${orderData.productName} | Empawa`,
        ogDescription: `Order ${orderData.productName} from ${selectedSeller?.name || 'verified seller'} with cash payment`
      }}
      headerActions={
        <div className="flex items-center space-x-2">
          {selectedSeller && (
            <Badge variant="secondary" className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-100">
              ✓ {selectedSeller.name}
            </Badge>
          )}
          <Button 
            variant="outline" 
            size="sm" 
            onClick={goBackToSellerSelection}
            data-testid="change-seller-button"
          >
            Change Seller
          </Button>
        </div>
      }
    >
      <div className="max-w-2xl mx-auto" data-testid="order-create-page">

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="w-5 h-5" />
              Order Details
            </CardTitle>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* Product Information */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="productName">Product Name *</Label>
                <Input
                  id="productName"
                  value={orderData.productName}
                  onChange={(e) => updateOrderData('productName', e.target.value)}
                  placeholder="What are you buying?"
                  data-testid="product-name-input"
                />
              </div>
              
              {/* Selected Seller Display */}
              {selectedSeller && (
                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                  <Label className="text-green-700 dark:text-green-300">Selected Seller</Label>
                  <div className="flex items-center gap-3 mt-2">
                    <Avatar className="w-10 h-10">
                      <AvatarFallback className="bg-green-100 text-green-600">
                        {selectedSeller.name.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold">{selectedSeller.name}</h4>
                        {selectedSeller.isVerified && <Badge variant="secondary" className="text-xs">✓</Badge>}
                      </div>
                      <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {selectedSeller.distance}km away
                        </span>
                        <span className="flex items-center gap-1">
                          <Star className="w-3 h-3" />
                          {selectedSeller.rating} ({selectedSeller.reviewCount})
                        </span>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" onClick={goBackToSellerSelection}>
                      Change
                    </Button>
                  </div>
                </div>
              )}
              
              <div>
                <Label htmlFor="quantity">Quantity *</Label>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  value={orderData.quantity}
                  onChange={(e) => updateOrderData('quantity', parseInt(e.target.value) || 1)}
                  data-testid="quantity-input"
                />
              </div>
            </div>

            {/* Payment Type */}
            <div className="space-y-3">
              <Label>Payment Method</Label>
              <RadioGroup 
                value={orderData.paymentType} 
                onValueChange={(value) => updateOrderData('paymentType', value)}
                data-testid="payment-type-radio"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="cash" id="cash" />
                  <Label htmlFor="cash" className="flex items-center gap-2 cursor-pointer">
                    <DollarSign className="w-4 h-4" />
                    Cash Payment
                    <Badge variant="secondary">Available</Badge>
                  </Label>
                </div>
              </RadioGroup>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                💡 Mobile Money payments coming soon
              </p>
            </div>

            {/* Notes */}
            <div>
              <Label htmlFor="notes">Additional Notes (Optional)</Label>
              <Textarea
                id="notes"
                value={orderData.notes}
                onChange={(e) => updateOrderData('notes', e.target.value)}
                placeholder="Any special instructions or preferences..."
                rows={3}
                data-testid="notes-input"
              />
            </div>

            {/* Total Amount */}
            <div>
              <Label htmlFor="totalAmount">Total Amount (GH₵)</Label>
              <Input
                id="totalAmount"
                type="number"
                step="0.01"
                value={orderData.totalAmount}
                onChange={(e) => updateOrderData('totalAmount', parseFloat(e.target.value) || 0)}
                data-testid="total-amount-input"
              />
            </div>

            {/* Order Summary */}
            <Card className="bg-gray-50 dark:bg-gray-800">
              <CardContent className="p-4">
                <h3 className="font-semibold mb-2">Order Summary</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Product:</span>
                    <span>{orderData.productName || 'Not specified'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Quantity:</span>
                    <span>{orderData.quantity}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Payment:</span>
                    <span className="capitalize">{orderData.paymentType}</span>
                  </div>
                  <div className="flex justify-between font-semibold pt-2 border-t">
                    <span>Status:</span>
                    <span className="text-orange-600">Pending Confirmation</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Submit Button */}
            <Button
              onClick={handleSubmit}
              disabled={createOrderMutation.isPending || !orderData.productName || !orderData.sellerName}
              className="w-full bg-ghana-green hover:bg-ghana-green/90"
              data-testid="confirm-order-button"
            >
              {createOrderMutation.isPending ? (
                <>
                  <AlertCircle className="w-4 h-4 mr-2 animate-spin" />
                  Creating Order...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Confirm Order
                </>
              )}
            </Button>

            <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
              By confirming, you agree to purchase this item with cash payment upon delivery/pickup.
            </p>
          </CardContent>
        </Card>
      </div>
    </PremiumInnerLayout>
  );
}