import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { 
  ArrowLeft, 
  Plus,
  Package,
  DollarSign,
  Camera,
  Tag
} from 'lucide-react';

interface ProductData {
  name: string;
  description: string;
  price: number;
  category: string;
  inStock: boolean;
}

const formatCurrency = (amount: number) => `GH₵${amount.toFixed(2)}`;

export default function SellerAddProduct() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [productData, setProductData] = useState<ProductData>({
    name: '',
    description: '',
    price: 0,
    category: '',
    inStock: true
  });

  // Add product mutation
  const addProductMutation = useMutation({
    mutationFn: async (data: ProductData) => {
      return apiRequest('/api/seller/products', 'POST', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/seller/products'] });
      queryClient.invalidateQueries({ queryKey: ['/api/seller'] });
      
      toast({
        title: "🎉 Product Added!",
        description: "Your product is now available for sale.",
      });
      
      // Navigate back to dashboard
      setTimeout(() => navigate('/seller'), 1500);
    },
    onError: (error) => {
      toast({
        title: "Error Adding Product",
        description: "Please try again or check your connection.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!productData.name || productData.price <= 0) {
      toast({
        title: "Missing Information",
        description: "Please fill in product name and price.",
        variant: "destructive",
      });
      return;
    }

    addProductMutation.mutate(productData);
  };

  const categories = [
    'Food & Grains',
    'Vegetables',
    'Fruits',
    'Household Items',
    'Personal Care',
    'Other'
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 dark:from-gray-900 dark:to-gray-800 pb-24">
      <div className="max-w-md mx-auto">
        
        {/* Ambassador-Guided Header */}
        <Card className="bg-gradient-to-r from-green-600 to-emerald-600 text-white border-0 rounded-none md:rounded-b-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => navigate('/seller')}
                className="text-white hover:bg-white/20"
                data-testid="button-back-dashboard"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div className="text-center">
                <h1 className="text-xl font-bold">Add New Product</h1>
                <div className="text-green-100 text-sm">Grow your catalog with confidence! 🌱</div>
              </div>
              <div className="w-10"></div>
            </div>
            
            {/* Ambassador Intelligence Banner */}
            <div className="bg-white/10 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-400 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-bold">J</span>
                </div>
                <div>
                  <div className="text-white font-medium">Jennifer's Market Intel</div>
                  <div className="text-green-200 text-sm">Popular products in East Legon this week</div>
                </div>
              </div>
              <div className="mt-3 text-sm text-green-100">
                🔥 Hot sellers: Rice, Gari, Plantain | 📈 Prices trending up 5%
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="p-4">
          
          {/* Add Product Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Product Photo (Placeholder) */}
            <Card>
              <CardContent className="p-4">
                <Label className="text-sm font-medium mb-3 block">Product Photo</Label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                  <Camera className="w-12 h-12 mx-auto text-gray-400 mb-3" />
                  <p className="text-sm text-gray-500">
                    Tap to add photo
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    (Coming soon)
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Product Information */}
            <Card>
              <CardContent className="p-4 space-y-4">
                <div>
                  <Label htmlFor="productName" className="text-sm font-medium">
                    Product Name *
                  </Label>
                  <div className="relative mt-1">
                    <Package className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="productName"
                      placeholder="e.g. Local Rice (5kg bag)"
                      value={productData.name}
                      onChange={(e) => setProductData(prev => ({ ...prev, name: e.target.value }))}
                      className="pl-10"
                      data-testid="input-product-name"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="price" className="text-sm font-medium">
                    Price (GH₵) *
                  </Label>
                  <div className="relative mt-1">
                    <DollarSign className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      value={productData.price || ''}
                      onChange={(e) => setProductData(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
                      className="pl-10"
                      data-testid="input-price"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="category" className="text-sm font-medium">
                    Category
                  </Label>
                  <div className="relative mt-1">
                    <Tag className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                    <select
                      id="category"
                      value={productData.category}
                      onChange={(e) => setProductData(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      data-testid="select-category"
                    >
                      <option value="">Select category</option>
                      {categories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="description" className="text-sm font-medium">
                    Description (Optional)
                  </Label>
                  <Textarea
                    id="description"
                    placeholder="Brief description of your product..."
                    value={productData.description}
                    onChange={(e) => setProductData(prev => ({ ...prev, description: e.target.value }))}
                    rows={3}
                    className="mt-1"
                    data-testid="textarea-description"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Availability */}
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-sm font-medium">
                      Available in Stock
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      Customers can order this product
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant={productData.inStock ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setProductData(prev => ({ ...prev, inStock: !prev.inStock }))}
                    data-testid="button-toggle-stock"
                  >
                    {productData.inStock ? 'In Stock' : 'Out of Stock'}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Submit Button */}
            <Button 
              type="submit" 
              className="w-full h-14 text-lg font-semibold bg-purple-600 hover:bg-purple-700"
              disabled={addProductMutation.isPending}
              data-testid="button-add-product-submit"
            >
              {addProductMutation.isPending ? (
                "Adding Product..."
              ) : (
                <>
                  <Plus className="w-5 h-5 mr-2" />
                  Add Product to Shop
                </>
              )}
            </Button>
            
          </form>
        </div>
      </div>
    </div>
  );
}