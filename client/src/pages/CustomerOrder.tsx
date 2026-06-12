import { useState, useEffect, useRef } from 'react';
import { useParams, useLocation } from 'wouter';
import { useQuery, useMutation } from '@tanstack/react-query';
import { normalizeGhanaPhone, validateGhanaPhone } from '@shared/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  ShoppingCart, 
  Plus, 
  Minus, 
  Phone, 
  MessageSquare,
  MapPin,
  Clock,
  Users,
  ChefHat,
  Star,
  Bike,
  Store,
  CreditCard,
  QrCode,
  Coins
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { analytics } from '@/lib/analytics';

// Types for menu items
interface MenuItem {
  id: number;
  sellerId: number;
  name: string;
  description: string;
  category: string;
  price: number;
  preparationTime: number;
  imageUrl: string;
  ingredients: string[];
  isAvailable: boolean;
  isSpecial: boolean;
  spiceLevel: 'mild' | 'medium' | 'hot';
  isVegetarian: boolean;
  allergens: string[];
  calories: number;
  popularity: number;
  rating: number;
  reviewCount: number;
}

interface CartItem {
  menuItemId: number;
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  notes?: string;
}

// Ghana phone number validation - unified with QR order flow
const checkoutSchema = z.object({
  customerName: z.string().min(1, "Name is required"),
  customerPhone: z.string()
    .transform((phone) => normalizeGhanaPhone(phone))
    .refine((phone) => validateGhanaPhone(phone), {
      message: 'Please enter a valid Ghana phone number (+233XXXXXXXXX, 0XXXXXXXXX, or 233XXXXXXXXX)'
    }),
  orderType: z.enum(['pickup', 'delivery']),
  specialInstructions: z.string().optional(),
  paymentMethod: z.enum(['cash', 'mtn_momo', 'vodafone_cash']).default('cash'),
  momoPhone: z.string().optional()
});

