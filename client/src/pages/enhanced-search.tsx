import { useState, useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { useQuery } from "@tanstack/react-query";
import { 
  Search, 
  Filter, 
  MapPin, 
  Star, 
  Clock, 
  Eye,
  Heart,
  Share2,
  ShoppingCart,
  TrendingUp,
  Grid3X3,
  List,
  SlidersHorizontal,
  X
} from "lucide-react";
import { formatCurrency } from "@/lib/auth-utils";

interface ProductCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
  count: number;
  subcategories?: string[];
}

interface SearchProduct {
  id: number;
  title: string;
  description: string;
  price: number;
  imageUrl: string;
  category: string;
  location: string;
  seller: {
    id: number;
    name: string;
    isVerified: boolean;
    rating: number;
    totalSales: number;
  };
  tags: string[];
  isNew: boolean;
  viewCount: number;
  likeCount: number;
  createdAt: string;
}

// Ghana-specific categories with cultural relevance
const ghanaCategories: ProductCategory[] = [
  { id: 'electronics', name: 'Electronics', icon: '📱', color: 'bg-blue-500', count: 1234, subcategories: ['Phones', 'Laptops', 'TVs', 'Audio'] },
  { id: 'fashion', name: 'Fashion & Style', icon: '👗', color: 'bg-pink-500', count: 2156, subcategories: ['Kente', 'Western Wear', 'Shoes', 'Accessories'] },
  { id: 'textiles', name: 'Textiles & Crafts', icon: '🧵', color: 'bg-purple-500', count: 876, subcategories: ['Kente Cloth', 'Adinkra', 'Batik', 'Traditional Wear'] },
  { id: 'food', name: 'Food & Beverages', icon: '🍲', color: 'bg-orange-500', count: 654, subcategories: ['Local Dishes', 'Spices', 'Drinks', 'Snacks'] },
  { id: 'beauty', name: 'Beauty & Care', icon: '💄', color: 'bg-green-500', count: 543, subcategories: ['Natural Products', 'Skincare', 'Hair Care', 'Makeup'] },
  { id: 'home', name: 'Home & Living', icon: '🏠', color: 'bg-yellow-500', count: 432, subcategories: ['Furniture', 'Decor', 'Kitchen', 'Garden'] },
  { id: 'automotive', name: 'Cars & Motors', icon: '🚗', color: 'bg-red-500', count: 321, subcategories: ['Cars', 'Motorcycles', 'Parts', 'Services'] },
  { id: 'books', name: 'Books & Education', icon: '📚', color: 'bg-indigo-500', count: 298, subcategories: ['Textbooks', 'Literature', 'Children', 'Academic'] },
];

