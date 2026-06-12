import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { 
  Search, 
  TrendingUp, 
  MapPin, 
  Bell,
  ArrowRight,
  Clock,
  Plus,
  BarChart3,
  MessageSquare,
  Users,
  Trophy,
  Store,
  Brain,
  Target,
  TrendingDown,
  Award
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BuyerMessageButtons } from "@/components/BuyerMessageButtons";
import { UnifiedSellerCardV1 } from "@/components/UnifiedSellerCard-v1";
import { useAuth } from "@/hooks/use-auth";
import { SetAlertModal } from "@/components/set-alert-modal";
import { ReservationModal } from "@/components/ReservationModal";
import { SmartShoppingDashboard } from "@/components/SmartShoppingDashboard";

interface ProductPrice {
  id: string;
  name: string;
  price: number;
  previousPrice?: number;
  city: string;
  sellerName: string;
  sellerId: number;
  lastUpdated: string;
  ambassadorName?: string;
  ambassadorTerritory?: string;
  verifiedByAmbassador?: boolean;
  localBuyersToday?: number;
  trustLevel?: 'new' | 'trusted' | 'verified';
}

interface TrendingProduct {
  product: {
    id: string;
    name: string;
  };
  avgPrice: number;
  priceChange: number;
  searchCount: number;
}

const formatCurrency = (amount: number | string | undefined) => `GH₵${Number(amount || 0).toFixed(2)}`;

