import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import PremiumInnerLayout from "@/components/PremiumInnerLayout";
import { 
  ArrowLeft, 
  Search, 
  Filter, 
  ShoppingBag, 
  Star, 
  MapPin, 
  Store,
  Package,
  TrendingUp,
  Heart,
  Zap,
  Plus,
  X,
  Route,
  Clock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCart } from "@/hooks/useCart";
import { CartButton } from "@/components/cart-button";
import { TransportOptimizedRecommendations } from "@/components/TransportOptimizedRecommendations";
import { DailyWeatherInsights } from "@/components/DailyWeatherInsights";

const formatCurrency = (amount: number) => `GH₵${amount.toFixed(2)}`;

interface Product {
  id: string;
  name: string;
  price: number;
  image?: string;
  category: string;
  seller: {
    id: number;
    name: string;
    handle: string;
    location: string;
    distance: number;
    rating: number;
    trustScore: number;
    responseTime: string;
    avatar?: string;
  };
  inStock: boolean;
  unit: string;
  description?: string;
}

const categories = [
  { id: 'all', name: 'All', icon: '🛒' },
  { id: 'rice', name: 'Rice', icon: '🍚' },
  { id: 'gari', name: 'Gari', icon: '🥛' },
  { id: 'plantain', name: 'Plantain', icon: '🍌' },
  { id: 'tomato', name: 'Tomato', icon: '🍅' },
  { id: 'vegetables', name: 'Vegetables', icon: '🥬' },
  { id: 'meat', name: 'Meat', icon: '🥩' },
  { id: 'fish', name: 'Fish', icon: '🐟' },
  { id: 'household', name: 'Household', icon: '🧼' }
];

