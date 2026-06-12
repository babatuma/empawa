import React, { useState, useEffect, useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { useFeatureFlag } from '@/lib/feature-flags';
import { usePOSLayout } from '@/hooks/use-screen-size';
import { useSellerContext } from '@/hooks/use-seller-context';
import { offlineSyncManager } from '@/lib/offline-sync';
import { usePOSCart } from '@/hooks/usePOSCart';
import { PosCheckoutFlow } from './PosCheckoutFlow';
import { 
  Package, 
  Search, 
  Plus, 
  Minus,
  ShoppingCart, 
  DollarSign, 
  AlertTriangle, 
  Star,
  Grid3X3,
  List,
  Filter,
  Zap,
  Clock,
  MapPin,
  CreditCard,
  Banknote,
  Heart,
  WifiOff,
  X
} from 'lucide-react';

interface PosProduct {
  id: number;
  sellerId: number;
  name: string;
  description: string;
  category: string;
  sku?: string;
  cashPrice: number;
  creditPrice?: number;
  unitOfMeasure: string;
  isActive: boolean;
  isPerishable: boolean;
  imageUrl?: string;
  color?: string;
  inventory?: {
    currentStock: number;
    lowStockThreshold: number;
    locationCashPrice?: number;
    locationCreditPrice?: number;
    locationName: string;
  };
}

interface Customer {
  id: number;
  name: string;
  phone: string;
  creditLimit: number;
  currentBalance: number;
  trustScore: number;
}

interface PosProductCatalogProps {
  onProductSelect?: (product: PosProduct, quantity: number, priceType: 'cash' | 'credit', customer?: Customer) => void;
  selectionMode?: boolean;
  maxSelections?: number;
  forceMobileLayout?: boolean;
  isTabletMode?: boolean;
  screenSize?: string;
}

export function PosProductCatalog({ 
  onProductSelect, 
  selectionMode = false, 
  maxSelections = 10,
  forceMobileLayout = false,
  isTabletMode = false,
  screenSize = 'mobile'
}: PosProductCatalogProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedProducts, setSelectedProducts] = useState<{[key: number]: {quantity: number, priceType: 'cash' | 'credit', customer?: Customer}}>({});
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);
  const [selectedLocationId, setSelectedLocationId] = useState<string>('');
  const [showCreditSaleDialog, setShowCreditSaleDialog] = useState<{product: PosProduct, quantity: number} | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [offlineStatus, setOfflineStatus] = useState(offlineSyncManager.getStatus());
  const [favoriteProducts, setFavoriteProducts] = useState<Set<number>>(new Set([1, 2, 5])); // Mock favorites
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [showCheckoutFlow, setShowCheckoutFlow] = useState(false);
  
  const mockLocations = [
    { id: 'makola', name: 'Makola Market', type: 'market', isMain: true },
    { id: 'kaneshie', name: 'Kaneshie Market', type: 'market', isMain: false },
    { id: 'shop', name: 'Main Shop', type: 'shop', isMain: false },
  ];

  const mockCustomers: Customer[] = [
    { id: 1, name: 'Afia Mensah', phone: '+233241001001', creditLimit: 200, currentBalance: 50, trustScore: 8.5 },
    { id: 2, name: 'Kofi Asante', phone: '+233541002002', creditLimit: 150, currentBalance: 25, trustScore: 9.0 },
    { id: 3, name: 'Akosua Boateng', phone: '+233201003003', creditLimit: 300, currentBalance: 100, trustScore: 7.8 },
    { id: 4, name: 'Yaw Osei', phone: '+233261004004', creditLimit: 100, currentBalance: 75, trustScore: 6.5 },
  ];

  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { 
    addItem, 
    cartItems, 
    totalItems, 
    subtotal, 
    hasItems, 
    canCheckout, 
    clearCart, 
    removeItem,
    currentCustomer,
    prepareTransaction
  } = usePOSCart();
  const formatCurrency = (amount: number) => `GH₵${amount.toFixed(2)}`;

  useEffect(() => {
    const unsubscribe = offlineSyncManager.onStatusChange((status) => {
      setOfflineStatus(prev => ({ ...prev, ...status }));
    });
    return unsubscribe;
  }, []);
  
  const posInterfaceEnabled = useFeatureFlag('FF_POS_INTERFACE');
  const tabletLayoutEnabled = useFeatureFlag('FF_TABLET_LAYOUT');
  const productCatalogEnabled = useFeatureFlag('FF_PRODUCT_CATALOG');
  const { layoutMode, shouldShowPOS } = usePOSLayout();
  const { currentUser, currentLocation, shouldRespectCulturalTime } = useSellerContext();
  
  const isTabletPOS = !forceMobileLayout && tabletLayoutEnabled && shouldShowPOS;
  const isMobileMode = forceMobileLayout || !isTabletPOS;
  const activeLocationId = selectedLocationId || currentLocation?.id || mockLocations[0]?.id;
  
  const { data: products = [], isLoading, error } = useQuery({
    queryKey: ['/api/pos/products', activeLocationId],
    queryFn: async () => {
      try {
        const params = new URLSearchParams();
        if (activeLocationId) params.append('locationId', activeLocationId);
        const res = await fetch(`/api/pos/products?${params}`);
        if (!res.ok) throw new Error('Failed to load product catalog');
        const data = await res.json();
        
        offlineSyncManager.cacheProducts(data, activeLocationId);
        return data;
      } catch (error) {
        if (!offlineStatus.isOnline) {
          console.log('Using cached products (offline mode)');
          return offlineSyncManager.getCachedProducts(activeLocationId);
        }
        throw error;
      }
    },
    enabled: productCatalogEnabled && !shouldRespectCulturalTime,
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000,
  });

  const filteredProducts = useMemo(() => {
    if (!products) return [];
    
    return products.filter((product: PosProduct) => {
      const matchesSearch = !searchTerm || 
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.sku?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesCategory = categoryFilter === 'all' || product.category === categoryFilter;
      
      const matchesStockFilter = !showLowStockOnly || 
        (product.inventory && product.inventory.currentStock <= product.inventory.lowStockThreshold);
      
      const matchesFavoriteFilter = !showFavoritesOnly || favoriteProducts.has(product.id);
      
      const isActiveProduct = product.isActive;

      return matchesSearch && matchesCategory && matchesStockFilter && matchesFavoriteFilter && isActiveProduct;
    });
  }, [products, searchTerm, categoryFilter, showLowStockOnly, showFavoritesOnly, favoriteProducts]);

  const categories = useMemo(() => {
    const cats = Array.from(new Set(products.map((p: PosProduct) => p.category))) as string[];
    return cats.sort();
  }, [products]);

  const toggleFavorite = (productId: number) => {
    setFavoriteProducts(prev => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(productId)) {
        newFavorites.delete(productId);
        toast({
          title: "Removed from Favorites",
          description: "Product removed from frequently purchased items",
        });
      } else {
        newFavorites.add(productId);
        toast({
          title: "Added to Favorites",
          description: "Product added to frequently purchased items",
        });
      }
      return newFavorites;
    });
  };

  const handleProductSelect = (product: PosProduct, quantity: number, priceType: 'cash' | 'credit') => {
    if (selectionMode && onProductSelect) {
      if (product.inventory && quantity > product.inventory.currentStock) {
        toast({
          title: "Insufficient Stock",
          description: `Only ${product.inventory.currentStock} ${product.unitOfMeasure} available`,
          variant: "destructive",
        });
        return;
      }

      if (priceType === 'credit') {
        setShowCreditSaleDialog({ product, quantity });
        return;
      }

      onProductSelect(product, quantity, priceType);
      
      setSelectedProducts(prev => ({
        ...prev,
        [product.id]: { quantity, priceType }
      }));
    }
  };

  const handleCreditSaleWithCustomer = (customer: Customer) => {
    if (!showCreditSaleDialog || !onProductSelect) return;
    
    const { product, quantity } = showCreditSaleDialog;
    const totalAmount = getEffectivePrice(product, 'credit') * quantity;
    
    if (customer.currentBalance + totalAmount > customer.creditLimit) {
      toast({
        title: "Credit Limit Exceeded",
        description: `This sale would exceed ${customer.name}'s credit limit of ${formatCurrency(customer.creditLimit)}`,
        variant: "destructive",
      });
      return;
    }

    onProductSelect(product, quantity, 'credit', customer);
    
    setSelectedProducts(prev => ({
      ...prev,
      [product.id]: { quantity, priceType: 'credit', customer }
    }));

    setShowCreditSaleDialog(null);
    setSelectedCustomer(null);

    toast({
      title: "Credit Sale Added",
      description: `${product.name} added for ${customer.name} - ${formatCurrency(totalAmount)} credit`,
    });
  };

  // Professional checkout flow handler
  const handleCheckoutConfirm = async (paymentMethod: 'cash' | 'credit' | 'mobile_money', paymentProvider?: string) => {
    try {
      // Use the proper prepareTransaction method from the cart hook
      const transactionData = prepareTransaction(paymentMethod, paymentProvider);
      
      // Process the sale using the correct API
      const response = await fetch('/api/pos/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(transactionData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP ${response.status}`);
      }

      // SUCCESS: Clear cart and show confirmation
      clearCart();
      toast({
        title: "Sale Complete!",
        description: `Transaction successful - ${formatCurrency(subtotal)}`,
      });
      
    } catch (error: any) {
      console.error('Checkout failed:', error);
      throw error; // Re-throw so checkout flow can handle it
    }
  };

  const getEffectivePrice = (product: PosProduct, priceType: 'cash' | 'credit'): number => {
    if (priceType === 'cash') {
      return product.inventory?.locationCashPrice || product.cashPrice;
    } else {
      return product.inventory?.locationCreditPrice || product.creditPrice || product.cashPrice * 1.1;
    }
  };

  const getStockStatus = (product: PosProduct) => {
    if (!product.inventory) return { status: 'unknown', color: 'gray' };
    
    const { currentStock, lowStockThreshold } = product.inventory;
    
    if (currentStock === 0) return { status: 'out', color: 'red' };
    if (currentStock <= lowStockThreshold) return { status: 'low', color: 'yellow' };
    return { status: 'good', color: 'green' };
  };

  const ProductCard = ({ product }: { product: PosProduct }) => {
    const [quantity, setQuantity] = useState(1);
    const stockStatus = getStockStatus(product);
    const effectivePrice = product.cashPrice;
    const isSelected = selectedProducts[product.id];
    const isFavorite = favoriteProducts.has(product.id);

    return (
      <div className={`hover:bg-gray-50 transition-colors ${
        isSelected ? 'bg-blue-50 border-blue-200' : ''
      } ${stockStatus.status === 'out' ? 'opacity-50' : ''} ${viewMode === 'list' ? 'border-b border-gray-100 p-4' : ''}`}>
        <div className="mb-2">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="font-medium text-gray-900 text-base leading-tight">{product.name}</h3>
              {product.sku && (
                <div className="text-sm text-gray-500 mt-1">SKU: {product.sku}</div>
              )}
              {stockStatus.status === 'out' && (
                <span className="text-sm text-red-500 font-medium">Out of Stock</span>
              )}
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => toggleFavorite(product.id)}
              className={`h-8 w-8 p-0 ${isFavorite ? 'text-red-500 hover:text-red-600' : 'text-gray-400 hover:text-red-500'}`}
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
            </Button>
          </div>
        </div>
        
        <div className="mb-4">
          <div className="font-semibold text-lg text-gray-900">
            {formatCurrency(effectivePrice)}
          </div>
        </div>

        {!selectionMode && (
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="h-10 w-10 p-0 hover:bg-gray-100"
              disabled={stockStatus.status === 'out'}
            >
              <Minus className="w-4 h-4" />
            </Button>
            
            <div className="w-12 h-10 flex items-center justify-center font-semibold text-gray-900">
              {quantity}
            </div>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setQuantity(quantity + 1)}
              className="h-10 w-10 p-0 hover:bg-gray-100"
              disabled={stockStatus.status === 'out'}
            >
              <Plus className="w-4 h-4" />
            </Button>
            
            <Button
              size="sm"
              onClick={() => {
                addItem({
                  id: product.id,
                  name: product.name,
                  description: product.description,
                  sku: product.sku,
                  cashPrice: product.cashPrice,
                  creditPrice: product.creditPrice,
                  unitOfMeasure: product.unitOfMeasure,
                  category: product.category,
                  isPerishable: product.isPerishable,
                }, quantity, 'cash');
                setQuantity(1);
              }}
              disabled={stockStatus.status === 'out'}
              className="flex-1 h-10 ml-2 bg-gray-900 hover:bg-gray-800 text-white"
            >
              Add
            </Button>
          </div>
        )}

        {selectionMode && (
          <div className="flex items-center gap-2">
            <Input
              type="number"
              min="1"
              max={product.inventory?.currentStock || 999}
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
              className="h-10 text-sm w-16"
              disabled={stockStatus.status === 'out'}
            />
            
            <Button
              size="sm"
              className="flex-1 h-10 bg-gray-900 hover:bg-gray-800 text-white"
              onClick={() => handleProductSelect(product, quantity, 'cash')}
              disabled={stockStatus.status === 'out'}
            >
              Add
            </Button>
          </div>
        )}
      </div>
    );
  };

  if (!productCatalogEnabled) {
    return (
      <Card className="p-6 text-center">
        <Package className="w-12 h-12 mx-auto text-gray-600 dark:text-gray-400 mb-2" />
        <p className="text-gray-600">Product Catalog is not available yet.</p>
      </Card>
    );
  }

  if (!currentLocation) {
    return (
      <Card className="p-6 text-center">
        <MapPin className="w-12 h-12 mx-auto text-gray-400 mb-2" />
        <p className="text-gray-600">Please select a location to view products.</p>
      </Card>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-white">
      {/* SINGLE Clean Header - Jobs' Simplicity Principle */}
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="flex items-center justify-between mb-4">
          {/* Left: Empawa Branding + Search */}
          <div className="flex items-center gap-4 flex-1">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">E</span>
              </div>
              <div className="text-gray-900 font-semibold">Empawa POS</div>
            </div>
            
            {/* Primary Search - Most Important Function */}
            <div className="flex-1 max-w-lg relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                data-testid="input-search"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              )}
            </div>
          </div>
          
          {/* Right: Key Business Info */}
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <select
              value={activeLocationId}
              onChange={(e) => setSelectedLocationId(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded bg-white text-sm"
            >
              {mockLocations.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.name}
                </option>
              ))}
            </select>
            <span>{currentUser?.name || 'Ama Serwaa'}</span>
            {!offlineStatus.isOnline && (
              <div className="flex items-center gap-1 px-2 py-1 bg-amber-100 text-amber-700 rounded text-xs">
                <WifiOff className="w-3 h-3" />
                Offline
              </div>
            )}
          </div>
        </div>

        {/* Secondary Filters - Subtle */}
        <div className="flex items-center gap-3 text-sm">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-1 border border-gray-300 rounded bg-white text-sm"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showLowStockOnly}
              onChange={(e) => setShowLowStockOnly(e.target.checked)}
              className="w-4 h-4 text-blue-600"
            />
            <span>Low Stock</span>
          </label>
          
          <div className="ml-auto flex items-center gap-2">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('grid')}
            >
              <Grid3X3 className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('list')}
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* NO Mobile Cart Overlay - Clean Layout */}

      {/* Main Content Area - Clean 60/40 Layout */}
      <div className="flex-1 flex">
        {/* Left Panel - Products */}
        <div className="w-3/5 bg-gray-50 border-r border-gray-300 flex flex-col">
          {/* Products content wrapper */}
          <div className="overflow-y-auto flex-1 p-4">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold flex items-center gap-2 text-gray-900">
                  <Package className="w-5 h-5" />
                  Product Catalog
                  {!offlineStatus.isOnline && (
                    <Badge variant="secondary" className="ml-2">
                      <AlertTriangle className="w-3 h-3 mr-1" />
                      Offline
                    </Badge>
                  )}
                  {offlineStatus.syncInProgress && (
                    <Badge variant="outline" className="ml-2">
                      <Clock className="w-3 h-3 mr-1" />
                      Syncing...
                    </Badge>
                  )}
                </h2>
                <div className="text-sm text-gray-600 font-medium bg-gray-50 px-3 py-1 rounded border mt-2">
                  {filteredProducts.length} products available
                  {!offlineStatus.isOnline && ' (cached)'}
                  {offlineStatus.pendingOperations > 0 && ` • ${offlineStatus.pendingOperations} pending`}
                </div>
              </div>
              
              {!isMobileMode && (
                <div className="flex items-center gap-2">
                  <Button
                    variant={viewMode === 'grid' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setViewMode('grid')}
                  >
                    <Grid3X3 className="w-4 h-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'list' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setViewMode('list')}
                  >
                    <List className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </div>

            {/* Search and Filters */}
            <div className="space-y-3 mb-6">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-600" />
                <Input
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>

              {/* Professional Category Filter */}
              <div className="flex flex-wrap gap-2">
                <Button
                  variant={categoryFilter === 'all' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setCategoryFilter('all')}
                  className="h-10"
                >
                  All
                </Button>
                <Button
                  variant={showFavoritesOnly ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
                  className="h-10"
                >
                  <Heart className="w-4 h-4 mr-1" />
                  Favorites
                </Button>
                {categories.map((category) => (
                  <Button
                    key={category}
                    variant={categoryFilter === category ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setCategoryFilter(category)}
                    className="h-10 capitalize"
                  >
                    {category}
                  </Button>
                ))}
                <Button
                  variant={showLowStockOnly ? 'destructive' : 'outline'}
                  size="sm"
                  onClick={() => setShowLowStockOnly(!showLowStockOnly)}
                  className="h-10"
                >
                  Low Stock
                </Button>
              </div>
            </div>


      {/* Loading State */}
      {isLoading && (
        <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-3">
                <div className="bg-gray-200 rounded-lg h-24 mb-3"></div>
                <div className="bg-gray-200 h-4 rounded mb-2"></div>
                <div className="bg-gray-200 h-3 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Error State */}
      {error && (
        <Card className="p-6 text-center">
          <AlertTriangle className="w-12 h-12 mx-auto text-red-400 mb-2" />
          <p className="text-red-600">Failed to load product catalog</p>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => queryClient.invalidateQueries({queryKey: ['/api/pos/products']})}
            className="mt-2"
          >
            Try Again
          </Button>
        </Card>
      )}

      {/* Products Grid */}
      {!isLoading && !error && (
        <>
          {filteredProducts.length === 0 ? (
            <Card className="p-6 text-center">
              <Package className="w-12 h-12 mx-auto text-gray-600 dark:text-gray-400 mb-2" />
              <p className="text-gray-600">
                {searchTerm || categoryFilter !== 'all' || showLowStockOnly 
                  ? 'No products match your filters' 
                  : 'No products available'}
              </p>
            </Card>
          ) : (
            viewMode === 'grid' ? (
              <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredProducts.map((product: PosProduct) => (
                  <Card key={product.id} className="bg-white border border-gray-200">
                    <CardContent className="p-4">
                      <ProductCard product={product} />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="bg-white border border-gray-200">
                <CardContent className="p-0">
                  <div className="divide-y divide-gray-100">
                    {filteredProducts.map((product: PosProduct) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                </CardContent>
              </Card>
            )
          )}
        </>
      )}
            </div>
          </div>

          {/* Right Panel - Cart & Checkout (40% width) */}
          <div className="w-2/5 bg-white border-l border-gray-200 flex flex-col">
            <div className="p-4 border-b border-gray-200">
              <h3 className="font-semibold text-gray-900">Current Order</h3>
              <p className="text-sm text-gray-600">
                {hasItems ? `${totalItems} items - ${formatCurrency(subtotal)}` : 'No items added'}
              </p>
            </div>
            
            {hasItems ? (
              <div className="flex-1 p-4">
                <div className="space-y-3">
                  {cartItems.map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <div className="font-medium text-sm">{item.name}</div>
                        <div className="text-xs text-gray-600">
                          {item.quantity} × {formatCurrency(item.cashPrice)}
                        </div>
                      </div>
                      <div className="font-semibold">
                        {formatCurrency(item.cashPrice * item.quantity)}
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="mt-6 space-y-3">
                  <div className="flex justify-between items-center text-lg font-bold">
                    <span>Total</span>
                    <span>{formatCurrency(subtotal)}</span>
                  </div>
                  
                  <Button
                    className="w-full h-12 bg-green-600 hover:bg-green-700 text-white"
                    onClick={() => {
                      toast({
                        title: "Checkout",
                        description: "Professional checkout coming soon",
                      });
                    }}
                    data-testid="button-checkout"
                  >
                    Checkout - {formatCurrency(subtotal)}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center p-8">
                <div className="text-center text-gray-500">
                  <ShoppingCart className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p className="text-sm">Add products to start building an order</p>
                </div>
              </div>
            )}
          </div>
        </div>

      {/* Selection Summary (for QuickSale mode) */}
      {selectionMode && Object.keys(selectedProducts).length > 0 && (
        <div className="fixed bottom-4 left-4 right-4 md:relative md:bottom-auto md:left-auto md:right-auto">
          <Card>
            <CardContent className="p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">
                  {Object.keys(selectedProducts).length} items selected
                </span>
                <Button
                  size="sm"
                  onClick={() => setSelectedProducts({})}
                >
                  Clear All
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
        
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Empty Cart State */}
          {!hasItems && (
            <div className="text-center py-12">
              <ShoppingCart className="w-16 h-16 mx-auto text-gray-300 mb-4" />
              <h4 className="text-lg font-medium text-gray-500 mb-2">No items yet</h4>
              <p className="text-sm text-gray-400">Scan or tap to add</p>
            </div>
          )}

          {/* Cart Items */}
          {hasItems && (
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <h4 className="font-medium text-gray-700">Items</h4>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearCart}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  data-testid="button-clear-cart"
                >
                  Clear All
                </Button>
              </div>
              
              {cartItems.map((item, index) => (
                <div key={`${item.productId}-${item.priceType}-${index}`} className="bg-white p-3 rounded-lg border border-gray-200">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1">
                      <h5 className="font-medium text-gray-900 text-sm">{item.name}</h5>
                      <div className="text-xs text-gray-500 mt-1">
                        {item.quantity}x {formatCurrency(item.selectedPrice)}
                        <span className={`ml-2 px-2 py-0.5 rounded text-xs font-medium ${
                          item.priceType === 'credit' 
                            ? 'bg-orange-100 text-orange-800' 
                            : 'bg-green-100 text-green-800'
                        }`}>
                          {item.priceType}
                        </span>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeItem(item.productId, item.priceType)}
                      className="h-6 w-6 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                      data-testid={`button-remove-${item.productId}`}
                    >
                      <Minus className="w-3 h-3" />
                    </Button>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-semibold text-gray-900">{formatCurrency(item.lineTotal)}</span>
                    {item.priceType === 'credit' && currentCustomer && (
                      <span className="text-xs text-blue-600 font-medium">{currentCustomer.name}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Cart Footer - Total and Checkout */}
        {hasItems && (
          <div className="p-4 border-t border-gray-200 bg-white space-y-4">
            {/* Customer Info */}
            {currentCustomer && (
              <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-sm font-medium text-blue-900">Customer</span>
                    <div className="text-sm text-blue-700">{currentCustomer.name}</div>
                    <div className="text-xs text-blue-600">{currentCustomer.phone}</div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {/* Clear customer */}}
                    className="text-blue-600 hover:text-blue-700"
                  >
                    Change
                  </Button>
                </div>
              </div>
            )}

            {/* Totals */}
            <div className="space-y-2">
              <div className="flex justify-between text-lg font-bold text-gray-900">
                <span>Total:</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2">
              <Button
                className="w-full bg-green-600 hover:bg-green-700 text-white py-4 text-lg font-bold"
                disabled={!canCheckout}
                onClick={() => setShowCheckoutFlow(true)}
                data-testid="button-checkout"
              >
                <ShoppingCart className="w-5 h-5 mr-3" />
                Complete Sale - {formatCurrency(subtotal)}
              </Button>
              
              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant="outline"
                  className="py-3 text-base font-medium"
                  onClick={() => clearCart()}
                  data-testid="button-clear-cart"
                >
                  <X className="w-4 h-4 mr-2" />
                  Clear
                </Button>
                <Button
                  variant="outline"
                  className="py-3 text-base font-medium"
                  onClick={() => {
                    toast({
                      title: "Cart Saved",
                      description: "Cart saved for later",
                    });
                  }}
                  data-testid="button-save-cart"
                >
                  <Clock className="w-4 h-4 mr-2" />
                  Hold
                </Button>
              </div>
            </div>
          </div>
        )}

        {showCreditSaleDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <h3 className="text-lg font-bold flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                Select Customer for Credit Sale
              </h3>
              <p className="text-sm text-gray-600">
                {showCreditSaleDialog!.product.name} × {showCreditSaleDialog!.quantity}
              </p>
              <p className="text-sm font-medium">
                Credit Price: {formatCurrency(getEffectivePrice(showCreditSaleDialog!.product, 'credit') * showCreditSaleDialog!.quantity)}
              </p>
            </CardHeader>
            <CardContent className="space-y-3">
              {mockCustomers.map((customer) => {
                const remainingCredit = customer.creditLimit - customer.currentBalance;
                const saleAmount = getEffectivePrice(showCreditSaleDialog!.product, 'credit') * showCreditSaleDialog!.quantity;
                const canAfford = remainingCredit >= saleAmount;

                return (
                  <button
                    key={customer.id}
                    onClick={() => canAfford ? handleCreditSaleWithCustomer(customer) : undefined}
                    disabled={!canAfford}
                    className={`w-full text-left p-3 rounded border transition-colors ${
                      canAfford 
                        ? 'border-gray-200 hover:border-blue-300 hover:bg-blue-50' 
                        : 'border-red-200 bg-red-50 opacity-60 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">{customer.name}</div>
                        <div className="text-xs text-gray-600">{customer.phone}</div>
                        <div className="text-xs">
                          Trust Score: {customer.trustScore}/10
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-sm font-medium ${canAfford ? 'text-green-600' : 'text-red-600'}`}>
                          {formatCurrency(remainingCredit)}
                        </div>
                        <div className="text-xs text-gray-500">available</div>
                        {!canAfford && (
                          <div className="text-xs text-red-500 font-medium">Insufficient</div>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
              
              <div className="flex gap-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowCreditSaleDialog(null)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    toast({
                      title: "Coming Soon",
                      description: "Add new customer feature will be available soon",
                    });
                  }}
                  className="flex-1"
                >
                  Add New Customer
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Credit Sale Customer Selection Dialog */}
      {showCreditSaleDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <h3 className="text-lg font-bold flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                Select Customer for Credit Sale
              </h3>
              <p className="text-sm text-gray-600">
                {showCreditSaleDialog!.product.name} × {showCreditSaleDialog!.quantity}
              </p>
              <p className="text-sm font-medium">
                Credit Price: {formatCurrency(getEffectivePrice(showCreditSaleDialog!.product, 'credit') * showCreditSaleDialog!.quantity)}
              </p>
            </CardHeader>
            <CardContent className="space-y-3">
              {mockCustomers.map((customer) => {
                const remainingCredit = customer.creditLimit - customer.currentBalance;
                const saleAmount = getEffectivePrice(showCreditSaleDialog!.product, 'credit') * showCreditSaleDialog!.quantity;
                const canAfford = remainingCredit >= saleAmount;

                return (
                  <button
                    key={customer.id}
                    onClick={() => canAfford ? handleCreditSaleWithCustomer(customer) : undefined}
                    disabled={!canAfford}
                    className={`w-full text-left p-3 rounded border transition-colors ${
                      canAfford 
                        ? 'border-gray-200 hover:border-blue-300 hover:bg-blue-50' 
                        : 'border-red-200 bg-red-50 opacity-60 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">{customer.name}</div>
                        <div className="text-xs text-gray-600">{customer.phone}</div>
                        <div className="text-xs">
                          Trust Score: {customer.trustScore}/10
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-sm font-medium ${canAfford ? 'text-green-600' : 'text-red-600'}`}>
                          {formatCurrency(remainingCredit)}
                        </div>
                        <div className="text-xs text-gray-500">available</div>
                        {!canAfford && (
                          <div className="text-xs text-red-500 font-medium">Insufficient</div>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
              
              <div className="flex gap-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowCreditSaleDialog(null)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    toast({
                      title: "Coming Soon",
                      description: "Add new customer feature will be available soon",
                    });
                  }}
                  className="flex-1"
                >
                  Add New Customer
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
      
      {/* Professional Checkout Flow */}
      <PosCheckoutFlow
        isOpen={showCheckoutFlow}
        onClose={() => setShowCheckoutFlow(false)}
        onConfirm={handleCheckoutConfirm}
        cartItems={cartItems}
        subtotal={subtotal}
        customerName={currentCustomer?.name}
      />
    </div>
  );
}