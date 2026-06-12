import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { 
  Flame, 
  MapPin, 
  Clock, 
  ArrowLeft,
  Navigation,
  Bookmark,
  Share2,
  Timer,
  Star,
  TrendingDown,
  TrendingUp,
  Zap,
  Plus,
  Heart
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';

interface Deal {
  id: string;
  product: string;
  price: number;
  originalPrice: number;
  savings: number;
  location: string;
  market: string;
  timeLeft: string;
  distance: string;
  travelTime: string;
  vendor: string;
  stockLevel: 'high' | 'medium' | 'low';
  // Ghana-specific quality indicators
  freshnessScore: number; // 0-100
  marketReputation: number; // 0-100
  priceFairness: number; // 0-100
  category: 'staples' | 'vegetables' | 'proteins' | 'spices';
  seasonalSpecial: boolean;
  isGreatDeal: boolean;
  // Enhanced price trend indicators
  priceTrend: 'up' | 'down' | 'stable';
  trendPercentage: number;
  marketAverage: number;
  marketSavings: number;
}

export default function DiscoveryFlow() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);

  // Hot deals data with Ghana-specific quality indicators
  const hotDeals: Deal[] = [
    {
      id: '1',
      product: 'Rice (1kg)',
      price: 6.50,
      originalPrice: 9.00,
      savings: 2.50,
      location: 'Kejetia Market',
      market: 'Kejetia',
      timeLeft: '2h 15m',
      distance: '1.2 km',
      travelTime: '15 min',
      vendor: 'Mama Ama\'s Stall',
      stockLevel: 'medium',
      freshnessScore: 92,
      marketReputation: 88,
      priceFairness: 95,
      category: 'staples',
      seasonalSpecial: false,
      isGreatDeal: true,
      priceTrend: 'down',
      trendPercentage: 8,
      marketAverage: 8.50,
      marketSavings: 2.00
    },
    {
      id: '2',
      product: 'Gari (2kg)',
      price: 8.00,
      originalPrice: 12.00,
      savings: 4.00,
      location: 'Makola Market',
      market: 'Makola',
      timeLeft: '45m',
      distance: '2.1 km',
      travelTime: '25 min',
      vendor: 'Adwoa Enterprise',
      stockLevel: 'low',
      freshnessScore: 85,
      marketReputation: 91,
      priceFairness: 88,
      category: 'staples',
      seasonalSpecial: false,
      isGreatDeal: true,
      priceTrend: 'stable',
      trendPercentage: 0,
      marketAverage: 10.50,
      marketSavings: 2.50
    },
    {
      id: '3',
      product: 'Plantain (bunch)',
      price: 15.00,
      originalPrice: 18.00,
      savings: 3.00,
      location: 'Kaneshie Market',
      market: 'Kaneshie',
      timeLeft: '4h 30m',
      distance: '0.8 km',
      travelTime: '12 min',
      vendor: 'Fresh Fruits Corner',
      stockLevel: 'high',
      freshnessScore: 94,
      marketReputation: 89,
      priceFairness: 82,
      category: 'vegetables',
      seasonalSpecial: true,
      isGreatDeal: false,
      priceTrend: 'up',
      trendPercentage: 5,
      marketAverage: 16.00,
      marketSavings: 1.00
    },
    {
      id: '4',
      product: 'Tomato (3kg)',
      price: 12.50,
      originalPrice: 16.00,
      savings: 3.50,
      location: 'Central Market',
      market: 'Central',
      timeLeft: '1h 20m',
      distance: '3.5 km',
      travelTime: '35 min',
      vendor: 'Kofi Vegetables',
      stockLevel: 'medium',
      freshnessScore: 78,
      marketReputation: 85,
      priceFairness: 90,
      category: 'vegetables',
      seasonalSpecial: false,
      isGreatDeal: true,
      priceTrend: 'down',
      trendPercentage: 12,
      marketAverage: 15.00,
      marketSavings: 2.50
    }
  ];

  const getStockColor = (level: string) => {
    switch (level) {
      case 'high': return 'text-green-600 bg-green-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getUrgencyColor = (timeLeft: string) => {
    const hours = parseInt(timeLeft.split('h')[0]) || 0;
    const minutes = parseInt(timeLeft.split('m')[0].split(' ').pop() || '0');
    const totalMinutes = hours * 60 + minutes;
    
    if (totalMinutes < 60) return 'text-red-500';
    if (totalMinutes < 120) return 'text-orange-500';
    return 'text-green-500';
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

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'staples': return 'bg-blue-100 text-blue-700';
      case 'vegetables': return 'bg-green-100 text-green-700';
      case 'proteins': return 'bg-red-100 text-red-700';
      case 'spices': return 'bg-orange-100 text-orange-700';
      default: return 'bg-gray-100 text-gray-700';
    }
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

  const handleDealSelect = (deal: Deal) => {
    setSelectedDeal(deal);
  };

  const navigateToDeal = () => {
    if (selectedDeal) {
      toast({
        title: "🗺️ Navigation started",
        description: `Heading to ${selectedDeal.location} for ${selectedDeal.product}`
      });
      setLocation('/at-market');
    }
  };

  const saveForLater = () => {
    if (selectedDeal) {
      toast({
        title: "🔖 Deal saved",
        description: `${selectedDeal.product} at ${selectedDeal.location} saved to your list`
      });
    }
  };

  const shareDeal = () => {
    if (selectedDeal) {
      toast({
        title: "📤 Deal shared",
        description: `Shared ${selectedDeal.product} deal with your network`
      });
    }
  };

  const backToDeals = () => {
    setSelectedDeal(null);
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-md mx-auto">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white p-4">
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-white hover:bg-white/20 p-2"
              onClick={() => selectedDeal ? backToDeals() : setLocation('/instant-buyer-home')}
              data-testid="back-button"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold flex items-center gap-2">
                <Flame className="w-5 h-5" />
                {selectedDeal ? 'Deal Details' : 'Hot Deals Right Now'}
              </h1>
              <p className="text-orange-100 text-sm">
                {selectedDeal ? selectedDeal.product : 'Limited time offers nearby'}
              </p>
            </div>
          </div>
        </div>

        {!selectedDeal ? (
          /* DEALS LIST VIEW */
          <div className="p-4 space-y-4">
            
            {/* Live Counter */}
            <Card className="bg-gradient-to-r from-red-50 to-orange-50 border-red-200">
              <CardContent className="p-4 text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Timer className="w-5 h-5 text-red-500 animate-pulse" />
                  <span className="text-red-700 font-bold">LIVE NOW</span>
                </div>
                <p className="text-sm text-red-600">
                  {hotDeals.length} hot deals expiring soon
                </p>
              </CardContent>
            </Card>

            {/* Enhanced Deals List with Ghana-specific Quality Scoring */}
            {hotDeals.map((deal) => (
              <Card 
                key={deal.id} 
                className="border-2 border-gray-100 hover:border-orange-300 cursor-pointer transition-all shadow-lg hover:shadow-xl rounded-2xl overflow-hidden"
                onClick={() => handleDealSelect(deal)}
                data-testid={`deal-${deal.id}`}
              >
                <CardContent className="p-0">
                  {/* Enhanced Product Display Section */}
                  <div className="relative">
                    {/* Large Product Image Area */}
                    <div className="h-32 bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center border-b border-gray-100">
                      <div className="text-center">
                        <div className="text-4xl mb-2">{getCategoryIcon(deal.category)}</div>
                        <div className="text-xs text-gray-500 uppercase tracking-wide font-medium">
                          {deal.category}
                        </div>
                      </div>
                    </div>
                    
                    {/* Badges Overlay */}
                    <div className="absolute top-3 left-3 flex gap-2">
                      {deal.isGreatDeal && (
                        <Badge className="bg-yellow-400 text-black font-bold border-0 shadow-md">
                          🔥 GREAT DEAL
                        </Badge>
                      )}
                      {deal.seasonalSpecial && (
                        <Badge className="bg-green-500 text-white border-0 shadow-md">
                          🌟 SEASONAL
                        </Badge>
                      )}
                    </div>

                    {/* Quality Score Badge */}
                    <div className="absolute top-3 right-3">
                      <Badge className={`border font-bold text-sm px-3 py-1 ${getQualityBadgeColor(deal.freshnessScore)}`}>
                        {deal.freshnessScore}
                      </Badge>
                    </div>
                  </div>

                  {/* Enhanced Content Section */}
                  <div className="p-5 space-y-4">
                    {/* Product Header */}
                    <div className="flex justify-between items-start">
                      <div className="flex-1 mr-4">
                        <h3 className="text-xl font-bold text-gray-900 mb-1">
                          {deal.product}
                        </h3>
                        <p className="text-sm text-gray-600 font-medium">{deal.vendor}</p>
                        <Badge className={`mt-2 text-xs ${getCategoryColor(deal.category)}`}>
                          {getCategoryIcon(deal.category)} {deal.category}
                        </Badge>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-2 justify-end mb-2">
                          {/* Enhanced Price Trend Indicators */}
                          {deal.priceTrend === 'up' && (
                            <div className="flex items-center text-red-500 bg-red-50 px-2 py-1 rounded-lg">
                              <TrendingUp className="w-4 h-4 mr-1" />
                              <span className="text-xs font-bold">↗ +{deal.trendPercentage}%</span>
                            </div>
                          )}
                          {deal.priceTrend === 'down' && (
                            <div className="flex items-center text-green-500 bg-green-50 px-2 py-1 rounded-lg">
                              <TrendingDown className="w-4 h-4 mr-1" />
                              <span className="text-xs font-bold">↘ -{deal.trendPercentage}%</span>
                            </div>
                          )}
                          {deal.priceTrend === 'stable' && (
                            <div className="flex items-center text-gray-500 bg-gray-50 px-2 py-1 rounded-lg">
                              <span className="text-xs font-bold">→ Stable</span>
                            </div>
                          )}
                        </div>
                        
                        <div className="flex items-baseline gap-2 mb-1">
                          <span className="text-3xl font-bold text-green-600">₵{deal.price}</span>
                          <span className="text-lg text-gray-400 line-through">₵{deal.originalPrice}</span>
                        </div>
                        
                        {/* Enhanced Market Comparison */}
                        <div className="text-xs text-gray-600 mb-2">
                          <div>Market Avg: ₵{deal.marketAverage.toFixed(2)}</div>
                          <div className="text-green-600 font-bold">
                            💰 Save ₵{deal.marketSavings.toFixed(2)} vs market
                          </div>
                        </div>
                        
                        <Badge className="bg-green-500 text-white font-bold text-sm">
                          SAVE ₵{deal.savings} TODAY
                        </Badge>
                      </div>
                    </div>

                    {/* Ghana Quality Indicators */}
                    <div className="grid grid-cols-3 gap-3 p-3 bg-gray-50 rounded-xl">
                      <div className="text-center">
                        <div className={`text-lg font-bold ${getQualityScoreColor(deal.freshnessScore)}`}>
                          {deal.freshnessScore}
                        </div>
                        <div className="text-xs text-gray-600">Freshness</div>
                      </div>
                      <div className="text-center">
                        <div className={`text-lg font-bold ${getQualityScoreColor(deal.marketReputation)}`}>
                          {deal.marketReputation}
                        </div>
                        <div className="text-xs text-gray-600">Reputation</div>
                      </div>
                      <div className="text-center">
                        <div className={`text-lg font-bold ${getQualityScoreColor(deal.priceFairness)}`}>
                          {deal.priceFairness}
                        </div>
                        <div className="text-xs text-gray-600">Fair Price</div>
                      </div>
                    </div>

                    {/* Location & Timing */}
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-4 h-4 text-blue-500" />
                        <span className="text-gray-700 font-medium">{deal.location}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Navigation className="w-4 h-4 text-blue-500" />
                        <span className="text-gray-600">{deal.distance} • {deal.travelTime}</span>
                      </div>
                    </div>

                    {/* Bottom Status Bar */}
                    <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                      <div className="flex items-center gap-2">
                        <Clock className={`w-4 h-4 ${getUrgencyColor(deal.timeLeft)}`} />
                        <span className={`text-sm font-bold ${getUrgencyColor(deal.timeLeft)}`}>
                          {deal.timeLeft} left
                        </span>
                      </div>
                      <Badge className={`text-xs font-medium ${getStockColor(deal.stockLevel)}`}>
                        {deal.stockLevel} stock
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {/* More Deals Coming */}
            <Card className="border-dashed border-2 border-gray-300 bg-gray-50">
              <CardContent className="p-6 text-center">
                <Zap className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                <p className="text-gray-600 font-medium">More deals loading...</p>
                <p className="text-sm text-gray-500">Check back in 5 minutes</p>
              </CardContent>
            </Card>
          </div>
        ) : (
          /* DEAL DETAILS VIEW */
          <div className="p-4 space-y-6">
            
            {/* Deal Hero */}
            <Card className="border-2 border-orange-200 bg-orange-50">
              <CardContent className="p-6 text-center">
                <div className="text-4xl mb-3">🛒</div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">
                  {selectedDeal.product}
                </h2>
                <div className="flex items-center justify-center gap-2 mb-3">
                  <span className="text-3xl font-bold text-green-600">₵{selectedDeal.price}</span>
                  <span className="text-lg text-gray-400 line-through">₵{selectedDeal.originalPrice}</span>
                </div>
                <Badge className="bg-green-100 text-green-700 text-lg px-3 py-1">
                  Save ₵{selectedDeal.savings}!
                </Badge>
              </CardContent>
            </Card>

            {/* Location & Timing */}
            <Card>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-blue-500" />
                  <div>
                    <p className="font-semibold">{selectedDeal.location}</p>
                    <p className="text-sm text-gray-600">{selectedDeal.vendor}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <Navigation className="w-5 h-5 text-green-500" />
                  <div>
                    <p className="font-semibold">{selectedDeal.distance} away</p>
                    <p className="text-sm text-gray-600">{selectedDeal.travelTime} travel time</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <Timer className={`w-5 h-5 ${getUrgencyColor(selectedDeal.timeLeft)}`} />
                  <div>
                    <p className="font-semibold">Deal expires in {selectedDeal.timeLeft}</p>
                    <Badge className={`text-xs ${getStockColor(selectedDeal.stockLevel)}`}>
                      {selectedDeal.stockLevel} stock remaining
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="space-y-3">
              <Button 
                className="w-full h-16 text-xl bg-blue-500 hover:bg-blue-600 font-semibold"
                onClick={navigateToDeal}
                data-testid="navigate-to-deal"
              >
                <Navigation className="w-6 h-6 mr-3" />
                Navigate There Now
              </Button>
              
              <div className="grid grid-cols-2 gap-3">
                <Button 
                  variant="outline" 
                  className="h-12 border-2"
                  onClick={saveForLater}
                  data-testid="save-for-later"
                >
                  <Bookmark className="w-4 h-4 mr-2" />
                  Save for Later
                </Button>
                
                <Button 
                  variant="outline" 
                  className="h-12 border-2"
                  onClick={shareDeal}
                  data-testid="share-deal"
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  Share Deal
                </Button>
              </div>
            </div>

            {/* Similar Deals */}
            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="p-4">
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <Star className="w-4 h-4 text-blue-500" />
                  Similar deals nearby
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Rice at Makola Market</span>
                    <span className="font-semibold text-green-600">₵7.20</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Rice at Central Market</span>
                    <span className="font-semibold text-green-600">₵6.80</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}