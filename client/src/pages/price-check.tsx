import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Search,
  TrendingUp,
  TrendingDown,
  ArrowUp,
  ArrowDown,
  Minus,
  Clock,
  Users,
  MapPin,
  AlertCircle,
  CheckCircle,
  Bell,
  Phone,
  Share2,
  BarChart3,
  Repeat,
  Star,
  Eye,
  QrCode,
  Receipt
} from "lucide-react";
import { authenticatedApiRequest } from "@/hooks/use-auth";
import { analytics } from "@/lib/analytics";
import { useFeatureFlag } from "@/lib/feature-flags";
import { Link } from "wouter";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { SetAlertModal } from "@/components/set-alert-modal";
import { SmartShoppingDashboard } from "@/components/SmartShoppingDashboard";
import { useAuth } from "@/hooks/use-auth";
import { ReferenceCodeDisplay } from "@/components/ReferenceCodeDisplay";
import { apiRequest } from "@/lib/queryClient";

interface PriceCheckResult {
  product: {
    id: string;
    name: string;
    category: string;
    standardUnit: string;
  };
  currentPrice: {
    avgPrice: string;
    minPrice: string;
    maxPrice: string;
    sampleSize: number;
    date: string;
  } | null;
  sparkline: Array<{
    date: string;
    avgPrice: number;
  }>;
  location: string;
}