export default function Shop() {
  const [location, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedSort, setSelectedSort] = useState("distance"); // distance, price, rating
  const [shoppingList, setShoppingList] = useState<string[]>([]);
  const [newItem, setNewItem] = useState("");
  const [showOptimization, setShowOptimization] = useState(false);
  const { addToCart } = useCart();

  const addToShoppingList = () => {
    if (newItem.trim() && !shoppingList.includes(newItem.trim())) {
      setShoppingList([...shoppingList, newItem.trim()]);
      setNewItem("");
    }
  };

  const removeFromShoppingList = (item: string) => {
    setShoppingList(shoppingList.filter(i => i !== item));
  };

  // Demo products - product-first approach like Uber Eats
  const demoProducts: Product[] = [
    {
      id: '1',
      name: 'Local Rice (1kg)',
      price: 8.50,
      category: 'rice',
      unit: '1kg bag',
      description: 'Fresh local rice, perfect for jollof',
      seller: {
        id: 1,
        name: 'Akosua Market',
        handle: 'akosua-market',
        location: 'Madina Market',
        distance: 0.8,
        rating: 4.8,
        trustScore: 92,
        responseTime: '< 1 hour',
        avatar: '/api/placeholder/40/40'
      },
      inStock: true
    },
    {
      id: '2',
      name: 'Gari (White)',
      price: 6.45,
      category: 'gari',
      unit: '1kg',
      description: 'Fine white gari, freshly processed',
      seller: {
        id: 2,
        name: "Kwame's Store",
        handle: 'kwame-store',
        location: 'Kaneshie Market',
        distance: 2.3,
        rating: 4.6,
        trustScore: 73,
        responseTime: '< 2 hours'
      },
      inStock: true
    },
    {
      id: '3',
      name: 'Ripe Plantain',
      price: 12.00,
      category: 'plantain',
      unit: 'bunch (6-8 fingers)',
      description: 'Sweet ripe plantain, ready to fry',
      seller: {
        id: 3,
        name: "Ama's Fresh Foods",
        handle: 'ama-fresh',
        location: 'Osu Market',
        distance: 1.5,
        rating: 4.9,
        trustScore: 96,
        responseTime: '< 30 min'
      },
      inStock: false
    },
    {
      id: '4',
      name: 'Fresh Tomatoes',
      price: 4.20,
      category: 'tomato',
      unit: '1kg',
      description: 'Vine-ripened fresh tomatoes',
      seller: {
        id: 1,
        name: 'Akosua Market',
        handle: 'akosua-market',
        location: 'Madina Market',
        distance: 0.8,
        rating: 4.8,
        trustScore: 92,
        responseTime: '< 1 hour'
      },
      inStock: true
    },
    {
      id: '5',
      name: 'Jasmine Rice (Imported)',
      price: 15.80,
      category: 'rice',
      unit: '1kg bag',
      description: 'Premium jasmine rice from Thailand',
      seller: {
        id: 4,
        name: 'Peace Fashion',
        handle: 'peace-fashion',
        location: 'Makola Market',
        distance: 3.1,
        rating: 4.4,
        trustScore: 68,
        responseTime: '< 3 hours'
      },
      inStock: true
    }
  ];

  const filteredProducts = demoProducts
    .filter(product => {
      const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
      const matchesSearch = !searchQuery || 
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.seller.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      // Smart defaults: Stock first, then by sort preference
      if (a.inStock !== b.inStock) {
        return b.inStock ? 1 : -1; // In stock items first
      }
      
      switch(selectedSort) {
        case 'price': return a.price - b.price;
        case 'rating': return b.seller.rating - a.seller.rating;
        case 'distance':
        default: return a.seller.distance - b.seller.distance;
      }
    });

  const getTrustScoreBadge = (score: number) => {
    if (score >= 80) return { color: 'bg-green-500', text: 'text-white' };
    if (score >= 60) return { color: 'bg-yellow-500', text: 'text-black' };
    return { color: 'bg-red-500', text: 'text-white' };
  };

  return (
    <PremiumInnerLayout
      title="Shop Products"
      subtitle={`${filteredProducts.length} products available near you`}
      backUrl="/"
      backLabel="Back to Home"
      seo={{
        description: "Shop for fresh products from local sellers in Ghana. Find rice, gari, plantain, vegetables and more with real-time pricing and delivery options.",
        keywords: "Ghana shopping, local products, rice, gari, plantain, vegetables, fresh food",
        ogTitle: "Shop Products - Empawa",
        ogDescription: "Discover fresh local products from trusted sellers near you"
      }}
      headerActions={<CartButton />}
    >
      <div className="max-w-4xl mx-auto">
        
        {/* PRE-SHOPPING FLOW - Shopping List Builder */}
        <Card className="m-4 bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-green-600" />
              Plan Your Shopping Trip
            </CardTitle>
            <p className="text-sm text-gray-600">Build your list and get transport optimization</p>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Shopping List Input */}
            <div className="flex gap-2">
              <Input
                placeholder="Add item (rice, gari, tomato...)"
                value={newItem}
                onChange={(e) => setNewItem(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addToShoppingList()}
                className="flex-1"
                data-testid="input-shopping-item"
              />
              <Button 
                onClick={addToShoppingList}
                size="sm"
                data-testid="button-add-item"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>

            {/* Shopping List Display */}
            {shoppingList.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-700">Your Shopping List:</p>
                <div className="flex flex-wrap gap-2">
                  {shoppingList.map((item, index) => (
                    <Badge 
                      key={index} 
                      variant="secondary" 
                      className="flex items-center gap-1"
                    >
                      {item}
                      <button 
                        onClick={() => removeFromShoppingList(item)}
                        className="ml-1 hover:text-red-600"
                        data-testid={`remove-item-${index}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
                
                {/* Transport Optimization Trigger */}
                <div className="flex gap-2 mt-3">
                  <Button 
                    onClick={() => setShowOptimization(!showOptimization)}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                    data-testid="button-optimize-route"
                  >
                    <Route className="w-4 h-4 mr-2" />
                    Optimize My Route
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={() => setShoppingList([])}
                    data-testid="button-clear-list"
                  >
                    Clear List
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Transport Optimization Display */}
        {showOptimization && shoppingList.length > 0 && (
          <div className="m-4 space-y-4">
            <TransportOptimizedRecommendations 
              product={shoppingList.join(', ')} 
              userLocation="Accra" 
            />
            
            {/* Weather Intelligence for Shopping */}
            <DailyWeatherInsights location="Accra" />
            
            {/* Action Buttons */}
            <Card className="bg-gradient-to-r from-green-500 to-blue-500 text-white">
              <CardContent className="p-4">
                <div className="flex gap-2">
                  <Button 
                    className="flex-1 bg-white/20 border-white/30 text-white hover:bg-white/30"
                    data-testid="button-start-trip"
                  >
                    <MapPin className="w-4 h-4 mr-2" />
                    Start Shopping Trip
                  </Button>
                  <Button 
                    variant="outline" 
                    className="border-white/30 text-white hover:bg-white/10"
                    onClick={() => setShowOptimization(false)}
                    data-testid="button-adjust-list"
                  >
                    Adjust List
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
        
        {/* Search and Filters Section */}
        <div className="mb-6">
          <Card className="bg-white dark:bg-gray-800 shadow-sm">
            <CardContent className="p-6">
              {/* Search Bar */}
              <div className="relative mb-4">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search for rice, gari, plantain..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="search-products"
                />
              </div>
              
              {/* Category Tabs */}
              <div className="flex overflow-x-auto space-x-2 pb-2 mb-4">
                {categories.map((category) => (
                  <Button
                    key={category.id}
                    variant={selectedCategory === category.id ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedCategory(category.id)}
                    className="flex-shrink-0"
                    data-testid={`category-${category.id}`}
                  >
                    <span className="mr-1">{category.icon}</span>
                    {category.name}
                  </Button>
                ))}
              </div>

              {/* Sort Options */}
              <div className="flex space-x-2">
                <Button
                  variant={selectedSort === 'distance' ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedSort('distance')}
                  className="flex-1"
                >
                  <MapPin className="w-4 h-4 mr-1" />
                  Nearest
                </Button>
                <Button
                  variant={selectedSort === 'price' ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedSort('price')}
                  className="flex-1"
                >
                  <TrendingUp className="w-4 h-4 mr-1" />
                  Price
                </Button>
                <Button
                  variant={selectedSort === 'rating' ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedSort('rating')}
                  className="flex-1"
                >
                  <Star className="w-4 h-4 mr-1" />
                  Rating
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Product Grid - Enhanced for desktop viewing */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
          {filteredProducts.map((product) => {
            const trustBadge = getTrustScoreBadge(product.seller.trustScore);
            
            return (
              <Card 
                key={product.id} 
                className="overflow-hidden border-2 border-gray-200 hover:border-green-300 transition-all hover:shadow-lg"
                data-testid={`product-${product.id}`}
              >
                <CardContent className="p-0">
                  {/* Visual-First Approach - Product Image */}
                  <div className="relative h-32 bg-gradient-to-br from-green-100 to-blue-100 flex items-center justify-center">
                    <div className="text-4xl">
                      {product.category === 'rice' && '🍚'}
                      {product.category === 'gari' && '🥛'}
                      {product.category === 'plantain' && '🍌'}
                      {product.category === 'tomato' && '🍅'}
                      {product.category === 'vegetables' && '🥬'}
                      {!['rice', 'gari', 'plantain', 'tomato', 'vegetables'].includes(product.category) && '🛒'}
                    </div>
                    
                    {/* Quick Action Overlay */}
                    <div className="absolute top-2 right-2">
                      <Badge variant={product.inStock ? "default" : "secondary"} className="text-xs font-medium">
                        {product.inStock ? 'Available' : 'Out of Stock'}
                      </Badge>
                    </div>
                    
                    {/* Price Tag - Prominent */}
                    <div className="absolute bottom-2 left-2 bg-white/95 backdrop-blur-sm rounded-full px-3 py-1">
                      <span className="font-bold text-green-600 text-lg">
                        {formatCurrency(product.price)}
                      </span>
                    </div>
                  </div>
                  
                  <div className="p-4">
                    {/* Product Info - Clean & Focused */}
                    <div className="mb-3">
                      <h3 className="font-bold text-lg text-foreground mb-1">
                        {product.name}
                      </h3>
                      <p className="text-sm text-muted-foreground">{product.unit}</p>
                    </div>
                    
                    {/* Seller Info - Minimal Context */}
                    <div className="flex items-center space-x-2 mb-3 text-sm">
                      <Avatar className="w-5 h-5">
                        <AvatarImage src={product.seller.avatar} alt={product.seller.name} />
                        <AvatarFallback className="bg-green-100 text-green-600 text-xs">
                          {product.seller.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{product.seller.name}</span>
                      <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                        <MapPin className="w-3 h-3" />
                        <span>{product.seller.distance}km</span>
                      </div>
                      <div className="flex items-center space-x-1 text-xs">
                        <Star className="w-3 h-3 text-yellow-500 fill-current" />
                        <span>{product.seller.rating}</span>
                      </div>
                    </div>
                    
                    {/* CTA Buttons - Instant Actions */}
                    <div className="flex space-x-2">
                      {product.inStock ? (
                        <>
                          <Button 
                            className="flex-1 bg-green-500 hover:bg-green-600 h-9"
                            onClick={(e) => {
                              e.stopPropagation();
                              addToCart({
                                id: product.id,
                                sellerId: product.seller.id,
                                sellerName: product.seller.name,
                                sellerHandle: product.seller.handle,
                                productName: product.name,
                                price: product.price,
                                unit: product.unit,
                                inStock: product.inStock,
                                category: product.category
                              }, 1);
                            }}
                            data-testid={`quick-order-${product.id}`}
                          >
                            <Zap className="w-4 h-4 mr-1" />
                            Quick Add
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="px-3 h-9"
                            onClick={() => setLocation(`/seller/${product.seller.handle}`)}
                            data-testid={`view-seller-${product.id}`}
                          >
                            <Store className="w-4 h-4" />
                          </Button>
                        </>
                      ) : (
                        <Button 
                          variant="outline" 
                          className="flex-1 h-9" 
                          disabled
                        >
                          Out of Stock
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}

          {filteredProducts.length === 0 && (
            <div className="text-center py-12">
              <ShoppingBag className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="text-lg font-semibold mb-2">No Products Found</h3>
              <p className="text-muted-foreground mb-4">
                Try adjusting your search or category filters.
              </p>
              <Button 
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
                data-testid="clear-filters"
              >
                Clear Filters
              </Button>
            </div>
          )}
        </div>
      </div>
    </PremiumInnerLayout>
  );
}