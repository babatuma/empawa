import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { 
  Zap, 
  Star, 
  TrendingUp, 
  Plus,
  ArrowRight,
  Calendar,
  Gift,
  Sparkles,
  Heart,
  MessageCircle,
  Search,
  MapPin,
  ChevronDown,
  User,
  ShoppingCart,
  Target,
  Bell,
  Home,
  BarChart3,
  Package,
  X
} from 'lucide-react';

export default function InstantBuyerHomeClean() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user, isLoading } = useAuth();

  // AUTHENTICATION GUARD: Redirect unauthenticated users to login
  useEffect(() => {
    if (!isLoading && !user) {
      console.log('🚨 BUYER HOMEPAGE: Unauthenticated access - redirecting to login');
      setLocation('/login');
      return;
    }
  }, [user, isLoading, setLocation]);

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🛍️</div>
          <div className="text-lg text-gray-600 dark:text-gray-400">Loading your shopping experience...</div>
        </div>
      </div>
    );
  }

  // Don't render anything if user is not authenticated (while redirect is happening)
  if (!user) {
    return null;
  }

  const [productInput, setProductInput] = useState('');
  const [priceInput, setPriceInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [priceResult, setPriceResult] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [showLuckyBonus, setShowLuckyBonus] = useState(false);
  const [bonusAmount, setBonusAmount] = useState(0);
  const [streakCount, setStreakCount] = useState(7);
  const [onlineUsers, setOnlineUsers] = useState(Math.floor(Math.random() * 50) + 20);
  const [timeLeft, setTimeLeft] = useState(Math.floor(Math.random() * 12) + 1);

  // Fetch Fatima's smart recommendations
  const { data: recommendations } = useQuery({
    queryKey: ['/api/fatima/smart-recommendations'],
  });

  // Search functionality
  const performSearch = async (query: string) => {
    if (query.length < 2) {
      setSearchResults([]);
      setShowSearchResults(false);
      return;
    }

    try {
      const response = await fetch(`/api/search/instant?q=${encodeURIComponent(query)}`);
      const results = await response.json();
      setSearchResults(results);
      setShowSearchResults(true);
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults([]);
    }
  };

  const validatePrice = async () => {
    setLoading(true);
    
    // Simulate API call with realistic delay
    await new Promise(resolve => setTimeout(resolve, 1200));
    
    const price = parseFloat(priceInput);
    const avgPrice = price * (0.85 + Math.random() * 0.3); // Random comparison price
    const difference = price - avgPrice;
    
    let result;
    if (difference > 2) {
      result = {
        status: 'high',
        message: 'Price is higher than usual',
        icon: '🔴',
        color: 'border-red-200 bg-red-50',
        textColor: 'text-red-800',
        savings: difference
      };
    } else if (difference > -1) {
      result = {
        status: 'fair',
        message: 'Fair market price',
        icon: '🟡',
        color: 'border-yellow-200 bg-yellow-50',
        textColor: 'text-yellow-800',
        savings: Math.abs(difference)
      };
    } else {
      result = {
        status: 'good',
        message: 'Great deal!',
        icon: '🟢',
        color: 'border-green-200 bg-green-50',
        textColor: 'text-green-800',
        savings: Math.abs(difference)
      };
    }
    
    setPriceResult(result);
    setLoading(false);
    
    // Variable reward system - randomly trigger bonuses
    const shouldShowBonus = Math.random() < 0.4; // 40% chance for addiction
    if (shouldShowBonus) {
      const bonus = Math.floor(Math.random() * 35) + 10; // 10-45 coins
      setBonusAmount(bonus);
      setShowLuckyBonus(true);
      setTimeout(() => setShowLuckyBonus(false), 4500);
      
      toast({
        title: "🎰 Lucky Strike!",
        description: `Bonus +${bonus} coins! You're on fire!`,
        duration: 4000
      });
    }
  };

  // Simulate real-time user activity updates for social proof
  React.useEffect(() => {
    const interval = setInterval(() => {
      setOnlineUsers(prev => {
        const change = Math.floor(Math.random() * 8) - 3; // More dramatic swings
        return Math.max(18, Math.min(85, prev + change));
      });
      setTimeLeft(prev => {
        if (prev <= 1) return Math.floor(Math.random() * 8) + 4; // Reset timer
        return prev - 1;
      });
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-white pb-20">
      {/* FOMO ALERT BANNER - Ultra High Urgency */}
      <div className="bg-gradient-to-r from-red-500 via-pink-500 to-red-600 text-white py-3 px-4 text-center relative overflow-hidden shadow-lg">
        <div className="flex items-center justify-center gap-2 text-sm font-bold animate-pulse">
          <div className="w-3 h-3 bg-yellow-400 rounded-full animate-bounce"></div>
          <span>⚡ FLASH: Rice dropping ₵2 in {timeLeft}h! • {onlineUsers} users buying now</span>
          <div className="w-3 h-3 bg-yellow-400 rounded-full animate-bounce" style={{animationDelay: '0.5s'}}></div>
        </div>
        {/* Urgent notification badge */}
        <div className="absolute top-1 right-2 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center animate-pulse">
          <span className="text-xs font-black text-red-600">!</span>
        </div>
      </div>

      {/* STREAK ANXIETY BAR - Loss Aversion */}
      <div className="bg-gradient-to-r from-orange-100 to-red-100 border-b-2 border-orange-300 py-3 px-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="text-3xl animate-pulse">🔥</div>
            <div>
              <div className="text-sm font-bold text-orange-900">{streakCount}-day streak • Don't break it!</div>
              <div className="text-xs text-orange-700 font-medium">⚠️ Check 1 price to keep your rewards multiplier</div>
            </div>
          </div>
          <div className="bg-red-500 text-white rounded-full px-3 py-1 text-xs font-bold animate-bounce">
            {timeLeft}h {Math.floor(Math.random() * 60)}m
          </div>
        </div>
      </div>

      {/* LUCKY BONUS POPUP - Celebration Moment */}
      {showLuckyBonus && (
        <div className="fixed inset-0 bg-black/20 z-50 flex items-center justify-center">
          <div className="bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 text-white p-8 rounded-3xl shadow-2xl animate-bounce transform scale-110">
            <div className="text-center">
              <div className="text-6xl mb-3 animate-spin" style={{animationDuration: '2s'}}>🎰</div>
              <div className="text-2xl font-black mb-2">LUCKY STRIKE!</div>
              <div className="text-4xl font-black text-yellow-200">+{bonusAmount} COINS!</div>
              <div className="text-sm font-bold mt-2 opacity-90">You're on a roll! 🚀</div>
            </div>
          </div>
        </div>
      )}

      {/* FIXED HEADER with Enhanced Red Dots */}
      <div className="bg-white sticky top-0 z-40 border-b-2 border-gray-100 shadow-sm">
        {/* Top Bar - Location, Profile, Cart */}
        <div className="flex items-center justify-between px-4 py-3">
          <div 
            className="flex items-center gap-2 flex-1 cursor-pointer active:scale-95" 
            data-testid="user-location"
            onClick={() => {
              toast({
                title: "📍 Location Settings",
                description: "Setting Madina Market Area as your default location..."
              });
            }}
          >
            <MapPin className="w-5 h-5 text-gray-600" />
            <div className="flex items-center gap-1">
              <span className="text-sm font-medium text-gray-800">Madina Market Area</span>
              <ChevronDown className="w-4 h-4 text-gray-600" />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="sm" 
              className="p-2 relative" 
              data-testid="user-profile"
              onClick={() => {
                toast({
                  title: "🎁 3 new rewards waiting!",
                  description: "Tap to claim your coins and bonuses!"
                });
                setLocation('/profile');
              }}
            >
              <User className="w-6 h-6 text-gray-700" />
              {/* Multiple notification indicators */}
              <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full border-2 border-white flex items-center justify-center animate-pulse">
                <span className="text-xs font-bold text-white">3</span>
              </div>
              <div className="absolute top-0 right-0 w-2 h-2 bg-yellow-400 rounded-full animate-ping"></div>
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="p-2 relative" 
              data-testid="shopping-cart"
              onClick={() => {
                toast({
                  title: "🛒 Shopping Cart",
                  description: "3 items in your cart"
                });
                setLocation('/lists');
              }}
            >
              <ShoppingCart className="w-6 h-6 text-gray-700" />
              <div className="absolute -top-1 -right-1 w-6 h-6 bg-gradient-to-r from-red-500 to-pink-500 rounded-full flex items-center justify-center animate-bounce border-2 border-white">
                <span className="text-xs font-bold text-white">3</span>
              </div>
              {/* Secondary notification dot */}
              <div className="absolute -top-2 right-1 w-3 h-3 bg-orange-400 rounded-full animate-pulse"></div>
            </Button>
          </div>
        </div>
      </div>
      
      {/* Mobile-optimized full-width layout */}
      <div className="w-full relative">
        
        {/* HERO FEATURE: QUICK PRICE CHECK - Your Competitive Advantage */}
        <Card className="-mx-4 my-4 border-2 border-blue-100 shadow-lg rounded-none bg-gradient-to-br from-blue-50 to-indigo-50">
          <CardContent className="!p-0 !m-0" style={{padding: '0 !important'}}>
            <div className="px-6 py-6">
              {/* Hero Header with Scarcity & Progress */}
              <div className="text-center mb-6 relative">
                <div className="absolute top-0 right-0 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold animate-pulse z-10">
                  Only {Math.floor(Math.random() * 7) + 3} checks left!
                </div>
                <div className="text-6xl mb-3 animate-bounce" style={{animationDuration: '2s'}}>⚡</div>
                <h1 className="text-2xl font-bold text-blue-900 mb-2">3-Second Price Check</h1>
                <p className="text-blue-700 font-medium">Ghana's fastest price validation - Get instant market intelligence</p>
                
                {/* Almost complete progress bar - Completion urge */}
                <div className="mt-4 bg-blue-100 rounded-full h-3 overflow-hidden shadow-inner">
                  <div className="bg-gradient-to-r from-blue-500 to-purple-500 h-full rounded-full transition-all duration-1000 shadow-sm" style={{width: '91%'}}></div>
                </div>
                <p className="text-xs text-blue-600 mt-2 font-semibold flex items-center justify-center gap-1">
                  <Sparkles className="w-3 h-3" /> 91% to Premium status - 2 more checks needed! <Sparkles className="w-3 h-3" />
                </p>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-6">
                <Input
                  placeholder="Rice, Gari..."
                  value={productInput}
                  onChange={(e) => setProductInput(e.target.value)}
                  className="text-lg h-14 border-2 border-blue-200 rounded-lg bg-white"
                  data-testid="product-input"
                />
                <Input
                  placeholder="₵8.50"
                  value={priceInput}
                  onChange={(e) => setPriceInput(e.target.value)}
                  className="text-lg h-14 border-2 border-blue-200 rounded-lg bg-white"
                  data-testid="price-input"
                />
              </div>
              
              <Button 
                className="w-full h-16 text-xl bg-gradient-to-r from-blue-600 via-purple-600 to-blue-700 hover:from-blue-700 hover:to-purple-700 font-bold rounded-xl active:scale-95 shadow-xl hover:shadow-2xl transform hover:-translate-y-1 transition-all duration-300"
                onClick={validatePrice}
                disabled={!productInput || !priceInput || loading}
                data-testid="check-price"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
                    <span className="animate-pulse">Finding best deals...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-3">
                    <Zap className="w-6 h-6 animate-pulse" />
                    <span>Check Price Now</span>
                    <div className="bg-yellow-400 text-blue-800 px-2 py-1 rounded-full text-sm font-black animate-bounce">
                      +{Math.floor(Math.random() * 20) + 5}
                    </div>
                  </div>
                )}
              </Button>

              {priceResult && (
                <div className={`p-4 rounded-lg border-2 mt-4 ${priceResult.color}`}>
                  <div className="text-center">
                    <div className="text-5xl mb-3 animate-bounce">{priceResult.icon}</div>
                    <h3 className={`text-xl font-bold ${priceResult.textColor} mb-2`}>
                      {priceResult.message}
                    </h3>
                    <p className={`text-base ${priceResult.textColor} font-semibold mb-3`}>
                      {priceResult.status === 'high' 
                        ? `😱 You could save ₵${priceResult.savings.toFixed(2)} elsewhere!` 
                        : priceResult.status === 'good'
                        ? `🎉 You're saving ₵${priceResult.savings.toFixed(2)}! Smart choice!`
                        : `📈 Fair market price - not bad!`
                      }
                    </p>
                    {/* CONTEXTUAL PURCHASE LOGGING - Core Revenue Driver */}
                    <div className="mt-4 space-y-3">
                      <div className="bg-white/80 rounded-lg p-3 border-2 border-dashed border-green-300">
                        <div className="text-center">
                          <span className="text-lg">🛒</span>
                          <p className="text-sm font-medium text-green-700 mb-2">Did you buy this?</p>
                          <Button 
                            className="w-full bg-green-500 hover:bg-green-600 text-white font-semibold" 
                            onClick={() => {
                              setLocation('/progress');
                              toast({
                                title: "📝 Log your purchase",
                                description: "Track savings and earn rewards!"
                              });
                            }}
                            data-testid="quick-log-purchase"
                          >
                            📝 Log Purchase & Earn Rewards
                          </Button>
                        </div>
                      </div>
                      
                      <Button 
                        variant="outline"
                        className="w-full border-2 border-blue-300 text-blue-600 hover:bg-blue-50" 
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
                        Just Checking - Continue
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* POST-PRICE-CHECK VALUE - What you gained */}
        {priceResult && (
          <Card className="mx-4 my-4 border border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl">
            <CardContent className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-lg">✓</span>
                </div>
                <h3 className="text-lg font-bold text-blue-900">Smart check complete!</h3>
              </div>
              <div className="bg-white/70 rounded-lg p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-blue-700">Today's insights earned:</span>
                  <span className="text-lg font-bold text-blue-900">+5 coins</span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* RELATED OPPORTUNITIES - Based on your price check */}
        {(productInput || priceResult) && (
          <Card className="mx-4 my-4 border border-amber-200 bg-gradient-to-r from-amber-50 to-yellow-50 rounded-xl">
            <CardContent className="p-4">
              <div className="flex items-center gap-3 mb-4">
                <Target className="w-5 h-5 text-amber-600" />
                <h3 className="text-lg font-bold text-amber-900">Similar deals nearby</h3>
              </div>
              
              <div className="space-y-3">
                <div className="bg-white rounded-lg p-3 border border-amber-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">🌾</span>
                      <div>
                        <h4 className="font-semibold text-gray-800">Premium Rice</h4>
                        <p className="text-sm text-gray-600">Makola Market</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-green-600">₵7.20</div>
                      <div className="text-xs text-green-700">15% better</div>
                    </div>
                  </div>
                </div>

                <Button 
                  className="w-full bg-amber-500 hover:bg-amber-600 text-white"
                  onClick={() => setLocation('/timing')}
                  data-testid="check-more-deals"
                >
                  <Search className="w-4 h-4 mr-2" />
                  Find More Deals Like This
                </Button>
              </div>
            </CardContent>
          </Card>
        )}


        {/* MINIMAL DISCOVERY - One clear next action */}
        <div className="mx-4 my-6">
          <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-xl">
            <CardContent className="p-4">
              <div className="text-center">
                <div className="text-4xl mb-3">🛍️</div>
                <h3 className="text-lg font-bold text-purple-900 mb-2">Ready to shop?</h3>
                <p className="text-sm text-purple-700 mb-4">Find the best prices for your shopping list</p>
                
                <Button 
                  className="w-full bg-purple-500 hover:bg-purple-600 text-white text-lg py-3"
                  onClick={() => setLocation('/timing')}
                  data-testid="start-shopping"
                >
                  <Calendar className="w-5 h-5 mr-2" />
                  Plan Your Shopping Trip
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}