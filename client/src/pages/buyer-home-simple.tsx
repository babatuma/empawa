import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'wouter';
import { 
  Search, 
  CheckCircle,
  AlertTriangle,
  TrendingDown,
  TrendingUp,
  MapPin,
  Clock,
  ArrowRight,
  Target,
  Eye
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { formatCurrency } from '@/lib/auth-utils';

interface PriceValidation {
  product: string;
  currentPrice: number;
  avgPrice: number;
  status: 'good' | 'fair' | 'high';
  suggestion: string;
  nearbyOptions: Array<{
    location: string;
    price: number;
    distance: string;
  }>;
}

interface TimingSignal {
  product: string;
  trend: 'rising' | 'falling' | 'stable';
  advice: string;
  timeframe: string;
}

interface SimpleBuyerData {
  quickValidation: PriceValidation | null;
  hotDeals: Array<{
    product: string;
    normalPrice: number;
    currentPrice: number;
    location: string;
    expires: string;
  }>;
  timingSignals: Array<TimingSignal>;
  recentChecks: Array<{
    product: string;
    price: number;
    status: 'good' | 'fair' | 'high';
    time: string;
  }>;
}

export default function SimpleBuyerHome() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchPrice, setSearchPrice] = useState('');

  const { data: buyerData, isLoading } = useQuery<SimpleBuyerData>({
    queryKey: ['/api/buyer/home-simple'],
    placeholderData: {
      quickValidation: null,
      hotDeals: [
        {
          product: "Rice (1kg)",
          normalPrice: 9.50,
          currentPrice: 7.25,
          location: "Kejetia Market - Stall 14",
          expires: "2 hours"
        },
        {
          product: "Gari (2kg)",
          normalPrice: 12.00,
          currentPrice: 9.80,
          location: "Makola - Near entrance",
          expires: "30 mins"
        }
      ],
      timingSignals: [
        {
          product: "Tomatoes",
          trend: "falling",
          advice: "Wait 3-4 days for better prices",
          timeframe: "This week"
        },
        {
          product: "Plantain",
          trend: "rising", 
          advice: "Buy now - prices going up",
          timeframe: "Next 2 weeks"
        }
      ],
      recentChecks: [
        { product: "Onions", price: 5.50, status: "good", time: "10 mins ago" },
        { product: "Cassava", price: 8.20, status: "high", time: "1 hour ago" }
      ]
    }
  });

  const handlePriceCheck = async () => {
    if (!searchQuery.trim() || !searchPrice.trim()) {
      toast({
        title: "Missing info",
        description: "Enter both product name and price to check",
        variant: "destructive"
      });
      return;
    }

    // Simulate price validation
    const price = parseFloat(searchPrice);
    const avgPrice = price * (0.8 + Math.random() * 0.4); // Mock average
    
    let status: 'good' | 'fair' | 'high';
    let suggestion: string;
    
    if (price <= avgPrice * 1.1) {
      status = 'good';
      suggestion = 'Great price! Go ahead and buy.';
    } else if (price <= avgPrice * 1.25) {
      status = 'fair';
      suggestion = 'Reasonable price, or try negotiating.';
    } else {
      status = 'high';
      suggestion = 'Too expensive! Look for better options.';
    }

    toast({
      title: status === 'good' ? "✅ Good Price!" : status === 'fair' ? "⚠️ Fair Price" : "❌ Too High!",
      description: suggestion
    });

    setSearchQuery('');
    setSearchPrice('');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
        <div className="max-w-md mx-auto space-y-4">
          <div className="animate-pulse space-y-6">
            <div className="h-24 bg-gray-200 rounded-xl"></div>
            <div className="h-32 bg-gray-200 rounded-xl"></div>
            <div className="h-48 bg-gray-200 rounded-xl"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-md mx-auto px-4 py-6 space-y-6">
        
        {/* CORE FUNCTION: Price Check */}
        <Card className="border-2 border-blue-200 bg-blue-50 dark:bg-blue-950" data-testid="price-check-card">
          <CardHeader className="pb-4">
            <CardTitle className="text-center text-lg font-bold text-blue-800 dark:text-blue-200">
              💰 Am I Getting Ripped Off?
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Product (e.g., Rice 1kg)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1"
                data-testid="input-product-search"
              />
              <Input
                placeholder="Price (₵)"
                type="number"
                value={searchPrice}
                onChange={(e) => setSearchPrice(e.target.value)}
                className="w-24"
                data-testid="input-price-check"
              />
            </div>
            
            <Button 
              onClick={handlePriceCheck}
              className="w-full bg-blue-600 hover:bg-blue-700"
              data-testid="button-check-price"
            >
              <Target className="w-4 h-4 mr-2" />
              Check Price Now
            </Button>
          </CardContent>
        </Card>

        {/* HOT DEALS: Avoid Shop Hopping */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              🔥 Hot Deals Right Now
              <Badge variant="outline" className="text-xs">No need to shop around</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {buyerData?.hotDeals.map((deal, index) => (
              <div key={index} className="p-3 bg-green-50 dark:bg-green-950 rounded-lg border border-green-200">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <div className="font-medium text-green-800 dark:text-green-200">
                      {deal.product}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {deal.location}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-500 line-through">
                      ₵{deal.normalPrice.toFixed(2)}
                    </div>
                    <div className="font-bold text-green-600">
                      ₵{deal.currentPrice.toFixed(2)}
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-between items-center">
                  <Badge variant="outline" className="text-xs bg-green-100">
                    Save ₵{(deal.normalPrice - deal.currentPrice).toFixed(2)}
                  </Badge>
                  <div className="text-xs text-red-600 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Expires in {deal.expires}
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* TIMING SIGNALS: Buy Now vs Wait */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              📊 Should I Buy Now or Wait?
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {buyerData?.timingSignals.map((signal, index) => (
              <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                {signal.trend === 'falling' ? (
                  <div className="flex items-center justify-center w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-full">
                    <TrendingDown className="w-5 h-5 text-blue-600" />
                  </div>
                ) : signal.trend === 'rising' ? (
                  <div className="flex items-center justify-center w-10 h-10 bg-orange-100 dark:bg-orange-900 rounded-full">
                    <TrendingUp className="w-5 h-5 text-orange-600" />
                  </div>
                ) : (
                  <div className="flex items-center justify-center w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-full">
                    <Target className="w-5 h-5 text-gray-600" />
                  </div>
                )}
                
                <div className="flex-1">
                  <div className="font-medium">{signal.product}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    {signal.advice}
                  </div>
                  <div className="text-xs text-gray-500">
                    {signal.timeframe}
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* RECENT PRICE CHECKS */}
        {buyerData?.recentChecks && buyerData.recentChecks.length > 0 && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Eye className="w-5 h-5" />
                Recent Price Checks
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {buyerData.recentChecks.map((check, index) => (
                <div key={index} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded">
                  <div className="flex items-center gap-2">
                    {check.status === 'good' ? (
                      <CheckCircle className="w-4 h-4 text-green-500" />
                    ) : check.status === 'fair' ? (
                      <AlertTriangle className="w-4 h-4 text-yellow-500" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-red-500" />
                    )}
                    <span className="font-medium">{check.product}</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">₵{check.price.toFixed(2)}</div>
                    <div className="text-xs text-gray-500">{check.time}</div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* QUICK ACTIONS */}
        <div className="grid grid-cols-2 gap-4">
          <Link href="/search-markets">
            <Button variant="outline" className="h-16 w-full flex-col" data-testid="button-search-markets">
              <MapPin className="w-5 h-5 mb-1" />
              <span className="text-sm">Find Markets</span>
            </Button>
          </Link>
          
          <Link href="/price-alerts">
            <Button variant="outline" className="h-16 w-full flex-col" data-testid="button-price-alerts">
              <Target className="w-5 h-5 mb-1" />
              <span className="text-sm">Set Alerts</span>
            </Button>
          </Link>
        </div>

      </div>
    </div>
  );
}