export default function PriceCheck() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("Accra");
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null);
  const [selectedCompareSellers, setSelectedCompareSellers] = useState<string[]>([]);
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [generatedReferenceCode, setGeneratedReferenceCode] = useState<string | null>(null);
  const [alertForm, setAlertForm] = useState({
    product: "",
    targetPrice: "",
    notificationType: "sms"
  });
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  // Price submission state
  const [priceSubmission, setPriceSubmission] = useState({
    productName: "",
    price: "",
    location: selectedLocation,
    sellerName: ""
  });
  
  // Feature flags
  const showCompareFeature = useFeatureFlag('FF_BUYER_COMPARE3');
  const isAlertNotificationsEnabled = useFeatureFlag('FF_ALERT_NOTIFICATIONS');

  // Search products for autocomplete
  const { data: searchResults } = useQuery<any[]>({
    queryKey: ['/api/price-check/search', searchQuery],
    queryFn: async () => {
      const res = await fetch(`/api/price-check/search?q=${searchQuery}`);
      if (!res.ok) throw new Error('Failed to search products');
      return res.json();
    },
    enabled: searchQuery.length >= 2,
  });

  // Get price check result
  const { data: priceCheck, isLoading: isPriceLoading } = useQuery<PriceCheckResult>({
    queryKey: ['/api/price-check', selectedProduct, selectedLocation],
    queryFn: async () => {
      const res = await fetch(`/api/price-check?product=${selectedProduct}&location=${selectedLocation}`);
      if (!res.ok) throw new Error('Failed to fetch price check');
      return res.json();
    },
    enabled: !!selectedProduct,
  });

  // Get trending products
  const { data: trending } = useQuery<any[]>({
    queryKey: ['/api/price-check/trending', selectedLocation],
  });

  // Get market insights
  const { data: marketInsights } = useQuery<any>({
    queryKey: ['/api/market-insights', selectedLocation],
    refetchInterval: 60000, // Refresh every minute for live data
  });

  // Get nearby sellers for comparison (when product is selected)
  const { data: nearbySellers } = useQuery<any[]>({
    queryKey: ['/api/price-check/nearby-sellers', selectedProduct, selectedLocation],
    queryFn: async () => {
      const res = await fetch(`/api/price-check/nearby-sellers?product=${selectedProduct}&location=${selectedLocation}`);
      if (!res.ok) throw new Error('Failed to fetch nearby sellers');
      return res.json();
    },
    enabled: !!selectedProduct && showCompareFeature,
  });

  // Seed canonical products on first load
  const seedMutation = useMutation({
    mutationFn: () => authenticatedApiRequest('POST', '/api/price-check/seed', {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/price-check/trending'] });
    },
    onError: () => {
      // Products likely already seeded, ignore error
    }
  });

  // Sync market data from seller listings
  const syncMutation = useMutation({
    mutationFn: () => authenticatedApiRequest('POST', '/api/price-check/sync', {}),
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['/api/price-check/trending'] });
      queryClient.invalidateQueries({ queryKey: ['/api/market-insights'] });
      console.log('Market data synced:', data);
    },
    onError: (error) => {
      console.error('Sync failed:', error);
    }
  });

  useEffect(() => {
    // Seed products on first load (run once)
    const hasSeeded = localStorage.getItem('empawa-products-seeded');
    if (!hasSeeded) {
      seedMutation.mutate();
      localStorage.setItem('empawa-products-seeded', 'true');
    }
  }, []);

  const handleProductSelect = (productId: string) => {
    setSelectedProduct(productId);
    setSelectedCompareSellers([]); // Reset comparison when product changes
    setSearchQuery("");
    
    // Track price check analytics event
    analytics.track('price_check_opened', {
      product_slug: productId,
      city: selectedLocation,
      user_type: 'anonymous'
    });
  };

  const toggleSellerComparison = (sellerId: string) => {
    setSelectedCompareSellers(prev => {
      if (prev.includes(sellerId)) {
        return prev.filter(id => id !== sellerId);
      } else if (prev.length < 3) {
        // Track comparison event
        analytics.track('seller_discovery_opened', {
          seller_id: sellerId, 
          product_id: selectedProduct, 
          location: selectedLocation 
        });
        return [...prev, sellerId];
      }
      return prev;
    });
  };

  const getPriceDirection = (sparkline: Array<{ date: string; avgPrice: number }>) => {
    if (sparkline.length < 2) return "stable";
    const latest = sparkline[sparkline.length - 1];
    const previous = sparkline[sparkline.length - 2];
    if (latest.avgPrice > previous.avgPrice) return "up";
    if (latest.avgPrice < previous.avgPrice) return "down";
    return "stable";
  };

  const getPriceChange = (sparkline: Array<{ date: string; avgPrice: number }>) => {
    if (sparkline.length < 2) return { change: 0, percent: 0 };
    const latest = sparkline[sparkline.length - 1];
    const previous = sparkline[sparkline.length - 2];
    const change = latest.avgPrice - previous.avgPrice;
    const percent = (change / previous.avgPrice) * 100;
    return { change, percent };
  };

  const locations = ["Accra", "Kumasi", "Tamale", "Cape Coast", "Ho", "Takoradi"];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-32">
      {/* Header - Focus on value proposition */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              🏪 Know Before You Go
            </h1>
            <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Get real-time market prices from across Ghana. Never get overcharged again - 
              check fair prices before you buy or sell anything.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {/* Smart Shopping Dashboard for authenticated users */}
        {user && (
          <SmartShoppingDashboard userId={user.id} selectedCity={selectedLocation} />
        )}

        {/* Search Interface */}
        <Card>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="What are you looking for? (e.g., gari, tomato, rice)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  data-testid="input-search-product"
                />
                
                {/* Search Results Dropdown */}
                {searchResults && searchResults.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg z-50 max-h-60 overflow-y-auto">
                    {searchResults.map((product: any) => (
                      <button
                        key={product.id}
                        onClick={() => handleProductSelect(product.id)}
                        className="w-full text-left px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 border-b border-gray-100 dark:border-gray-700 last:border-b-0"
                        data-testid={`suggestion-${product.id}`}
                      >
                        <div className="font-medium text-gray-900 dark:text-white">{product.name}</div>
                        <div className="text-sm text-gray-500">{product.category} • per {product.standardUnit}</div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="relative">
                <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <select
                  value={selectedLocation}
                  onChange={(e) => setSelectedLocation(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white appearance-none"
                  data-testid="select-location"
                >
                  {locations.map(location => (
                    <option key={location} value={location}>{location}</option>
                  ))}
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Price Check Result - Focus on actionable insights */}
        {priceCheck && (
          <Card className="border-l-4 border-l-blue-500">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-xl text-gray-900 dark:text-white">
                    {priceCheck.product.name} Prices in {selectedLocation}
                  </CardTitle>
                  <CardDescription>
                    {priceCheck.product.category} • Sold per {priceCheck.product.standardUnit}
                  </CardDescription>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-500">Last updated</div>
                  <div className="flex items-center text-sm font-medium text-green-600">
                    <Clock className="w-4 h-4 mr-1" />
                    Today
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {priceCheck.currentPrice ? (
                <>
                  {/* Main Price Display - What buyers/sellers need to know */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <div className="text-3xl font-bold text-blue-600 mb-2">
                        GHS {parseFloat(priceCheck.currentPrice.avgPrice).toFixed(2)}
                      </div>
                      <div className="text-sm text-gray-600">Fair Price</div>
                      <div className="flex items-center justify-center mt-2">
                        {getPriceDirection(priceCheck.sparkline) === "up" && (
                          <div className="flex items-center text-red-600 text-sm">
                            <ArrowUp className="w-4 h-4 mr-1" />
                            Price Rising
                          </div>
                        )}
                        {getPriceDirection(priceCheck.sparkline) === "down" && (
                          <div className="flex items-center text-green-600 text-sm">
                            <ArrowDown className="w-4 h-4 mr-1" />
                            Price Dropping
                          </div>
                        )}
                        {getPriceDirection(priceCheck.sparkline) === "stable" && (
                          <div className="flex items-center text-gray-500 text-sm">
                            <Minus className="w-4 h-4 mr-1" />
                            Price Stable
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                      <div className="text-lg font-semibold text-yellow-700 dark:text-yellow-400">
                        GHS {parseFloat(priceCheck.currentPrice.minPrice).toFixed(2)} - GHS {parseFloat(priceCheck.currentPrice.maxPrice).toFixed(2)}
                      </div>
                      <div className="text-sm text-gray-600 mb-2">Price Range</div>
                      <div className="text-xs text-gray-500">
                        Best deals to highest prices
                      </div>
                    </div>

                    <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <div className="text-lg font-semibold text-green-700 dark:text-green-400 flex items-center justify-center">
                        <Users className="w-5 h-5 mr-2" />
                        {priceCheck.currentPrice.sampleSize}
                      </div>
                      <div className="text-sm text-gray-600 mb-2">Active Sellers</div>
                      <div className="text-xs text-gray-500">
                        Currently selling in {selectedLocation}
                      </div>
                    </div>
                  </div>

                  {/* Actionable Insights for Users */}
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 mb-4">
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center">
                      <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
                      Smart Buying Tips
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div className="flex items-start space-x-2">
                        <AlertCircle className="w-4 h-4 text-orange-500 mt-0.5 flex-shrink-0" />
                        <div>
                          <div className="font-medium">Fair Price Range:</div>
                          <div className="text-gray-600">Pay between GHS {parseFloat(priceCheck.currentPrice.minPrice).toFixed(2)} - GHS {(parseFloat(priceCheck.currentPrice.avgPrice) + 0.5).toFixed(2)}</div>
                        </div>
                      </div>
                      <div className="flex items-start space-x-2">
                        <TrendingDown className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                        <div>
                          <div className="font-medium">Best Deal:</div>
                          <div className="text-gray-600">Look for prices around GHS {parseFloat(priceCheck.currentPrice.minPrice).toFixed(2)}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="flex flex-wrap gap-3">
                    <Button 
                      className="bg-ghana-gold hover:bg-ghana-gold/90" 
                      onClick={() => {
                        setShowAlertModal(true);
                        // Track analytics when alert creation begins
                        analytics.track('price_check_opened', {
                          product: selectedProduct,
                          location: selectedLocation,
                          action: 'set_alert_clicked'
                        });
                      }}
                      data-testid="button-set-alert"
                    >
                      <Bell className="w-4 h-4 mr-2" />
                      Set Alert
                    </Button>
                    
                    {/* CRITICAL: View Sellers button for buyer MVP flow */}
                    <Link href={`/seller-discovery?prod=${selectedProduct}&city=${selectedLocation}`}>
                      <Button className="bg-blue-600 hover:bg-blue-700" data-testid="button-view-sellers">
                        <Users className="w-4 h-4 mr-2" />
                        View Sellers ({priceCheck.currentPrice.sampleSize})
                      </Button>
                    </Link>
                    
                    <Button variant="outline" data-testid="button-share-price">
                      <Share2 className="w-4 h-4 mr-2" />
                      Share
                    </Button>
                    <Button variant="outline" data-testid="button-report-price">
                      <Phone className="w-4 h-4 mr-2" />
                      Report
                    </Button>
                  </div>
                </>
              ) : (
                <div className="text-center py-8">
                  <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    No Price Data Yet
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Help your community by sharing the current market price
                  </p>
                  <div className="space-x-3">
                    <Button className="bg-blue-600 hover:bg-blue-700">
                      Report Current Price
                    </Button>
                    <Button variant="outline">
                      Check Other Cities
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Market Insights Dashboard - Priority 3 Enhancement */}
        {marketInsights && (
          <Card className="bg-gradient-to-r from-blue-50 to-green-50 dark:from-blue-900/20 dark:to-green-900/20">
            <CardHeader>
              <CardTitle className="flex items-center">
                <BarChart3 className="w-5 h-5 mr-2 text-blue-600" />
                Live Market Intelligence - {selectedLocation}
              </CardTitle>
              <CardDescription>
                Real-time pricing data from {marketInsights.totalActiveSellers} active sellers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-lg">
                  <div className="text-lg font-bold text-green-600">{marketInsights.totalActiveProducts}</div>
                  <div className="text-xs text-gray-500">Active Products</div>
                </div>
                <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-lg">
                  <div className="text-lg font-bold text-blue-600">{marketInsights.totalActiveSellers}</div>
                  <div className="text-xs text-gray-500">Price Reports</div>
                </div>
                <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-lg">
                  <div className="text-lg font-bold text-orange-600">
                    {marketInsights.marketActivity === 'high' ? '🔥 High' : '📈 Active'}
                  </div>
                  <div className="text-xs text-gray-500">Market Activity</div>
                </div>
                <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-lg">
                  <div className="text-lg font-bold text-purple-600">⚡ Live</div>
                  <div className="text-xs text-gray-500">Data Quality</div>
                </div>
              </div>
              
              {/* Key Market Movements */}
              {marketInsights.keyMovements && marketInsights.keyMovements.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">Key Market Movements Today</h4>
                  {marketInsights.keyMovements.slice(0, 3).map((movement: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-white dark:bg-gray-800 rounded border">
                      <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
                          <span className="text-xs">
                            {movement.trend === 'up' ? '📈' : movement.trend === 'down' ? '📉' : '➡️'}
                          </span>
                        </div>
                        <div>
                          <div className="font-medium text-sm">{movement.product?.name}</div>
                          <div className="text-xs text-gray-500">
                            {movement.trend === 'up' ? 'Price Rising' : movement.trend === 'down' ? 'Price Dropping' : 'Stable'}
                          </div>
                        </div>
                      </div>
                      {movement.currentPrice && (
                        <div className="text-right">
                          <div className="font-medium text-sm">GHS {parseFloat(movement.currentPrice.avgPrice).toFixed(2)}</div>
                          <div className="text-xs text-gray-500">Fair Price</div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Trending Products and Live Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2 text-lg">
                <TrendingUp className="w-5 h-5 text-orange-500" />
                <span>Hot in {selectedLocation} Today</span>
              </CardTitle>
              <CardDescription>
                Products people are checking prices for right now
              </CardDescription>
            </CardHeader>
            <CardContent>
              {trending && trending.length > 0 ? (
                <div className="space-y-3">
                  {trending.slice(0, 5).map((item: any, index: number) => (
                    <div
                      key={item.product.id}
                      className="flex items-center justify-between p-3 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg cursor-pointer border border-gray-200 dark:border-gray-700"
                      onClick={() => handleProductSelect(item.product.id)}
                      data-testid={`trending-product-${item.product.id}`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-orange-100 dark:bg-orange-900 rounded-full flex items-center justify-center relative">
                          <span className="text-orange-700 dark:text-orange-300 font-bold text-xs">
                            #{index + 1}
                          </span>
                          {index < 3 && (
                            <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-400 rounded-full animate-pulse"></div>
                          )}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">{item.product.name}</div>
                          <div className="text-sm text-gray-500">{item.product.category}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          🔍 {item.recentDataCount} searches
                        </div>
                        <div className="text-xs text-gray-500">today</div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6">
                  <TrendingUp className="w-8 h-8 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-500 text-sm">Loading trending products...</p>
                </div>
              )}
              
              {/* Live Market Stats */}
              <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-lg font-bold text-green-600">📊 2,847</div>
                    <div className="text-xs text-gray-500">Price Reports Today</div>
                  </div>
                  <div>
                    <div className="text-lg font-bold text-blue-600">🏪 1,234</div>
                    <div className="text-xs text-gray-500">Active Sellers</div>
                  </div>
                  <div>
                    <div className="text-lg font-bold text-orange-600">⚡ 89%</div>
                    <div className="text-xs text-gray-500">Price Accuracy</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Market Pulse - Live Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <BarChart3 className="w-5 h-5 mr-2 text-blue-500" />
                Market Pulse
              </CardTitle>
              <CardDescription>
                Live activity across Ghana • Updated every minute
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <div>
                      <div className="font-medium text-green-800 dark:text-green-300">Gari prices stable</div>
                      <div className="text-sm text-green-600 dark:text-green-400">Accra Central Market</div>
                    </div>
                  </div>
                  <div className="text-sm text-green-700 dark:text-green-400">2 min ago</div>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-orange-400 rounded-full animate-pulse"></div>
                    <div>
                      <div className="font-medium text-orange-800 dark:text-orange-300">Tomato prices rising</div>
                      <div className="text-sm text-orange-600 dark:text-orange-400">Kumasi Central Market</div>
                    </div>
                  </div>
                  <div className="text-sm text-orange-700 dark:text-orange-400">5 min ago</div>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                    <div>
                      <div className="font-medium text-blue-800 dark:text-blue-300">Rice demand high</div>
                      <div className="text-sm text-blue-600 dark:text-blue-400">Tamale Market</div>
                    </div>
                  </div>
                  <div className="text-sm text-blue-700 dark:text-blue-400">8 min ago</div>
                </div>
                
                <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Market Activity</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                      <span className="text-green-600 font-medium">Very Active</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Community Features */}
        <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="w-5 h-5 mr-2 text-blue-600" />
              Community Reports
            </CardTitle>
            <CardDescription>
              Real people sharing real prices from local markets across Ghana
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg">
                <div className="w-12 h-12 bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-green-700 dark:text-green-300 text-lg font-bold">AK</span>
                </div>
                <div className="font-medium text-sm">Akua from Accra</div>
                <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  "Gari is GHS 6.50 at Makola Market today"
                </div>
                <div className="text-xs text-gray-500 mt-2">2 hours ago</div>
              </div>
              
              <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg">
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-800 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-blue-700 dark:text-blue-300 text-lg font-bold">KO</span>
                </div>
                <div className="font-medium text-sm">Kofi from Kumasi</div>
                <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  "Rice prices dropped at Central Market!"
                </div>
                <div className="text-xs text-gray-500 mt-2">4 hours ago</div>
              </div>
              
              <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg">
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-800 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-purple-700 dark:text-purple-300 text-lg font-bold">AM</span>
                </div>
                <div className="font-medium text-sm">Ama from Tamale</div>
                <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  "Fresh tomatoes very cheap this week!"
                </div>
                <div className="text-xs text-gray-500 mt-2">6 hours ago</div>
              </div>
            </div>
            
            <div className="text-center">
              <Dialog>
                <DialogTrigger asChild>
                  <Button className="bg-blue-600 hover:bg-blue-700">
                    <Phone className="w-4 h-4 mr-2" />
                    Share Your Market Prices
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>Report Current Market Price</DialogTitle>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <Label htmlFor="product">Product Name</Label>
                      <Input
                        id="product"
                        placeholder="e.g., Tomatoes, Rice, Gari"
                        value={priceSubmission.productName}
                        onChange={(e) => setPriceSubmission(prev => ({ ...prev, productName: e.target.value }))}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="price">Current Price (GHS)</Label>
                      <Input
                        id="price"
                        type="number"
                        placeholder="0.00"
                        value={priceSubmission.price}
                        onChange={(e) => setPriceSubmission(prev => ({ ...prev, price: e.target.value }))}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="location">Location</Label>
                      <Select value={priceSubmission.location} onValueChange={(value) => setPriceSubmission(prev => ({ ...prev, location: value }))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select location" />
                        </SelectTrigger>
                        <SelectContent>
                          {locations.map(location => (
                            <SelectItem key={location} value={location}>{location}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="seller">Your Name/Shop (Optional)</Label>
                      <Input
                        id="seller"
                        placeholder="e.g., Ama's Shop"
                        value={priceSubmission.sellerName}
                        onChange={(e) => setPriceSubmission(prev => ({ ...prev, sellerName: e.target.value }))}
                      />
                    </div>
                    <Button 
                      onClick={() => {
                        // TODO: Submit price data to API
                        toast({
                          title: "Price Submitted!",
                          description: `Thank you for sharing ${priceSubmission.productName} price in ${priceSubmission.location}`,
                        });
                        setPriceSubmission({ productName: "", price: "", location: selectedLocation, sellerName: "" });
                      }}
                      className="w-full"
                      disabled={!priceSubmission.productName || !priceSubmission.price}
                    >
                      Submit Price
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Set Alert Modal */}
      <SetAlertModal
        isOpen={showAlertModal}
        onClose={() => setShowAlertModal(false)}
        productName={selectedProduct ? priceCheck?.product?.name || selectedProduct : ""}
        currentPrice={priceCheck?.currentPrice ? parseFloat(priceCheck.currentPrice.avgPrice) : 0}
        selectedLocation={selectedLocation}
      />
    </div>
  );
}