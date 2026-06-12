import React, { useState, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { 
  ShoppingCart, 
  Plus, 
  Minus,
  Clock,
  Star,
  Users,
  ChefHat,
  MapPin,
  Phone,
  MessageCircle,
  Check,
  AlertCircle
} from 'lucide-react';

interface FoodMenuItem {
  id: number;
  sellerId: number;
  name: string;
  description: string;
  category: 'main_dishes' | 'snacks' | 'beverages' | 'desserts' | 'breakfast';
  price: number;
  preparationTime: number;
  imageUrl?: string;
  ingredients?: string[];
  isAvailable: boolean;
  isSpecial: boolean;
  spiceLevel?: 'mild' | 'medium' | 'hot' | 'very_hot';
  isVegetarian?: boolean;
  allergens?: string[];
  calories?: number;
  popularity: number;
  rating: number;
  reviewCount: number;
}

interface CartItem extends FoodMenuItem {
  quantity: number;
  notes?: string;
  customizations?: string[];
}

interface OrderItem {
  menuItemId: number;
  quantity: number;
  notes?: string;
  customizations?: string[];
  unitPrice: number;
  totalPrice: number;
}

interface Order {
  id: string;
  sellerId: number;
  customerName: string;
  customerPhone: string;
  items: OrderItem[];
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'completed' | 'cancelled';
  estimatedTime: number; // in minutes
  notes?: string;
  orderType: 'pickup' | 'delivery';
  createdAt: string;
}

interface CustomerFoodOrderingProps {
  sellerId: number;
  sellerName?: string;
  sellerLocation?: string;
  sellerPhone?: string;
  onOrderPlaced?: (order: Order) => void;
}

const FOOD_CATEGORIES = [
  { id: 'main_dishes', name: 'Main Dishes', icon: '🍛' },
  { id: 'snacks', name: 'Snacks', icon: '🥙' },
  { id: 'beverages', name: 'Beverages', icon: '🥤' },
  { id: 'desserts', name: 'Desserts', icon: '🍰' },
  { id: 'breakfast', name: 'Breakfast', icon: '🍳' },
];

const SPICE_LEVELS = [
  { id: 'mild', name: 'Mild', icon: '🌶️', color: 'text-green-600' },
  { id: 'medium', name: 'Medium', icon: '🌶️🌶️', color: 'text-yellow-600' },
  { id: 'hot', name: 'Hot', icon: '🌶️🌶️🌶️', color: 'text-orange-600' },
  { id: 'very_hot', name: 'Very Hot', icon: '🌶️🌶️🌶️🌶️', color: 'text-red-600' },
];

export function CustomerFoodOrdering({ 
  sellerId, 
  sellerName = "Food Seller",
  sellerLocation = "Accra, Ghana",
  sellerPhone = "+233501234567",
  onOrderPlaced 
}: CustomerFoodOrderingProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  
  // Cart state with localStorage persistence (offline-first)
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(`empawa_cart_${sellerId}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  
  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [showOrderConfirmation, setShowOrderConfirmation] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<any>(null);
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    phone: '',
    notes: '',
    orderType: 'pickup' as 'pickup' | 'delivery',
    paymentMethod: 'momo' as 'momo' | 'cash',
    paymentPhone: ''
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem(`empawa_cart_${sellerId}`, JSON.stringify(cart));
  }, [cart, sellerId]);

  // Get user data for auto-fill (logged-in users)
  const { data: user } = useQuery<{ id: number; name: string; phone: string }>({
    queryKey: ['/api/auth/me'],
    retry: false,
  });

  // Smart auto-fill for logged-in users (like Amazon/Uber)
  useEffect(() => {
    if (user && (!customerInfo.name || !customerInfo.phone)) {
      setCustomerInfo(prev => ({
        ...prev,
        name: prev.name || (user as any)?.name || '',
        phone: prev.phone || (user as any)?.phone || '',
        paymentPhone: prev.paymentPhone || (user as any)?.phone || '',
      }));
    }
  }, [user]);

  // Fetch menu items for this seller
  const { data: menuItems = [], isLoading } = useQuery<FoodMenuItem[]>({
    queryKey: ['/api/food/menu', sellerId],
    refetchInterval: 30000,
  });

  // Fetch queue status for this seller
  const { data: queueStatus } = useQuery({
    queryKey: ['/api/queue/status', sellerId],
    queryFn: async () => {
      // Mock queue data for now - will be replaced with real API
      return {
        peopleAhead: Math.floor(Math.random() * 8) + 1,
        waitTime: `${Math.floor(Math.random() * 15) + 5}-${Math.floor(Math.random() * 20) + 10} minutes`,
        status: Math.random() > 0.5 ? "Kitchen busy - popular!" : "Moving quickly!",
        averageServiceTime: Math.floor(Math.random() * 10) + 8
      };
    },
    refetchInterval: 30000, // Update every 30 seconds
  });

  // Enhanced seller data with operational hours
  const sellerData = {
    name: sellerName,
    location: sellerLocation,
    phone: sellerPhone,
    rating: 4.8, // This would come from API
    hours: "7AM - 8PM",
    verified: true
  };

  // Filter available items by category
  const filteredItems = React.useMemo(() => {
    const availableItems = menuItems.filter(item => item.isAvailable);
    if (selectedCategory === 'all') return availableItems;
    return availableItems.filter(item => item.category === selectedCategory);
  }, [menuItems, selectedCategory]);

  // Calculate cart totals
  const cartTotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  const cartItemCount = cart.reduce((count, item) => count + item.quantity, 0);
  const estimatedTime = Math.max(...cart.map(item => item.preparationTime), 0);

  // Place order mutation
  const placeOrderMutation = useMutation({
    mutationFn: async (orderData: any) => {
      console.log('Placing order:', orderData);
      const response = await apiRequest('/api/food/orders', 'POST', orderData);
      const result = await response.json();
      return result.order || result;
    },
    onSuccess: (result: any) => {
      console.log('Order placed successfully:', result);
      const order = result.order || result;
      queryClient.invalidateQueries({ queryKey: ['/api/food/orders'] });
      
      // Set confirmed order and show confirmation screen
      setConfirmedOrder(order);
      setShowOrderConfirmation(true);
      setShowCheckout(false);
      setShowCart(false);
      
      // Clear cart
      setCart([]);
      
      // Call the callback if provided
      onOrderPlaced?.(order);
    },
    onError: (error: any) => {
      console.error('Order failed:', error);
      toast({
        title: "Order Failed",
        description: error?.message || "Failed to place your order. Please try again.",
        variant: "destructive",
      });
    }
  });

  const addToCart = (item: FoodMenuItem) => {
    setCart(prev => {
      const existingItem = prev.find(cartItem => cartItem.id === item.id);
      if (existingItem) {
        return prev.map(cartItem =>
          cartItem.id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        );
      } else {
        return [...prev, { ...item, quantity: 1 }];
      }
    });
    
    toast({
      title: "Added to Cart",
      description: `${item.name} added to your order`,
      duration: 2000,
    });
  };

  const updateCartItemQuantity = (itemId: number, newQuantity: number) => {
    if (newQuantity === 0) {
      setCart(prev => prev.filter(item => item.id !== itemId));
    } else {
      setCart(prev =>
        prev.map(item =>
          item.id === itemId ? { ...item, quantity: newQuantity } : item
        )
      );
    }
  };

  const updateCartItemNotes = (itemId: number, notes: string) => {
    setCart(prev =>
      prev.map(item =>
        item.id === itemId ? { ...item, notes } : item
      )
    );
  };

  const handlePlaceOrder = () => {
    if (!customerInfo.name || !customerInfo.phone) {
      toast({
        title: "Missing Information",
        description: "Please provide your name and phone number",
        variant: "destructive",
      });
      return;
    }

    if (cart.length === 0) {
      toast({
        title: "Empty Cart",
        description: "Please add items to your cart before placing an order",
        variant: "destructive",
      });
      return;
    }

    // Validate payment phone number for mobile money
    if (customerInfo.paymentMethod === 'momo' && !customerInfo.paymentPhone?.trim()) {
      toast({
        title: "Payment Phone Required",
        description: "Please enter a valid phone number for mobile money payment.",
        variant: "destructive",
      });
      return;
    }

    const orderData = {
      sellerId,
      customerName: customerInfo.name,
      customerPhone: customerInfo.phone,
      paymentMethod: customerInfo.paymentMethod,
      paymentPhone: customerInfo.paymentPhone,
      items: cart.map(item => ({
        menuItemId: item.id,
        name: item.name, // Include name for display
        quantity: item.quantity,
        notes: item.notes || '',
        unitPrice: item.price,
        totalPrice: item.price * item.quantity
      })),
      totalAmount: cartTotal,
      orderType: customerInfo.orderType,
      notes: customerInfo.notes || ''
    };

    console.log('Placing order:', orderData);
    placeOrderMutation.mutate(orderData);
  };

  const MenuItemCard = ({ item }: { item: FoodMenuItem }) => (
    <Card className="group hover:shadow-md transition-all duration-200">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <div className="text-2xl">{item.imageUrl}</div>
              <div>
                <h3 className="font-semibold text-base leading-tight">{item.name}</h3>
                {item.isSpecial && (
                  <Badge className="mt-1 bg-yellow-500 text-white text-xs">
                    <Star className="w-3 h-3 mr-1" />
                    Special
                  </Badge>
                )}
              </div>
            </div>
          </div>
          
          <Button
            onClick={() => addToCart(item)}
            size="sm"
            className="bg-green-600 hover:bg-green-700"
            data-testid={`add-to-cart-${item.id}`}
          >
            <Plus className="w-4 h-4 mr-1" />
            Add
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-3">
        <p className="text-sm text-gray-600 leading-relaxed">{item.description}</p>
        
        {/* Price and Time */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-xl font-bold text-green-600">GH₵{item.price.toFixed(2)}</span>
            <Badge variant="outline" className="text-xs">
              <Clock className="w-3 h-3 mr-1" />
              {item.preparationTime}min
            </Badge>
          </div>
          
          {item.spiceLevel && (
            <Badge variant="outline" className={`text-xs ${
              SPICE_LEVELS.find(s => s.id === item.spiceLevel)?.color
            }`}>
              {SPICE_LEVELS.find(s => s.id === item.spiceLevel)?.icon}
            </Badge>
          )}
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1">
          {item.isVegetarian && (
            <Badge variant="secondary" className="text-xs bg-green-100 text-green-800">
              🌱 Vegetarian
            </Badge>
          )}
          {item.calories && (
            <Badge variant="secondary" className="text-xs">
              {item.calories} cal
            </Badge>
          )}
        </div>

        {/* Rating & Popularity */}
        <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t">
          <div className="flex items-center space-x-2">
            <span className="flex items-center">
              <Star className="w-3 h-3 mr-1 text-yellow-500" />
              {item.rating}
            </span>
            <span className="flex items-center">
              <Users className="w-3 h-3 mr-1" />
              {item.popularity} orders
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Enhanced Seller Header with Queue Status */}
      <div className="bg-gradient-to-r from-green-600 to-green-700 text-white p-4 rounded-lg shadow-lg">
        <div className="text-center mb-4">
          <h1 className="text-xl font-bold mb-1">{sellerData.name}</h1>
          
          {/* Rating Display */}
          <div className="flex items-center justify-center gap-1 mb-3">
            {[...Array(5)].map((_, i) => (
              <Star 
                key={i} 
                className={`w-4 h-4 ${
                  i < Math.floor(sellerData.rating) 
                    ? "fill-yellow-400 text-yellow-400" 
                    : "text-white/50"
                }`} 
              />
            ))}
            <span className="ml-1 text-sm">({sellerData.rating})</span>
            {sellerData.verified && (
              <Badge className="ml-2 bg-blue-500 text-white text-xs">
                <Check className="w-3 h-3 mr-1" />
                Verified
              </Badge>
            )}
          </div>

          {/* Seller Details */}
          <div className="flex items-center justify-center space-x-4 text-sm text-white/90 mb-4">
            <span className="flex items-center">
              <MapPin className="w-4 h-4 mr-1" />
              {sellerData.location}
            </span>
            <span className="flex items-center">
              <Clock className="w-4 h-4 mr-1" />
              {sellerData.hours}
            </span>
          </div>
        </div>

        {/* Queue Status Card */}
        {queueStatus && (
          <Card className="bg-white/10 backdrop-blur border-white/20 mb-4">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-sm font-semibold flex items-center gap-2">
                📋 CURRENT QUEUE STATUS
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center justify-between text-white">
                <span className="text-sm">People ahead:</span>
                <Badge className="bg-white/20 text-white border-white/30">
                  {queueStatus.peopleAhead}
                </Badge>
              </div>
              <div className="flex items-center justify-between text-white">
                <span className="text-sm">Wait time:</span>
                <span className="text-sm font-semibold">{queueStatus.waitTime}</span>
              </div>
              <div className="flex items-center justify-center pt-2">
                <Badge className={`text-xs ${
                  queueStatus.status.includes('busy') 
                    ? 'bg-orange-500 text-white' 
                    : 'bg-green-500 text-white'
                }`}>
                  {queueStatus.status}
                </Badge>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Cart Button */}
        <div className="text-center">
          <Button
            onClick={() => setShowCart(true)}
            className="relative bg-white text-green-700 hover:bg-gray-100"
            data-testid="view-cart"
          >
            <ShoppingCart className="w-4 h-4 mr-2" />
            View Cart
            {cartItemCount > 0 && (
              <Badge className="absolute -top-2 -right-2 bg-red-500 text-white text-xs h-5 w-5 rounded-full p-0 flex items-center justify-center">
                {cartItemCount}
              </Badge>
            )}
          </Button>
        </div>
      </div>

      {/* Categories Filter */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2">
        <Button
          variant={selectedCategory === 'all' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setSelectedCategory('all')}
          className="whitespace-nowrap"
          data-testid="category-all"
        >
          All Items
        </Button>
        {FOOD_CATEGORIES.map((category) => (
          <Button
            key={category.id}
            variant={selectedCategory === category.id ? 'default' : 'outline'}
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

      {/* Menu Grid */}
      <div className="grid gap-4 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
        {filteredItems.map((item) => (
          <MenuItemCard key={item.id} item={item} />
        ))}
      </div>

      {filteredItems.length === 0 && !isLoading && (
        <div className="text-center py-12">
          <ChefHat className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No items available</h3>
          <p className="text-gray-500">
            {selectedCategory === 'all' 
              ? "This seller doesn't have any available items right now"
              : `No available items in the ${FOOD_CATEGORIES.find(c => c.id === selectedCategory)?.name} category`
            }
          </p>
        </div>
      )}

      {/* Cart Modal */}
      <Dialog open={showCart} onOpenChange={setShowCart}>
        <DialogContent className="max-w-md max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Your Order</DialogTitle>
            <DialogDescription>
              Review your items before placing the order
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {cart.length === 0 ? (
              <div className="text-center py-8">
                <ShoppingCart className="w-12 h-12 mx-auto text-gray-300 mb-2" />
                <p className="text-gray-500">Your cart is empty</p>
              </div>
            ) : (
              <>
                {/* Cart Items */}
                <div className="space-y-3 max-h-60 overflow-y-auto">
                  {cart.map((item) => (
                    <div key={item.id} className="flex items-start space-x-3 p-4 bg-white border-2 border-gray-200 rounded-lg shadow-sm">
                      <div className="text-2xl">{item.imageUrl || '🍽️'}</div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-lg leading-tight mb-1 text-gray-900">{item.name}</h4>
                        {item.description && (
                          <p className="text-sm text-gray-700 mb-2 line-clamp-2 font-medium">{item.description}</p>
                        )}
                        <div className="flex items-center justify-between">
                          <p className="text-sm text-gray-600 font-medium">GH₵{item.price.toFixed(2)} each</p>
                          <p className="font-bold text-lg text-green-600">GH₵{(item.price * item.quantity).toFixed(2)}</p>
                        </div>
                        {item.notes && (
                          <p className="text-xs text-blue-700 mt-2 bg-blue-100 px-2 py-1 rounded font-medium">Note: {item.notes}</p>
                        )}
                      </div>
                      <div className="flex flex-col items-end space-y-2">
                        <div className="flex items-center space-x-3">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateCartItemQuantity(item.id, item.quantity - 1)}
                            className="h-11 w-11 p-0 rounded-full bg-red-50 border-2 border-red-200 hover:border-red-300 hover:bg-red-100 active:bg-red-200 transition-all duration-150 shadow-sm hover:shadow-md"
                            data-testid={`decrease-quantity-${item.id}`}
                            aria-label={`Decrease quantity of ${item.name}`}
                          >
                            <Minus className="w-5 h-5 text-red-600" />
                          </Button>
                          <div className="w-12 h-11 flex items-center justify-center">
                            <span className="text-xl font-bold text-gray-900 bg-white border-2 border-gray-200 py-2 px-3 rounded-lg shadow-sm min-w-[3rem] text-center">
                              {item.quantity}
                            </span>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateCartItemQuantity(item.id, item.quantity + 1)}
                            className="h-11 w-11 p-0 rounded-full bg-green-50 border-2 border-green-200 hover:border-green-300 hover:bg-green-100 active:bg-green-200 transition-all duration-150 shadow-sm hover:shadow-md"
                            data-testid={`increase-quantity-${item.id}`}
                            aria-label={`Increase quantity of ${item.name}`}
                          >
                            <Plus className="w-5 h-5 text-green-600" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Order Summary */}
                <div className="border-t pt-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium">Total ({cartItemCount} items)</span>
                    <span className="text-xl font-bold text-green-600">GH₵{cartTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Clock className="w-4 h-4 mr-1" />
                    Estimated time: {estimatedTime} minutes
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => setShowCart(false)}
                  >
                    Continue Shopping
                  </Button>
                  <Button
                    className="flex-1 bg-green-600 hover:bg-green-700"
                    onClick={() => {
                      setShowCart(false);
                      setShowCheckout(true);
                    }}
                    data-testid="checkout"
                  >
                    Checkout
                  </Button>
                </div>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Checkout Modal */}
      <Dialog open={showCheckout} onOpenChange={setShowCheckout}>
        <DialogContent className="max-w-md max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Complete Your Order</DialogTitle>
            <DialogDescription>
              Provide your details to place the order with {sellerName}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Customer Information */}
            {!!user && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                <div className="flex items-center space-x-2">
                  <Check className="w-4 h-4 text-blue-600" />
                  <span className="text-sm text-blue-800">Info auto-filled from your account</span>
                </div>
                <p className="text-xs text-blue-600 mt-1">You can edit these details if ordering for someone else</p>
              </div>
            )}
            <div className="space-y-3">
              <div>
                <Label htmlFor="customerName">Your Name *</Label>
                <Input
                  id="customerName"
                  value={customerInfo.name}
                  onChange={(e) => setCustomerInfo(prev => ({ ...prev, name: e.target.value }))}
                  placeholder={user ? "Edit if ordering for someone else" : "Enter your name"}
                  required
                  data-testid="input-customer-name"
                  className={user && customerInfo.name ? "border-blue-400 bg-blue-50 text-gray-900 font-medium placeholder:text-gray-500" : ""}
                />
              </div>
              
              <div>
                <Label htmlFor="customerPhone">Phone Number *</Label>
                <Input
                  id="customerPhone"
                  value={customerInfo.phone}
                  onChange={(e) => setCustomerInfo(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder={user ? "Edit if ordering for someone else" : "+233501234567"}
                  required
                  data-testid="input-customer-phone"
                  className={user && customerInfo.phone ? "border-blue-400 bg-blue-50 text-gray-900 font-medium placeholder:text-gray-500" : ""}
                />
              </div>
              
              <div>
                <Label htmlFor="orderNotes">Special Instructions</Label>
                <Textarea
                  id="orderNotes"
                  value={customerInfo.notes}
                  onChange={(e) => setCustomerInfo(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Any special requests or notes..."
                  rows={2}
                  data-testid="textarea-order-notes"
                />
              </div>

              <div>
                <Label>Order Type</Label>
                <div className="flex space-x-2 mt-1">
                  <Button
                    variant={customerInfo.orderType === 'pickup' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setCustomerInfo(prev => ({ ...prev, orderType: 'pickup' }))}
                    className="flex-1"
                    data-testid="order-type-pickup"
                  >
                    Pickup
                  </Button>
                  <Button
                    variant={customerInfo.orderType === 'delivery' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setCustomerInfo(prev => ({ ...prev, orderType: 'delivery' }))}
                    className="flex-1"
                    data-testid="order-type-delivery"
                  >
                    Delivery
                  </Button>
                </div>
              </div>

              {/* Payment Method Selection */}
              <div>
                <Label>Payment Method</Label>
                <div className="flex space-x-2 mt-1">
                  <Button
                    variant={customerInfo.paymentMethod === 'momo' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setCustomerInfo(prev => ({ ...prev, paymentMethod: 'momo' }))}
                    className="flex-1"
                    data-testid="payment-method-momo"
                  >
                    📱 Mobile Money
                  </Button>
                  <Button
                    variant={customerInfo.paymentMethod === 'cash' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setCustomerInfo(prev => ({ ...prev, paymentMethod: 'cash' }))}
                    className="flex-1"
                    data-testid="payment-method-cash"
                  >
                    💵 Cash
                  </Button>
                </div>
              </div>

              {/* Mobile Money Phone Input */}
              {customerInfo.paymentMethod === 'momo' && (
                <div>
                  <Label htmlFor="paymentPhone">Mobile Money Phone *</Label>
                  <Input
                    id="paymentPhone"
                    value={customerInfo.paymentPhone}
                    onChange={(e) => setCustomerInfo(prev => ({ ...prev, paymentPhone: e.target.value }))}
                    placeholder="+233501234567"
                    required
                    data-testid="input-payment-phone"
                    className="border-2 border-blue-400 bg-white text-gray-900 placeholder-gray-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  />
                  <p className="text-xs text-gray-600 mt-1">
                    Enter phone number for MTN or Vodafone Cash payment
                  </p>
                </div>
              )}
            </div>

            {/* Order Summary */}
            <div className="border-t pt-4 space-y-2">
              <h4 className="font-medium">Order Summary</h4>
              {cart.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span>{item.quantity}x {item.name}</span>
                  <span>GH₵{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
              <div className="flex justify-between font-bold border-t pt-2">
                <span>Total</span>
                <span className="text-green-600">GH₵{cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <Clock className="w-4 h-4 mr-1" />
                Estimated time: {estimatedTime} minutes
              </div>
            </div>

            {/* Submit Buttons */}
            <div className="flex space-x-2 pt-4">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowCheckout(false)}
              >
                Back
              </Button>
              <Button
                className="flex-1 bg-green-600 hover:bg-green-700"
                onClick={handlePlaceOrder}
                disabled={placeOrderMutation.isPending}
                data-testid="place-order"
              >
                {placeOrderMutation.isPending ? (
                  customerInfo.paymentMethod === 'momo' ? 'Processing Payment...' : 'Placing Order...'
                ) : (
                  customerInfo.paymentMethod === 'momo' ? `Pay GH₵${cartTotal.toFixed(2)} & Place Order` : 'Place Order'
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Order Confirmation Modal */}
      <Dialog open={showOrderConfirmation} onOpenChange={setShowOrderConfirmation}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="text-center">
              <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <Check className="w-8 h-8 text-green-600" />
              </div>
              <DialogTitle className="text-xl font-bold text-green-600">Order Confirmed!</DialogTitle>
              <DialogDescription className="text-base text-gray-600 mt-2">
                Your order has been sent to {sellerName}
              </DialogDescription>
            </div>
          </DialogHeader>
          
          {confirmedOrder && (
            <div className="space-y-6">
              {/* Order Number & Status */}
              <div className="bg-gray-50 rounded-lg p-4 text-center">
                {confirmedOrder.queueNumber && (
                  <div className="bg-green-100 border border-green-300 rounded-lg p-3 mb-3">
                    <h2 className="text-2xl font-bold text-green-800 mb-1">Queue #{confirmedOrder.queueNumber}</h2>
                    <p className="text-sm text-green-700">Your queue number - show this to the seller</p>
                  </div>
                )}
                <h3 className="text-lg font-bold text-gray-900 mb-1">Order #{confirmedOrder.id}</h3>
                <p className="text-sm text-gray-600">Estimated time: {confirmedOrder.estimatedTime || estimatedTime} minutes</p>
                {confirmedOrder.queuePosition && (
                  <p className="text-xs text-gray-500">Position {confirmedOrder.queuePosition} in queue</p>
                )}
                <div className="mt-3 inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                  <Clock className="w-4 h-4 mr-1" />
                  Preparing your order
                </div>
              </div>

              {/* Customer Info */}
              <div className="border rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-3">Order Details</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Customer:</span>
                    <span className="font-medium">{confirmedOrder.customerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Phone:</span>
                    <span className="font-medium">{confirmedOrder.customerPhone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Type:</span>
                    <span className="font-medium capitalize">{confirmedOrder.orderType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Payment:</span>
                    <span className="font-medium">
                      {confirmedOrder.paymentMethod === 'momo' ? '📱 Mobile Money' : '💵 Cash'}
                      {confirmedOrder.paymentStatus === 'completed' && confirmedOrder.paymentMethod === 'momo' && (
                        <span className="ml-2 text-green-600">✓ Paid</span>
                      )}
                    </span>
                  </div>
                  {confirmedOrder.notes && (
                    <div className="pt-2 border-t">
                      <span className="text-gray-600">Notes:</span>
                      <p className="text-gray-900 mt-1">{confirmedOrder.notes}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Order Items */}
              <div className="border rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-3">Items Ordered</h4>
                <div className="space-y-2">
                  {confirmedOrder.items?.map((item: any, index: number) => (
                    <div key={index} className="flex justify-between text-sm">
                      <span>{item.quantity}x {item.name || `Item ${item.menuItemId}`}</span>
                      <span className="font-medium">GH₵{item.totalPrice?.toFixed(2)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between font-bold text-base border-t pt-2">
                    <span>Total</span>
                    <span className="text-green-600">GH₵{confirmedOrder.totalAmount?.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Next Steps */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-medium text-blue-900 mb-2 flex items-center">
                  <Phone className="w-4 h-4 mr-2" />
                  What's Next?
                </h4>
                <div className="space-y-2 text-sm text-blue-800">
                  <p>• The seller has been notified of your order</p>
                  <p>• You'll receive SMS updates on your order status</p>
                  <p>• {confirmedOrder.orderType === 'pickup' ? 'Come to pick up' : 'Wait for delivery'} when ready</p>
                  <p>• Contact {sellerName} if you have any questions</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                <Button
                  className="w-full bg-green-600 hover:bg-green-700"
                  onClick={() => {
                    setShowOrderConfirmation(false);
                    setConfirmedOrder(null);
                    // Show success toast
                    toast({
                      title: "Thank you! 🎉",
                      description: `We'll send you updates on Order #${confirmedOrder.id}`,
                    });
                  }}
                  data-testid="close-confirmation"
                >
                  Got it, thanks!
                </Button>
                
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      // Reset for new order
                      setShowOrderConfirmation(false);
                      setConfirmedOrder(null);
                      setCustomerInfo({
                        name: (user as any)?.name || '',
                        phone: (user as any)?.phone || '',
                        notes: '',
                        orderType: 'pickup',
                        paymentMethod: 'momo',
                        paymentPhone: (user as any)?.phone || ''
                      });
                    }}
                    data-testid="order-again"
                  >
                    Order Again
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      setShowOrderConfirmation(false);
                      // Navigate to order tracking with queue number
                      const trackingUrl = `/track/${confirmedOrder.queueNumber || confirmedOrder.id}`;
                      window.open(trackingUrl, '_blank');
                      toast({
                        title: "Order Tracking Opened",
                        description: `Tracking ${confirmedOrder.queueNumber ? `Queue #${confirmedOrder.queueNumber}` : `Order #${confirmedOrder.id}`}`,
                      });
                    }}
                    data-testid="track-order"
                  >
                    Track Order
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}