export default function EnhancedSearch() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 10000]);
  const [location, setLocation] = useState("");
  const [sortBy, setSortBy] = useState<'relevance' | 'price_low' | 'price_high' | 'newest' | 'popular'>('relevance');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const { data: searchResults = [], isLoading } = useQuery({
    queryKey: ['/api/search', searchQuery, selectedCategory, priceRange, location, sortBy],
    enabled: searchQuery.length > 0 || selectedCategory !== null,
  });

  // Mock search results - in real app would come from API
  const mockResults: SearchProduct[] = [
    {
      id: 1,
      title: "Authentic Kente Cloth - Royal Blue & Gold",
      description: "Hand-woven traditional Kente cloth from Bonwire village. Perfect for special occasions.",
      price: 350,
      imageUrl: "/api/placeholder/400/300",
      category: "textiles",
      location: "Kumasi, Ashanti Region",
      seller: {
        id: 1,
        name: "Akosua Textiles",
        isVerified: true,
        rating: 4.8,
        totalSales: 234
      },
      tags: ["traditional", "handmade", "authentic", "kente"],
      isNew: false,
      viewCount: 156,
      likeCount: 23,
      createdAt: "2024-08-20T10:00:00Z"
    },
    {
      id: 2,
      title: "iPhone 15 Pro Max - 256GB Titanium",
      description: "Brand new iPhone 15 Pro Max with warranty. All accessories included.",
      price: 8500,
      imageUrl: "/api/placeholder/400/300",
      category: "electronics",
      location: "Accra, Greater Accra",
      seller: {
        id: 2,
        name: "TechHub Ghana",
        isVerified: true,
        rating: 4.9,
        totalSales: 567
      },
      tags: ["iphone", "smartphone", "new", "warranty"],
      isNew: true,
      viewCount: 342,
      likeCount: 45,
      createdAt: "2024-08-25T14:30:00Z"
    }
  ];

  const filteredResults = searchQuery.length > 0 || selectedCategory ? mockResults : [];

  const handleCategorySelect = (categoryId: string) => {
    setSelectedCategory(selectedCategory === categoryId ? null : categoryId);
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory(null);
    setPriceRange([0, 10000]);
    setLocation("");
    setSortBy('relevance');
  };

  const getTimeAgo = (dateString: string) => {
    const now = new Date();
    const postDate = new Date(dateString);
    const diffHours = Math.floor((now.getTime() - postDate.getTime()) / (1000 * 60 * 60));
    
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-ghana-green/5 to-ghana-gold/5 dark:bg-gray-900">
      <div className="p-4 space-y-6">
        {/* Search Header */}
        <div className="space-y-4">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-ghana-green to-ghana-gold bg-clip-text text-transparent">
            Discover Products
          </h1>
          
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              ref={searchInputRef}
              type="search"
              placeholder="Search for products, sellers, or keywords..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-12 h-12 text-lg border-2 border-ghana-green/20 focus:border-ghana-green"
            />
            <Button
              variant="ghost"
              size="sm"
              className="absolute right-2 top-1/2 transform -translate-y-1/2"
              onClick={() => setShowFilters(!showFilters)}
            >
              <SlidersHorizontal className="w-5 h-5" />
            </Button>
          </div>

          {/* Quick Filters */}
          {showFilters && (
            <Card className="border-2 border-ghana-green/20">
              <CardContent className="p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">Filters</h3>
                  <Button variant="ghost" size="sm" onClick={clearFilters}>
                    <X className="w-4 h-4 mr-1" />
                    Clear All
                  </Button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Location Filter */}
                  <div>
                    <label className="text-sm font-medium mb-2 block">Location</label>
                    <Input
                      placeholder="Enter city or region"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                    />
                  </div>

                  {/* Price Range */}
                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Price Range: {formatCurrency(priceRange[0])} - {formatCurrency(priceRange[1])}
                    </label>
                    <div className="flex space-x-2">
                      <Input
                        type="number"
                        placeholder="Min"
                        value={priceRange[0]}
                        onChange={(e) => setPriceRange([parseInt(e.target.value) || 0, priceRange[1]])}
                      />
                      <Input
                        type="number"
                        placeholder="Max"
                        value={priceRange[1]}
                        onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value) || 10000])}
                      />
                    </div>
                  </div>

                  {/* Sort */}
                  <div>
                    <label className="text-sm font-medium mb-2 block">Sort By</label>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as any)}
                      className="w-full p-2 border rounded-md"
                    >
                      <option value="relevance">Most Relevant</option>
                      <option value="price_low">Price: Low to High</option>
                      <option value="price_high">Price: High to Low</option>
                      <option value="newest">Newest First</option>
                      <option value="popular">Most Popular</option>
                    </select>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Categories Grid */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Browse Categories</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
            {ghanaCategories.map((category) => (
              <Card
                key={category.id}
                className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
                  selectedCategory === category.id 
                    ? 'ring-2 ring-ghana-green bg-ghana-green/5' 
                    : 'hover:scale-105'
                }`}
                onClick={() => handleCategorySelect(category.id)}
              >
                <CardContent className="p-4 text-center">
                  <div className="text-3xl mb-2">{category.icon}</div>
                  <h3 className="font-medium text-sm mb-1">{category.name}</h3>
                  <p className="text-xs text-gray-600">{category.count.toLocaleString()}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Search Results */}
        {(searchQuery.length > 0 || selectedCategory) && (
          <div className="space-y-4">
            {/* Results Header */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold">
                  {searchQuery ? `Results for "${searchQuery}"` : `${ghanaCategories.find(c => c.id === selectedCategory)?.name} Products`}
                </h2>
                <p className="text-sm text-gray-600">
                  {filteredResults.length} products found
                </p>
              </div>
              
              <div className="flex items-center space-x-2">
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

            {/* Results Grid/List */}
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Card key={i} className="animate-pulse">
                    <div className="aspect-[4/3] bg-gray-200 rounded-t-lg"></div>
                    <CardContent className="p-4 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className={viewMode === 'grid' 
                ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
                : "space-y-4"
              }>
                {filteredResults.map((product) => (
                  <Card key={product.id} className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden">
                    {viewMode === 'grid' ? (
                      <>
                        {/* Grid View */}
                        <div className="relative aspect-[4/3]">
                          <img 
                            src={product.imageUrl} 
                            alt={product.title}
                            className="w-full h-full object-cover"
                          />
                          {product.isNew && (
                            <Badge className="absolute top-2 left-2 bg-ghana-green text-white">
                              NEW
                            </Badge>
                          )}
                          <div className="absolute bottom-2 right-2 flex space-x-1">
                            <Badge variant="secondary" className="bg-black/50 text-white text-xs">
                              <Eye className="w-3 h-3 mr-1" />
                              {product.viewCount}
                            </Badge>
                          </div>
                        </div>
                        <CardContent className="p-4">
                          <div className="flex items-start space-x-2 mb-2">
                            <Avatar className="h-6 w-6">
                              <AvatarFallback className="bg-ghana-green text-white text-xs">
                                {product.seller.name.charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs text-gray-600 truncate">
                                {product.seller.name}
                                {product.seller.isVerified && " ✓"}
                              </p>
                            </div>
                          </div>
                          
                          <h3 className="font-semibold mb-2 line-clamp-2">{product.title}</h3>
                          <p className="text-lg font-bold text-ghana-green mb-2">
                            {formatCurrency(product.price)}
                          </p>
                          
                          <div className="flex items-center justify-between text-xs text-gray-600 mb-3">
                            <span className="flex items-center">
                              <MapPin className="w-3 h-3 mr-1" />
                              {product.location}
                            </span>
                            <span>{getTimeAgo(product.createdAt)}</span>
                          </div>

                          <div className="flex items-center justify-between">
                            <div className="flex space-x-2">
                              <Button variant="ghost" size="sm">
                                <Heart className="w-4 h-4" />
                              </Button>
                              <Button variant="ghost" size="sm">
                                <Share2 className="w-4 h-4" />
                              </Button>
                            </div>
                            <Button size="sm" className="bg-ghana-green hover:bg-ghana-green/90">
                              <ShoppingCart className="w-4 h-4 mr-1" />
                              Buy
                            </Button>
                          </div>
                        </CardContent>
                      </>
                    ) : (
                      <>
                        {/* List View */}
                        <div className="flex p-4 space-x-4">
                          <div className="relative w-24 h-24 flex-shrink-0">
                            <img 
                              src={product.imageUrl} 
                              alt={product.title}
                              className="w-full h-full object-cover rounded-lg"
                            />
                            {product.isNew && (
                              <Badge className="absolute -top-1 -right-1 bg-ghana-green text-white text-xs">
                                NEW
                              </Badge>
                            )}
                          </div>
                          
                          <div className="flex-1 space-y-2">
                            <div className="flex items-start justify-between">
                              <h3 className="font-semibold line-clamp-1">{product.title}</h3>
                              <p className="text-lg font-bold text-ghana-green">
                                {formatCurrency(product.price)}
                              </p>
                            </div>
                            
                            <p className="text-sm text-gray-600 line-clamp-2">{product.description}</p>
                            
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-2">
                                <Avatar className="h-6 w-6">
                                  <AvatarFallback className="bg-ghana-green text-white text-xs">
                                    {product.seller.name.charAt(0)}
                                  </AvatarFallback>
                                </Avatar>
                                <span className="text-sm">{product.seller.name}</span>
                                {product.seller.isVerified && (
                                  <Badge variant="outline" className="text-xs">Verified</Badge>
                                )}
                              </div>
                              
                              <Button size="sm" className="bg-ghana-green hover:bg-ghana-green/90">
                                <ShoppingCart className="w-4 h-4 mr-1" />
                                Buy Now
                              </Button>
                            </div>
                          </div>
                        </div>
                      </>
                    )}
                  </Card>
                ))}
              </div>
            )}

            {/* Empty State */}
            {filteredResults.length === 0 && !isLoading && (
              <div className="text-center py-12">
                <div className="w-24 h-24 bg-ghana-green/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="w-12 h-12 text-ghana-green" />
                </div>
                <h3 className="text-xl font-semibold mb-2">No products found</h3>
                <p className="text-gray-600 mb-4">Try adjusting your search terms or filters</p>
                <Button onClick={clearFilters} variant="outline">
                  Clear Filters
                </Button>
              </div>
            )}
          </div>
        )}

        {/* No Search State */}
        {!searchQuery && !selectedCategory && (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-ghana-green/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-12 h-12 text-ghana-green" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Discover Amazing Products</h3>
            <p className="text-gray-600 mb-4">Search for anything or browse by category</p>
            <Button 
              onClick={() => searchInputRef.current?.focus()}
              className="bg-ghana-green hover:bg-ghana-green/90"
            >
              Start Searching
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}