import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useLocation } from 'wouter';
import { 
  Zap, 
  Camera, 
  Mic,
  CheckCircle,
  AlertTriangle,
  XCircle,
  ChevronRight,
  Plus,
  Target,
  Flame,
  Star,
  MapPin,
  Clock,
  Users,
  TrendingUp,
  TrendingDown
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

export default function InstantBuyerHome() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [productInput, setProductInput] = useState('');
  const [priceInput, setPriceInput] = useState('');
  const [priceResult, setPriceResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // Fetch real price data
  const { data: marketData } = useQuery({
    queryKey: ['/api/fatima/market-insights'],
    staleTime: 30000 // 30 seconds cache
  });
  
  const { data: popularDeals } = useQuery({
    queryKey: ['/api/fatima/smart-recommendations'],
    staleTime: 60000 // 1 minute cache
  });

  // DYNAMIC DAILY HIGHLIGHT from real data
  const dailyHighlight = marketData?.todaysHotDeal || {
    product: "Rice (1kg)",
    savings: 8.50,
    location: "Kejetia Market",
    originalPrice: 16.00,
    newPrice: 7.50,
    timeLeft: "2 hours",
    freshnessScore: 92,
    marketReputation: 88,
    priceFairness: 95,
    category: "staples" as const,
    vendor: "Mama Ama's Stall",
    isGreatDeal: true
  };

  // INSTANT PRICE VALIDATION (10 seconds)
  const validatePrice = async () => {
    if (!productInput || !priceInput) return;
    
    setLoading(true);
    
    // Simulate <3 second response
    await new Promise(resolve => setTimeout(resolve, 1200));
    
    const price = parseFloat(priceInput);
    const avgPrice = 8.00; // Mock market average
    const difference = ((price - avgPrice) / avgPrice) * 100;
    
    let result;
    if (difference > 15) {
      result = {
        status: 'high',
        icon: <XCircle className="w-8 h-8 text-red-500" />,
        message: 'Too high! Better options nearby',
        action: 'Find cheaper options',
        color: 'bg-red-50 border-red-200',
        textColor: 'text-red-800',
        savings: price - avgPrice
      };
    } else if (difference > 5) {
      result = {
        status: 'fair',
        icon: <AlertTriangle className="w-8 h-8 text-yellow-500" />,
        message: 'Fair price, could negotiate',
        action: 'Try negotiating',
        color: 'bg-yellow-50 border-yellow-200',
        textColor: 'text-yellow-800',
        savings: price - avgPrice
      };
    } else {
      result = {
        status: 'good',
        icon: <CheckCircle className="w-8 h-8 text-green-500" />,
        message: 'Great price! Buy now',
        action: 'Perfect deal',
        color: 'bg-green-50 border-green-200',
        textColor: 'text-green-800',
        savings: 0
      };
    }
    
    setPriceResult(result);
    setLoading(false);
    
    // Track savings and provide feedback
    if (result.status === 'good') {
      toast({
        title: "🎉 Smart choice!",
        description: "You found a great deal!"
      });
    }
  };

  const claimDailyDeal = () => {
    toast({
      title: "🎯 Deal claimed!",
      description: `Navigate to ${dailyHighlight.location} for your rice deal`
    });
  };

  const setReminder = () => {
    toast({
      title: "⏰ Reminder set",
      description: "We'll notify you in 30 minutes"
    });
  };

  // Ghana-specific quality scoring helpers
  const getQualityScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 75) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getQualityBadgeColor = (score: number) => {
    if (score >= 90) return 'bg-green-100 text-green-700 border-green-200';
    if (score >= 75) return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    return 'bg-red-100 text-red-700 border-red-200';
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'staples': return '🌾';
      case 'vegetables': return '🥬';
      case 'proteins': return '🍖';
      case 'spices': return '🌶️';
      default: return '🛍️';
    }
  };

  return (
    <div className="min-h-screen bg-white pb-24">
      {/* Mobile-first container - full width on mobile, constrained on desktop */}
      <div className="w-full max-w-md mx-auto relative"
           style={{ 
             paddingTop: 'env(safe-area-inset-top, 0px)'
           }}>
        
        {/* Enhanced DAILY HABIT FLOW - Premium design with quality indicators (15 seconds) */}
        <Link href="/discovery">
          <Card className="mx-0 my-4 border-0 shadow-xl cursor-pointer hover:shadow-2xl transition-all rounded-none overflow-hidden">
            <CardContent className="p-0">
              {/* Enhanced Product Display Section */}
              <div className="relative bg-gradient-to-br from-green-500 to-emerald-600 text-white">
                {/* Product Image Area */}
                <div className="flex items-center justify-between p-6 pb-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center">
                      <div className="text-3xl">{getCategoryIcon(dailyHighlight.category)}</div>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Flame className="w-5 h-5 text-orange-300" />
                        <span className="text-sm font-medium opacity-90">Today's Hot Deal</span>
                      </div>
                      <h2 className="text-xl font-bold">
                        {dailyHighlight.product}
                      </h2>
                      <p className="text-sm text-green-100">{dailyHighlight.vendor}</p>
                    </div>
                  </div>
                  
                  {/* Badges */}
                  <div className="text-right">
                    {dailyHighlight.isGreatDeal && (
                      <Badge className="bg-yellow-400 text-black font-bold border-0 shadow-md mb-2">
                        🔥 GREAT DEAL
                      </Badge>
                    )}
                    <div className="text-right">
                      <div className="text-2xl font-bold text-white">₵{dailyHighlight.newPrice}</div>
                      <div className="text-sm text-green-200 line-through">₵{dailyHighlight.originalPrice}</div>
                    </div>
                  </div>
                </div>

                {/* Quality Scores Section */}
                <div className="px-6 pb-4">
                  <div className="bg-white/10 rounded-xl p-3 backdrop-blur-sm">
                    <div className="grid grid-cols-3 md:grid-cols-3 lg:grid-cols-3 gap-3 md:gap-4 text-center">
                      <div>
                        <div className="text-lg font-bold text-white">{dailyHighlight.freshnessScore}</div>
                        <div className="text-xs text-green-100">Freshness</div>
                      </div>
                      <div>
                        <div className="text-lg font-bold text-white">{dailyHighlight.marketReputation}</div>
                        <div className="text-xs text-green-100">Reputation</div>
                      </div>
                      <div>
                        <div className="text-lg font-bold text-white">{dailyHighlight.priceFairness}</div>
                        <div className="text-xs text-green-100">Fair Price</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Savings Banner */}
                <div className="bg-yellow-400 text-black px-6 py-3">
                  <div className="flex items-center justify-between">
                    <div className="font-bold text-lg">
                      💰 Save ₵{dailyHighlight.savings} Today!
                    </div>
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <MapPin className="w-4 h-4" />
                      {dailyHighlight.location}
                      <Badge className="bg-black/20 text-black border-0 ml-2">
                        {dailyHighlight.timeLeft} left
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Section */}
              <div className="p-6 bg-white">
                {/* SINGLE TAP ACTIONS - Mobile optimized touch targets */}
                <div className="flex gap-3 mb-4">
                  <Button 
                    className="flex-1 bg-green-600 text-white hover:bg-green-700 font-semibold h-14 text-lg"
                    onClick={claimDailyDeal}
                    data-testid="claim-deal"
                  >
                    <Target className="w-5 h-5 mr-2" />
                    Claim Deal
                  </Button>
                  <Button 
                    variant="outline" 
                    className="border-green-200 text-green-600 hover:bg-green-50 h-14 px-4"
                    onClick={setReminder}
                    data-testid="set-reminder"
                  >
                    <Clock className="w-5 h-5 mr-2" />
                    Remind
                  </Button>
                  <Button 
                    variant="ghost" 
                    className="text-gray-500 hover:bg-gray-100 px-4 h-14"
                    data-testid="skip-today"
                  >
                    Skip
                  </Button>
                </div>
                
                <div className="text-xs text-gray-500 text-center">
                  Tap to explore all hot deals nearby →
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>

        {/* VISUAL CATEGORY SELECTION - Ghana Food Categories */}
        <Card className="-mx-4 md:mx-0 my-4 border-2 border-gray-100 shadow-lg rounded-none">
          <CardContent className="p-4 md:p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="text-2xl">🛍️</div>
              <h3 className="text-xl font-bold">Shop by Category</h3>
            </div>
            
            <div className="grid grid-cols-2 gap-3 mb-6">
              {/* Staples Category */}
              <Link href="/discovery">
                <Card className="border-2 border-blue-100 hover:border-blue-300 cursor-pointer transition-all bg-blue-50 hover:bg-blue-100">
                  <CardContent className="p-4 text-center">
                    <div className="text-4xl mb-2">🌾</div>
                    <h4 className="font-bold text-gray-800">Staples</h4>
                    <p className="text-xs text-gray-600 mt-1">Rice, Gari, Yam, Cassava</p>
                    <div className="flex justify-between items-center mt-2">
                      <Badge className="bg-blue-500 text-white text-xs">
                        12 deals today
                      </Badge>
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-green-500"></div>
                        <span className="text-sm font-bold text-green-700">94</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>

              {/* Vegetables Category */}
              <Link href="/discovery">
                <Card className="border-2 border-green-100 hover:border-green-300 cursor-pointer transition-all bg-green-50 hover:bg-green-100">
                  <CardContent className="p-4 text-center">
                    <div className="text-4xl mb-2">🥬</div>
                    <h4 className="font-bold text-gray-800">Vegetables</h4>
                    <p className="text-xs text-gray-600 mt-1">Tomato, Onion, Plantain</p>
                    <div className="flex justify-between items-center mt-2">
                      <Badge className="bg-green-500 text-white text-xs">
                        8 deals today
                      </Badge>
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-green-500"></div>
                        <span className="text-sm font-bold text-green-700">92</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>

              {/* Proteins Category */}
              <Link href="/discovery">
                <Card className="border-2 border-red-100 hover:border-red-300 cursor-pointer transition-all bg-red-50 hover:bg-red-100">
                  <CardContent className="p-4 text-center">
                    <div className="text-4xl mb-2">🍖</div>
                    <h4 className="font-bold text-gray-800">Proteins</h4>
                    <p className="text-xs text-gray-600 mt-1">Fish, Chicken, Beef</p>
                    <div className="flex justify-between items-center mt-2">
                      <Badge className="bg-red-500 text-white text-xs">
                        5 deals today
                      </Badge>
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                        <span className="text-sm font-bold text-yellow-700">88</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>

              {/* Spices Category */}
              <Link href="/discovery">
                <Card className="border-2 border-orange-100 hover:border-orange-300 cursor-pointer transition-all bg-orange-50 hover:bg-orange-100">
                  <CardContent className="p-4 text-center">
                    <div className="text-4xl mb-2">🌶️</div>
                    <h4 className="font-bold text-gray-800">Spices</h4>
                    <p className="text-xs text-gray-600 mt-1">Pepper, Ginger, Garlic</p>
                    <div className="flex justify-between items-center mt-2">
                      <Badge className="bg-orange-500 text-white text-xs">
                        4 deals today
                      </Badge>
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-green-500"></div>
                        <span className="text-sm font-bold text-green-700">90</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* SEASONAL PRODUCE HIGHLIGHTS */}
        <Card className="mx-0 my-4 border-2 border-green-100 shadow-lg rounded-none bg-gradient-to-r from-green-50 to-emerald-50">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="text-2xl">🌟</div>
              <h3 className="text-xl font-bold text-green-800">Season's Freshest Arrivals</h3>
              <Badge className="bg-green-500 text-white">NEW</Badge>
            </div>
            
            <div className="space-y-3">
              {/* Mango Season - Clickable */}
              <Card 
                className="border border-green-200 bg-white/80 cursor-pointer hover:bg-green-50 transition-colors"
                onClick={() => {
                  toast({
                    title: "🥭 Fresh Mangoes Added!",
                    description: "Added to your shopping list - ₵12.50/kg at peak ripeness"
                  });
                  setLocation('/pre-shopping');
                }}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="text-3xl">🥭</div>
                      <div>
                        <h4 className="font-bold text-gray-800">Fresh Mangoes</h4>
                        <p className="text-sm text-gray-600">Peak season - sweetest varieties</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-2 justify-end mb-1">
                        <div className="flex items-center gap-1">
                          <div className="w-2 h-2 rounded-full bg-green-500"></div>
                          <span className="text-sm font-bold text-green-700">95</span>
                        </div>
                        <span className="text-xs text-gray-500">Freshness</span>
                      </div>
                      <div className="text-lg font-bold text-green-600">₵12.50/kg</div>
                      <Badge className="bg-yellow-400 text-black text-xs">
                        🔥 SEASONAL BEST
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Plantain Season */}
              <Card 
                className="border border-green-200 bg-white/80 cursor-pointer hover:bg-green-50 transition-colors"
                onClick={() => {
                  toast({
                    title: "🍌 Ripe Plantain Added!",
                    description: "Perfect for kelewele! Added to shopping list - ₵8.00/bunch"
                  });
                  setLocation('/pre-shopping');
                }}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="text-3xl">🍌</div>
                      <div>
                        <h4 className="font-bold text-gray-800">Ripe Plantain</h4>
                        <p className="text-sm text-gray-600">Perfect for kelewele & banku</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-2 justify-end mb-1">
                        <div className="flex items-center gap-1">
                          <div className="w-2 h-2 rounded-full bg-green-500"></div>
                          <span className="text-sm font-bold text-green-700">93</span>
                        </div>
                        <span className="text-xs text-gray-500">Quality</span>
                      </div>
                      <div className="text-lg font-bold text-green-600">₵8.00/bunch</div>
                      <Badge className="bg-green-500 text-white text-xs">
                        FRESH TODAY
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>

        {/* SHARED SHOPPING LISTS - Ghana Family Culture */}
        <Card className="-mx-4 md:mx-0 my-4 border-2 border-blue-100 shadow-lg rounded-none bg-gradient-to-r from-blue-50 to-sky-50">
          <CardContent className="p-4 md:p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="text-2xl">👨‍👩‍👧‍👦</div>
                <h3 className="text-xl font-bold text-blue-800">Family Shopping Lists</h3>
              </div>
              <Badge className="bg-blue-500 text-white">3 Active</Badge>
            </div>
            
            <div className="space-y-3">
              {/* Weekly Family List */}
              <Card 
                className="border border-blue-200 bg-white/80 cursor-pointer hover:bg-blue-50 transition-colors"
                onClick={() => {
                  toast({
                    title: "📝 Weekly Family Shopping",
                    description: "Opening shared list with 12 items - ₵127.50 budget"
                  });
                  setLocation('/pre-shopping');
                }}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="text-2xl">📝</div>
                      <div>
                        <h4 className="font-bold text-gray-800">Weekly Family Shopping</h4>
                        <p className="text-sm text-gray-600">Shared with Ama, Kwame & Akosua • 12 items</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-blue-600">₵127.50</div>
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-green-500"></div>
                        <span className="text-sm font-bold text-green-700">91</span>
                        <span className="text-xs text-gray-500">Budget Score</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Sunday Soup List */}
              <Card 
                className="border border-blue-200 bg-white/80 cursor-pointer hover:bg-blue-50 transition-colors"
                onClick={() => {
                  toast({
                    title: "🍲 Sunday Soup Ingredients",
                    description: "Opening shared list with Mama - 8 items for ₵45.20"
                  });
                  setLocation('/pre-shopping');
                }}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="text-2xl">🍲</div>
                      <div>
                        <h4 className="font-bold text-gray-800">Sunday Soup Ingredients</h4>
                        <p className="text-sm text-gray-600">Shared with Mama • 8 items</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-blue-600">₵45.20</div>
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                        <span className="text-sm font-bold text-yellow-700">85</span>
                        <span className="text-xs text-gray-500">Budget Score</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <Button 
              className="w-full mt-4 bg-blue-500 hover:bg-blue-600 text-white" 
              data-testid="create-shared-list"
              onClick={() => {
                toast({
                  title: "👨‍👩‍👧‍👦 Family List Created!",
                  description: "Share with family members via WhatsApp link"
                });
              }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Create New Family List
            </Button>
          </CardContent>
        </Card>

        {/* MARKET-SPECIFIC BESTSELLERS */}
        <Card className="-mx-4 md:mx-0 my-4 border-2 border-purple-100 shadow-lg rounded-none">
          <CardContent className="p-4 md:p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="text-2xl">⭐</div>
              <h3 className="text-xl font-bold">Popular at Your Markets</h3>
            </div>
            
            <div className="space-y-4">
              {/* Kejetia Market Bestsellers */}
              <div>
                <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-blue-500" />
                  Kejetia Market - Top Picks
                </h4>
                <div className="space-y-2">
                  <Card 
                    className="border border-blue-200 bg-blue-50/50 cursor-pointer hover:bg-blue-100 transition-colors"
                    onClick={() => {
                      toast({
                        title: "🌾 Rice Deal!",
                        description: "Navigate to Kejetia Market for ₵7.50 rice - GREAT DEAL!"
                      });
                      setLocation('/discovery');
                    }}
                  >
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">🌾</span>
                          <span className="font-medium">Rice (1kg)</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1">
                            <TrendingDown className="w-4 h-4 text-green-500" />
                            <span className="text-green-600 font-bold text-sm">-₵1.20</span>
                          </div>
                          <span className="font-bold text-lg">₵7.50</span>
                          <Badge className="bg-green-500 text-white text-xs">GREAT DEAL</Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card 
                    className="border border-blue-200 bg-blue-50/50 cursor-pointer hover:bg-blue-100 transition-colors"
                    onClick={() => {
                      toast({
                        title: "🥬 Cabbage Price Alert",
                        description: "Fair price at ₵4.20 - consider negotiating or checking Makola Market"
                      });
                      setLocation('/discovery');
                    }}
                  >
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">🥬</span>
                          <span className="font-medium">Cabbage</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1">
                            <TrendingUp className="w-4 h-4 text-red-500" />
                            <span className="text-red-600 font-bold text-sm">+₵0.50</span>
                          </div>
                          <span className="font-bold text-lg">₵4.20</span>
                          <Badge className="bg-yellow-500 text-white text-xs">FAIR</Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card className="border border-blue-200 bg-blue-50/50">
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">🍖</span>
                          <span className="font-medium">Tilapia</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1">
                            <TrendingDown className="w-4 h-4 text-green-500" />
                            <span className="text-green-600 font-bold text-sm">-₵2.80</span>
                          </div>
                          <span className="font-bold text-lg">₵18.00</span>
                          <Badge className="bg-green-500 text-white text-xs">BEST PRICE</Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>

              {/* Makola Market Bestsellers */}
              <div>
                <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-green-500" />
                  Makola Market - Hot Items
                </h4>
                <div className="space-y-2">
                  <Card className="border border-green-200 bg-green-50/50">
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">🌾</span>
                          <span className="font-medium">Gari (1kg)</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1">
                            <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-b-[6px] border-b-red-500"></div>
                            <span className="text-red-600 font-bold text-sm">+₵0.80</span>
                          </div>
                          <span className="font-bold text-lg">₵8.50</span>
                          <Badge className="bg-yellow-500 text-white text-xs">RISING</Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card className="border border-green-200 bg-green-50/50">
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">🍅</span>
                          <span className="font-medium">Tomatoes</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1">
                            <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[6px] border-t-green-500"></div>
                            <span className="text-green-600 font-bold text-sm">-₵2.30</span>
                          </div>
                          <span className="font-bold text-lg">₵12.50</span>
                          <Badge className="bg-green-500 text-white text-xs">GOOD DEAL</Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card className="border border-green-200 bg-green-50/50">
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">🌶️</span>
                          <span className="font-medium">Pepper</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1">
                            <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[6px] border-t-green-500"></div>
                            <span className="text-green-600 font-bold text-sm">-₵1.50</span>
                          </div>
                          <span className="font-bold text-lg">₵9.20</span>
                          <Badge className="bg-green-500 text-white text-xs">BEST PRICE</Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>

              {/* Kaneshie Market Bestsellers */}
              <div>
                <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-orange-500" />
                  Kaneshie Market - Trending
                </h4>
                <div className="space-y-2">
                  <Card className="border border-orange-200 bg-orange-50/50">
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">🍌</span>
                          <span className="font-medium">Plantain</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1">
                            <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-b-[6px] border-b-red-500"></div>
                            <span className="text-red-600 font-bold text-sm">+₵1.50</span>
                          </div>
                          <span className="font-bold text-lg">₵15.00</span>
                          <Badge className="bg-red-500 text-white text-xs">HIGH</Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card className="border border-orange-200 bg-orange-50/50">
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">🧅</span>
                          <span className="font-medium">Onions</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1">
                            <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[6px] border-t-green-500"></div>
                            <span className="text-green-600 font-bold text-sm">-₵0.90</span>
                          </div>
                          <span className="font-bold text-lg">₵6.80</span>
                          <Badge className="bg-green-500 text-white text-xs">GREAT DEAL</Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card className="border border-orange-200 bg-orange-50/50">
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">🐟</span>
                          <span className="font-medium">Mackerel</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1">
                            <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[6px] border-t-green-500"></div>
                            <span className="text-green-600 font-bold text-sm">-₵3.20</span>
                          </div>
                          <span className="font-bold text-lg">₵22.50</span>
                          <Badge className="bg-green-500 text-white text-xs">BEST PRICE</Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* DAILY HABITS & DISCOVERY - Focus HOME on addiction loop */}
        <Card className="-mx-4 md:mx-0 my-4 border-2 border-purple-100 shadow-lg rounded-none bg-gradient-to-r from-purple-50 to-pink-50">
          <CardContent className="p-4 md:p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="text-2xl">✨</div>
              <h3 className="text-xl font-bold text-purple-800">Discover More</h3>
              <Badge className="bg-purple-500 text-white">TRENDING</Badge>
            </div>
            
            <div className="space-y-3">
              {/* Quick access to MARKETS tab */}
              <Card 
                className="border border-purple-200 bg-white/80 cursor-pointer hover:bg-purple-50 transition-colors"
                onClick={() => setLocation('/timing')}
                data-testid="discover-markets"
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="text-2xl">🏪</div>
                      <div>
                        <h4 className="font-bold text-gray-800">Market Hours & Timing</h4>
                        <p className="text-sm text-gray-600">Find best shopping times</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-purple-600">→</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Quick access to LISTS tab */}
              <Card 
                className="border border-purple-200 bg-white/80 cursor-pointer hover:bg-purple-50 transition-colors"
                onClick={() => setLocation('/pre-shopping')}
                data-testid="discover-lists"
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="text-2xl">📝</div>
                      <div>
                        <h4 className="font-bold text-gray-800">Planning & Lists</h4>
                        <p className="text-sm text-gray-600">Organize your shopping</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-purple-600">→</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Quick access to TRACK tab */}
              <Card 
                className="border border-purple-200 bg-white/80 cursor-pointer hover:bg-purple-50 transition-colors"
                onClick={() => setLocation('/progress')}
                data-testid="discover-tracking"
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="text-2xl">📊</div>
                      <div>
                        <h4 className="font-bold text-gray-800">Track Savings & Progress</h4>
                        <p className="text-sm text-gray-600">Monitor your achievements</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-purple-600">→</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>

        {/* QUICK PRICE CHECK - Simplified for daily habit */}
        <Card className="-mx-4 md:mx-0 my-4 border-2 border-blue-100 shadow-sm rounded-none">
          <CardContent className="p-4 md:p-6">
            <div className="flex items-center gap-2 mb-4">
              <Zap className="w-6 h-6 text-blue-500" />
              <h3 className="text-xl font-bold">Quick Price Check</h3>
              <Badge className="bg-blue-500 text-white">1-TAP</Badge>
            </div>
            
            <div className="grid grid-cols-2 gap-3 mb-4">
              <Input
                placeholder="Rice, Gari, etc."
                value={productInput}
                onChange={(e) => setProductInput(e.target.value)}
                className="text-lg h-12"
                data-testid="product-input"
              />
              <Input
                placeholder="₵8.50"
                value={priceInput}
                onChange={(e) => setPriceInput(e.target.value)}
                className="text-lg h-12"
                data-testid="price-input"
              />
            </div>
            
            <Button 
              className="w-full h-14 text-lg bg-blue-500 hover:bg-blue-600 font-semibold"
              onClick={validatePrice}
              disabled={!productInput || !priceInput || loading}
              data-testid="check-price"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Checking...
                </div>
              ) : (
                <>
                  <Zap className="w-5 h-5 mr-2" />
                  Check Price
                </>
              )}
            </Button>

            {priceResult && (
              <div className={`p-4 rounded-lg border-2 mt-4 ${priceResult.color}`}>
                <div className="text-center">
                  {priceResult.icon}
                  <h3 className={`text-lg font-bold mt-2 ${priceResult.textColor}`}>
                    {priceResult.message}
                  </h3>
                  <Button 
                    className="w-full mt-3 bg-green-500 hover:bg-green-600 text-white" 
                    onClick={() => {
                      setPriceResult(null);
                      setProductInput('');
                      setPriceInput('');
                      toast({
                        title: "✅ Price noted!",
                        description: "Check another price or explore more deals"
                      });
                    }}
                    data-testid="price-checked"
                  >
                    Got it!
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* QUICK ACCESS ACTIONS - Large touch targets for mobile */}
        <div className="mx-4 mb-6">
          <div className="grid grid-cols-2 gap-3">
            <Link href="/pre-shopping">
              <Button variant="outline" className="w-full h-24 flex-col gap-2 border-2 hover:border-blue-300 p-3" data-testid="quick-shop">
                <Plus className="w-6 h-6" />
                <span className="text-xs font-medium text-center leading-tight">Plan Shopping</span>
              </Button>
            </Link>
            
            <Link href="/progress">
              <Button variant="outline" className="w-full h-24 flex-col gap-2 border-2 hover:border-purple-300 p-3" data-testid="view-savings">
                <Star className="w-6 h-6" />
                <span className="text-xs font-medium text-center leading-tight">Track Progress</span>
              </Button>
            </Link>
          </div>
        </div>

        {/* ADDITIONAL BUYER FLOWS - Navigation shortcuts */}
        <div className="mx-4 mb-6">
          <h3 className="text-lg font-bold text-gray-800 mb-3">More Smart Features</h3>
          <div className="grid grid-cols-2 gap-3">
            <Link href="/timing">
              <Button variant="outline" className="w-full h-16 flex-col gap-1 border hover:border-orange-300" data-testid="timing-flow">
                <Clock className="w-6 h-6" />
                <span className="text-xs font-medium">Buy or Wait?</span>
              </Button>
            </Link>
            
            <Link href="/social">
              <Button variant="outline" className="w-full h-16 flex-col gap-1 border hover:border-pink-300" data-testid="social-flow">
                <Users className="w-6 h-6" />
                <span className="text-xs font-medium">Community</span>
              </Button>
            </Link>
          </div>
        </div>

        {/* PROGRESS MOTIVATION - Habit reinforcement */}
        <Card className="m-4 bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-700 font-medium">This month</p>
                <p className="text-2xl font-bold text-purple-800">₵127.50 saved</p>
                <p className="text-xs text-purple-600">7-day streak! 🔥</p>
              </div>
              <Link href="/progress">
                <Button size="sm" className="bg-purple-500 hover:bg-purple-600" data-testid="view-progress">
                  View Progress
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}