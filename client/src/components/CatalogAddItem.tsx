import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  Search, 
  Plus, 
  Minus, 
  Star, 
  Clock, 
  Package, 
  TrendingUp,
  ShoppingCart,
  Grid3X3,
  List,
  Loader2
} from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';

interface CatalogProduct {
  id: number;
  name: string;
  category: string;
  unitPrice: string;
  unit: string;
  description?: string;
  usageCount: number;
  lastUsed?: string;
  createdBy: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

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

interface CatalogAddItemProps {
  sellerId: number;
  sessionId: string;
  onAddToCart?: (item: CartItem) => void;
}

const GHANA_UNITS = [
  { value: 'kg', label: 'Kilogram (kg)' },
  { value: 'g', label: 'Gram (g)' },
  { value: 'bags', label: 'Bags' },
  { value: 'bowls', label: 'Bowls' },
  { value: 'sachets', label: 'Sachets' },
  { value: 'bottles', label: 'Bottles' },
  { value: 'pieces', label: 'Pieces' },
  { value: 'bunches', label: 'Bunches' },
  { value: 'tubers', label: 'Tubers' },
  { value: 'baskets', label: 'Baskets' }
];

export function CatalogAddItem({ sellerId, sessionId, onAddToCart }: CatalogAddItemProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<CatalogProduct | null>(null);
  const [quantity, setQuantity] = useState('1');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showCustomProduct, setShowCustomProduct] = useState(false);
  const [customProduct, setCustomProduct] = useState({
    name: '',
    unitPrice: '',
    unit: 'pieces',
    category: '',
    description: ''
  });
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [isCreatingProduct, setIsCreatingProduct] = useState(false);
  const [quantityAdjustments, setQuantityAdjustments] = useState<Set<string>>(new Set());

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch catalog products with search
  const { data: searchResults = [], isLoading: isSearching } = useQuery({
    queryKey: ['/api/pos/catalog/products', sellerId, searchTerm],
    queryFn: async () => {
      const response = await apiRequest(`/api/pos/catalog/products?search=${encodeURIComponent(searchTerm)}&sellerId=${sellerId}`);
      return response.json();
    },
    enabled: !!sellerId && searchTerm.length > 1,
  });

  // Fetch top products
  const { data: topProducts = [], isLoading: isLoadingTop } = useQuery({
    queryKey: ['/api/pos/catalog/top-products', sellerId],
    queryFn: async () => {
      const response = await apiRequest(`/api/pos/catalog/top-products?sellerId=${sellerId}`);
      return response.json();
    },
    enabled: !!sellerId,
  });

  // Fetch recent products
  const { data: recentProducts = [], isLoading: isLoadingRecent } = useQuery({
    queryKey: ['/api/pos/catalog/recent-products', sellerId],
    queryFn: async () => {
      const response = await apiRequest(`/api/pos/catalog/recent-products?sellerId=${sellerId}`);
      return response.json();
    },
    enabled: !!sellerId,
  });

  // Add to cart mutation with professional loading
  const addToCartMutation = useMutation({
    mutationFn: async (cartItem: any) => {
      setIsAddingToCart(true);
      const startTime = Date.now();
      
      const response = await apiRequest('/api/pos/cart/add', {
        method: 'POST',
        body: { ...cartItem, sessionId },
      });
      
      // Ensure minimum loading display (350ms) for smooth UX
      const loadingDuration = Date.now() - startTime;
      const minDisplayTime = 350;
      
      if (loadingDuration < minDisplayTime) {
        await new Promise(resolve => setTimeout(resolve, minDisplayTime - loadingDuration));
      }
      
      return response.json();
    },
    onSuccess: (data: CartItem) => {
      toast({
        title: "Added to Cart",
        description: `${selectedProduct?.name || customProduct.name} added successfully`,
      });
      setSelectedProduct(null);
      setQuantity('1');
      setShowCustomProduct(false);
      setCustomProduct({ name: '', unitPrice: '', unit: 'pieces', category: '', description: '' });
      onAddToCart?.(data);
      
      // Invalidate and refetch related queries
      queryClient.invalidateQueries({ queryKey: ['/api/pos/cart'] });
      queryClient.invalidateQueries({ queryKey: ['/api/pos/catalog/top-products', sellerId] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add item to cart",
        variant: "destructive",
      });
    },
    onSettled: () => {
      setIsAddingToCart(false);
    },
  });