export default function CustomerOrder() {
  const { sellerId: rawSellerId } = useParams<{ sellerId: string }>();
  const [location] = useLocation();
  const { toast } = useToast();
  const categoryRefs = useRef<Record<string, HTMLDivElement | null>>({});
  
  // Validate and fallback sellerId to prevent undefined errors
  const sellerId = rawSellerId && rawSellerId !== 'undefined' ? rawSellerId : '1';
  
  // Redirect to home if sellerId is still invalid
  useEffect(() => {
    if (!sellerId || sellerId === 'undefined') {
      console.warn('Invalid sellerId, redirecting to home');
      window.location.href = '/';
    }
  }, [sellerId]);
  
  // QR Context Detection - detect if user came from QR or direct navigation
  const urlParams = new URLSearchParams(window.location.search);
  const isQREntry = urlParams.has('qr') || location.includes('qr-order') || 
                    sessionStorage.getItem('empawa_qr_session') === 'true';
  const qrCode = urlParams.get('qr') || `QR${sellerId}`;
  
  // Set QR session flag for persistence across redirects
  useEffect(() => {
    if (urlParams.has('qr') || location.includes('qr-order')) {
      sessionStorage.setItem('empawa_qr_session', 'true');
    }
  }, [location, urlParams]);
  
  // Anonymous user tracking for QR users
  const anonRef = analytics.getAnonRef();
  
  // Coin reward system for QR users
  const COIN_RATES = {
    MENU_VIEW: 5,
    ADD_TO_CART: 2,
    ORDER_COMPLETE: 25,
    COIN_TO_CEDI: 0.05
  };
  
  const [sessionCoins, setSessionCoins] = useState(0);
  const [hasViewedMenu, setHasViewedMenu] = useState(() => {
    return sessionStorage.getItem(`empawa_menu_viewed_${sellerId}`) === 'true';
  });
  
  // Fetch accumulated anonymous coins for QR users
  const { data: anonCoins = [] } = useQuery({
    queryKey: ['/api/coins/anon', anonRef],
    queryFn: async () => {
      try {
        const response = await fetch(`/api/analytics/anon-coins?anonRef=${anonRef}`);
        if (!response.ok) return [];
        return response.json();
      } catch {
        return [];
      }
    },
    enabled: isQREntry && !!anonRef
  });
  
  // Calculate total accumulated coins
  const serverCoins = anonCoins.reduce((sum: number, coin: any) => sum + (coin.coins || 0), 0);
  const totalCoins = serverCoins + sessionCoins;
  
  // Cart state with localStorage persistence (offline-first)
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(`cart_${sellerId}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  
  const [showCheckout, setShowCheckout] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>('');
  const [showOrderSuccess, setShowOrderSuccess] = useState(false);
  const [orderResult, setOrderResult] = useState<any>(null);
  
  // Save cart to localStorage
  useEffect(() => {
    localStorage.setItem(`cart_${sellerId}`, JSON.stringify(cart));
  }, [cart, sellerId]);
  
  // Fetch seller menu
  const { data: menuItems = [], isLoading: menuLoading } = useQuery<MenuItem[]>({
    queryKey: ['/api/food/menu', sellerId],
    enabled: !!sellerId
  });
  
  // Track menu view when data loads (once per session) for QR users
  useEffect(() => {
    if (menuItems.length > 0 && !hasViewedMenu && isQREntry) {
      // Track menu view and award coins for anonymous users (once per session)
      analytics.logEvent('seller_discovery_opened', {
        seller_id: sellerId,
        source: 'qr_scan',
        qr_code: qrCode
      });
      analytics.logCoinsEarned(COIN_RATES.MENU_VIEW, 'qr_menu_view');
      setSessionCoins(prev => prev + COIN_RATES.MENU_VIEW);
      sessionStorage.setItem(`empawa_menu_viewed_${sellerId}`, 'true');
      setHasViewedMenu(true);
    }
  }, [menuItems.length, hasViewedMenu, isQREntry, sellerId, qrCode]);
  
  // Fetch seller data from API
  const { data: sellerData } = useQuery({
    queryKey: ['/api/sellers', sellerId],
    queryFn: () => fetch(`/api/sellers/${sellerId}`).then(r => r.json()),
    enabled: !!sellerId
  });

  // Fetch live queue status for all users
  const { data: queueStatus } = useQuery({
    queryKey: ['/api/queue/status', sellerId],
    queryFn: () => fetch(`/api/queue/status/${sellerId}`).then(r => r.json()),
    enabled: !!sellerId,
    refetchInterval: isQREntry ? 10000 : 30000 // More frequent polling for QR users
  });

  // Normalize queue data from API response for consistent display
  const count = (queueStatus?.position ?? queueStatus?.currentQueueLength ?? 0);
  const queueData = {
    peopleAhead: count,
    waitTime: queueStatus?.estimatedWaitTime != null ? 
      `${queueStatus.estimatedWaitTime} minutes` : 
      "5-10 minutes",
    status: count > 0 ? "Kitchen busy - popular!" : "Kitchen ready!"
  };

  // Seller info with fallback
  const sellerInfo = sellerData || {
    name: "Loading...",
    rating: 0,
    phone: "...",
    location: "...",
    hours: "7AM - 8PM"
  };
  
  // Cart functions
  const addToCart = (menuItem: MenuItem, quantity: number = 1, notes?: string) => {
    const existingIndex = cart.findIndex(item => item.menuItemId === menuItem.id);
    
    if (existingIndex >= 0) {
      const updatedCart = [...cart];
      updatedCart[existingIndex].quantity += quantity;
      updatedCart[existingIndex].totalPrice = updatedCart[existingIndex].quantity * menuItem.price;
      setCart(updatedCart);
    } else {
      const newItem: CartItem = {
        menuItemId: menuItem.id,
        name: menuItem.name,
        quantity,
        unitPrice: menuItem.price,
        totalPrice: quantity * menuItem.price,
        notes
      };
      setCart([...cart, newItem]);
    }
    
    // QR Analytics: Track item added to cart and award coins for QR users
    if (isQREntry) {
      analytics.logEvent('item_added_to_cart', {
        seller_id: sellerId,
        item_id: menuItem.id,
        item_name: menuItem.name,
        quantity,
        price: menuItem.price
      });
      analytics.logCoinsEarned(COIN_RATES.ADD_TO_CART, 'qr_add_to_cart');
      setSessionCoins(prev => prev + COIN_RATES.ADD_TO_CART);
    }
    
    toast({
      title: "Added to cart!",
      description: `${quantity}x ${menuItem.name}`
    });
  };
  
  const updateQuantity = (menuItemId: number, newQuantity: number) => {
    if (newQuantity === 0) {
      setCart(cart.filter(item => item.menuItemId !== menuItemId));
    } else {
      setCart(cart.map(item => 
        item.menuItemId === menuItemId
          ? { ...item, quantity: newQuantity, totalPrice: newQuantity * item.unitPrice }
          : item
      ));
    }
  };
  
  const getItemQuantity = (menuItemId: number) => {
    const item = cart.find(item => item.menuItemId === menuItemId);
    return item?.quantity || 0;
  };
  
  const cartTotal = cart.reduce((total, item) => total + item.totalPrice, 0);
  const cartItemCount = cart.reduce((total, item) => total + item.quantity, 0);
  
  // Order form
  const form = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: "",
      customerPhone: "",
      orderType: "pickup" as const,
      specialInstructions: "",
      paymentMethod: "cash" as const,
      momoPhone: ""
    }
  });
  
  // Temporarily disable conditional mobile money field to fix runtime error
  const selectedPaymentMethod = form.watch('paymentMethod');
  const isMobileMoneySelected = false;

  // Place order mutation
  const placeOrderMutation = useMutation({
    mutationFn: async (orderData: any) => {
      // Use QR-specific endpoint for QR orders, regular endpoint for in-app orders
      const endpoint = isQREntry ? '/api/ghana/track' : '/api/queue/orders';
      
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      });
      if (!response.ok) throw new Error('Failed to place order');
      return response.json();
    },
    onSuccess: (data: any) => {
      // Clear cart
      setCart([]);
      localStorage.removeItem(`cart_${sellerId}`);
      
      // QR Analytics: Track order completion and award coins for QR users
      if (isQREntry) {
        analytics.logEvent('order_created', {
          seller_id: sellerId,
          order_id: data.id,
          total_amount: cartTotal,
          items_count: cartItemCount,
          source: 'qr_scan'
        });
        analytics.logCoinsEarned(COIN_RATES.ORDER_COMPLETE, 'qr_order_placed');
        setSessionCoins(prev => prev + COIN_RATES.ORDER_COMPLETE);
        
        // Invalidate QR-specific caches to update conversion stats
        queryClient.invalidateQueries({ queryKey: ['/api/ghana'] });
        queryClient.invalidateQueries({ queryKey: ['/api/queue'] });
        queryClient.invalidateQueries({ queryKey: ['/api/queue/status', sellerId] });
        queryClient.invalidateQueries({ queryKey: ['/api/seller/qr-analytics'] });
        
        // Track QR conversion
        if (isQREntry) {
          fetch(`/api/qr/${qrCode}/conversion`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              orderId: data.id,
              anonRef,
              totalCoins,
              orderValue: cartTotal
            })
          }).catch(error => console.warn('QR conversion tracking failed:', error));
        }
      }
      
      toast({
        title: "Order placed successfully!",
        description: isQREntry ? 
          `Queue number: ${data.id}. You earned ${COIN_RATES.ORDER_COMPLETE} coins!` :
          `Queue number: ${data.id}`
      });
      
      // For QR users, store order result for signup nudge
      if (isQREntry) {
        setOrderResult(data);
        setShowOrderSuccess(true);
      }
      
      // Redirect to order tracking (implement later)
      console.log('Order created:', data);
    },
    onError: (error: any) => {
      toast({
        title: "Order failed",
        description: error.message || "Please try again",
        variant: "destructive"
      });
    }
  });
  
  const onSubmit = (data: any) => {
    if (cart.length === 0) {
      toast({
        title: "Cart is empty",
        description: "Please add items to your cart first",
        variant: "destructive"
      });
      return;
    }
    
    const orderData = {
      sellerId: parseInt(sellerId!),
      customerName: data.customerName,
      customerPhone: data.customerPhone,
      items: cart,
      orderType: data.orderType,
      specialInstructions: data.specialInstructions,
      paymentMethod: data.paymentMethod,
      momoPhone: (data.paymentMethod === 'mtn_momo' || data.paymentMethod === 'vodafone_cash') ? data.customerPhone : null
    };
    
    placeOrderMutation.mutate(orderData);
  };
  
  // Group menu items by category
  const menuByCategory = (menuItems as MenuItem[]).reduce((acc: Record<string, MenuItem[]>, item: MenuItem) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {});
  
  // Set initial active category
  useEffect(() => {
    const categories = Object.keys(menuByCategory);
    if (categories.length > 0 && !activeCategory) {
      setActiveCategory(categories[0]);
    }
  }, [menuByCategory, activeCategory]);
  
  // Scroll to category function
  const scrollToCategory = (category: string) => {
    setActiveCategory(category);
    const element = categoryRefs.current[category];
    if (element) {
      const offset = 140; // Account for fixed header + category nav
      const elementPosition = element.offsetTop - offset;
      window.scrollTo({
        top: elementPosition,
        behavior: 'smooth'
      });
    }
  };
  
  const getCategoryEmoji = (category: string) => {
    const emojiMap: Record<string, string> = {
      'main_dishes': '🍛',
      'snacks': '🍌',
      'beverages': '🥤',
      'breakfast': '🍚',
      'desserts': '🍩'
    };
    return emojiMap[category] || '🍽️';
  };
  
  const getCategoryName = (category: string) => {
    const nameMap: Record<string, string> = {
      'main_dishes': 'MAIN DISHES',
      'snacks': 'SNACKS',
      'beverages': 'BEVERAGES', 
      'breakfast': 'BREAKFAST',
      'desserts': 'DESSERTS'
    };
    return nameMap[category] || category.toUpperCase();
  };
  
  // QR Order Success Modal - matches QR order flow exactly
  if (showOrderSuccess && orderResult && isQREntry) {
    return (
      <div className="max-w-4xl mx-auto p-4 space-y-6">
        <Card className="shadow-lg border-green-200 bg-green-50">
          <CardContent className="p-6">
            <div className="text-center space-y-4">
              <div className="text-6xl">🎉</div>
              <h2 className="text-2xl font-bold text-green-800">Order Confirmed!</h2>
              <div className="text-2xl font-bold text-green-600 mb-1" data-testid="text-tracking-token">
                {orderResult.trackingToken}
              </div>
              <p className="text-gray-600">Keep this number safe - you'll need it to track your order</p>
            </div>
            
            <div className="space-y-3 mt-6">
              <h3 className="font-medium">Order Summary</h3>
              {cart.map((item, index) => (
                <div key={index} className="flex justify-between items-center">
                  <span>{item.quantity}x {item.name}</span>
                  <span>GH₵{item.totalPrice.toFixed(2)}</span>
                </div>
              ))}
              <div className="flex justify-between items-center font-bold pt-2 border-t">
                <span>Total</span>
                <span data-testid="text-total-amount">GH₵{cartTotal.toFixed(2)}</span>
              </div>
            </div>

            <div className="bg-green-50 p-4 rounded-lg border border-green-200 mt-6">
              <h4 className="font-medium text-green-800 mb-2">📱 Smart Tracking Active!</h4>
              <ul className="text-sm text-green-700 space-y-1">
                <li>• 📨 SMS & WhatsApp updates sent to your phone</li>
                <li>• 🔔 Real-time notifications when order status changes</li>
                <li>• 📍 Pickup location: {sellerInfo.location}</li>
                <li>• 💳 Pay with MTN MoMo, Vodafone Cash, or cash</li>
                <li>• 🎯 Track anytime with code: <span className="font-mono bg-white px-2 py-1 rounded">{orderResult.trackingToken}</span></li>
              </ul>
            </div>

            {/* Strategic Account Creation Nudge - Post-Order High Engagement */}
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 p-4 rounded-lg shadow-sm mt-6">
              <h4 className="font-semibold text-purple-800 mb-2">🎉 Congratulations! You've earned {totalCoins} Empawa Coins!</h4>
              <p className="text-sm text-purple-700 mb-3">
                Your session activity earned you {totalCoins} coins worth GH₵{(totalCoins * COIN_RATES.COIN_TO_CEDI).toFixed(2)}! 
                Don't lose these rewards - create a free account to:
              </p>
              <div className="space-y-2 text-sm text-purple-700">
                <div className="flex items-center space-x-2">
                  <span>💎</span>
                  <span><strong>Keep all {totalCoins} coins</strong> - Worth GH₵{(totalCoins * COIN_RATES.COIN_TO_CEDI).toFixed(2)} in rewards</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span>⚡</span>
                  <span><strong>Instant reordering</strong> - Save this exact order for one-tap reordering</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span>📱</span>
                  <span><strong>App notifications</strong> - Get updates instantly, not just SMS</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span>🎯</span>
                  <span><strong>Order history</strong> - Track all your orders & favorites in one place</span>
                </div>
              </div>
              <Button 
                className="w-full mt-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 font-semibold"
                onClick={() => {
                  // Track high-engagement post-order conversion nudge
                  analytics.logEvent('signup_nudge_clicked', {
                    source: 'qr_post_order',
                    seller_id: sellerId,
                    total_coins: totalCoins,
                    order_value: cartTotal,
                    anonRef
                  });
                  // Navigate to signup with full conversion context
                  window.location.href = `/signup?source=qr_order&anonRef=${anonRef}&coins=${totalCoins}&sellerId=${sellerId}&orderValue=${cartTotal}`;
                }}
                data-testid="button-create-account-post-order"
              >
                💎 Claim {totalCoins} Coins & Create Free Account
              </Button>
            </div>

            <div className="flex space-x-3 mt-6">
              <Button 
                variant="outline"
                className="flex-1" 
                onClick={() => {
                  setShowOrderSuccess(false);
                  setOrderResult(null);
                }}
                data-testid="button-new-order"
              >
                Place Another Order
              </Button>
              <Button 
                variant="outline"
                className="flex-1 text-blue-600 border-blue-300"
                onClick={() => window.open(`/track/${orderResult.trackingToken}`, '_blank')}
                data-testid="button-track-order"
              >
                📱 Track This Order
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }
  
  if (menuLoading) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[#2B7A0B] mx-auto mb-4"></div>
          <p className="text-lg font-medium text-[#111827]">Loading menu...</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-[#F9FAFB]">
      <div className="max-w-md mx-auto bg-white min-h-screen">
        {/* QR-Specific Banner - Only show for QR users */}
        {isQREntry && (
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-3 border-b">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <QrCode className="w-5 h-5" />
                <span className="text-sm font-medium">Ordering via QR at {sellerInfo.name}</span>
              </div>
              <div className="flex items-center gap-2 bg-white/20 rounded-full px-3 py-1">
                <Coins className="w-4 h-4" />
                <span className="text-xs font-bold">{totalCoins} coins</span>
                <span className="text-xs">= GH₵{(totalCoins * COIN_RATES.COIN_TO_CEDI).toFixed(2)}</span>
              </div>
            </div>
            {/* Live Queue Status for QR users */}
            {queueStatus && (
              <div className="flex items-center gap-4 mt-2 text-xs">
                <div className="flex items-center gap-1">
                  <Users className="w-3 h-3" />
                  <span>{queueData.peopleAhead} ahead</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>{queueData.waitTime}</span>
                </div>
              </div>
            )}
          </div>
        )}
        
        {/* Header */}
        <div className="bg-gradient-to-r from-[#2B7A0B] to-[#059669] text-white p-4">
          <div className="text-center">
            <h1 className="text-xl font-bold mb-1">{sellerInfo.name}</h1>
            <div className="flex items-center justify-center gap-1 mb-3">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className={cn("w-4 h-4", i < Math.floor(sellerInfo.rating) ? "fill-[#FFD700] text-[#FFD700]" : "text-white/50")} />
              ))}
              <span className="ml-1 text-sm">({sellerInfo.rating})</span>
            </div>
          </div>
          
          {/* Queue Status Card */}
          <Card className="bg-white/10 backdrop-blur border-white/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-sm font-semibold flex items-center gap-2">
                📋 CURRENT QUEUE STATUS
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 text-white text-sm">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  <span>{queueData.peopleAhead} people ahead of you</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>{queueData.waitTime} wait time</span>
                </div>
                <div className="flex items-center gap-2">
                  <ChefHat className="w-4 h-4" />
                  <span>{queueData.status}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* Skip the Wait Options */}
        <div className="p-4 bg-white border-b">
          <p className="text-center text-sm font-medium text-[#111827] mb-3">🏃‍♀️ OR SKIP THE WAIT</p>
          <div className="grid grid-cols-2 gap-3">
            <Button 
              variant="outline" 
              className="h-16 min-h-[64px] flex flex-col gap-1 text-center" 
              data-testid="button-call"
              onClick={() => window.open(`tel:${sellerInfo.phone}`, '_self')}
            >
              <Phone className="w-6 h-6" />
              <span className="text-sm font-semibold">CALL NOW</span>
              <span className="text-xs font-mono">{sellerInfo.phone.slice(-4)}</span>
            </Button>
            <Button 
              variant="outline" 
              className="h-16 min-h-[64px] flex flex-col gap-1 text-center" 
              data-testid="button-whatsapp"
              onClick={() => {
                const message = cart.length > 0 
                  ? `Hello! I want to order: ${cart.map(item => `${item.quantity}x ${item.name}`).join(', ')} from ${sellerInfo.name}. Total: GH₵${cartTotal.toFixed(2)}`
                  : `Hello! I'm interested in ordering from ${sellerInfo.name}.`;
                const phoneNumber = sellerInfo.phone.replace(/[^\d]/g, '').replace(/^0/, '233');
                window.open(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`, '_blank');
              }}
            >
              <MessageSquare className="w-6 h-6" />
              <span className="text-sm font-semibold">WHATSAPP</span>
              <span className="text-xs">ORDER</span>
            </Button>
          </div>
        </div>
        
        {/* Category Navigation */}
        <div className="sticky top-0 z-20 bg-white border-b-2 border-gray-100 px-4 py-3">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
            {Object.keys(menuByCategory).map((category) => (
              <Button
                key={category}
                variant={activeCategory === category ? "default" : "outline"}
                size="sm"
                className={cn(
                  "whitespace-nowrap min-w-fit px-4 py-2 font-semibold transition-all",
                  activeCategory === category 
                    ? "bg-[#2B7A0B] text-white border-[#2B7A0B] shadow-md" 
                    : "bg-white text-[#2B7A0B] border-[#2B7A0B] hover:bg-[#F0FDF4]"
                )}
                onClick={() => scrollToCategory(category)}
                data-testid={`button-category-${category}`}
              >
                <span className="mr-1">{getCategoryEmoji(category)}</span>
                {getCategoryName(category)}
              </Button>
            ))}
          </div>
        </div>

        {/* Menu */}
        <div className="px-4 pt-4 pb-48">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-[#111827]">🍛 Menu</h2>
            {cart.length > 0 && (
              <Badge className="bg-[#2B7A0B] text-white font-semibold px-3 py-1 text-sm">
                Queue #{sellerId} | Est: {new Date(Date.now() + 25 * 60000).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
              </Badge>
            )}
          </div>
          
          {Object.entries(menuByCategory).map(([category, items]) => (
            <div 
              key={category} 
              className="mb-8"
              ref={(el) => categoryRefs.current[category] = el}
            >
              <h3 className="font-bold text-[#111827] mb-4 flex items-center gap-2 text-lg bg-gray-50 p-3 rounded-lg">
                <span className="text-2xl">{getCategoryEmoji(category)}</span>
                {getCategoryName(category)}
              </h3>
              
              <div className="space-y-4">
                {items.filter(item => item.isAvailable).map((item) => {
                  const quantity = getItemQuantity(item.id);
                  return (
                    <Card key={item.id} className="border-2 hover:border-[#2B7A0B] transition-all duration-200 shadow-sm hover:shadow-md bg-white">
                      <CardContent className="p-5">
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <span className="text-3xl">{item.imageUrl}</span>
                              <div className="flex-1">
                                <h4 className="font-bold text-[#111827] text-lg leading-tight">{item.name}</h4>
                                {item.isSpecial && <Badge className="bg-[#FFD700] text-[#111827] text-xs font-bold mt-1">SPECIAL</Badge>}
                              </div>
                            </div>
                            <p className="text-[#374151] mb-3 text-base leading-relaxed font-medium">{item.description}</p>
                            <div className="flex items-center gap-4 text-sm">
                              <span className="font-bold text-[#2B7A0B] text-xl">GH₵{item.price.toFixed(0)}</span>
                              <span className="flex items-center gap-1 text-[#374151] font-medium">
                                <Clock className="w-4 h-4" />
                                {item.preparationTime}min
                              </span>
                              <span className="text-sm px-3 py-1 bg-[#F3F4F6] text-[#374151] rounded-full font-medium">
                                {item.spiceLevel}
                              </span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between mt-4">
                          <div className="flex items-center gap-3">
                            <div className="flex items-center border-2 border-[#E5E7EB] rounded-lg bg-white">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-12 w-12 min-h-[48px] min-w-[48px] p-0 rounded-lg hover:bg-[#F9FAFB] text-[#374151]"
                                onClick={() => updateQuantity(item.id, quantity - 1)}
                                data-testid={`button-minus-${item.id}`}
                                aria-label={`Decrease ${item.name} quantity`}
                              >
                                <Minus className="w-6 h-6" />
                              </Button>
                              <span className="w-14 text-center text-xl font-bold text-[#111827]" data-testid={`text-quantity-${item.id}`}>{quantity}</span>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-12 w-12 min-h-[48px] min-w-[48px] p-0 rounded-lg hover:bg-[#F9FAFB] text-[#374151]"
                                onClick={() => updateQuantity(item.id, quantity + 1)}
                                data-testid={`button-plus-${item.id}`}
                                aria-label={`Increase ${item.name} quantity`}
                              >
                                <Plus className="w-6 h-6" />
                              </Button>
                            </div>
                          </div>
                          
                          <Button
                            onClick={() => addToCart(item)}
                            className="bg-[#2B7A0B] hover:bg-[#059669] text-white px-8 py-3 h-12 min-h-[48px] text-base font-bold shadow-md hover:shadow-lg transition-all"
                            data-testid={`button-add-${item.id}`}
                            aria-label={`Add ${item.name} to cart`}
                          >
                            ADD
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        
        {/* Fixed Cart Bottom Bar */}
        {cart.length > 0 && (
          <div className="fixed bottom-[64px] left-1/2 transform -translate-x-1/2 w-full max-w-md bg-white border-t-4 border-[#2B7A0B] p-6 shadow-2xl z-[100] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="bg-[#2B7A0B] p-2 rounded-full">
                  <ShoppingCart className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="font-bold text-lg text-[#111827]" data-testid="text-cart-summary">
                    {cartItemCount} items in cart
                  </div>
                  <div className="font-bold text-xl text-[#2B7A0B]">
                    GH₵{cartTotal.toFixed(0)}
                  </div>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <Sheet open={showCheckout} onOpenChange={setShowCheckout}>
                <SheetTrigger asChild>
                  <Button 
                    variant="outline" 
                    className="h-14 min-h-[56px] min-w-[44px] flex items-center gap-3 text-base font-bold border-2 border-[#2B7A0B] text-[#2B7A0B] hover:bg-[#F0FDF4]" 
                    data-testid="button-enter-phone"
                    aria-label="Enter phone number to complete order"
                  >
                    <Phone className="w-5 h-5" />
                    ENTER PHONE
                  </Button>
                </SheetTrigger>
                <SheetContent side="bottom" className="h-[90vh] max-h-[90vh] overflow-y-auto z-[110]">
                  <SheetHeader className="text-left pb-4">
                    <SheetTitle className="text-xl font-bold text-[#111827]">
                      Complete Your Order
                    </SheetTitle>
                    <div className="text-sm text-gray-600">
                      {sellerInfo.name} • {cartItemCount} items • GH₵{cartTotal.toFixed(2)}
                    </div>
                  </SheetHeader>
                  
                  <div className="flex-1 overflow-y-auto pr-2">
                  
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                      <FormField
                        control={form.control}
                        name="customerName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Full Name</FormLabel>
                            <FormControl>
                              <Input placeholder="Your full name" {...field} data-testid="input-name" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="customerPhone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Phone Number</FormLabel>
                            <FormControl>
                              <Input placeholder="+233241234567" {...field} data-testid="input-phone" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="orderType"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Order Type</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value} data-testid="select-order-type">
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="pickup">
                                  <div className="flex items-center gap-2">
                                    <Store className="w-4 h-4" />
                                    Pickup at {sellerInfo.location}
                                  </div>
                                </SelectItem>
                                <SelectItem value="delivery">
                                  <div className="flex items-center gap-2">
                                    <Bike className="w-4 h-4" />
                                    Delivery (Additional charges may apply)
                                  </div>
                                </SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="specialInstructions"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Special Instructions (Optional)</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Any special requests for your order..."
                                {...field}
                                data-testid="textarea-instructions"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="paymentMethod"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Payment Method 💳</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value} data-testid="select-payment-method">
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="z-[200]">
                                <SelectItem value="cash">
                                  <div className="flex items-center gap-2">
                                    <CreditCard className="w-4 h-4" />
                                    Cash Payment
                                  </div>
                                </SelectItem>
                                <SelectItem value="mtn_momo">
                                  <div className="flex items-center gap-2">
                                    <CreditCard className="w-4 h-4 text-yellow-600" />
                                    MTN Mobile Money
                                  </div>
                                </SelectItem>
                                <SelectItem value="vodafone_cash">
                                  <div className="flex items-center gap-2">
                                    <CreditCard className="w-4 h-4 text-red-600" />
                                    Vodafone Cash
                                  </div>
                                </SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      {/* Mobile Money Phone Number - Conditional */}
                      {isMobileMoneySelected && (
                        <FormField
                          control={form.control}
                          name="momoPhone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Mobile Money Phone Number 📱</FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="+233241234567"
                                  {...field}
                                  data-testid="input-momo-phone"
                                />
                              </FormControl>
                              <FormMessage />
                              <p className="text-sm text-gray-600">
                                📱 Enter your mobile money number
                              </p>
                            </FormItem>
                          )}
                        />
                      )}
                      
                      <div className="border-t pt-4">
                        <div className="flex justify-between items-center mb-4">
                          <span className="font-semibold">Total:</span>
                          <span className="font-bold text-xl text-[#2B7A0B]" data-testid="text-total">
                            GH₵{cartTotal.toFixed(2)}
                          </span>
                        </div>
                        
                        <Button 
                          type="submit" 
                          className="w-full bg-[#2B7A0B] hover:bg-[#059669] h-12 font-semibold"
                          disabled={placeOrderMutation.isPending}
                          data-testid="button-place-order"
                        >
                          {placeOrderMutation.isPending ? (
                            <div className="flex items-center gap-2">
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                              Placing Order...
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <CreditCard className="w-5 h-5" />
                              PLACE ORDER
                            </div>
                          )}
                        </Button>
                      </div>
                    </form>
                  </Form>
                  </div>
                </SheetContent>
              </Sheet>
              
              <Button 
                className="bg-[#2B7A0B] hover:bg-[#059669] text-white h-14 min-h-[56px] min-w-[44px] text-base font-bold shadow-lg hover:shadow-xl transition-all"
                onClick={() => setShowCheckout(true)}
                data-testid="button-quick-order"
                aria-label={`Place order for ${cartItemCount} items totaling GH₵${cartTotal.toFixed(2)}`}
              >
                <CreditCard className="w-5 h-5 mr-3" />
                PLACE ORDER
              </Button>
            </div>
          </div>
        )}
        
        {/* Footer Info */}
        <div className="p-4 text-center border-t mt-8 bg-[#F9FAFB]">
          <div className="flex items-center justify-center gap-4 mb-2">
            <span className="flex items-center gap-2 text-[#374151] font-medium">
              <Clock className="w-4 h-4" />
              Kitchen Hours: {sellerInfo.hours}
            </span>
          </div>
          <div className="flex items-center justify-center gap-2 text-[#374151] font-medium">
            <MapPin className="w-4 h-4" />
            <span>{sellerInfo.location}</span>
          </div>
        </div>
      </div>
    </div>
  );
}