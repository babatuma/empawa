import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  ShoppingCart, 
  Plus, 
  Minus, 
  Trash2, 
  X,
  CheckCircle,
  Loader2
} from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';

interface CartItem {
  id: number;
  catalogProductId?: number;
  productName: string;
  quantity: string;
  unitPrice: string;
  unit: string;
  subtotal: string;
  sessionId: string;
  addedAt: string;
  expiresAt: string;
}

interface CartPanelProps {
  sellerId: number;
  sessionId: string;
  onCheckout?: (items: CartItem[], total: number) => void;
}

export function CartPanel({ sellerId, sessionId, onCheckout }: CartPanelProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [loadingItems, setLoadingItems] = React.useState<Set<number>>(new Set());
  const [removingItems, setRemovingItems] = React.useState<Set<number>>(new Set());
  
  // Reference counting for concurrent operations per item
  const [pendingCounts, setPendingCounts] = React.useState<Map<number, number>>(new Map());
  
  // Synchronous pending protection to close race windows
  const pendingOperationsRef = React.useRef<Set<number>>(new Set());

  // Fetch cart items
  const { data: cartItems = [], isLoading } = useQuery({
    queryKey: ['/api/pos/cart', sessionId],
    queryFn: async () => {
      const response = await apiRequest(`/api/pos/cart?sessionId=${sessionId}`);
      return response.json();
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Helper functions for concurrent operation management
  const incrementPendingCount = (itemId: number) => {
    setPendingCounts(prev => {
      const newMap = new Map(prev);
      const current = newMap.get(itemId) || 0;
      newMap.set(itemId, current + 1);
      return newMap;
    });
    
    setLoadingItems(prev => new Set(prev).add(itemId));
    pendingOperationsRef.current.add(itemId);
  };
  
  const decrementPendingCount = (itemId: number) => {
    setPendingCounts(prev => {
      const newMap = new Map(prev);
      const current = newMap.get(itemId) || 1;
      
      if (current <= 1) {
        newMap.delete(itemId);
        setLoadingItems(prev => {
          const newSet = new Set(prev);
          newSet.delete(itemId);
          return newSet;
        });
        pendingOperationsRef.current.delete(itemId);
      } else {
        newMap.set(itemId, current - 1);
      }
      
      return newMap;
    });
  };

  // Update quantity mutation with professional loading
  const updateQuantityMutation = useMutation({
    mutationFn: async ({ itemId, newQuantity }: { itemId: number; newQuantity: string }) => {
      incrementPendingCount(itemId);
      
      const startTime = Date.now();
      const response = await apiRequest('/api/pos/cart/update', {
        method: 'POST',
        body: { sessionId, itemId, quantity: newQuantity },
      });
      
      // Ensure minimum loading display (200ms) for smooth UX
      const loadingDuration = Date.now() - startTime;
      const minDisplayTime = 200;
      
      if (loadingDuration < minDisplayTime) {
        await new Promise(resolve => setTimeout(resolve, minDisplayTime - loadingDuration));
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/pos/cart', sessionId] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update quantity",
        variant: "destructive",
      });
    },
    onSettled: (_, __, { itemId }) => {
      decrementPendingCount(itemId);
    },
  });

  // Remove item mutation with professional loading
  const removeItemMutation = useMutation({
    mutationFn: async (itemId: number) => {
      setRemovingItems(prev => new Set(prev).add(itemId));
      
      const startTime = Date.now();
      const response = await apiRequest('/api/pos/cart/remove', {
        method: 'POST',
        body: { sessionId, itemId },
      });
      
      // Ensure minimum loading display (250ms) for smooth UX
      const loadingDuration = Date.now() - startTime;
      const minDisplayTime = 250;
      
      if (loadingDuration < minDisplayTime) {
        await new Promise(resolve => setTimeout(resolve, minDisplayTime - loadingDuration));
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Item Removed",
        description: "Item removed from cart",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/pos/cart', sessionId] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to remove item",
        variant: "destructive",
      });
    },
    onSettled: (_, __, itemId) => {
      setRemovingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(itemId);
        return newSet;
      });
    },
  });

  // Clear cart mutation with professional loading
  const clearCartMutation = useMutation({
    mutationFn: async () => {
      const startTime = Date.now();
      const response = await apiRequest('/api/pos/cart/clear', {
        method: 'POST',
        body: { sessionId },
      });
      
      // Ensure minimum loading display (250ms) for smooth UX
      const loadingDuration = Date.now() - startTime;
      const minDisplayTime = 250;
      
      if (loadingDuration < minDisplayTime) {
        await new Promise(resolve => setTimeout(resolve, minDisplayTime - loadingDuration));
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Cart Cleared",
        description: "All items removed from cart",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/pos/cart', sessionId] });
    },
    onError: (error: any) => {
      toast({
        title: "Error", 
        description: error.message || "Failed to clear cart",
        variant: "destructive",
      });
    },
  });

  const adjustQuantity = (item: CartItem, delta: number) => {
    // Prevent multiple concurrent operations and conflicts with removal
    if (pendingOperationsRef.current.has(item.id) || removingItems.has(item.id)) {
      return;
    }
    
    const currentQty = parseFloat(item.quantity) || 0;
    const newQty = Math.max(0.1, currentQty + delta);
    updateQuantityMutation.mutate({ itemId: item.id, newQuantity: newQty.toString() });
  };

  const calculateTotal = () => {
    return cartItems.reduce((total: number, item: CartItem) => {
      return total + (parseFloat(item.quantity) * parseFloat(item.unitPrice));
    }, 0);
  };

  const total = calculateTotal();

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-4 text-center">
          <ShoppingCart className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
          <p className="text-muted-foreground">Loading cart...</p>
        </CardContent>
      </Card>
    );
  }

  if (cartItems.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <ShoppingCart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground mb-2">Your cart is empty</p>
          <p className="text-sm text-muted-foreground">Add products from the catalog to get started</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            Cart ({cartItems.length})
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => clearCartMutation.mutate()}
            disabled={clearCartMutation.isPending}
            data-testid="button-clear-cart"
            className="transition-all duration-200"
          >
            {clearCartMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Cart Items */}
        {cartItems.map((item: CartItem) => (
          <div key={item.id} className="border rounded-lg p-3 space-y-2">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h4 className="font-medium text-sm">{item.productName}</h4>
                <p className="text-xs text-muted-foreground">
                  GH₵ {parseFloat(item.unitPrice).toFixed(2)} per {item.unit}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeItemMutation.mutate(item.id)}
                disabled={removingItems.has(item.id)}
                className={`h-8 w-8 p-0 transition-all duration-200 ${
                  removingItems.has(item.id) ? 'bg-red-100 dark:bg-red-950' : ''
                }`}
                data-testid={`button-remove-item-${item.id}`}
              >
                {removingItems.has(item.id) ? (
                  <Loader2 className="h-4 w-4 animate-spin text-red-600" />
                ) : (
                  <X className="h-4 w-4" />
                )}
              </Button>
            </div>

            {/* Quantity Controls */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => adjustQuantity(item, -1)}
                  disabled={loadingItems.has(item.id) || removingItems.has(item.id) || parseFloat(item.quantity) <= 0.1}
                  className="h-8 w-8 p-0"
                  data-testid={`button-decrease-${item.id}`}
                >
                  {loadingItems.has(item.id) ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Minus className="h-3 w-3" />
                  )}
                </Button>
                
                <div className="text-center min-w-[60px] relative">
                  {loadingItems.has(item.id) ? (
                    <div className="flex items-center justify-center">
                      <Loader2 className="h-4 w-4 animate-spin mr-1" />
                      <span className="text-xs text-muted-foreground">updating...</span>
                    </div>
                  ) : (
                    <>
                      <span className="font-medium">{parseFloat(item.quantity)}</span>
                      <span className="text-xs text-muted-foreground ml-1">{item.unit}</span>
                    </>
                  )}
                </div>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => adjustQuantity(item, 1)}
                  disabled={loadingItems.has(item.id) || removingItems.has(item.id)}
                  className="h-8 w-8 p-0"
                  data-testid={`button-increase-${item.id}`}
                >
                  {loadingItems.has(item.id) ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Plus className="h-3 w-3" />
                  )}
                </Button>
              </div>
              
              <div className="text-right">
                <p className="font-semibold text-green-600">
                  GH₵ {(parseFloat(item.quantity) * parseFloat(item.unitPrice)).toFixed(2)}
                </p>
              </div>
            </div>
          </div>
        ))}

        {/* Subtotal Breakdown */}
        <div className="border-t pt-3 space-y-2">
          <div className="flex justify-between items-center text-sm text-muted-foreground">
            <span>Subtotal ({cartItems.length} item{cartItems.length !== 1 ? 's' : ''}):</span>
            <span>GH₵ {total.toFixed(2)}</span>
          </div>
          
          {/* Final Total */}
          <div className="flex justify-between items-center text-lg font-semibold pt-2 border-t">
            <span>Total:</span>
            <span className="text-green-600" data-testid="cart-total-amount">GH₵ {total.toFixed(2)}</span>
          </div>
        </div>

        {/* Checkout Button */}
        <Button
          onClick={() => onCheckout?.(cartItems, total)}
          disabled={cartItems.length === 0}
          className="w-full"
          size="lg"
          data-testid="button-checkout"
        >
          <CheckCircle className="h-4 w-4 mr-2" />
          Checkout ({cartItems.length} items)
        </Button>
      </CardContent>
    </Card>
  );
}