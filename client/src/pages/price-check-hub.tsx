import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  TrendingUp, 
  TrendingDown,
  MapPin, 
  Bell,
  DollarSign,
  Store,
  ArrowRight,
  Target,
  Sparkles
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

// Format currency helper
const formatCurrency = (amount: number | string) => {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return `GH₵${num.toFixed(2)}`;
};

interface TrendingProduct {
  product: {
    id: string;
    name: string;
    category: string;
  };
  recentDataCount: number;
  latestPrice: string | null;
}

interface PriceData {
  product: {
    id: string;
    name: string;
    category: string;
  };
  currentPrice: {
    avgPrice: string;
    minPrice: string;
    maxPrice: string;
    sampleSize: number;
    date: string;
  };
  sparkline: Array<{
    date: string;
    avgPrice: number;
  }>;
  location: string;
}

export default function PriceCheckHub() {
  const [location] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  // BRUTAL MVP: Focus purely on buyer painkiller - "I waste time walking around to compare prices"
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("Accra");
  const [searchResults, setSearchResults] = useState<any[]>([]);

  // Fetch daily highlight - like Uber's surge pricing prominently displayed
  const { data: dailyHighlight } = useQuery({
    queryKey: ['/api/price-check/daily-highlight', selectedLocation],
  });

  // Fetch trending products - like CashApp's trending stocks
  const { data: trendingProducts } = useQuery({
    queryKey: ['/api/price-check/trending', selectedLocation],
  });

  // INSTANT search - like Uber's destination search
  const searchMutation = useMutation({
    mutationFn: async (query: string) => {
      if (!query.trim()) return [];
      return apiRequest(`/api/price-search?q=${encodeURIComponent(query)}&location=${selectedLocation}`);
    },
    onSuccess: (data) => {
      setSearchResults(data || []);
    },
  });

  // Search with debounce - instant like Uber
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchQuery.trim()) {
        searchMutation.mutate(searchQuery);
      } else {
        setSearchResults([]);
      }
    }, 150); // Faster debounce for instant feel

    return () => clearTimeout(timeoutId);
  }, [searchQuery, selectedLocation]);

  // Create price alert mutation
  const createAlertMutation = useMutation({
    mutationFn: async (data: { productName: string; targetPrice: number; location: string }) => {
      return apiRequest('/api/price-alerts', 'POST', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/price-alerts'] });
      toast({
        title: "🔔 Alert Set!",
        description: "You'll get SMS when price drops.",
      });
    },
  });

  const handleSetAlert = (productName: string, currentPrice?: string) => {
    if (!user) {
      // Store context for after login - crucial UX requirement from user stories
      localStorage.setItem('pendingAlert', JSON.stringify({
        productName,
        currentPrice,
        location: selectedLocation
      }));
      
      toast({
        title: "Sign in required",
        description: "Create account to set price alerts",
        action: (
          <Link href="/login">
            <Button size="sm" variant="outline">Sign In</Button>
          </Link>
        ),
      });
      return;
    }
    
    // Use current market price minus 10% as smart default
    const basePrice = currentPrice ? parseFloat(currentPrice) : 10;
    const targetPrice = Math.max(1, basePrice * 0.9); // 10% discount target
    
    createAlertMutation.mutate({
      productName,
      targetPrice,
      location: selectedLocation
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 pb-24">
      <div className="max-w-md mx-auto">
        
        {/* HERO SEARCH - Like Uber's "Where to?" */}
        <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white border-0 rounded-none md:rounded-b-xl">
          <CardContent className="p-6">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <DollarSign className="w-8 h-8" />
              </div>
              <h1 className="text-2xl font-bold mb-2">Check Prices</h1>
              <p className="text-green-100 text-sm">Find the best deals without walking around</p>
            </div>
            
            {/* GIANT Search Input - Like Uber's destination input */}
            <div className="relative">
              <Search className="absolute left-4 top-4 h-6 w-6 text-gray-400" />
              <Input
                type="text"
                placeholder="Search rice, tomatoes, gari..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-14 pl-12 pr-4 text-lg bg-white border-0 shadow-lg focus:ring-2 focus:ring-white"
                data-testid="price-search-input"
              />
            </div>
            
            {/* Location Selector */}
            <div className="flex items-center justify-center mt-4 space-x-2">
              <MapPin className="w-4 h-4 text-green-200" />
              <span className="text-green-200 text-sm">{selectedLocation}</span>
            </div>
          </CardContent>
        </Card>

        {/* Search Results - Instant like Uber's suggestions */}
        {searchQuery.trim() && (
          <Card className="mx-4 -mt-4 shadow-xl border-0 relative z-10">
            <CardContent className="p-0">
              {searchResults.length === 0 && searchMutation.isPending && (
                <div className="p-6 text-center">
                  <div className="text-sm text-muted-foreground">Searching...</div>
                </div>
              )}
              
              {searchResults.length === 0 && !searchMutation.isPending && searchQuery.trim() && (
                <div className="p-6 text-center">
                  <div className="text-sm text-muted-foreground mb-3">
                    No prices yet for "{searchQuery}"
                  </div>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => setSearchQuery('')}
                    className="text-xs"
                  >
                    Try trending products
                  </Button>
                </div>
              )}
              
              {searchResults.slice(0, 5).map((result, index) => (
                <div key={index} className="p-4 border-b border-gray-100 last:border-b-0">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h4 className="font-semibold text-foreground">{result.product?.name || 'Product'}</h4>
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <span>{formatCurrency(result.avgPrice || '0')}</span>
                        <span>•</span>
                        <span>Now</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleSetAlert(result.product?.name || 'Product', result.avgPrice)}
                        className="border-green-200 text-green-600 hover:bg-green-50"
                        disabled={createAlertMutation.isPending}
                        data-testid="set-alert-button"
                      >
                        <Bell className="w-4 h-4 mr-1" />
                        Alert
                      </Button>
                      <Link href={`/seller-discovery?product=${encodeURIComponent(result.product?.name || 'Product')}&city=${encodeURIComponent(selectedLocation)}`}>
                        <Button size="sm" className="bg-green-500 hover:bg-green-600">
                          <Store className="w-4 h-4 mr-1" />
                          Find
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        <div className="p-4 space-y-6">
          
          {/* Daily Highlight - Like CashApp's featured content */}
          {dailyHighlight && (
            <Card className="bg-gradient-to-r from-orange-100 to-yellow-100 dark:from-orange-900/20 dark:to-yellow-900/20 border-orange-200">
              <CardContent className="p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-orange-800 dark:text-orange-200">Price Drop Alert</h3>
                    <p className="text-sm text-orange-700 dark:text-orange-300">{dailyHighlight.text}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Trending Now - Like CashApp's trending stocks */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="w-5 h-5 text-green-600" />
                <span>Trending Prices</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {trendingProducts?.slice(0, 5).map((product: TrendingProduct, index: number) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                        <span className="text-xs font-semibold text-green-600">#{index + 1}</span>
                      </div>
                      <div>
                        <h4 className="font-medium text-foreground">{product.product.name}</h4>
                        <p className="text-sm text-muted-foreground">{product.product.category}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-green-600">
                        {formatCurrency(product.latestPrice || '0')}
                      </div>
                      <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                        <TrendingUp className="w-3 h-3" />
                        <span>{product.recentDataCount} checks</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions - CashApp style */}
          <div className="grid grid-cols-2 gap-3">
            <Link href="/seller-discovery">
              <Button 
                variant="outline" 
                className="h-16 border-2 border-green-200 hover:border-green-300 hover:bg-green-50"
                data-testid="view-sellers-button"
              >
                <div className="text-center">
                  <Store className="w-6 h-6 mx-auto mb-1 text-green-600" />
                  <span className="text-sm font-medium text-green-700">View Sellers</span>
                </div>
              </Button>
            </Link>
            
            <Button 
              variant="outline" 
              className="h-16 border-2 border-blue-200 hover:border-blue-300 hover:bg-blue-50"
              disabled
            >
              <div className="text-center">
                <Target className="w-6 h-6 mx-auto mb-1 text-blue-600" />
                <span className="text-sm font-medium text-blue-700">My Alerts</span>
              </div>
            </Button>
          </div>

          {/* Call to Action for Non-Users */}
          {!user && (
            <Card className="bg-gradient-to-r from-blue-500 to-purple-600 text-white border-0">
              <CardContent className="p-6 text-center">
                <Bell className="w-12 h-12 mx-auto mb-3 text-blue-200" />
                <h3 className="text-lg font-bold mb-2">Never Miss a Deal</h3>
                <p className="text-blue-100 mb-4 text-sm">Get SMS alerts when prices drop on items you want</p>
                <Link href="/login">
                  <Button className="bg-white text-blue-600 hover:bg-blue-50 w-full">
                    Create Free Account
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}