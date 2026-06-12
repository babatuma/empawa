import React, { useState, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { usePOSLayout } from '@/hooks/use-screen-size';
import { Search, Plus, Minus, Trash2, ShoppingCart, ArrowLeft, Check, Loader2, Package, Calculator } from 'lucide-react';

interface CartItem {
  id: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

interface MultiItemSaleData {
  customerName: string;
  customerPhone: string;
  paymentType: 'cash' | 'credit' | 'mobile_money';
  dueDate?: string;
  description?: string;
  items: CartItem[];
}

interface MultiItemSaleProps {
  onBackToQuickSale?: () => void;
  onSaleComplete?: (saleId: string) => void;
  forceMobileLayout?: boolean;
  initialCustomerData?: {
    name?: string;
    phone?: string;
  };
}

// Ghana market product suggestions with local pricing
const PRODUCT_SUGGESTIONS = [
  { name: 'Rice', unitPrice: 12.50, category: 'Staples' },
  { name: 'Tomato', unitPrice: 3.20, category: 'Vegetables' },
  { name: 'Onion', unitPrice: 4.80, category: 'Vegetables' },
  { name: 'Plantain', unitPrice: 2.50, category: 'Fruits' },
  { name: 'Yam', unitPrice: 8.00, category: 'Vegetables' },
  { name: 'Cassava', unitPrice: 5.50, category: 'Vegetables' },
  { name: 'Gari', unitPrice: 6.00, category: 'Staples' },
  { name: 'Bread', unitPrice: 4.00, category: 'Bakery' },
  { name: 'Eggs', unitPrice: 15.00, category: 'Protein' },
  { name: 'Fish', unitPrice: 25.00, category: 'Protein' },
];

export function MultiItemSaleInterface({ 
  onBackToQuickSale, 
  onSaleComplete,
  forceMobileLayout,
  initialCustomerData 
}: MultiItemSaleProps) {
  const [saleData, setSaleData] = useState<MultiItemSaleData>({
    customerName: initialCustomerData?.name || '',
    customerPhone: initialCustomerData?.phone || '',
    paymentType: 'mobile_money',
    items: []
  });
  
  const [productSearch, setProductSearch] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<typeof PRODUCT_SUGGESTIONS[0] | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [customPrice, setCustomPrice] = useState<number | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [loadingItems, setLoadingItems] = useState<Set<string>>(new Set());
  const [removingItems, setRemovingItems] = useState<Set<string>>(new Set());
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { layoutMode } = usePOSLayout();
  const isMobileMode = forceMobileLayout || layoutMode === 'mobile';

  // Cleanup to prevent setState after unmount
  useEffect(() => {
    return () => {
      // Clear any pending loading states on unmount
      setIsAddingToCart(false);
      setLoadingItems(new Set());
      setRemovingItems(new Set());
    };
  }, []);

  // Filter products based on search
  const filteredProducts = PRODUCT_SUGGESTIONS.filter(product =>
    product.name.toLowerCase().includes(productSearch.toLowerCase()) ||
    product.category.toLowerCase().includes(productSearch.toLowerCase())
  );

  // Calculate totals
  const cartTotal = saleData.items.reduce((sum, item) => sum + item.totalPrice, 0);
  const itemCount = saleData.items.reduce((sum, item) => sum + item.quantity, 0);

  // Add item to cart with professional loading experience
  const addItemToCart = async () => {
    if (isAddingToCart) return; // Prevent double clicks
    
    setIsAddingToCart(true);
    const startTime = Date.now();
    
    // Validation with proper cleanup
    if (!selectedProduct || quantity <= 0) {
      setIsAddingToCart(false); // Critical fix: reset loading state
      toast({
        title: "Invalid Item",
        description: "Please select a product and enter a valid quantity.",
        variant: "destructive"
      });
      return;
    }

    const unitPrice = customPrice !== null ? customPrice : selectedProduct.unitPrice;
    const totalPrice = unitPrice * quantity;
    
    const newItem: CartItem = {
      id: `${selectedProduct.name}-${Date.now()}`,
      productName: selectedProduct.name,
      quantity,
      unitPrice,
      totalPrice
    };

    // Check if item already exists in cart
    const existingItemIndex = saleData.items.findIndex(
      item => item.productName === selectedProduct.name && item.unitPrice === unitPrice
    );

    if (existingItemIndex >= 0) {
      // Update existing item
      const updatedItems = [...saleData.items];
      updatedItems[existingItemIndex] = {
        ...updatedItems[existingItemIndex],
        quantity: updatedItems[existingItemIndex].quantity + quantity,
        totalPrice: updatedItems[existingItemIndex].totalPrice + totalPrice
      };
      setSaleData(prev => ({ ...prev, items: updatedItems }));
    } else {
      // Add new item
      setSaleData(prev => ({ 
        ...prev, 
        items: [...prev.items, newItem] 
      }));
    }

    // Reset form
    setProductSearch('');
    setSelectedProduct(null);
    setQuantity(1);
    setCustomPrice(null);
    
    toast({
      title: "Item Added",
      description: `${quantity}x ${selectedProduct.name} added to cart`,
    });
    
    // Ensure minimum loading display (300ms) for smooth UX
    const loadingDuration = Date.now() - startTime;
    const minDisplayTime = 300;
    
    if (loadingDuration < minDisplayTime) {
      setTimeout(() => {
        setIsAddingToCart(false);
      }, minDisplayTime - loadingDuration);
    } else {
      setIsAddingToCart(false);
    }
  };

  // Remove item from cart with professional loading
  const removeItemFromCart = async (itemId: string) => {
    setRemovingItems(prev => new Set(prev).add(itemId));
    
    // Simulate async operation with minimum display time
    await new Promise(resolve => setTimeout(resolve, 200));
    
    setSaleData(prev => ({
      ...prev,
      items: prev.items.filter(item => item.id !== itemId)
    }));
    
    setRemovingItems(prev => {
      const newSet = new Set(prev);
      newSet.delete(itemId);
      return newSet;
    });
    
    toast({
      title: "Item Removed",
      description: "Item removed from cart",
      duration: 2000
    });
  };

  // Update item quantity with professional loading
  const updateItemQuantity = async (itemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeItemFromCart(itemId);
      return;
    }

    setLoadingItems(prev => new Set(prev).add(itemId));
    
    // Simulate async operation with minimum display time
    await new Promise(resolve => setTimeout(resolve, 150));

    setSaleData(prev => ({
      ...prev,
      items: prev.items.map(item => 
        item.id === itemId 
          ? { ...item, quantity: newQuantity, totalPrice: item.unitPrice * newQuantity }
          : item
      )
    }));
    
    setLoadingItems(prev => {
      const newSet = new Set(prev);
      newSet.delete(itemId);
      return newSet;
    });
  };

  // Submit multi-item sale
  const submitSale = useMutation({
    mutationFn: async () => {
      if (saleData.items.length === 0) {
        throw new Error('Cart is empty');
      }

      const payload = {
        customerName: saleData.customerName,
        customerPhone: saleData.customerPhone,
        paymentType: saleData.paymentType,
        description: saleData.description,
        dueDate: saleData.dueDate,
        items: saleData.items.map(item => ({
          productName: item.productName,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.totalPrice
        }))
      };

      const response = await apiRequest('/api/sales/multi-item', 'POST', payload);
      return response;
    },
    onSuccess: (response) => {
      toast({
        title: "Sale Recorded Successfully!",
        description: `Multi-item sale of GHS ${cartTotal.toFixed(2)} recorded.`,
      });
      
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['/api/sales-analytics'] });
      queryClient.invalidateQueries({ queryKey: ['/api/customers/recent'] });
      
      onSaleComplete?.((response as any)?.id || 'multi-item-sale');
      
      // Reset form
      setSaleData({
        customerName: '',
        customerPhone: '',
        paymentType: 'mobile_money',
        items: []
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Record Sale",
        description: error.message || "Please try again.",
        variant: "destructive"
      });
    }
  });

  const isFormValid = saleData.items.length > 0 && 
                     saleData.customerPhone.length >= 8;

  return (
    <div className="space-y-4">
      {/* Header */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {onBackToQuickSale && (
                <Button
                  onClick={onBackToQuickSale}
                  variant="ghost"
                  size="sm"
                  className="p-2"
                  data-testid="button-back-to-quick-sale"
                >
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              )}
              <div>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Package className="w-5 h-5" />
                  Multi-Item Sale
                </CardTitle>
                <p className="text-sm text-gray-500 mt-1">
                  Add multiple items to build your sale
                </p>
              </div>
            </div>
            
            {/* Cart Summary Button */}
            <Sheet open={isCartOpen} onOpenChange={setIsCartOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  className="relative"
                  data-testid="button-open-cart"
                >
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  Cart
                  {itemCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-blue-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {itemCount}
                    </span>
                  )}
                </Button>
              </SheetTrigger>
              
              {/* Shopping Cart Drawer */}
              <SheetContent side="right" className="w-full sm:max-w-md">
                <SheetHeader>
                  <SheetTitle className="flex items-center gap-2">
                    <ShoppingCart className="w-5 h-5" />
                    Shopping Cart ({itemCount} items)
                  </SheetTitle>
                </SheetHeader>
                
                <div className="flex flex-col h-full pt-6">
                  {/* Cart Items */}
                  <div className="flex-1 overflow-y-auto space-y-3">
                    {saleData.items.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        <ShoppingCart className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>Your cart is empty</p>
                        <p className="text-sm">Add items to get started</p>
                      </div>
                    ) : (
                      saleData.items.map((item) => (
                        <Card key={item.id} className="p-3">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <h4 className="font-medium">{item.productName}</h4>
                              <p className="text-sm text-gray-500">
                                GHS {item.unitPrice.toFixed(2)} each
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button
                                onClick={() => updateItemQuantity(item.id, item.quantity - 1)}
                                variant="outline"
                                size="sm"
                                className="w-8 h-8 p-0"
                                disabled={loadingItems.has(item.id) || removingItems.has(item.id)}
                                data-testid={`button-decrease-${item.id}`}
                              >
                                {loadingItems.has(item.id) ? (
                                  <div className="animate-spin h-3 w-3 border border-gray-500 border-t-transparent rounded-full" />
                                ) : (
                                  <Minus className="w-4 h-4" />
                                )}
                              </Button>
                              <span className="w-8 text-center font-medium">
                                {loadingItems.has(item.id) ? (
                                  <div className="animate-spin h-3 w-3 border border-gray-500 border-t-transparent rounded-full mx-auto" />
                                ) : (
                                  item.quantity
                                )}
                              </span>
                              <Button
                                onClick={() => updateItemQuantity(item.id, item.quantity + 1)}
                                variant="outline"
                                size="sm"
                                className="w-8 h-8 p-0"
                                disabled={loadingItems.has(item.id) || removingItems.has(item.id)}
                                data-testid={`button-increase-${item.id}`}
                              >
                                {loadingItems.has(item.id) ? (
                                  <div className="animate-spin h-3 w-3 border border-gray-500 border-t-transparent rounded-full" />
                                ) : (
                                  <Plus className="w-4 h-4" />
                                )}
                              </Button>
                              <Button
                                onClick={() => removeItemFromCart(item.id)}
                                variant="ghost"
                                size="sm"
                                className={`w-8 h-8 p-0 transition-colors ${
                                  removingItems.has(item.id)
                                    ? 'text-red-400 opacity-50'
                                    : 'text-red-500 hover:text-red-600'
                                }`}
                                disabled={removingItems.has(item.id)}
                                data-testid={`button-remove-${item.id}`}
                              >
                                {removingItems.has(item.id) ? (
                                  <div className="animate-spin h-3 w-3 border border-red-400 border-t-transparent rounded-full" />
                                ) : (
                                  <Trash2 className="w-4 h-4" />
                                )}
                              </Button>
                            </div>
                          </div>
                          <div className="flex justify-between items-center mt-2 pt-2 border-t">
                            <span className="text-sm text-gray-500">Total:</span>
                            <span className="font-bold">GHS {item.totalPrice.toFixed(2)}</span>
                          </div>
                        </Card>
                      ))
                    )}
                  </div>
                  
                  {/* Enhanced Cart Total Breakdown */}
                  {saleData.items.length > 0 && (
                    <div className="border-t pt-4 space-y-4">
                      <div className="space-y-2">
                        <div className="flex justify-between items-center text-sm text-gray-600 dark:text-gray-400">
                          <span>Subtotal ({saleData.items.length} item{saleData.items.length !== 1 ? 's' : ''}):</span>
                          <span>GHS {cartTotal.toFixed(2)}</span>
                        </div>
                        
                        <div className="flex justify-between items-center text-lg font-bold pt-2 border-t border-gray-200 dark:border-gray-600">
                          <span>Total:</span>
                          <span className="text-green-600" data-testid="cart-drawer-total">GHS {cartTotal.toFixed(2)}</span>
                        </div>
                      </div>
                      
                      {/* Customer Info in Cart */}
                      <div className="space-y-3">
                        <Input
                          placeholder="Customer name"
                          value={saleData.customerName}
                          onChange={(e) => setSaleData(prev => ({ ...prev, customerName: e.target.value }))}
                          data-testid="input-customer-name-cart"
                        />
                        <Input
                          placeholder="Customer phone"
                          value={saleData.customerPhone}
                          onChange={(e) => setSaleData(prev => ({ ...prev, customerPhone: e.target.value }))}
                          data-testid="input-customer-phone-cart"
                        />
                      </div>
                      
                      {/* Checkout Button */}
                      <Button
                        onClick={() => submitSale.mutate()}
                        disabled={!isFormValid || submitSale.isPending}
                        className="w-full"
                        data-testid="button-checkout"
                      >
                        {submitSale.isPending ? (
                          <div className="flex items-center gap-2">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Processing...
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <Check className="w-4 h-4" />
                            Checkout - GHS {cartTotal.toFixed(2)}
                          </div>
                        )}
                      </Button>
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </CardHeader>
      </Card>

      {/* Product Search & Add Section */}
      <Card>
        <CardContent className="pt-6">
          {/* Search Products */}
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                placeholder="Search products..."
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                className="pl-10"
                data-testid="input-product-search"
              />
            </div>

            {/* Product Suggestions */}
            {productSearch && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto">
                {filteredProducts.map((product) => (
                  <button
                    key={product.name}
                    onClick={() => {
                      setSelectedProduct(product);
                      setProductSearch(product.name);
                    }}
                    className={`p-3 text-left rounded-lg border transition-all ${
                      selectedProduct?.name === product.name
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-950'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                    }`}
                    data-testid={`product-suggestion-${product.name.toLowerCase().replace(' ', '-')}`}
                  >
                    <div className="font-medium">{product.name}</div>
                    <div className="text-sm text-gray-500">
                      {product.category} • GHS {product.unitPrice.toFixed(2)}
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Selected Product Details */}
            {selectedProduct && (
              <Card className="bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
                <CardContent className="pt-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Quantity */}
                    <div>
                      <label className="block text-sm font-medium mb-2">Quantity</label>
                      <div className="flex items-center gap-2">
                        <Button
                          onClick={() => setQuantity(Math.max(1, quantity - 1))}
                          variant="outline"
                          size="sm"
                          className="w-8 h-8 p-0"
                          data-testid="button-decrease-quantity"
                        >
                          <Minus className="w-4 h-4" />
                        </Button>
                        <Input
                          type="number"
                          value={quantity}
                          onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                          className="text-center w-16"
                          min="1"
                          data-testid="input-quantity"
                        />
                        <Button
                          onClick={() => setQuantity(quantity + 1)}
                          variant="outline"
                          size="sm"
                          className="w-8 h-8 p-0"
                          data-testid="button-increase-quantity"
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    {/* Unit Price */}
                    <div>
                      <label className="block text-sm font-medium mb-2">Unit Price (GHS)</label>
                      <Input
                        type="number"
                        placeholder={selectedProduct.unitPrice.toFixed(2)}
                        value={customPrice?.toString() || ''}
                        onChange={(e) => setCustomPrice(parseFloat(e.target.value) || null)}
                        step="0.01"
                        min="0"
                        data-testid="input-custom-price"
                      />
                    </div>

                    {/* Total Price */}
                    <div>
                      <label className="block text-sm font-medium mb-2">Total Price</label>
                      <div className="flex items-center h-10 px-3 bg-gray-100 dark:bg-gray-800 rounded-md">
                        <Calculator className="w-4 h-4 mr-2 text-gray-500" />
                        <span className="font-bold">
                          GHS {((customPrice !== null ? customPrice : selectedProduct.unitPrice) * quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Add to Cart Button with Professional Loading */}
                  <Button
                    onClick={addItemToCart}
                    disabled={isAddingToCart}
                    className={`w-full mt-4 transition-all duration-200 ${
                      isAddingToCart 
                        ? 'bg-green-600 text-white' 
                        : ''
                    }`}
                    data-testid="button-add-to-cart"
                  >
                    {isAddingToCart ? (
                      <div className="flex items-center justify-center">
                        <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                        Adding to Cart...
                      </div>
                    ) : (
                      <div className="flex items-center justify-center">
                        <Plus className="w-4 h-4 mr-2" />
                        Add {quantity}x {selectedProduct.name} to Cart
                      </div>
                    )}
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions with Enhanced Subtotal Breakdown */}
      {saleData.items.length > 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              {/* Enhanced Subtotal Breakdown */}
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 space-y-3">
                <h4 className="font-semibold text-gray-900 dark:text-white text-center mb-3">Order Summary</h4>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
                    <span>Items ({saleData.items.length}):</span>
                    <span>{itemCount} total quantity</span>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
                    <span>Subtotal:</span>
                    <span>GHS {cartTotal.toFixed(2)}</span>
                  </div>
                  
                  <div className="border-t border-gray-200 dark:border-gray-600 pt-2">
                    <div className="flex items-center justify-between font-semibold text-lg">
                      <span className="text-gray-900 dark:text-white">Total:</span>
                      <span className="text-green-600" data-testid="multi-item-total">GHS {cartTotal.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <Button
                onClick={() => setIsCartOpen(true)}
                variant="outline"
                className="w-full"
                data-testid="button-review-cart"
              >
                <ShoppingCart className="w-4 h-4 mr-2" />
                Review Cart & Checkout
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}