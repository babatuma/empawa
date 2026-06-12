import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  Store, 
  ArrowRight, 
  DollarSign, 
  Zap, 
  Building2,
  ShoppingBag,
  TrendingUp,
  Users,
  Star,
  CheckCircle,
  MessageCircle,
  MapPin,
  Shield
} from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { GhanaOfflineIndicator } from '@/components/GhanaOfflineIndicator';
import { SocialBundleOptimizer, SocialBundleBanner } from '@/components/SocialBundleOptimizer';

export default function Home() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const isMobile = useIsMobile();

  // Instant routing based on user type - like Uber's immediate redirection
  if (user?.role === 'seller') {
    setLocation('/seller');
    return null;
  }
  
  if (user?.role === 'buyer') {
    setLocation('/price-check-hub');
    return null;
  }

  // Non-authenticated users see this beautiful onboarding/landing experience
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 dark:from-gray-900 dark:to-gray-800">
      {/* Silent bundle optimization - no visible banners */}
      <GhanaOfflineIndicator />
      <div className="max-w-md mx-auto p-4 space-y-6">
        
        {/* Header - Like Uber's Welcome Screen */}
        <div className="text-center pt-8 pb-6">
          <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-lg">
            <span className="text-white text-2xl font-bold">E</span>
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">
            Welcome to Empawa
          </h1>
          <p className="text-muted-foreground">
            Ghana's social commerce platform
          </p>
        </div>

        {/* Value Propositions - Like CashApp's Feature Cards */}
        <div className="space-y-4">
          <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <DollarSign className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg mb-2">Save ₵150+ Monthly</h3>
                  <p className="text-green-100 text-sm mb-3">
                    Compare market prices and get alerts when prices drop
                  </p>
                  <div className="flex items-center space-x-2 text-xs">
                    <CheckCircle className="w-4 h-4" />
                    <span>Live market data</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <Store className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg mb-2">Find Trusted Sellers</h3>
                  <p className="text-blue-100 text-sm mb-3">
                    Discover verified sellers near you with ratings
                  </p>
                  <div className="flex items-center space-x-2 text-xs">
                    <Shield className="w-4 h-4" />
                    <span>Buyer protection</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-purple-500 to-purple-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg mb-2">Grow Your Business</h3>
                  <p className="text-purple-100 text-sm mb-3">
                    Digital ledger & credit scoring for sellers
                  </p>
                  <div className="flex items-center space-x-2 text-xs">
                    <Zap className="w-4 h-4" />
                    <span>Smart insights</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Uber-style Collector Recruitment Card */}
          <Card className="bg-gradient-to-r from-green-600 to-green-700 text-white border-0 shadow-lg relative overflow-hidden">
            <CardContent className="p-6 relative">
              {/* Urgency indicator */}
              <div className="absolute top-3 right-3">
                <div className="bg-red-500 text-white text-xs px-2 py-1 rounded-full animate-pulse">
                  HIGH DEMAND
                </div>
              </div>
              
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <DollarSign className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold text-lg">Collectors in Accra</h3>
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  </div>
                  <p className="text-green-100 text-sm mb-2">
                    are earning <strong>GH₵280 this week</strong>
                  </p>
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-xs text-green-200">
                      📍 12 active areas • 🔥 +47 new collectors today
                    </div>
                  </div>
                  <Link href="/collector-apply">
                    <Button 
                      size="sm"
                      className="bg-white text-green-600 hover:bg-gray-100 font-semibold"
                      data-testid="button-start-collecting"
                    >
                      Start Collecting
                      <ArrowRight className="w-4 h-4 ml-1" />
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Start Actions - Like Uber's Ride Options */}
        <Card>
          <CardContent className="p-6">
            <h3 className="font-bold text-lg mb-4 text-center">Get Started</h3>
            <div className="space-y-3">
              
              {/* Primary CTA for Buyers */}
              <Link href="/price-check-hub">
                <Button className="w-full h-16 bg-green-500 hover:bg-green-600 text-white shadow-lg" data-testid="button-start-buying">
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                        <Search className="w-6 h-6" />
                      </div>
                      <div className="text-left">
                        <p className="font-semibold">I want to buy</p>
                        <p className="text-sm text-green-100">Check prices & find sellers</p>
                      </div>
                    </div>
                    <ArrowRight className="w-5 h-5" />
                  </div>
                </Button>
              </Link>
              
              {/* Secondary CTA for Sellers */}
              <Link href="/login?role=seller">
                <Button variant="outline" className="w-full h-16 border-2 border-blue-200 hover:border-blue-400" data-testid="button-start-selling">
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                        <Building2 className="w-6 h-6 text-blue-600" />
                      </div>
                      <div className="text-left">
                        <p className="font-semibold text-foreground">I want to sell</p>
                        <p className="text-sm text-muted-foreground">Start your digital shop</p>
                      </div>
                    </div>
                    <ArrowRight className="w-5 h-5" />
                  </div>
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Social Proof - Like CashApp's Trust Indicators */}
        <Card className="bg-gray-50 dark:bg-gray-800">
          <CardContent className="p-6">
            <div className="text-center mb-4">
              <h3 className="font-semibold mb-2">Trusted by Ghana</h3>
              <p className="text-sm text-muted-foreground">
                Join thousands of buyers and sellers across the country
              </p>
            </div>
            
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">2.5K+</div>
                <div className="text-xs text-muted-foreground">Active Sellers</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">15K+</div>
                <div className="text-xs text-muted-foreground">Price Checks</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">98%</div>
                <div className="text-xs text-muted-foreground">Satisfaction</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Key Features Grid */}
        <div className="grid grid-cols-2 gap-4">
          <Card className="bg-green-50 dark:bg-green-900/20 border-green-200">
            <CardContent className="p-4 text-center">
              <MapPin className="w-8 h-8 text-green-600 mx-auto mb-2" />
              <p className="font-semibold text-sm">Local Sellers</p>
              <p className="text-xs text-muted-foreground">Find nearby vendors</p>
            </CardContent>
          </Card>

          <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200">
            <CardContent className="p-4 text-center">
              <Star className="w-8 h-8 text-blue-600 mx-auto mb-2" />
              <p className="font-semibold text-sm">Verified Reviews</p>
              <p className="text-xs text-muted-foreground">Real buyer feedback</p>
            </CardContent>
          </Card>

          <Card className="bg-purple-50 dark:bg-purple-900/20 border-purple-200">
            <CardContent className="p-4 text-center">
              <MessageCircle className="w-8 h-8 text-purple-600 mx-auto mb-2" />
              <p className="font-semibold text-sm">Direct Chat</p>
              <p className="text-xs text-muted-foreground">Talk to sellers instantly</p>
            </CardContent>
          </Card>

          <Card className="bg-orange-50 dark:bg-orange-900/20 border-orange-200">
            <CardContent className="p-4 text-center">
              <Shield className="w-8 h-8 text-orange-600 mx-auto mb-2" />
              <p className="font-semibold text-sm">Safe Payments</p>
              <p className="text-xs text-muted-foreground">Mobile money ready</p>
            </CardContent>
          </Card>
        </div>

        {/* Bottom CTA */}
        <div className="text-center py-6 bg-gradient-to-r from-ghana-green to-ghana-gold rounded-xl text-white">
          <p className="text-sm mb-3">Ready to experience Ghana's best marketplace?</p>
          <Link href="/price-check-hub">
            <Button className="bg-white text-green-600 hover:bg-gray-100 font-semibold">
              <Search className="w-4 h-4 mr-2" />
              Start Exploring
            </Button>
          </Link>
        </div>

        {/* Bottom Spacing for Navigation */}
        <div className="h-20"></div>
      </div>
    </div>
  );
}