export default function PriceCheckSimple() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState("Accra");
  const [showFatimaInsight, setShowFatimaInsight] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [showAdvancedInsights, setShowAdvancedInsights] = useState(false);
  const [expandedCard, setExpandedCard] = useState<string | null>('prices'); // Default to showing prices
  const [userLocation, setUserLocation] = useState<{city: string, coordinates?: {lat: number, lng: number}} | null>(null);
  const [showCitySelector, setShowCitySelector] = useState(false);
  const [showSetAlertModal, setShowSetAlertModal] = useState(false);
  
  // Ghana cities for location selection
  const ghanaCities = [
    { name: "Accra", region: "Greater Accra" },
    { name: "Kumasi", region: "Ashanti" },
    { name: "Tamale", region: "Northern" },
    { name: "Cape Coast", region: "Central" },
    { name: "Sekondi-Takoradi", region: "Western" },
    { name: "Ho", region: "Volta" },
    { name: "Koforidua", region: "Eastern" },
    { name: "Sunyani", region: "Bono" },
    { name: "Bolgatanga", region: "Upper East" },
    { name: "Wa", region: "Upper West" }
  ];

  // Real-time Fatima market intelligence
  const { data: fatimaInsights } = useQuery({
    queryKey: ['/api/fatima/market-insights', selectedCity],
    queryFn: async () => {
      const response = await fetch(`/api/fatima/market-insights?city=${selectedCity}`);
      if (!response.ok) return null;
      return response.json();
    },
    refetchInterval: 5 * 60 * 1000, // Refresh every 5 minutes
  });

  // Smart buying recommendations based on current market patterns
  const { data: smartRecommendations } = useQuery({
    queryKey: ['/api/fatima/smart-recommendations', selectedCity],
    queryFn: async () => {
      const response = await fetch(`/api/fatima/smart-recommendations?city=${selectedCity}`);
      if (!response.ok) return null;
      return response.json();
    },
  });

  // Real-time trending data from market intelligence
  const { data: trending = [] } = useQuery<TrendingProduct[]>({
    queryKey: ['/api/price-check/trending', selectedCity],
    queryFn: async () => {
      const response = await fetch(`/api/pi/observations?limit=8`);
      if (!response.ok) {
        // Fallback to basic data if API fails
        return [
          {
            product: { id: "gari", name: "Gari" },
            avgPrice: 6.45,
            priceChange: -0.25,
            searchCount: 245
          },
          {
            product: { id: "rice", name: "Rice (Local)" },
            avgPrice: 8.50,
            priceChange: 0.15,
            searchCount: 189
          }
        ];
      }
      return response.json();
    },
  });

  const { data: recentPrices = [] } = useQuery<ProductPrice[]>({
    queryKey: ['/api/prices/recent', selectedCity],
    queryFn: async () => {
      const response = await fetch(`/api/pi/observations?limit=5`);
      if (!response.ok) {
        // Fallback data if API fails
        return [
          {
            id: "1",
            name: "Gari",
            price: 6.45,
            previousPrice: 6.70,
            city: selectedCity,
            sellerName: "Kwame Store",
            sellerId: 1,
            lastUpdated: new Date().toISOString(),
            ambassadorName: "Jennifer",
            ambassadorTerritory: "East Legon", 
            verifiedByAmbassador: true,
            localBuyersToday: 12,
            trustLevel: 'verified' as const
          }
        ];
      }
      return response.json();
    },
  });

  const quickSearches = ["Gari", "Rice", "Tomato", "Onion", "Plantain", "Yam"];
  
  // Location detection effect
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          // For MVP, we'll simulate Ghana city detection based on coordinates
          // In production, this would use reverse geocoding
          const { latitude, longitude } = position.coords;
          
          // Rough Ghana city detection (simplified for demo)
          let detectedCity = "Accra"; // Default
          if (latitude > 6.5 && latitude < 7.0 && longitude > -0.5 && longitude < 0.5) {
            detectedCity = "Accra";
          } else if (latitude > 6.5 && latitude < 7.0 && longitude > -1.8 && longitude < -1.4) {
            detectedCity = "Kumasi";
          } else if (latitude > 9.0 && latitude < 10.0 && longitude > -1.0 && longitude < 0.0) {
            detectedCity = "Tamale";
          }
          
          setUserLocation({
            city: detectedCity,
            coordinates: { lat: latitude, lng: longitude }
          });
          setSelectedCity(detectedCity);
        },
        (error) => {
          console.log('Location access denied or failed:', error);
          // Default to Accra if location access fails
          setUserLocation({ city: "Accra" });
        }
      );
    }
  }, []);

  // Instant search results
  const { data: instantResults = [] } = useQuery({
    queryKey: ['/api/search/instant', searchQuery, selectedCity],
    queryFn: async () => {
      if (!searchQuery.trim() || searchQuery.length < 2) return [];
      const response = await fetch(`/api/search/instant?q=${encodeURIComponent(searchQuery)}&city=${selectedCity}&limit=5`);
      if (!response.ok) return [];
      const data = await response.json();
      console.log('🔍 Instant search results:', data); // Debug log
      return data;
    },
    enabled: searchQuery.length >= 2,
  });

  const handleSearch = async () => {
    if (searchQuery.trim()) {
      // Track smart shopping behavior if user is authenticated
      if (user?.id) {
        try {
          const trackingData = {
            userId: user.id,
            productSearched: searchQuery.trim(),
            locationSearched: selectedCity,
            sessionId: `session-${Date.now()}`,
            priceRangeFound: null // Will be populated by search results
          };
          
          await fetch('/api/fatima/track-price-check', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(trackingData)
          });
          
          console.log('📊 Smart shopping behavior tracked:', trackingData);
        } catch (error) {
          console.log('Smart shopping tracking failed:', error);
        }
      }
      
      // Navigate to search results with proper routing
      window.location.href = `/search?q=${encodeURIComponent(searchQuery)}&city=${selectedCity}`;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 pb-24">
      <div className="max-w-md mx-auto">
        
        {/* Hero Section - Mini Fatima Introduction for ungated users */}
        {!user && (
          <div className="bg-gradient-to-r from-green-500 to-blue-500 text-white p-6 text-center">
            <div className="text-3xl mb-2">🇬🇭 🤖</div>
            <h1 className="text-xl font-bold mb-1">
              Check Any Price in Ghana
            </h1>
            <p className="text-white/90 text-sm mb-3">
              Get real-time prices from trusted sellers across Ghana
            </p>
            <div className="flex items-center justify-center gap-3 text-xs text-white/80">
              <span>📍 All Cities</span>
              <span>⚡ Real-time</span>
              <span>🛡️ Verified</span>
            </div>
            {/* Phase 2: Context-Aware CTAs */}
            <Link href="/signup">
              <div className="mt-3 text-sm font-semibold bg-white/20 rounded-full px-4 py-1 inline-block hover:bg-white/30 transition-colors cursor-pointer">
                💰 Save ₵150+ monthly with alerts → Sign up free
              </div>
            </Link>
          </div>
        )}

        {/* Uber-style Location-Specific Collector Banner */}
        {(searchQuery.length > 0 || showSearchResults) && (
          <div className="bg-gradient-to-r from-red-600 to-pink-600 text-white p-4 mx-4 rounded-xl mb-4 shadow-lg relative overflow-hidden" data-testid="banner-collector-opportunity">
            {/* Animated background pattern */}
            <div className="absolute inset-0 bg-white/5 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1),transparent)]"></div>
            
            <div className="relative">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-yellow-300 rounded-full animate-pulse"></div>
                  <span className="text-xs font-medium uppercase tracking-wide">HIGH DEMAND IN {selectedCity.toUpperCase()}</span>
                </div>
                <div className="text-xs bg-white/20 px-2 py-1 rounded-full">
                  🔥 Today
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="font-bold text-lg">GH₵8-12 per report available</p>
                  <p className="text-xs text-pink-100">
                    Missing today's prices • Earn in 5 minutes
                  </p>
                </div>
                <Link href="/collector-apply">
                  <Button size="sm" className="bg-white text-pink-600 hover:bg-gray-100 font-bold" data-testid="button-collect-now">
                    Collect Now
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Search Header - Google-simple */}
        <div className="bg-white dark:bg-gray-900 p-4">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-bold">{user ? 'Check Prices' : 'What are you buying today?'}</h1>
            
            {/* Location Selector */}
            <div className="relative">
              <button
                onClick={() => setShowCitySelector(!showCitySelector)}
                className="flex items-center gap-1 text-sm bg-gray-100 dark:bg-gray-700 px-3 py-1.5 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              >
                <MapPin className="w-3 h-3" />
                <span className="font-medium">{selectedCity}</span>
                {userLocation?.city === selectedCity && (
                  <div className="w-2 h-2 bg-green-500 rounded-full" title="Current location" />
                )}
              </button>
              
              {/* City Dropdown */}
              {showCitySelector && (
                <div className="absolute top-full right-0 mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg shadow-lg z-50 w-48 max-h-60 overflow-y-auto">
                  {ghanaCities.map((city) => (
                    <button
                      key={city.name}
                      onClick={() => {
                        setSelectedCity(city.name);
                        setShowCitySelector(false);
                      }}
                      className={`w-full text-left px-3 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors ${
                        selectedCity === city.name ? 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium">{city.name}</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">{city.region} Region</div>
                        </div>
                        {userLocation?.city === city.name && (
                          <div className="flex items-center gap-1 text-xs text-green-600 dark:text-green-400">
                            <div className="w-2 h-2 bg-green-500 rounded-full" />
                            <span>Near me</span>
                          </div>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
          
          {/* Phase 1: Role-Aware Action Bar for Authenticated Users */}
          {user && (
            <div className="mt-4 p-3 bg-gradient-to-r from-green-50 to-blue-50 dark:from-gray-800 dark:to-gray-700 rounded-lg border border-gray-200 dark:border-gray-600">
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Quick Actions for {user.role === 'seller' ? 'Sellers' : user.role === 'ambassador' ? 'Ambassadors' : 'Buyers'}
                </div>
                <div className="text-xs bg-white dark:bg-gray-600 px-2 py-1 rounded-full text-gray-600 dark:text-gray-300">
                  {user.role || 'buyer'}
                </div>
              </div>
              
              {/* Role-Specific Action Buttons */}
              <div className="flex gap-2 overflow-x-auto">
                {(!user.role || user.role === 'buyer') && (
                  <>
                    <button 
                      onClick={() => setShowSetAlertModal(true)}
                      className="flex items-center gap-1 bg-white dark:bg-gray-600 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-500 transition-colors whitespace-nowrap"
                    >
                      <Bell className="w-4 h-4 text-blue-500" />
                      Set Alert
                    </button>
                    <button 
                      onClick={() => {
                        if (navigator.geolocation) {
                          navigator.geolocation.getCurrentPosition(
                            (position) => {
                              setUserLocation({
                                city: selectedCity,
                                coordinates: {
                                  lat: position.coords.latitude,
                                  lng: position.coords.longitude
                                }
                              });
                            },
                            () => setShowCitySelector(true)
                          );
                        } else {
                          setShowCitySelector(true);
                        }
                      }}
                      className="flex items-center gap-1 bg-white dark:bg-gray-600 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-500 transition-colors whitespace-nowrap"
                    >
                      <MapPin className="w-4 h-4 text-green-500" />
                      Near Me
                    </button>
                    <Link href="/track-savings">
                      <button className="flex items-center gap-1 bg-white dark:bg-gray-600 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-500 transition-colors whitespace-nowrap">
                        <TrendingUp className="w-4 h-4 text-purple-500" />
                        Track Savings
                      </button>
                    </Link>
                    <Link href="/reference-codes">
                      <button className="flex items-center gap-1 bg-white dark:bg-gray-600 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-500 transition-colors whitespace-nowrap">
                        <MessageSquare className="w-4 h-4 text-green-500" />
                        My Codes
                      </button>
                    </Link>
                  </>
                )}
                
                {user.role === 'seller' && (
                  <>
                    <Link href="/seller/add-product">
                      <button className="flex items-center gap-1 bg-white dark:bg-gray-600 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-500 transition-colors whitespace-nowrap">
                        <Plus className="w-4 h-4 text-green-500" />
                        Add Product
                      </button>
                    </Link>
                    <Link href="/seller-dashboard-mvp">
                      <button className="flex items-center gap-1 bg-white dark:bg-gray-600 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-500 transition-colors whitespace-nowrap">
                        <BarChart3 className="w-4 h-4 text-blue-500" />
                        Sales Today
                      </button>
                    </Link>
                    <Link href="/messages">
                      <button className="flex items-center gap-1 bg-white dark:bg-gray-600 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-500 transition-colors whitespace-nowrap">
                        <MessageSquare className="w-4 h-4 text-purple-500" />
                        Messages
                      </button>
                    </Link>
                  </>
                )}
                
                {user.role === 'ambassador' && (
                  <>
                    <Link href="/ambassador-panel">
                      <button className="flex items-center gap-1 bg-white dark:bg-gray-600 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-500 transition-colors whitespace-nowrap">
                        <Users className="w-4 h-4 text-green-500" />
                        Recruit
                      </button>
                    </Link>
                    <Link href="/ambassador-panel">
                      <button className="flex items-center gap-1 bg-white dark:bg-gray-600 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-500 transition-colors whitespace-nowrap">
                        <BarChart3 className="w-4 h-4 text-blue-500" />
                        Territory
                      </button>
                    </Link>
                    <Link href="/ambassador-panel">
                      <button className="flex items-center gap-1 bg-white dark:bg-gray-600 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-500 transition-colors whitespace-nowrap">
                        <Trophy className="w-4 h-4 text-yellow-500" />
                        Leaderboard
                      </button>
                    </Link>
                  </>
                )}
              </div>
            </div>
          )}
          
          {/* Instant Search Bar */}
          <div className="relative mb-4">
            <div className="flex space-x-2">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4 z-10" />
                <Input
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowSearchResults(e.target.value.length >= 2);
                  }}
                  onFocus={() => {
                    setIsSearchFocused(true);
                    setShowSearchResults(searchQuery.length >= 2);
                  }}
                  onBlur={() => {
                    // Delay hiding to allow clicks on results
                    setTimeout(() => {
                      setIsSearchFocused(false);
                      setShowSearchResults(false);
                    }, 200);
                  }}
                  placeholder="What are you looking for?"
                  className="pl-10 rounded-full border-2 border-gray-200 focus:border-green-500 bg-white text-gray-900 placeholder-gray-500"
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
              <Button 
                onClick={handleSearch}
                className="rounded-full bg-green-500 hover:bg-green-600 px-6"
              >
                <Search className="w-4 h-4" />
              </Button>
            </div>
            
            {/* Instant Search Dropdown - Always show when typing */}
            {(showSearchResults || searchQuery.length >= 2) && (
              <div className="absolute top-full left-0 right-12 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg shadow-lg mt-1 z-50 max-h-80 overflow-y-auto">
                {instantResults.length > 0 ? (
                  instantResults.map((result: any, index: number) => (
                    <div
                      key={index}
                      className="p-3 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer border-b border-gray-100 dark:border-gray-600 last:border-b-0"
                      onClick={() => {
                        setSearchQuery(result.name);
                        setShowSearchResults(false);
                        window.location.href = `/search?q=${encodeURIComponent(result.name)}&city=${selectedCity}`;
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="font-medium text-gray-900 dark:text-white">{result.name}</div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {result.avgPrice ? `Avg: ${formatCurrency(result.avgPrice || 0)}` : ''}
                            {result.city && ` • ${result.city}`}
                          </div>
                        </div>
                        <div className="text-right">
                          {result.priceChange && (
                            <div className={`text-xs ${
                              result.priceChange >= 0 ? 'text-red-500' : 'text-green-500'
                            }`}>
                              {result.priceChange >= 0 ? '+' : ''}{result.priceChange}%
                            </div>
                          )}
                          <div className="text-xs text-gray-400">
                            {result.sellersCount || 0} sellers
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-3 text-center text-gray-500 dark:text-gray-400">
                    <div className="text-sm">🔍 Type to search for products...</div>
                    <div className="text-xs mt-1">Try: rice, gari, tomato, plantain</div>
                  </div>
                )}
                
                {/* Show all results link - only when there are results */}
                {instantResults.length > 0 && (
                  <div 
                    className="p-3 bg-gray-50 dark:bg-gray-700 text-center cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600"
                    onClick={() => {
                      setShowSearchResults(false);
                      window.location.href = `/search?q=${encodeURIComponent(searchQuery)}&city=${selectedCity}`;
                    }}
                  >
                    <div className="text-sm font-medium text-green-600 dark:text-green-400">
                      See all results for "{searchQuery}" →
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Quick Searches */}
          <div className="flex flex-wrap gap-2">
            {quickSearches.map((item) => (
              <Button
                key={item}
                variant="outline"
                size="sm"
                className="rounded-full text-xs"
                onClick={() => {
                  setSearchQuery(item);
                  // Navigate immediately after setting the query
                  window.location.href = `/search?q=${encodeURIComponent(item)}&city=${selectedCity}`;
                }}
              >
                {item}
              </Button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4">
          
          {/* Smart Shopping Dashboard for authenticated users */}
          {user && (
            <SmartShoppingDashboard userId={user.id} selectedCity={selectedCity} />
          )}
          
          {/* Simplified Trending - Progressive Disclosure */}
          <Card className="border-blue-200 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold flex items-center">
                  <TrendingUp className="w-4 h-4 mr-2 text-orange-500" />
                  Trending Prices
                </h3>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-xs text-muted-foreground">Live</span>
                </div>
              </div>
              
              {/* Top 3 Trending - Always Visible */}
              <div className="space-y-2 mb-3">
                {Array.isArray(trending) ? trending.slice(0, 3).map((item) => (
                  <div key={item.product.id} className="flex items-center justify-between bg-white/70 rounded-lg p-3">
                    <div>
                      <div className="font-medium">{item.product.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {item.searchCount} searches
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">{formatCurrency(item.avgPrice || 0)}</div>
                      <div className={`text-xs ${
                        item.priceChange >= 0 ? 'text-red-500' : 'text-green-500'
                      }`}>
                        {item.priceChange >= 0 ? '+' : ''}{formatCurrency(Math.abs(item.priceChange || 0))}
                      </div>
                    </div>
                  </div>
                )) : null}
              </div>
              
              {/* Show AI Insights Button */}
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full border-blue-300 text-blue-600 hover:bg-blue-50"
                onClick={() => setShowAdvancedInsights(!showAdvancedInsights)}
              >
                {showAdvancedInsights ? '🤖 Hide' : '🤖 Show'} AI Market Insights
                <ArrowRight className={`w-3 h-3 ml-1 transition-transform ${
                  showAdvancedInsights ? 'rotate-90' : ''
                }`} />
              </Button>
              
              {/* Advanced Insights - Collapsible */}
              {showAdvancedInsights && smartRecommendations && (
                <div className="mt-3 bg-white/90 rounded-lg p-3 border border-blue-200 animate-in slide-in-from-top-2">
                  <div className="flex items-start gap-2">
                    <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      F
                    </div>
                    <div className="flex-1 text-sm">
                      <div className="font-medium text-blue-800 dark:text-blue-300 mb-1">
                        🧠 Fatima's Analysis:
                      </div>
                      <div className="text-blue-700 dark:text-blue-400">
                        {smartRecommendations.recommendation || "Smart buying opportunity detected!"}
                      </div>
                      {smartRecommendations.potentialSavings && (
                        <div className="text-xs text-green-600 dark:text-green-400 font-medium mt-2 bg-green-50 rounded px-2 py-1">
                          💰 You could save ₵{smartRecommendations.potentialSavings} this week
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Prices - Thumb-Zone Optimized */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold flex items-center">
                  <Clock className="w-4 h-4 mr-2 text-blue-500" />
                  Latest Prices
                </h3>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="text-xs"
                  onClick={() => setExpandedCard(expandedCard === 'prices' ? null : 'prices')}
                >
                  {expandedCard === 'prices' ? 'Show Less' : 'View All'} 
                  <ArrowRight className={`w-3 h-3 ml-1 transition-transform ${
                    expandedCard === 'prices' ? 'rotate-90' : ''
                  }`} />
                </Button>
              </div>
              
              {expandedCard === 'prices' && (
                <div className="space-y-3">
                  {recentPrices && recentPrices.length > 0 ? (
                    recentPrices.slice(0, 3).map((price, index) => {
                      // Add FOMO data for demonstration
                      // PRODUCT-FOCUSED: Show what users are actually buying!
                      const productName = price.commodity || price.commodityName || price.name || 'Unknown Product';
                      const marketName = price.market || price.marketName || price.city || 'Market';
                      
                      const sellerData = {
                        id: price.id,
                        name: `${productName} (${price.unit || '1 kg'})`, // PRODUCT FIRST!
                        location: marketName,
                        price: `GH₵${Number(price.price || 0).toFixed(2)}`,
                        rating: 4.2,
                        distance: "2.3km",
                        isVerified: (price.qualityScore || 85) >= 85,
                        isPremium: (price.qualityScore || 85) >= 95,
                        // MOAT: Information Advantage Fields
                        stockLeft: index === 0 ? 2 : index === 1 ? 7 : 12, // Create urgency
                        verifiedHoursAgo: index === 0 ? 2 : index === 1 ? 5 : 8,
                        responseTimeMinutes: index === 0 ? 5 : index === 1 ? 12 : 25,
                        pickupByTime: index === 0 ? "4pm" : index === 1 ? "5pm" : "6pm",
                        queuePosition: index === 0 ? 2 : undefined,
                        // Enhanced trust indicators (Amazon/Instacart style)
                        savingsAmount: index === 0 ? "0.90" : index === 1 ? "1.20" : "0.50",
                        recentBuyers: index === 0 ? 23 : index === 1 ? 15 : 8,
                        totalBuyers: index === 0 ? 156 : index === 1 ? 89 : 67,
                        lastSaleMinutesAgo: index === 0 ? 12 : index === 1 ? 5 : 25,
                        trustLevel: (index === 0 ? 'high' : 'verified') as 'high' | 'verified',
                        guaranteedUntil: index === 0 ? "3:30PM" : index === 1 ? "4:00PM" : undefined,
                        // Amazon-style verification details
                        verifiedBy: index === 0 ? "Jennifer A." : index === 1 ? "Ambassador" : undefined,
                        verifiedAt: index === 0 ? "2h ago" : index === 1 ? "5h ago" : undefined,
                        reviewCount: index === 0 ? 47 : index === 1 ? 23 : 12,
                        onTimeRate: index === 0 ? 96 : index === 1 ? 89 : 85,
                        // Instacart-style data freshness
                        dataFreshness: index === 0 ? "12m ago" : index === 1 ? "25m ago" : "1h ago",
                        holdEndsIn: index === 0 ? 117 : undefined, // 1:57 countdown
                        // FOMO: Show scarcity and urgency for conversions
                        specialOffer: index === 0 ? `🔥 Only ${Math.floor(Math.random() * 6) + 2} offers under GH₵${(Number(price.price || 0) + 1).toFixed(2)} today!` :
                                     index === 1 ? `⚡ ${Math.floor(Math.random() * 8) + 3} buyers reserved in last hour` :
                                     `📈 Price rising - up ${Math.floor(Math.random() * 5) + 3}% this week`
                      };

                      return (
                        <UnifiedSellerCardV1
                          key={price.id}
                          seller={sellerData}
                          onMessage={(seller) => {
                            if (!user) {
                              window.location.href = '/login';
                              return;
                            }
                            const params = new URLSearchParams({
                              sellerId: price.sellerId.toString(),
                              sellerName: price.sellerName,
                              message: `I want to buy ${price.name}`,
                              product: price.name,
                              price: price.price.toString(),
                              context: 'price_check'
                            });
                            window.location.href = `/fatima-chat?${params.toString()}`;
                          }}
                          onCall={(seller) => {
                            if (!user) {
                              window.location.href = '/login';
                              return;
                            }
                            window.location.href = `tel:+233200000000`; // Would be seller's actual phone
                          }}
                          onReserve={(seller) => {
                            if (!user) {
                              alert('Please log in to reserve items');
                              window.location.href = '/login';
                              return;
                            }
                            // TODO: Open reservation modal
                            alert(`Reserve ${price.name} from ${seller.name} for GH₵2`);
                          }}
                        />
                      );
                    })
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <div className="text-lg mb-2">🔄 Loading latest prices...</div>
                      <div className="text-sm">Or no prices available yet</div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Viral Referral System - Uber-style */}
          <Card className="border-purple-200 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-purple-800 dark:text-purple-300">🎁 Refer & Earn</h3>
                  <p className="text-sm text-purple-600 dark:text-purple-400">
                    Get GH₵10 when friends join through you
                  </p>
                </div>
                <Button 
                  size="sm" 
                  className="bg-purple-500 hover:bg-purple-600 text-white"
                  onClick={() => {
                    // Copy referral link logic
                    const referralLink = `https://empawa.com/join?ref=${user?.id || 'guest'}`;
                    navigator.clipboard.writeText(referralLink);
                    // Show toast notification
                  }}
                >
                  Share Link
                </Button>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <div className="flex -space-x-1">
                  <div className="w-5 h-5 bg-yellow-400 rounded-full border-2 border-white dark:border-gray-800 flex items-center justify-center">
                    <span className="text-xs">👤</span>
                  </div>
                  <div className="w-5 h-5 bg-green-400 rounded-full border-2 border-white dark:border-gray-800 flex items-center justify-center">
                    <span className="text-xs">👤</span>
                  </div>
                </div>
                <span className="text-purple-600 dark:text-purple-400 font-medium">
                  2 friends joined this week • Earn up to GH₵100/month
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Bloomberg-Level Fatima Intelligence for ungated users */}
          {!user && (
            <Card className="border-blue-200 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                    F
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-blue-800 dark:text-blue-300 mb-1">
                      🤖 Fatima's Market Intelligence: "Akwaaba!"
                    </h3>
                    <p className="text-sm text-blue-700 dark:text-blue-400 mb-3">
                      {fatimaInsights?.mainInsight || 
                        (selectedCity === "Accra" 
                          ? "Rice prices are 15% lower in Tema today. Gari is trending down this week - good time to buy in bulk!"
                          : "Tomato prices usually drop 20% on Friday afternoons. Join for price alerts to never miss deals like this!"
                        )
                      }
                    </p>
                    
                    {/* Real-time Smart Insights */}
                    <div className="space-y-2 mb-3">
                      <div className="bg-white/50 rounded-lg p-3">
                        <div className="text-xs text-blue-600 dark:text-blue-400 font-medium mb-1">
                          💡 {fatimaInsights?.insightType || 'Smart Buying Insight'}:
                        </div>
                        <div className="text-sm text-blue-800 dark:text-blue-300">
                          "{fatimaInsights?.smartRecommendation || 
                            'With price alerts, you could save ₵47 this week on groceries by timing your purchases right.'}"
                        </div>
                      </div>
                      
                      {/* Cross-border Intelligence - Bloomberg Terminal style */}
                      <div className="bg-purple-50/70 dark:bg-purple-900/30 rounded-lg p-3 border border-purple-200 dark:border-purple-700">
                        <div className="text-xs text-purple-600 dark:text-purple-400 font-medium mb-1">
                          🌍 Cross-Border Intelligence:
                        </div>
                        <div className="text-sm text-purple-800 dark:text-purple-300">
                          {fatimaInsights?.crossBorderInsight || 
                            "Togo border markets: Maize ₵5.20 (-12% vs Accra) • Burkina Faso: Millet ₵4.80 (trending up +8%)"}
                        </div>
                      </div>
                      
                      {/* Regional Price Intelligence */}
                      <div className="bg-green-50/70 dark:bg-green-900/30 rounded-lg p-3 border border-green-200 dark:border-green-700">
                        <div className="text-xs text-green-600 dark:text-green-400 font-medium mb-1">
                          📊 Regional Analysis:
                        </div>
                        <div className="text-sm text-green-800 dark:text-green-300">
                          {fatimaInsights?.regionalAnalysis || 
                            `Kumasi: 8% cheaper than ${selectedCity} today • Tamale: Best plantain deals this week • Cape Coast: Fish prices dropping`}
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <Link href="/login">
                        <Button className="w-full bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white font-semibold">
                          Save ₵150+ Monthly with Smart Alerts - Join Free
                        </Button>
                      </Link>
                      <div className="text-center">
                        <p className="text-xs text-blue-700 dark:text-blue-400 mb-2">
                          Want to earn while helping others save? 
                        </p>
                        <Link href="/partnership">
                          <Button variant="outline" size="sm" className="text-xs border-blue-200 text-blue-600 hover:bg-blue-50">
                            Become an Ambassador →
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Role-Aware CTAs for authenticated users */}
          {user && (
            <Card className="border-green-200 bg-green-50 dark:bg-green-900/20">
              <CardContent className="p-4 text-center">
                {(!user.role || user.role === 'buyer') && (
                  <>
                    <Bell className="w-8 h-8 mx-auto mb-2 text-green-600" />
                    <h3 className="font-semibold mb-1">Never Miss a Deal</h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      Get notified when prices drop on items you track
                    </p>
                    <Link href="/me/alerts">
                      <Button className="w-full bg-green-500 hover:bg-green-600 py-3 font-semibold">
                        🔔 Create Price Alert
                      </Button>
                    </Link>
                  </>
                )}
                
                {user.role === 'seller' && (
                  <>
                    <Store className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                    <h3 className="font-semibold mb-1">List Your Products Here</h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      Join the marketplace where buyers are already searching
                    </p>
                    <Link href="/seller/add-product">
                      <Button className="w-full bg-blue-500 hover:bg-blue-600 py-3 font-semibold">
                        📦 Add Your Products
                      </Button>
                    </Link>
                  </>
                )}
                
                {user.role === 'ambassador' && (
                  <>
                    <Users className="w-8 h-8 mx-auto mb-2 text-purple-600" />
                    <h3 className="font-semibold mb-1">Build Your Territory</h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      Recruit sellers and earn commissions in your region
                    </p>
                    <div className="flex gap-2">
                      <Link href="/ambassador-panel" className="flex-1">
                        <Button className="w-full bg-purple-500 hover:bg-purple-600 py-3 font-semibold">
                          👥 Territory
                        </Button>
                      </Link>
                      <Link href="/partnership" className="flex-1">
                        <Button variant="outline" className="w-full py-3 font-semibold">
                          📊 Programs
                        </Button>
                      </Link>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Set Alert Modal */}
      <SetAlertModal
        isOpen={showSetAlertModal}
        onClose={() => setShowSetAlertModal(false)}
        productName={searchQuery || "Product"}
        currentPrice={0}
        selectedLocation={selectedCity}
      />
    </div>
  );
}