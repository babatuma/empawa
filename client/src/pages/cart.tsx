import { useState } from "react";
import { Link, useLocation } from "wouter";
import { ArrowLeft, Plus, Minus, Trash2, Calendar, Clock, ShoppingBag, Store, Zap, MapPin, CheckCircle, Phone, Shield, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import PremiumInnerLayout from "@/components/PremiumInnerLayout";
import { useCart } from "@/hooks/useCart";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

const formatCurrency = (amount: number) => `GH₵${amount.toFixed(2)}`;

// Tiered reservation fee calculation (Uber PM strategy)
const calculateReservationFee = (orderAmount: number) => {
  if (orderAmount <= 50) {
    return 0.50; // GH₵0.50 for orders up to GH₵50
  } else {
    return orderAmount * 0.015; // 1.5% for orders above GH₵50
  }
};

// Calculate total reservation fees for all sellers
const calculateTotalReservationFees = (sellers: any[]) => {
  return sellers.reduce((total, seller) => {
    return total + calculateReservationFee(seller.totalAmount);
  }, 0);
};

export default function Cart() {
  const [, setLocation] = useLocation();
  const { cartBySeller, totalItems, totalAmount, updateQuantity, removeFromCart, clearSellerItems } = useCart();
  const { toast } = useToast();
  const [pickupTimes, setPickupTimes] = useState<{[sellerId: number]: string}>({});
  const [specialInstructions, setSpecialInstructions] = useState<{[sellerId: number]: string}>({});
  const [reservedSellers, setReservedSellers] = useState<Set<number>>(new Set());
  const [isReserveMode, setIsReserveMode] = useState(true); // Default to premium service
  const [payingReservation, setPayingReservation] = useState<number | null>(null);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [paymentProvider, setPaymentProvider] = useState<'mtn_momo' | 'vodafone_cash'>('mtn_momo');
  const [showOnboarding, setShowOnboarding] = useState(false);

  // Smart pickup time suggestions (Uber-style)
  const getSmartPickupTimes = () => {
    const now = new Date();
    const suggestions = [
      { label: "In 30 minutes", value: new Date(now.getTime() + 30 * 60000) },
      { label: "In 1 hour", value: new Date(now.getTime() + 60 * 60000) },
      { label: "In 2 hours", value: new Date(now.getTime() + 120 * 60000) },
      { label: "Tomorrow morning", value: new Date(now.getTime() + 24 * 60 * 60000) }
    ];
    return suggestions;
  };

  const handleReserveAll = () => {
    // Reserve all remaining sellers
    const unreservedSellers = cartBySeller.filter(seller => !reservedSellers.has(seller.id));
    const newReserved = new Set(reservedSellers);
    unreservedSellers.forEach(seller => newReserved.add(seller.id));
    setReservedSellers(newReserved);

    toast({
      title: "🎯 All Reservations Confirmed!",
      description: `${totalItems} items reserved from ${cartBySeller.length} sellers`,
      duration: 4000,
    });
    setLocation("/reservations");
  };

  // Mobile Money payment mutation
  const payReservationFee = useMutation({
    mutationFn: async (params: {
      sellerId: number;
      amount: number;
      phoneNumber: string;
      provider: 'mtn_momo' | 'vodafone_cash';
    }) => {
      return await apiRequest('/api/payments/mobile-money/initiate', 'POST', {
        provider: params.provider,
        phoneNumber: params.phoneNumber,
        amount: params.amount.toString(),
        description: `Empawa Reservation Fee - Seller: ${cartBySeller.find(s => s.id === params.sellerId)?.name}`
      }) as any;
    },
    onSuccess: (data, variables) => {
      if (data.success) {
        setReservedSellers(prev => new Set(prev).add(variables.sellerId));
        setPayingReservation(null);
        toast({
          title: "🎯 Reservation Payment Sent!",
          description: `Check your phone for ${variables.provider.replace('_', ' ').toUpperCase()} payment prompt`,
          duration: 4000,
        });
      } else {
        toast({
          title: "Payment Failed",
          description: data.message || 'Could not process payment',
          variant: "destructive"
        });
      }
    },
    onError: (error) => {
      toast({
        title: "Payment Error",
        description: error.message || 'Could not connect to payment service',
        variant: "destructive"
      });
    }
  });

  const handleReserveSeller = (sellerId: number) => {
    if (!phoneNumber || phoneNumber.length < 10) {
      toast({
        title: "Phone Number Required",
        description: "Please enter your mobile money number to pay reservation fee",
        variant: "destructive"
      });
      return;
    }

    const seller = cartBySeller.find(s => s.id === sellerId);
    if (!seller) return;

    const fee = calculateReservationFee(seller.totalAmount);
    
    payReservationFee.mutate({
      sellerId,
      amount: fee,
      phoneNumber,
      provider: paymentProvider
    });

    setPayingReservation(sellerId);
  };

  // Get emoji for product category
  const getProductEmoji = (category: string = '') => {
    const emojiMap: {[key: string]: string} = {
      'rice': '🍚', 'tomato': '🍅', 'gari': '🌾', 
      'plantain': '🍌', 'yam': '🍠', 'onion': '🧅'
    };
    return emojiMap[category.toLowerCase()] || '🛒';
  };

  if (cartBySeller.length === 0) {
    return (
      <PremiumInnerLayout
        title="Shopping Cart"
        subtitle="Your cart is empty"
        backUrl="/shop"
        backLabel="Back to Shop"
        seo={{
          description: "Review your shopping cart items and proceed to checkout with Ghana's mobile money payment options",
          keywords: "Ghana shopping cart, mobile money, MTN MoMo, Vodafone Cash, checkout",
          ogTitle: "Shopping Cart - Empawa",
          ogDescription: "Complete your purchase with secure mobile money payments"
        }}
      >
        <div className="max-w-md mx-auto">
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
              <ShoppingBag className="w-12 h-12 text-gray-400" />
            </div>
            <h2 className="text-2xl font-bold mb-3 text-gray-900 dark:text-white">Your cart is empty</h2>
            <p className="text-muted-foreground mb-8 text-lg">Browse products and add items to get started</p>
            <Button 
              onClick={() => setLocation("/shop")} 
              className="bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white font-bold py-4 px-8 text-lg rounded-xl shadow-lg"
              size="lg"
              data-testid="start-shopping-button"
            >
              <Zap className="w-5 h-5 mr-2" />
              Start Shopping
            </Button>
          </div>
        </div>
      </PremiumInnerLayout>
    );
  }

  return (
    <PremiumInnerLayout
      title={isReserveMode ? 'Reserve & Pickup' : 'Shopping Cart'}
      subtitle={`${formatCurrency(totalAmount)} • ${totalItems} items from ${cartBySeller.length} seller${cartBySeller.length > 1 ? 's' : ''}`}
      backUrl="/shop"
      backLabel="Back to Shop"
      seo={{
        description: `Complete your ${formatCurrency(totalAmount)} purchase with ${totalItems} items using Ghana's mobile money payment options`,
        keywords: "Ghana shopping cart, mobile money, MTN MoMo, Vodafone Cash, Reserve and Pickup, checkout",
        ogTitle: `${isReserveMode ? 'Reserve & Pickup' : 'Shopping Cart'} - ${formatCurrency(totalAmount)} | Empawa`,
        ogDescription: `${totalItems} items ready for ${isReserveMode ? 'reservation and pickup' : 'traditional shopping'}`
      }}
      headerActions={
        <div className="flex items-center space-x-2">
          <Badge 
            variant={isReserveMode ? "default" : "secondary"}
            className={`text-xs px-3 py-1 ${
              isReserveMode 
                ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-100' 
                : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
            }`}
          >
            {isReserveMode ? '🎯 Premium Service' : '🛒 Traditional'}
          </Badge>
        </div>
      }
    >
      <div className="max-w-4xl mx-auto">
        {/* Service Mode Summary */}
        <div className="mb-6">
          <Card className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 border-0">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-3">
                <ShoppingBag className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold mb-2 text-foreground">{formatCurrency(totalAmount)}</h2>
              <p className="text-muted-foreground text-sm mb-3">
                {totalItems} items from {cartBySeller.length} seller{cartBySeller.length > 1 ? 's' : ''}
              </p>
              <div className="inline-flex items-center bg-white/70 backdrop-blur-sm rounded-full px-4 py-2">
                <p className="text-xs font-medium text-gray-700 dark:text-gray-300">
                  {isReserveMode ? '🎯 No queues, no searching - guaranteed pickup' : '🛒 Queue and search at the market'}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
          {/* Service Mode Toggle with Onboarding */}
          <Card className="mb-6 border-2">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-bold text-lg">Choose Your Experience</h3>
                  <p className="text-sm text-muted-foreground">How do you want to shop today?</p>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setShowOnboarding(true)}
                  className="text-xs"
                  data-testid="button-help-onboarding"
                >
                  Need help?
                </Button>
              </div>
              
              {/* Quick Onboarding Explanation */}
              {showOnboarding && (
                <div className="mb-4 p-4 bg-gradient-to-r from-blue-50 to-green-50 dark:from-blue-900/20 dark:to-green-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-bold text-blue-900 dark:text-blue-100">🎯 Empawa Shopping Modes</h4>
                    <Button variant="ghost" size="sm" onClick={() => setShowOnboarding(false)} className="text-xs">×</Button>
                  </div>
                  <div className="space-y-3 text-sm">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="bg-white dark:bg-gray-800 p-3 rounded-lg border">
                        <div className="font-semibold text-gray-900 dark:text-white mb-2">🛒 Traditional Shopping</div>
                        <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                          <li>• Browse and compare prices</li>
                          <li>• Queue at each seller</li>
                          <li>• Negotiate on the spot</li>
                          <li>• <strong className="text-green-600">Completely FREE</strong></li>
                        </ul>
                        <div className="text-xs text-blue-600 mt-2">Perfect for: Casual shoppers, price hunters</div>
                      </div>
                      
                      <div className="bg-white dark:bg-gray-800 p-3 rounded-lg border">
                        <div className="font-semibold text-gray-900 dark:text-white mb-2">⚡ Premium Reserve & Pickup</div>
                        <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                          <li>• Skip all queues</li>
                          <li>• Items guaranteed ready</li>
                          <li>• Direct seller contact</li>
                          <li>• <strong className="text-blue-600">Small service fee</strong></li>
                        </ul>
                        <div className="text-xs text-blue-600 mt-2">Perfect for: Busy people, serious buyers</div>
                      </div>
                    </div>
                    <div className="text-center text-xs text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-blue-900/40 p-2 rounded">
                      <strong>💡 Pro Tip:</strong> Start with Premium for your first order - once you experience skip-the-hunt shopping, you won't go back!
                    </div>
                    
                    <div className="mt-3 p-3 bg-gradient-to-r from-red-50 via-yellow-50 to-green-50 dark:from-red-900/20 dark:via-yellow-900/20 dark:to-green-900/20 rounded-lg border">
                      <h5 className="font-semibold text-sm mb-2">🏆 Seller Trust Levels Explained</h5>
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <div className="text-center p-2 bg-red-100 dark:bg-red-900/30 rounded">
                          <div className="font-bold text-red-700 dark:text-red-400">🔴 New</div>
                          <div className="text-red-600 dark:text-red-400">Basic verification</div>
                          <div className="text-red-500">Max GH₵50/order</div>
                        </div>
                        <div className="text-center p-2 bg-yellow-100 dark:bg-yellow-900/30 rounded">
                          <div className="font-bold text-yellow-700 dark:text-yellow-400">🟡 Trusted</div>
                          <div className="text-yellow-600 dark:text-yellow-400">+ Guarantor/Stall</div>
                          <div className="text-yellow-500">Max GH₵200/order</div>
                        </div>
                        <div className="text-center p-2 bg-green-100 dark:bg-green-900/30 rounded">
                          <div className="font-bold text-green-700 dark:text-green-400">🟢 Verified</div>
                          <div className="text-green-600 dark:text-green-400">+ Business reg</div>
                          <div className="text-green-500">No limits</div>
                        </div>
                      </div>
                      <div className="text-center text-xs text-gray-600 dark:text-gray-400 mt-2">
                        Higher trust = More customers • Bigger orders • Better visibility
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setIsReserveMode(false)}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    !isReserveMode 
                      ? 'border-green-500 bg-green-50 dark:bg-green-900/20' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center mb-2">
                    <ShoppingBag className="w-5 h-5 mr-2" />
                    <span className="font-semibold">Browse & Buy</span>
                  </div>
                  <p className="text-xs text-muted-foreground">Queue and search at each seller - traditional market experience</p>
                  <div className="text-sm font-bold text-green-600 mt-2">FREE</div>
                </button>
                
                <button
                  onClick={() => setIsReserveMode(true)}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    isReserveMode 
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center mb-2">
                    <Zap className="w-5 h-5 mr-2" />
                    <span className="font-semibold">Reserve & Pickup</span>
                  </div>
                  <p className="text-xs text-muted-foreground">No queues, no searching - items guaranteed ready</p>
                  <div className="text-sm font-bold text-blue-600 mt-2">Premium Service</div>
                </button>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            {/* Seller Cards - Visual First */}
          {cartBySeller.map((seller) => {
            const isReserved = reservedSellers.has(seller.id);
            return (
              <Card key={seller.id} className={`overflow-hidden transition-all duration-300 ${
                isReserved ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'hover:shadow-lg'
              }`}>
                <CardHeader className={`pb-4 ${
                  isReserved ? 'bg-green-100 dark:bg-green-900/30' : 'bg-gray-50 dark:bg-gray-800'
                }`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="relative">
                        <Avatar className="w-12 h-12">
                          <AvatarFallback className={`text-white font-bold ${
                            isReserved ? 'bg-green-500' : 'bg-gradient-to-br from-orange-400 to-red-500'
                          }`}>
                            {seller.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        {isReserved && (
                          <div className="absolute -top-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                            <CheckCircle className="w-4 h-4 text-white" />
                          </div>
                        )}
                      </div>
                      <div>
                        <div className="flex items-center space-x-2 mb-1">
                          <h3 className="font-bold text-lg">{seller.name}</h3>
                          {/* Progressive Trust Verification Badges */}
                          <div className="flex items-center space-x-1">
                            {/* Seller Tier Badge - Green/Yellow/Red */}
                            <Badge 
                              variant="secondary" 
                              className={`text-xs ${
                                // Mock tier logic - in real app, get from seller data
                                seller.id % 3 === 0 
                                  ? 'bg-green-100 text-green-700 border-green-300' // Green tier
                                  : seller.id % 2 === 0
                                  ? 'bg-yellow-100 text-yellow-700 border-yellow-300' // Yellow tier
                                  : 'bg-red-100 text-red-700 border-red-300' // Red tier
                              }`}
                            >
                              <Shield className="w-3 h-3 mr-1" />
                              {seller.id % 3 === 0 ? 'Verified' : seller.id % 2 === 0 ? 'Trusted' : 'New'}
                            </Badge>
                            
                            {/* Additional Verification Badges */}
                            {seller.id % 3 === 0 && (
                              <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-700 border-blue-300">
                                <Phone className="w-3 h-3 mr-1" />
                                Ghana Card
                              </Badge>
                            )}
                            
                            {seller.id % 2 === 0 && (
                              <Badge variant="secondary" className="text-xs bg-purple-100 text-purple-700 border-purple-300">
                                Guarantor
                              </Badge>
                            )}
                            
                            <Badge variant="secondary" className="text-xs bg-yellow-100 text-yellow-700 border-yellow-300">
                              4.8★
                            </Badge>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                          <MapPin className="w-3 h-3" />
                          <span>0.8km away • 97% reliability</span>
                          {isReserved && <span className="text-green-600 font-medium">• Reserved</span>}
                        </div>
                        {/* Transaction Limits Display */}
                        <div className="text-xs text-gray-500 mt-1">
                          {seller.id % 3 === 0 ? (
                            <span className="text-green-600">✓ No order limits • Full platform access</span>
                          ) : seller.id % 2 === 0 ? (
                            <span className="text-yellow-600">⚠ Max GH₵200 per order • 5 orders/day</span>
                          ) : (
                            <span className="text-red-600">⚠ Max GH₵50 per order • Cash-on-delivery only</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-green-600">{formatCurrency(seller.totalAmount)}</div>
                      <p className="text-xs text-muted-foreground">{seller.items.length} item{seller.items.length > 1 ? 's' : ''}</p>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="p-4 space-y-4">
                  {/* Visual Items List */}
                  <div className="space-y-3">
                    {seller.items.map((item) => {
                      return (
                        <div key={`${item.id}-${item.sellerId}`} className="flex items-center p-4 bg-white dark:bg-gray-700 rounded-xl shadow-sm border border-gray-100 dark:border-gray-600">
                          {/* Product Visual */}
                          <div className="w-12 h-12 bg-gray-100 dark:bg-gray-600 rounded-lg flex items-center justify-center mr-4">
                            <span className="text-2xl">{getProductEmoji(item.category)}</span>
                          </div>
                          
                          <div className="flex-1">
                            <h4 className="font-bold text-lg">{item.productName}</h4>
                            <p className="text-sm text-muted-foreground">{formatCurrency(item.price)} per {item.unit}</p>
                          </div>
                          
                          {/* Quantity Controls */}
                          <div className="flex items-center space-x-3">
                            <div className="flex items-center space-x-2 bg-gray-100 dark:bg-gray-600 rounded-full p-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="w-8 h-8 p-0 hover:bg-red-100 rounded-full"
                                onClick={() => updateQuantity(item.id, item.sellerId, item.quantity - 1)}
                              >
                                <Minus className="w-4 h-4" />
                              </Button>
                              
                              <span className="font-bold text-lg min-w-[24px] text-center">{item.quantity}</span>
                              
                              <Button
                                variant="ghost"
                                size="sm"
                                className="w-8 h-8 p-0 hover:bg-green-100 rounded-full"
                                onClick={() => updateQuantity(item.id, item.sellerId, item.quantity + 1)}
                              >
                                <Plus className="w-4 h-4" />
                              </Button>
                            </div>
                            
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-red-500 hover:text-red-700 hover:bg-red-50 w-8 h-8 p-0 rounded-full"
                              onClick={() => removeFromCart(item.id, item.sellerId)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Smart Pickup Time Selection */}
                  <div className="space-y-3">
                    <Label className="text-sm font-medium flex items-center">
                      <Clock className="w-4 h-4 mr-2" />
                      When do you want to pickup?
                    </Label>
                    
                    {/* Quick Time Buttons */}
                    <div className="grid grid-cols-2 gap-2">
                      {getSmartPickupTimes().map((timeOption, idx) => (
                        <Button
                          key={idx}
                          variant={pickupTimes[seller.id] === timeOption.value.toISOString().slice(0, 16) ? "default" : "outline"}
                          size="sm"
                          className="text-sm"
                          onClick={() => setPickupTimes(prev => ({ 
                            ...prev, 
                            [seller.id]: timeOption.value.toISOString().slice(0, 16) 
                          }))}
                        >
                          {timeOption.label}
                        </Button>
                      ))}
                    </div>
                    
                    {/* Custom Time Input */}
                    <Input
                      type="datetime-local"
                      className="text-sm"
                      placeholder="Or choose custom time..."
                      min={new Date().toISOString().slice(0, 16)}
                      value={pickupTimes[seller.id] || ''}
                      onChange={(e) => setPickupTimes(prev => ({ ...prev, [seller.id]: e.target.value }))}
                    />
                  </div>

                  {/* Seller Contact & Safety Info */}
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-200 dark:border-blue-800">
                    <div className="flex items-center mb-3">
                      <Shield className="w-5 h-5 text-blue-600 mr-2" />
                      <span className="font-semibold text-blue-900 dark:text-blue-100">Safety-First Pickup Details</span>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center">
                        <MapPin className="w-4 h-4 text-green-600 mr-2" />
                        <span><strong>Stall Location:</strong> Block A, Stall 23 - Kejetia Market</span>
                      </div>
                      <div className="flex items-center">
                        <Phone className="w-4 h-4 text-green-600 mr-2" />
                        <span><strong>Contact:</strong> +233 24 123 4567</span>
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-4 h-4 text-green-600 mr-2" />
                        <span><strong>Operating Hours:</strong> 6:00 AM - 6:00 PM</span>
                      </div>
                      <div className="text-xs text-blue-700 dark:text-blue-300 mt-2 p-2 bg-blue-100 dark:bg-blue-900/40 rounded">
                        <strong>🛡️ Safety Policy:</strong> Pickup ONLY at verified stall location during business hours. Never meet at private locations.
                      </div>
                    </div>
                  </div>

                  {/* Two-Way Accountability System */}
                  <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-xl border border-orange-200 dark:border-orange-800">
                    <div className="flex items-center mb-3">
                      <Shield className="w-5 h-5 text-orange-600 mr-2" />
                      <span className="font-semibold text-orange-900 dark:text-orange-100">Accountability Promise</span>
                    </div>
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="bg-white dark:bg-gray-800 p-3 rounded-lg border">
                          <div className="font-medium text-sm text-green-700 dark:text-green-400 mb-1">✅ Seller Commitment</div>
                          <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                            <li>• Items ready at scheduled time</li>
                            <li>• Available at stall location</li>
                            <li>• Quality as advertised</li>
                          </ul>
                          <div className="text-xs text-orange-600 dark:text-orange-400 mt-2">
                            <strong>No-show penalty:</strong> -5 rating points + temporary suspension
                          </div>
                        </div>
                        
                        <div className="bg-white dark:bg-gray-800 p-3 rounded-lg border">
                          <div className="font-medium text-sm text-blue-700 dark:text-blue-400 mb-1">🎯 Your Commitment</div>
                          <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                            <li>• Arrive within pickup window</li>
                            <li>• Complete payment for items</li>
                            <li>• Respectful interaction</li>
                          </ul>
                          <div className="text-xs text-orange-600 dark:text-orange-400 mt-2">
                            <strong>No-show consequence:</strong> Reservation fee forfeited
                          </div>
                        </div>
                      </div>
                      
                      <div className="text-xs text-orange-700 dark:text-orange-300 bg-orange-100 dark:bg-orange-900/40 p-2 rounded text-center">
                        <strong>🤝 Fair System:</strong> Both parties commit to show up. This keeps the platform reliable for everyone.
                      </div>
                    </div>
                  </div>

                  {/* Reserve Button - Only show if Reserve Mode is selected */}
                  {isReserveMode && (
                    <div className="pt-3 border-t">
                      <div className="flex justify-between items-center mb-3">
                        <div>
                          <div className="text-sm font-medium">Reserve & Pickup Service</div>
                          <div className="text-xs text-muted-foreground">
                            {seller.totalAmount <= 50 
                              ? `GH₵0.50 flat fee (${(0.50/seller.totalAmount*100).toFixed(1)}% of order)`
                              : `1.5% of order value`
                            }
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-green-600">
                            {formatCurrency(calculateReservationFee(seller.totalAmount))}
                          </div>
                          <div className="text-xs text-muted-foreground">service fee</div>
                        </div>
                      </div>

                      {/* Mobile Money Payment Form */}
                      {!isReserved && (
                        <div className="space-y-4 mb-4">
                          <div className="grid grid-cols-2 gap-3">
                            <button
                              onClick={() => setPaymentProvider('mtn_momo')}
                              className={`p-3 rounded-lg border-2 text-center transition-all ${
                                paymentProvider === 'mtn_momo'
                                  ? 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20'
                                  : 'border-gray-200 hover:border-gray-300'
                              }`}
                            >
                              <div className="text-lg font-bold text-yellow-600">MTN</div>
                              <div className="text-xs text-muted-foreground">Mobile Money</div>
                            </button>
                            <button
                              onClick={() => setPaymentProvider('vodafone_cash')}
                              className={`p-3 rounded-lg border-2 text-center transition-all ${
                                paymentProvider === 'vodafone_cash'
                                  ? 'border-red-500 bg-red-50 dark:bg-red-900/20'
                                  : 'border-gray-200 hover:border-gray-300'
                              }`}
                            >
                              <div className="text-lg font-bold text-red-600">Vodafone</div>
                              <div className="text-xs text-muted-foreground">Cash</div>
                            </button>
                          </div>
                          <div>
                            <Label className="text-sm font-medium flex items-center">
                              <CreditCard className="w-4 h-4 mr-2" />
                              Mobile Money Number
                            </Label>
                            <Input
                              type="tel"
                              placeholder="0241234567 or +233241234567"
                              value={phoneNumber}
                              onChange={(e) => setPhoneNumber(e.target.value)}
                              className="mt-1"
                              data-testid="input-phone-number"
                            />
                            <p className="text-xs text-muted-foreground mt-1">
                              Payment prompt will be sent to this number
                            </p>
                          </div>
                        </div>
                      )}
                      
                      {isReserved ? (
                        <div className="bg-green-500 text-white p-4 rounded-xl flex items-center justify-center space-x-2">
                          <CheckCircle className="w-5 h-5" />
                          <span className="font-bold">Reserved! Guaranteed pickup</span>
                        </div>
                      ) : (
                        <Button
                          className="w-full bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white font-bold py-4 rounded-xl shadow-lg"
                          size="lg"
                          onClick={() => handleReserveSeller(seller.id)}
                          disabled={!pickupTimes[seller.id] || payReservationFee.isPending || payingReservation === seller.id}
                          data-testid={`button-reserve-seller-${seller.id}`}
                        >
                          {payingReservation === seller.id ? (
                            <>
                              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                              Processing Payment...
                            </>
                          ) : (
                            <>
                              <Zap className="w-5 h-5 mr-2" />
                              Pay {formatCurrency(calculateReservationFee(seller.totalAmount))} with {paymentProvider === 'mtn_momo' ? 'MTN MoMo' : 'Vodafone Cash'}
                            </>
                          )}
                        </Button>
                      )}
                    </div>
                  )}
                  
                  {/* Browse & Buy Mode - Simple View */}
                  {!isReserveMode && (
                    <div className="pt-3 border-t">
                      <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-xl text-center">
                        <ShoppingBag className="w-6 h-6 mx-auto mb-2 text-gray-400" />
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Traditional Shopping</p>
                        <p className="text-xs text-muted-foreground mt-1">Browse and buy these items when you arrive at the market</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}

          {/* Footer Actions - Sticky */}
          <div className="sticky bottom-4 z-10">
            <Card className="border-0 shadow-2xl bg-white dark:bg-gray-800">
              <CardContent className="p-6">
                <div className="text-center mb-4">
                  <div className="space-y-1 mb-3">
                    <div className="text-sm text-muted-foreground flex justify-between">
                      <span>Subtotal</span>
                      <span>{formatCurrency(totalAmount)}</span>
                    </div>
                    {isReserveMode && (
                      <div className="text-sm text-muted-foreground flex justify-between">
                        <span>Reserve & Pickup service</span>
                        <span>{formatCurrency(calculateTotalReservationFees(cartBySeller))}</span>
                      </div>
                    )}
                    <div className="border-t pt-2">
                      <div className="text-2xl font-bold text-green-600 flex justify-between">
                        <span>Total</span>
                        <span>{formatCurrency(isReserveMode ? totalAmount + calculateTotalReservationFees(cartBySeller) : totalAmount)}</span>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {isReserveMode 
                      ? 'Premium service: Skip the hunt, guaranteed pickup • Serious buyers only' 
                      : 'Traditional shopping - browse and negotiate at the market • Completely free'
                    }
                  </p>
                </div>
                
                <div className="space-y-3">
                  {reservedSellers.size === cartBySeller.length ? (
                    <div className="bg-gradient-to-r from-green-500 to-blue-500 text-white p-4 rounded-xl text-center">
                      <CheckCircle className="w-6 h-6 mx-auto mb-2" />
                      <p className="font-bold text-lg">All Items Reserved!</p>
                      <p className="text-sm opacity-90">You can pickup from sellers at your scheduled times</p>
                    </div>
                  ) : (
                    <Button 
                      className="w-full bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white font-bold py-4 text-lg rounded-xl shadow-lg"
                      onClick={handleReserveAll}
                      size="lg"
                    >
                      <Zap className="w-5 h-5 mr-2" />
                      Reserve All Remaining
                    </Button>
                  )}
                  
                  <Button 
                    variant="outline" 
                    className="w-full py-3 rounded-xl" 
                    onClick={() => setLocation("/shop")}
                  >
                    Continue Shopping
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </PremiumInnerLayout>
  );
}