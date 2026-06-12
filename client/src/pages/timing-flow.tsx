import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { 
  TrendingUp, 
  TrendingDown, 
  Minus,
  ArrowLeft,
  Bell,
  Plus,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Clock
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';

interface PriceTrend {
  product: string;
  currentPrice: number;
  trend: 'rising' | 'falling' | 'stable';
  trendPercentage: number;
  prediction: string;
  recommendation: string;
  nextUpdate: string;
  confidence: number;
  historicalData: Array<{ date: string; price: number }>;
}

export default function TimingFlow() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [searchProduct, setSearchProduct] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<PriceTrend | null>(null);

  // Sample product trends
  const productTrends: PriceTrend[] = [
    {
      product: 'Rice (1kg)',
      currentPrice: 8.50,
      trend: 'rising',
      trendPercentage: 12,
      prediction: 'Rising - prices will hit ₵9.20 by Friday',
      recommendation: 'Buy now to save ₵0.70',
      nextUpdate: '2 days',
      confidence: 85,
      historicalData: [
        { date: 'Mon', price: 7.80 },
        { date: 'Tue', price: 8.10 },
        { date: 'Wed', price: 8.50 },
        { date: 'Thu', price: 8.90 },
        { date: 'Fri', price: 9.20 }
      ]
    },
    {
      product: 'Plantain (bunch)',
      currentPrice: 15.00,
      trend: 'falling',
      trendPercentage: -18,
      prediction: 'Falling - will drop to ₵12.50 in 3 days',
      recommendation: 'Wait 3 days to save ₵2.50',
      nextUpdate: '3 days',
      confidence: 92,
      historicalData: [
        { date: 'Mon', price: 17.00 },
        { date: 'Tue', price: 16.20 },
        { date: 'Wed', price: 15.00 },
        { date: 'Thu', price: 13.80 },
        { date: 'Fri', price: 12.50 }
      ]
    },
    {
      product: 'Gari (2kg)',
      currentPrice: 10.00,
      trend: 'stable',
      trendPercentage: 2,
      prediction: 'Stable - no significant change expected',
      recommendation: 'Buy when convenient',
      nextUpdate: '1 week',
      confidence: 78,
      historicalData: [
        { date: 'Mon', price: 9.80 },
        { date: 'Tue', price: 10.10 },
        { date: 'Wed', price: 10.00 },
        { date: 'Thu', price: 9.90 },
        { date: 'Fri', price: 10.20 }
      ]
    }
  ];

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'rising':
        return <TrendingUp className="w-6 h-6 text-red-500" />;
      case 'falling':
        return <TrendingDown className="w-6 h-6 text-green-500" />;
      case 'stable':
        return <Minus className="w-6 h-6 text-yellow-500" />;
      default:
        return <Minus className="w-6 h-6 text-gray-500" />;
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'rising':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'falling':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'stable':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const searchForProduct = () => {
    const product = productTrends.find(p => 
      p.product.toLowerCase().includes(searchProduct.toLowerCase())
    );
    
    if (product) {
      setSelectedProduct(product);
    } else {
      toast({
        title: "Product not found",
        description: "Try searching for Rice, Plantain, or Gari"
      });
    }
  };

  const setAlert = () => {
    if (selectedProduct) {
      toast({
        title: "🔔 Price alert set",
        description: `We'll notify you when ${selectedProduct.product} hits the optimal price`
      });
    }
  };

  const addToShoppingList = () => {
    if (selectedProduct) {
      toast({
        title: "📝 Added to shopping list",
        description: `${selectedProduct.product} added with timing note`
      });
    }
  };

  const selectProductFromList = (product: PriceTrend) => {
    setSelectedProduct(product);
    setSearchProduct('');
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-md mx-auto">
        
        {/* Header with Psychological Triggers */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-4 relative overflow-hidden">
          <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-bold animate-pulse">
            {Math.floor(Math.random() * 12) + 8} deals ending soon!
          </div>
          <div className="flex items-center gap-3">
            <div className="text-3xl animate-bounce" style={{animationDuration: '3s'}}>🏪</div>
            <div>
              <h1 className="text-xl font-bold">
                {selectedProduct ? 'Price Timing' : 'Live Market Intelligence'}
              </h1>
              <p className="text-indigo-100 text-sm">
                {selectedProduct ? selectedProduct.product : 'Best times & places to shop - Updated 3 mins ago'}
              </p>
            </div>
          </div>
          
          {/* Almost complete streak bar */}
          <div className="mt-3 bg-indigo-700 rounded-full h-2 overflow-hidden">
            <div className="bg-gradient-to-r from-yellow-400 to-orange-400 h-full rounded-full transition-all duration-1000 animate-pulse" style={{width: '87%'}}></div>
          </div>
          <p className="text-xs text-indigo-200 mt-1 flex items-center gap-1">
            ✨ 87% to Market Expert status - Check 4 more markets! ✨
          </p>
        </div>

        {/* LIVE MARKET TIMING INTELLIGENCE - Moved from HOME tab */}
        <Card className="-mx-4 md:mx-0 my-4 border-2 border-indigo-100 shadow-lg rounded-none bg-gradient-to-r from-indigo-50 to-purple-50">
          <CardContent className="p-4 md:p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="text-2xl animate-spin" style={{animationDuration: '8s'}}>⏰</div>
                <h3 className="text-xl font-bold text-indigo-800">Best Market Hours</h3>
                <Badge className="bg-indigo-500 text-white animate-pulse">LIVE</Badge>
              </div>
              <div className="bg-red-500 text-white px-2 py-1 rounded-full text-xs font-bold animate-bounce">
                +{Math.floor(Math.random() * 15) + 10} coins
              </div>
            </div>
            
            <div className="space-y-3">
              {/* Kejetia Market Timing */}
              <Card 
                className="border border-indigo-200 bg-white/80 cursor-pointer hover:bg-indigo-50 transition-colors"
                onClick={() => {
                  toast({
                    title: "⏰ Market Reminder Set!",
                    description: "We'll notify you at 8:00 AM for best Kejetia Market hours"
                  });
                }}
                data-testid="kejetia-timing"
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="text-2xl">🏪</div>
                      <div>
                        <h4 className="font-bold text-gray-800">Kejetia Market</h4>
                        <p className="text-sm text-gray-600">Least crowded • Best prices</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-green-600">8:00 - 10:00 AM</div>
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-green-500"></div>
                        <span className="text-sm font-bold text-green-700">93</span>
                        <span className="text-xs text-gray-500">Optimal Score</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Avoid Rush Hours */}
              <Card 
                className="border border-red-200 bg-white/80 cursor-pointer hover:bg-red-50 transition-colors"
                onClick={() => {
                  toast({
                    title: "⚠️ Crowd Alert Set!",
                    description: "We'll remind you to avoid 12-3 PM rush hours"
                  });
                }}
                data-testid="avoid-crowds"
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="text-2xl">⚠️</div>
                      <div>
                        <h4 className="font-bold text-gray-800">Avoid Crowd Times</h4>
                        <p className="text-sm text-gray-600">All markets • Higher prices</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-red-600">12:00 - 3:00 PM</div>
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-red-500"></div>
                        <span className="text-sm font-bold text-red-700">67</span>
                        <span className="text-xs text-gray-500">Avoid Score</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <Button 
              className="w-full mt-4 bg-indigo-500 hover:bg-indigo-600 text-white" 
              data-testid="set-market-reminder"
              onClick={() => {
                toast({
                  title: "⏰ Reminder Set!",
                  description: "We'll notify you at 7:30 AM for best market hours across Accra"
                });
              }}
            >
              <Clock className="w-4 h-4 mr-2" />
              Set Market Timing Reminders
            </Button>
          </CardContent>
        </Card>

        {/* LIVE MARKET DEALS - Market Intelligence */}
        <Card className="-mx-4 md:mx-0 my-4 border-2 border-green-100 shadow-lg rounded-none bg-gradient-to-r from-green-50 to-emerald-50">
          <CardContent className="p-4 md:p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="text-2xl">💰</div>
              <h3 className="text-xl font-bold text-green-800">Live Market Deals</h3>
              <Badge className="bg-green-500 text-white">UPDATED</Badge>
            </div>
            
            <div className="space-y-3">
              {/* Makola Market */}
              <Card 
                className="border border-green-200 bg-white/80 cursor-pointer hover:bg-green-50 transition-colors relative overflow-hidden hover:shadow-lg transform hover:scale-105 transition-all duration-200"
                onClick={() => {
                  toast({
                    title: "🎉 Makola Market Selected!",
                    description: "+25 coins earned! Streak continues! 🔥 Opening directions...",
                    duration: 4000
                  });
                }}
                data-testid="makola-deals"
              >
                <div className="absolute top-2 right-2 bg-yellow-400 text-green-800 px-2 py-1 rounded-full text-xs font-bold animate-bounce">
                  HOT DEALS
                </div>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="text-2xl">🏪</div>
                      <div>
                        <h4 className="font-bold text-gray-800">Makola Market</h4>
                        <p className="text-sm text-gray-600">Rice ₵6.40 • Gari ₵4.20 • Yam ₵8.90</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-green-600 flex items-center gap-1">
                        15 deals
                        <span className="animate-ping w-2 h-2 bg-green-500 rounded-full"></span>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                        <span className="text-xs text-gray-500">12 min away</span>
                      </div>
                      <div className="text-xs text-red-600 font-semibold mt-1 animate-pulse">
                        6 people heading there now!
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Kejetia Market */}
              <Card 
                className="border border-green-200 bg-white/80 cursor-pointer hover:bg-green-50 transition-colors"
                onClick={() => {
                  toast({
                    title: "🗺️ Kejetia Market Selected!",
                    description: "Opening directions & best deals for Kejetia Market"
                  });
                }}
                data-testid="kejetia-deals"
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="text-2xl">🏪</div>
                      <div>
                        <h4 className="font-bold text-gray-800">Kejetia Market</h4>
                        <p className="text-sm text-gray-600">Plantain ₵3.85 • Tomato ₵5.20 • Onion ₵4.60</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-green-600">8 deals</div>
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                        <span className="text-xs text-gray-500">25 min away</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>

        {/* SMART ROUTE OPTIMIZATION */}
        <Card className="-mx-4 md:mx-0 my-4 border-2 border-blue-100 shadow-lg rounded-none bg-gradient-to-r from-blue-50 to-sky-50">
          <CardContent className="p-4 md:p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="text-2xl">🗺️</div>
              <h3 className="text-xl font-bold text-blue-800">Smart Route Today</h3>
              <Badge className="bg-blue-500 text-white">OPTIMIZED</Badge>
            </div>
            
            <Card className="border border-blue-200 bg-white/80">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="font-bold text-gray-800">Makola → Kaneshie → Home</h4>
                    <p className="text-sm text-gray-600">Best prices • Least travel</p>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-blue-600">₵8.50 saved</div>
                    <div className="text-xs text-gray-500">vs other routes</div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500"></div>
                    <span className="text-green-600">35 min total</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                    <span className="text-blue-600">₵4.00 transport</span>
                  </div>
                </div>
                
                <Button 
                  className="w-full mt-3 bg-blue-500 hover:bg-blue-600 text-white" 
                  onClick={() => {
                    toast({
                      title: "🚗 Route Started!",
                      description: "Navigate to Makola Market first - best deals await!"
                    });
                  }}
                  data-testid="start-route"
                >
                  Start Shopping Trip
                </Button>
              </CardContent>
            </Card>
          </CardContent>
        </Card>

        {!selectedProduct ? (
          /* PRODUCT SEARCH VIEW */
          <div className="p-4 space-y-4">
            
            {/* Search Input */}
            <Card>
              <CardContent className="p-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="Search product (e.g., Rice)"
                    value={searchProduct}
                    onChange={(e) => setSearchProduct(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && searchForProduct()}
                    className="flex-1 h-12 text-lg"
                    data-testid="product-search"
                  />
                  <Button 
                    onClick={searchForProduct}
                    className="bg-purple-500 hover:bg-purple-600 px-6"
                    data-testid="search-button"
                  >
                    Search
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Popular Products */}
            <div>
              <h3 className="font-semibold text-gray-800 mb-3">Popular Products</h3>
              <div className="space-y-3">
                {productTrends.map((product, index) => (
                  <Card 
                    key={index}
                    className="cursor-pointer hover:shadow-md transition-shadow border-2 hover:border-purple-300"
                    onClick={() => selectProductFromList(product)}
                    data-testid={`product-${index}`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {getTrendIcon(product.trend)}
                          <div>
                            <h4 className="font-semibold">{product.product}</h4>
                            <p className="text-sm text-gray-600">₵{product.currentPrice}</p>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <Badge className={`text-xs ${getTrendColor(product.trend)}`}>
                            {product.trend === 'rising' ? '📈' : product.trend === 'falling' ? '📉' : '➡️'} 
                            {Math.abs(product.trendPercentage)}%
                          </Badge>
                          <p className="text-xs text-gray-500 mt-1">
                            {product.confidence}% confidence
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* PRODUCT TIMING DETAILS */
          <div className="p-4 space-y-6">
            
            {/* Current Price & Trend */}
            <Card className={`border-2 ${getTrendColor(selectedProduct.trend)}`}>
              <CardContent className="p-6 text-center">
                <div className="flex justify-center mb-4">
                  {getTrendIcon(selectedProduct.trend)}
                </div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">
                  ₵{selectedProduct.currentPrice}
                </h2>
                <Badge className={`text-lg px-3 py-1 ${getTrendColor(selectedProduct.trend)}`}>
                  {selectedProduct.trend === 'rising' ? '📈 Rising' : 
                   selectedProduct.trend === 'falling' ? '📉 Falling' : 
                   '➡️ Stable'} {Math.abs(selectedProduct.trendPercentage)}%
                </Badge>
              </CardContent>
            </Card>

            {/* Prediction & Recommendation */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-blue-500" />
                  Smart Recommendation
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <p className="font-semibold text-blue-800 mb-2">
                    💡 {selectedProduct.recommendation}
                  </p>
                  <p className="text-sm text-blue-600">
                    {selectedProduct.prediction}
                  </p>
                </div>
                
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>{selectedProduct.confidence}% confidence</span>
                  <span>•</span>
                  <Clock className="w-4 h-4 text-blue-500" />
                  <span>Next update in {selectedProduct.nextUpdate}</span>
                </div>
              </CardContent>
            </Card>

            {/* Price History Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm text-gray-600">5-Day Price Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {selectedProduct.historicalData.map((day, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm font-medium">{day.date}</span>
                      <div className="flex items-center gap-2">
                        <div 
                          className="h-2 bg-blue-200 rounded"
                          style={{ 
                            width: `${(day.price / Math.max(...selectedProduct.historicalData.map(d => d.price))) * 100}px`
                          }}
                        />
                        <span className="text-sm font-semibold">₵{day.price}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="space-y-3">
              {selectedProduct.trend === 'rising' && (
                <Button 
                  className="w-full h-16 text-xl bg-red-500 hover:bg-red-600 font-semibold"
                  onClick={() => setLocation('/at-market')}
                  data-testid="buy-now"
                >
                  <TrendingUp className="w-6 h-6 mr-3" />
                  Buy Now - Prices Rising!
                </Button>
              )}

              {selectedProduct.trend === 'falling' && (
                <Button 
                  className="w-full h-16 text-xl bg-green-500 hover:bg-green-600 font-semibold"
                  onClick={setAlert}
                  data-testid="set-alert"
                >
                  <TrendingDown className="w-6 h-6 mr-3" />
                  Wait & Save - Set Alert
                </Button>
              )}

              {selectedProduct.trend === 'stable' && (
                <Button 
                  className="w-full h-16 text-xl bg-yellow-500 hover:bg-yellow-600 font-semibold"
                  onClick={addToShoppingList}
                  data-testid="add-to-list"
                >
                  <Minus className="w-6 h-6 mr-3" />
                  Add to Shopping List
                </Button>
              )}

              <div className="grid grid-cols-2 gap-3">
                <Button 
                  variant="outline" 
                  className="h-12 border-2"
                  onClick={setAlert}
                  data-testid="set-price-alert"
                >
                  <Bell className="w-4 h-4 mr-2" />
                  Set Alert
                </Button>
                
                <Button 
                  variant="outline" 
                  className="h-12 border-2"
                  onClick={addToShoppingList}
                  data-testid="add-to-shopping-list"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add to List
                </Button>
              </div>
            </div>

            {/* Timing Tip */}
            <Card className="bg-purple-50 border-purple-200">
              <CardContent className="p-4 text-center">
                <AlertTriangle className="w-5 h-5 mx-auto text-purple-500 mb-2" />
                <p className="text-sm font-medium text-purple-800">
                  💡 Smart Tip: Monitor trends weekly to maximize savings
                </p>
                <p className="text-xs text-purple-600">
                  Users save an average of ₵15/month using timing insights
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}