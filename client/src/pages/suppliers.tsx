import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { 
  Building2, 
  Star, 
  MapPin, 
  Phone, 
  Clock, 
  Package, 
  ShoppingCart,
  Search,
  Filter,
  CheckCircle,
  Award,
  TrendingUp,
  Users,
  Globe
} from "lucide-react";

interface Supplier {
  id: number;
  companyName: string;
  contactPerson: string;
  location: string;
  categories: string[];
  description: string;
  logo: string;
  rating: number;
  ratingCount: number;
  totalOrders: number;
  isVerified: boolean;
  minimumOrderValue: number;
  paymentTerms: string;
  deliveryRadius: number;
  businessHours: string;
  productCount: number;
}

interface BulkProduct {
  id: number;
  supplierId: number;
  name: string;
  description: string;
  category: string;
  subCategory: string;
  sku: string;
  images: string[];
  unitPrice: number;
  bulkPrice: number;
  minimumQuantity: number;
  availableQuantity: number;
  unit: string;
  specifications: Record<string, any>;
  tags: string[];
}

export default function SuppliersPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [showProductDialog, setShowProductDialog] = useState(false);
  const [cart, setCart] = useState<Array<{ product: BulkProduct; quantity: number }>>([]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch suppliers
  const { data: suppliersData, isLoading } = useQuery<{ suppliers: Supplier[], total: number, categories: string[] }>({
    queryKey: ['/api/suppliers', { category: categoryFilter !== "all" ? categoryFilter : undefined }],
  });

  const suppliers = suppliersData?.suppliers || [];
  const categories = suppliersData?.categories || [];

  // Fetch supplier products when supplier is selected
  const { data: supplierProducts = [], isLoading: productsLoading } = useQuery<BulkProduct[]>({
    queryKey: [`/api/suppliers/${selectedSupplier?.id}/products`],
    enabled: !!selectedSupplier,
  });

  // Place bulk order mutation
  const placeOrderMutation = useMutation({
    mutationFn: (orderData: any) => apiRequest('/api/bulk-orders', { method: 'POST', body: orderData }),
    onSuccess: () => {
      setCart([]);
      setShowProductDialog(false);
      setSelectedSupplier(null);
      toast({ title: "Success", description: "Bulk order placed successfully" });
    }
  });

  // Filter suppliers
  const filteredSuppliers = suppliers.filter(supplier => {
    const matchesSearch = supplier.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         supplier.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         supplier.categories.some(cat => cat.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = categoryFilter === "all" || 
                           supplier.categories.some(cat => cat.toLowerCase().includes(categoryFilter.toLowerCase()));
    
    return matchesSearch && matchesCategory;
  });

  const addToCart = (product: BulkProduct, quantity: number) => {
    const existingItem = cart.find(item => item.product.id === product.id);
    if (existingItem) {
      setCart(cart.map(item => 
        item.product.id === product.id 
          ? { ...item, quantity: item.quantity + quantity }
          : item
      ));
    } else {
      setCart([...cart, { product, quantity }]);
    }
    toast({ title: "Added to cart", description: `${quantity} ${product.unit} of ${product.name} added` });
  };

  const removeFromCart = (productId: number) => {
    setCart(cart.filter(item => item.product.id !== productId));
  };

  const getTotalCartValue = () => {
    return cart.reduce((sum, item) => sum + (item.product.bulkPrice * item.quantity), 0);
  };

  const placeOrder = () => {
    if (!selectedSupplier || cart.length === 0) return;

    const orderData = {
      supplierId: selectedSupplier.id,
      items: cart.map(item => ({
        bulkProductId: item.product.id,
        quantity: item.quantity,
        unitPrice: item.product.bulkPrice
      })),
      deliveryAddress: "Seller's registered address", // In real app, get from user
      notes: `Bulk order for ${cart.length} different products`
    };

    placeOrderMutation.mutate(orderData);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Building2 className="h-12 w-12 mx-auto text-gray-400 mb-4" />
          <p className="text-gray-500">Loading suppliers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 pb-20">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Supplier Marketplace
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Find wholesale suppliers for bulk purchasing
          </p>
        </div>
        
        {cart.length > 0 && (
          <Button 
            onClick={() => setShowProductDialog(true)}
            className="bg-ghana-green hover:bg-ghana-green/90"
            data-testid="view-cart-button"
          >
            <ShoppingCart className="h-4 w-4 mr-2" />
            Cart ({cart.length})
          </Button>
        )}
      </div>

      {/* Search and Filters */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search suppliers, location, or products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="search-suppliers"
              />
            </div>
            
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map(category => (
                  <SelectItem key={category} value={category}>{category}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Suppliers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredSuppliers.map((supplier) => (
          <Card key={supplier.id} className="hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => setSelectedSupplier(supplier)}>
            <CardContent className="p-6">
              {/* Supplier Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-ghana-green/10 rounded-lg flex items-center justify-center">
                    <Building2 className="h-6 w-6 text-ghana-green" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{supplier.companyName}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{supplier.contactPerson}</p>
                  </div>
                </div>
                {supplier.isVerified && (
                  <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Verified
                  </Badge>
                )}
              </div>

              {/* Rating and Stats */}
              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <span className="font-medium">{supplier.rating}</span>
                  <span className="text-sm text-gray-500">({supplier.ratingCount})</span>
                </div>
                <div className="flex items-center gap-1 text-sm text-gray-600">
                  <Package className="h-4 w-4" />
                  <span>{supplier.totalOrders} orders</span>
                </div>
              </div>

              {/* Description */}
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                {supplier.description}
              </p>

              {/* Categories */}
              <div className="flex flex-wrap gap-2 mb-4">
                {supplier.categories.slice(0, 3).map((category) => (
                  <Badge key={category} variant="secondary" className="text-xs">
                    {category}
                  </Badge>
                ))}
                {supplier.categories.length > 3 && (
                  <Badge variant="secondary" className="text-xs">
                    +{supplier.categories.length - 3} more
                  </Badge>
                )}
              </div>

              {/* Location and Details */}
              <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400 mb-4">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  <span>{supplier.location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  <span>{supplier.businessHours}</span>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  <span>Min order: ₵{supplier.minimumOrderValue}</span>
                </div>
              </div>

              {/* Action Button */}
              <Button 
                className="w-full bg-ghana-green hover:bg-ghana-green/90"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedSupplier(supplier);
                  setShowProductDialog(true);
                }}
                data-testid={`view-products-${supplier.id}`}
              >
                View Products ({supplier.productCount})
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {filteredSuppliers.length === 0 && (
        <Card className="p-8">
          <div className="text-center">
            <Building2 className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No suppliers found
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Try adjusting your search terms or filters
            </p>
          </div>
        </Card>
      )}

      {/* Supplier Products Dialog */}
      <Dialog open={showProductDialog} onOpenChange={setShowProductDialog}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              {selectedSupplier?.companyName} - Bulk Products
            </DialogTitle>
          </DialogHeader>
          
          {selectedSupplier && (
            <div className="space-y-6">
              {/* Supplier Info */}
              <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500">Payment Terms</p>
                    <p className="font-medium">{selectedSupplier.paymentTerms}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Delivery Radius</p>
                    <p className="font-medium">{selectedSupplier.deliveryRadius} km</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Min Order</p>
                    <p className="font-medium">₵{selectedSupplier.minimumOrderValue}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Rating</p>
                    <p className="font-medium">{selectedSupplier.rating}/5.0</p>
                  </div>
                </div>
              </div>

              {/* Products */}
              {productsLoading ? (
                <div className="text-center py-8">
                  <Package className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                  <p className="text-gray-500">Loading products...</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {supplierProducts.map((product) => (
                    <BulkProductCard 
                      key={product.id} 
                      product={product} 
                      onAddToCart={addToCart}
                    />
                  ))}
                </div>
              )}

              {/* Cart Summary */}
              {cart.length > 0 && (
                <div className="border-t pt-4">
                  <h3 className="font-semibold mb-4">Order Summary</h3>
                  <div className="space-y-2 mb-4">
                    {cart.map((item) => (
                      <div key={item.product.id} className="flex justify-between items-center">
                        <span className="text-sm">
                          {item.product.name} × {item.quantity} {item.product.unit}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">₵{(item.product.bulkPrice * item.quantity).toFixed(2)}</span>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            onClick={() => removeFromCart(item.product.id)}
                          >
                            Remove
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between items-center pt-4 border-t">
                    <span className="font-semibold text-lg">Total: ₵{getTotalCartValue().toFixed(2)}</span>
                    <Button 
                      onClick={placeOrder}
                      disabled={placeOrderMutation.isPending}
                      className="bg-ghana-green hover:bg-ghana-green/90"
                    >
                      {placeOrderMutation.isPending ? "Placing Order..." : "Place Bulk Order"}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Bulk Product Card Component
function BulkProductCard({ 
  product, 
  onAddToCart 
}: { 
  product: BulkProduct; 
  onAddToCart: (product: BulkProduct, quantity: number) => void;
}) {
  const [quantity, setQuantity] = useState(product.minimumQuantity);

  const discount = product.unitPrice > product.bulkPrice ? 
    Math.round(((product.unitPrice - product.bulkPrice) / product.unitPrice) * 100) : 0;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        {/* Product Image */}
        {product.images.length > 0 && (
          <div className="mb-3">
            <img 
              src={product.images[0]} 
              alt={product.name}
              className="w-full h-32 object-cover rounded-lg"
            />
          </div>
        )}

        {/* Product Info */}
        <div className="mb-3">
          <h4 className="font-semibold">{product.name}</h4>
          <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">{product.description}</p>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant="secondary" className="text-xs">{product.category}</Badge>
            <Badge variant="outline" className="text-xs">{product.sku}</Badge>
          </div>
        </div>

        {/* Pricing */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg font-bold text-ghana-green">₵{product.bulkPrice}</span>
            <span className="text-sm text-gray-500">per {product.unit}</span>
            {discount > 0 && (
              <Badge className="bg-red-100 text-red-800 hover:bg-red-100 text-xs">
                {discount}% OFF
              </Badge>
            )}
          </div>
          {product.unitPrice > product.bulkPrice && (
            <p className="text-sm text-gray-500">
              Regular price: <span className="line-through">₵{product.unitPrice}</span>
            </p>
          )}
          <p className="text-xs text-gray-500">
            Min order: {product.minimumQuantity} {product.unit} • 
            Available: {product.availableQuantity} {product.unit}
          </p>
        </div>

        {/* Specifications */}
        {product.specifications && Object.keys(product.specifications).length > 0 && (
          <div className="mb-4">
            <h5 className="text-sm font-medium mb-2">Specifications</h5>
            <div className="text-xs text-gray-600 space-y-1">
              {Object.entries(product.specifications).slice(0, 3).map(([key, value]) => (
                <div key={key} className="flex justify-between">
                  <span>{key}:</span>
                  <span>{String(value)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Add to Cart */}
        <div className="flex items-center gap-2">
          <Input
            type="number"
            min={product.minimumQuantity}
            max={product.availableQuantity}
            value={quantity}
            onChange={(e) => setQuantity(parseInt(e.target.value) || product.minimumQuantity)}
            className="w-20 text-sm"
          />
          <Button 
            size="sm" 
            onClick={() => onAddToCart(product, quantity)}
            className="flex-1 bg-ghana-green hover:bg-ghana-green/90"
            data-testid={`add-to-cart-${product.id}`}
          >
            Add to Cart
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}