  // Create custom product mutation with professional loading
  const createProductMutation = useMutation({
    mutationFn: async (product: any) => {
      setIsCreatingProduct(true);
      const startTime = Date.now();
      
      const response = await apiRequest('/api/pos/catalog/products', {
        method: 'POST',
        body: { ...product, sellerId },
      });
      
      // Ensure minimum loading display (400ms) for smooth UX
      const loadingDuration = Date.now() - startTime;
      const minDisplayTime = 400;
      
      if (loadingDuration < minDisplayTime) {
        await new Promise(resolve => setTimeout(resolve, minDisplayTime - loadingDuration));
      }
      
      return response.json();
    },
    onSuccess: (data: CatalogProduct) => {
      toast({
        title: "Product Created",
        description: `${customProduct.name} added to catalog`,
      });
      
      // Add to cart immediately
      handleAddToCart(data);
      
      // Invalidate all catalog-related queries to refresh product lists
      queryClient.invalidateQueries({ queryKey: ['/api/pos/catalog/products', sellerId] });
      queryClient.invalidateQueries({ queryKey: ['/api/pos/catalog/top-products', sellerId] });
      queryClient.invalidateQueries({ queryKey: ['/api/pos/catalog/recent-products', sellerId] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create product",
        variant: "destructive",
      });
    },
    onSettled: () => {
      setIsCreatingProduct(false);
    },
  });

  const handleAddToCart = (product: CatalogProduct) => {
    const cartItem = {
      catalogProductId: product.id,
      productName: product.name,
      quantity,
      unitPrice: product.unitPrice,
      unit: product.unit,
      sessionId,
    };

    addToCartMutation.mutate(cartItem);
  };

  const handleCreateAndAddCustomProduct = () => {
    if (!customProduct.name || !customProduct.unitPrice) {
      toast({
        title: "Missing Information",
        description: "Please enter product name and price",
        variant: "destructive",
      });
      return;
    }

    createProductMutation.mutate({
      name: customProduct.name,
      category: customProduct.category || 'General',
      unitPrice: customProduct.unitPrice,
      unit: customProduct.unit,
      description: customProduct.description,
      isActive: true,
    });
  };

  const adjustQuantity = async (delta: number) => {
    const adjustmentKey = `${delta > 0 ? 'inc' : 'dec'}-${Date.now()}`;
    setQuantityAdjustments(prev => new Set(prev).add(adjustmentKey));
    
    // Simulate smooth quantity adjustment with minimum display
    await new Promise(resolve => setTimeout(resolve, 150));
    
    const current = parseFloat(quantity) || 0;
    const newQty = Math.max(0.1, current + delta);
    setQuantity(newQty.toString());
    
    setQuantityAdjustments(prev => {
      const newSet = new Set(prev);
      newSet.delete(adjustmentKey);
      return newSet;
    });
  };

  const displayProducts = searchTerm.length > 1 ? searchResults : 
    (topProducts.length > 0 ? topProducts : recentProducts);

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search products... (Rice, Gari, Plantain)"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
          data-testid="input-product-search"
        />
      </div>

      {/* View Toggle & Custom Product Button */}
      <div className="flex justify-between items-center">
        <div className="flex gap-2">
          <Button
            variant={viewMode === 'grid' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('grid')}
            data-testid="button-grid-view"
          >
            <Grid3X3 className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'list' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('list')}
            data-testid="button-list-view"
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
        
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowCustomProduct(!showCustomProduct)}
          data-testid="button-custom-product"
        >
          <Plus className="h-4 w-4 mr-1" />
          Custom
        </Button>
      </div>

      {/* Custom Product Form */}
      {showCustomProduct && (
        <Card>
          <CardContent className="p-4 space-y-3">
            <h3 className="font-medium">Create Custom Product</h3>
            <div className="grid grid-cols-2 gap-3">
              <Input
                placeholder="Product name"
                value={customProduct.name}
                onChange={(e) => setCustomProduct(prev => ({ ...prev, name: e.target.value }))}
                data-testid="input-custom-name"
              />
              <Input
                placeholder="Price (GH₵)"
                type="number"
                step="0.01"
                value={customProduct.unitPrice}
                onChange={(e) => setCustomProduct(prev => ({ ...prev, unitPrice: e.target.value }))}
                data-testid="input-custom-price"
              />
              <select
                value={customProduct.unit}
                onChange={(e) => setCustomProduct(prev => ({ ...prev, unit: e.target.value }))}
                className="rounded-md border border-input bg-background px-3 py-2 text-sm"
                data-testid="select-custom-unit"
              >
                {GHANA_UNITS.map(unit => (
                  <option key={unit.value} value={unit.value}>{unit.label}</option>
                ))}
              </select>
              <Input
                placeholder="Category"
                value={customProduct.category}
                onChange={(e) => setCustomProduct(prev => ({ ...prev, category: e.target.value }))}
                data-testid="input-custom-category"
              />
            </div>
            <Button
              onClick={handleCreateAndAddCustomProduct}
              disabled={isCreatingProduct || createProductMutation.isPending}
              className="w-full transition-all duration-200"
              data-testid="button-create-custom-product"
            >
              {isCreatingProduct || createProductMutation.isPending ? (
                <div className="flex items-center justify-center">
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Creating & Adding...
                </div>
              ) : (
                <div className="flex items-center justify-center">
                  <Plus className="w-4 h-4 mr-2" />
                  Create & Add to Cart
                </div>
              )}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Section Headers */}
      {!searchTerm && (
        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          {topProducts.length > 0 ? (
            <>
              <TrendingUp className="h-4 w-4" />
              Top Products
            </>
          ) : (
            <>
              <Clock className="h-4 w-4" />
              Recent Products
            </>
          )}
        </div>
      )}

      {/* Products Grid/List */}
      {isSearching || isLoadingTop || isLoadingRecent ? (
        <div className="text-center py-8 text-muted-foreground">Loading products...</div>
      ) : displayProducts.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          {searchTerm ? 'No products found' : 'No products in catalog yet'}
        </div>
      ) : (
        <div className={viewMode === 'grid' ? 'grid grid-cols-2 gap-3' : 'space-y-2'}>
          {displayProducts.map((product: CatalogProduct) => (
            <Card
              key={product.id}
              className={`cursor-pointer transition-all hover:shadow-md ${
                selectedProduct?.id === product.id ? 'ring-2 ring-primary' : ''
              }`}
              onClick={() => setSelectedProduct(product)}
              data-testid={`card-product-${product.id}`}
            >
              <CardContent className={viewMode === 'grid' ? 'p-4' : 'p-3'}>
                {viewMode === 'grid' ? (
                  <div className="text-center space-y-2">
                    <Package className="h-8 w-8 mx-auto text-muted-foreground" />
                    <div>
                      <p className="font-medium text-sm">{product.name}</p>
                      <p className="text-xs text-muted-foreground">{product.category}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-green-600">
                        GH₵ {parseFloat(product.unitPrice).toFixed(2)}
                      </span>
                      <span className="text-xs text-muted-foreground">/{product.unit}</span>
                    </div>
                    {product.usageCount > 0 && (
                      <Badge variant="secondary" className="text-xs">
                        <Star className="h-3 w-3 mr-1" />
                        {product.usageCount}x
                      </Badge>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Package className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{product.name}</p>
                        <p className="text-sm text-muted-foreground">{product.category}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-green-600">
                        GH₵ {parseFloat(product.unitPrice).toFixed(2)}
                      </p>
                      <p className="text-xs text-muted-foreground">per {product.unit}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Selected Product Actions */}
      {selectedProduct && (
        <Card className="border-primary">
          <CardContent className="p-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">{selectedProduct.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    GH₵ {parseFloat(selectedProduct.unitPrice).toFixed(2)} per {selectedProduct.unit}
                  </p>
                </div>
                <Badge>{selectedProduct.category}</Badge>
              </div>

              {/* Quantity Selector */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Quantity</label>
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => adjustQuantity(-1)}
                    disabled={parseFloat(quantity) <= 0.1 || quantityAdjustments.size > 0}
                    data-testid="button-decrease-quantity"
                    className="transition-all duration-200"
                  >
                    {quantityAdjustments.size > 0 ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Minus className="h-4 w-4" />
                    )}
                  </Button>
                  <Input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-20 text-center"
                    data-testid="input-quantity"
                  />
                  <span className="text-sm text-muted-foreground">{selectedProduct.unit}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => adjustQuantity(1)}
                    disabled={quantityAdjustments.size > 0}
                    data-testid="button-increase-quantity"
                    className="transition-all duration-200"
                  >
                    {quantityAdjustments.size > 0 ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Plus className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>

              {/* Subtotal */}
              <div className="flex justify-between items-center text-lg font-semibold">
                <span>Subtotal:</span>
                <span className="text-green-600">
                  GH₵ {(parseFloat(selectedProduct.unitPrice) * parseFloat(quantity || '0')).toFixed(2)}
                </span>
              </div>

              {/* Add to Cart Button */}
              <Button
                onClick={() => handleAddToCart(selectedProduct)}
                disabled={isAddingToCart || addToCartMutation.isPending || !quantity || parseFloat(quantity) <= 0}
                className={`w-full transition-all duration-200 ${
                  isAddingToCart ? 'bg-green-600 text-white' : ''
                }`}
                data-testid="button-add-to-cart"
              >
                {isAddingToCart || addToCartMutation.isPending ? (
                  <div className="flex items-center justify-center">
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Adding to Cart...
                  </div>
                ) : (
                  <div className="flex items-center justify-center">
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    Add to Cart
                  </div>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}