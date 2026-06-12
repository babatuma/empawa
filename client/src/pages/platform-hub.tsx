import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  ShoppingCart,
  Store,
  Users,
  TrendingUp,
  DollarSign,
  Target,
  Star,
  ArrowRight,
  Handshake,
  Crown,
  Zap,
  MapPin,
  Phone,
  CreditCard
} from 'lucide-react';
import { Link } from 'wouter';

export default function PlatformHub() {
  const [userType, setUserType] = useState<'buyer' | 'seller' | 'ambassador' | null>(null);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-green-600 text-white py-16">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold mb-4">🏪 Empawa</h1>
          <p className="text-2xl text-blue-100 mb-2">Ghana's #1 Digital Commerce Engine</p>
          <p className="text-lg text-blue-200 mb-8 max-w-3xl mx-auto">
            Connect buyers with trusted sellers through our ambassador network. 
            Skip the hunt, build your business, create jobs - all in one platform.
          </p>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 text-center">
            <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4 border border-white/30">
              <div className="text-3xl font-bold text-green-300">GH₵2.4M+</div>
              <div className="text-blue-200 text-sm">Monthly GMV</div>
              <div className="text-xs text-green-200 mt-1">↗ +47% this month</div>
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4 border border-white/30">
              <div className="text-3xl font-bold text-yellow-300">52,847</div>
              <div className="text-blue-200 text-sm">Products Live</div>
              <div className="text-xs text-green-200 mt-1">📈 +2,340 today</div>
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4 border border-white/30">
              <div className="text-3xl font-bold text-purple-300">2,156</div>
              <div className="text-blue-200 text-sm">Verified Shops</div>
              <div className="text-xs text-green-200 mt-1">🔥 +89 this week</div>
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4 border border-white/30">
              <div className="text-3xl font-bold text-orange-300">847</div>
              <div className="text-blue-200 text-sm">Active Ambassadors</div>
              <div className="text-xs text-green-200 mt-1">⚡ 156 recruiting</div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* User Type Selection */}
        {!userType && (
          <div>
            <h2 className="text-3xl font-bold text-center mb-4">Choose Your Journey</h2>
            <p className="text-gray-600 text-center mb-8 text-lg">
              Whether you're buying, selling, or creating opportunities - we've got you covered
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              <Card 
                className="cursor-pointer hover:shadow-xl transition-all duration-300 border-2 hover:border-blue-500 transform hover:scale-105 bg-white dark:bg-gray-800 backdrop-blur-none"
                onClick={() => setUserType('buyer')}
                data-testid="card-buyer-journey"
              >
                <CardHeader className="text-center pb-4">
                  <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900 dark:to-blue-800 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <ShoppingCart className="w-10 h-10 text-blue-600 dark:text-blue-400" />
                  </div>
                  <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">I'm a Buyer</CardTitle>
                  <CardDescription className="text-lg text-gray-600 dark:text-gray-300">Find the best products at the best prices</CardDescription>
                </CardHeader>
                <CardContent className="pt-0">
                  <ul className="space-y-3 text-base font-medium">
                    <li className="flex items-center text-gray-700 dark:text-gray-200">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                      Compare prices across all sellers
                    </li>
                    <li className="flex items-center text-gray-700 dark:text-gray-200">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                      Reserve products for pickup
                    </li>
                    <li className="flex items-center text-gray-700 dark:text-gray-200">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                      Trust verified sellers
                    </li>
                    <li className="flex items-center text-gray-700 dark:text-gray-200">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                      Skip the market hunt
                    </li>
                  </ul>
                </CardContent>
              </Card>

              <Card 
                className="cursor-pointer hover:shadow-xl transition-all duration-300 border-2 hover:border-green-500 transform hover:scale-105 bg-white dark:bg-gray-800 backdrop-blur-none"
                onClick={() => setUserType('seller')}
                data-testid="card-seller-journey"
              >
                <CardHeader className="text-center pb-4">
                  <div className="w-20 h-20 bg-gradient-to-br from-green-100 to-green-200 dark:from-green-900 dark:to-green-800 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <Store className="w-10 h-10 text-green-600 dark:text-green-400" />
                  </div>
                  <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">I'm a Seller</CardTitle>
                  <CardDescription className="text-lg text-gray-600 dark:text-gray-300">Grow your business with digital tools</CardDescription>
                </CardHeader>
                <CardContent className="pt-0">
                  <ul className="space-y-3 text-base font-medium">
                    <li className="flex items-center text-gray-700 dark:text-gray-200">
                      <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                      Reach more customers online
                    </li>
                    <li className="flex items-center text-gray-700 dark:text-gray-200">
                      <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                      Track sales and credit
                    </li>
                    <li className="flex items-center text-gray-700 dark:text-gray-200">
                      <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                      Build trust with verification
                    </li>
                    <li className="flex items-center text-gray-700 dark:text-gray-200">
                      <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                      Accept mobile money
                    </li>
                  </ul>
                </CardContent>
              </Card>

              <Card 
                className="cursor-pointer hover:shadow-xl transition-all duration-300 border-2 hover:border-purple-500 transform hover:scale-105 bg-white dark:bg-gray-800 backdrop-blur-none"
                onClick={() => setUserType('ambassador')}
                data-testid="card-ambassador-journey"
              >
                <CardHeader className="text-center pb-4">
                  <div className="w-20 h-20 bg-gradient-to-br from-purple-100 to-purple-200 dark:from-purple-900 dark:to-purple-800 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <Crown className="w-10 h-10 text-purple-600 dark:text-purple-400" />
                  </div>
                  <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">I Want to Earn</CardTitle>
                  <CardDescription className="text-lg text-gray-600 dark:text-gray-300">Become a digital business ambassador</CardDescription>
                </CardHeader>
                <CardContent className="pt-0">
                  <ul className="space-y-3 text-base font-medium">
                    <li className="flex items-center text-gray-700 dark:text-gray-200">
                      <div className="w-2 h-2 bg-purple-500 rounded-full mr-3"></div>
                      Earn GH₵500-2,000/month
                    </li>
                    <li className="flex items-center text-gray-700 dark:text-gray-200">
                      <div className="w-2 h-2 bg-purple-500 rounded-full mr-3"></div>
                      Help local shops go digital
                    </li>
                    <li className="flex items-center text-gray-700 dark:text-gray-200">
                      <div className="w-2 h-2 bg-purple-500 rounded-full mr-3"></div>
                      Build your own territory
                    </li>
                    <li className="flex items-center text-gray-700 dark:text-gray-200">
                      <div className="w-2 h-2 bg-purple-500 rounded-full mr-3"></div>
                      Create jobs in your community
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Buyer Journey */}
        {userType === 'buyer' && (
          <div className="space-y-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold mb-4">🛒 Your Buyer Journey</h2>
              <p className="text-gray-600 mb-8">Skip the market hunt. Find what you need from trusted sellers.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="bg-white dark:bg-gray-800 border-2 border-blue-200 dark:border-blue-700 shadow-lg hover:shadow-xl transition-all">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center text-xl font-bold text-gray-900 dark:text-white">
                    <Target className="w-6 h-6 mr-3 text-blue-600 dark:text-blue-400" />
                    Price Check Hub
                  </CardTitle>
                  <CardDescription className="text-base text-gray-600 dark:text-gray-300 font-medium">Find the best prices instantly</CardDescription>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-base mb-6 text-gray-700 dark:text-gray-200 font-medium leading-relaxed">
                    Compare prices across thousands of products from verified sellers. 
                    See who's closest, who's cheapest, and who's most reliable.
                  </p>
                  <Link href="/prices">
                    <Button className="w-full bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white font-semibold py-3 text-base shadow-md hover:shadow-lg transition-all">
                      Start Price Checking
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              <Card className="bg-white dark:bg-gray-800 border-2 border-green-200 dark:border-green-700 shadow-lg hover:shadow-xl transition-all">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center text-xl font-bold text-gray-900 dark:text-white">
                    <ShoppingCart className="w-6 h-6 mr-3 text-green-600 dark:text-green-400" />
                    Reserve & Pickup
                  </CardTitle>
                  <CardDescription className="text-base text-gray-600 dark:text-gray-300 font-medium">Secure your purchase before traveling</CardDescription>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-base mb-6 text-gray-700 dark:text-gray-200 font-medium leading-relaxed">
                    Reserve products with a small fee. Go directly to the seller, 
                    pickup your items. No more wasted trips or sold-out disappointments.
                  </p>
                  <Link href="/shop">
                    <Button className="w-full bg-green-600 hover:bg-green-700 dark:bg-green-500 dark:hover:bg-green-600 text-white font-semibold py-3 text-base shadow-md hover:shadow-lg transition-all">
                      Browse Products
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>

            <div className="bg-gradient-to-r from-yellow-100 to-orange-100 border-2 border-yellow-300 rounded-lg p-8">
              <h3 className="font-bold text-xl text-yellow-800 mb-4">🎯 Why Buyers Love Empawa:</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-600"><Star className="w-8 h-8 mx-auto mb-2" /></div>
                  <div className="font-bold text-gray-800">Trust System</div>
                  <div className="text-sm text-gray-600">Verified sellers, guarantor system, ratings</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-600"><Zap className="w-8 h-8 mx-auto mb-2" /></div>
                  <div className="font-bold text-gray-800">Save Time</div>
                  <div className="text-sm text-gray-600">No more market hunting, direct pickup</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-600"><DollarSign className="w-8 h-8 mx-auto mb-2" /></div>
                  <div className="font-bold text-gray-800">Best Prices</div>
                  <div className="text-sm text-gray-600">Compare all options instantly</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Seller Journey */}
        {userType === 'seller' && (
          <div className="space-y-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold mb-4">🏪 Your Seller Journey</h2>
              <p className="text-gray-600 mb-8">Grow your business with digital tools and reach more customers.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="bg-white dark:bg-gray-800 border-2 border-green-200 dark:border-green-700 shadow-lg hover:shadow-xl transition-all">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center text-xl font-bold text-gray-900 dark:text-white">
                    <TrendingUp className="w-6 h-6 mr-3 text-green-600 dark:text-green-400" />
                    Digital Ledger
                  </CardTitle>
                  <CardDescription className="text-base text-gray-600 dark:text-gray-300 font-medium">Track sales and build credit profile</CardDescription>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-base mb-6 text-gray-700 dark:text-gray-200 font-medium leading-relaxed">
                    Record every sale, track customer credit, build a financial profile 
                    that opens doors to loans and business growth opportunities.
                  </p>
                  <Link href="/seller">
                    <Button className="w-full bg-green-600 hover:bg-green-700 dark:bg-green-500 dark:hover:bg-green-600 text-white font-semibold py-3 text-base shadow-md hover:shadow-lg transition-all">
                      Start Selling
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              <Card className="bg-white dark:bg-gray-800 border-2 border-purple-200 dark:border-purple-700 shadow-lg hover:shadow-xl transition-all">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center text-xl font-bold text-gray-900 dark:text-white">
                    <Star className="w-6 h-6 mr-3 text-purple-600 dark:text-purple-400" />
                    Trust Verification
                  </CardTitle>
                  <CardDescription className="text-base text-gray-600 dark:text-gray-300 font-medium">Build trust, unlock bigger opportunities</CardDescription>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-base mb-6 text-gray-700 dark:text-gray-200 font-medium leading-relaxed">
                    Progress from New → Trusted → Verified seller. Higher trust levels 
                    mean bigger orders, more customers, and better platform visibility.
                  </p>
                  <Link href="/seller/profile">
                    <Button className="w-full bg-purple-600 hover:bg-purple-700 dark:bg-purple-500 dark:hover:bg-purple-600 text-white font-semibold py-3 text-base shadow-md hover:shadow-lg transition-all">
                      Build Trust Profile
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>

            <div className="bg-gradient-to-r from-blue-100 to-purple-100 border-2 border-blue-300 rounded-lg p-8">
              <h3 className="font-bold text-xl text-blue-800 mb-4">🚀 Seller Success Path:</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600 mb-2">🔴</div>
                  <div className="font-bold text-gray-800">New</div>
                  <div className="text-sm text-gray-600">Max GH₵50/order</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-600 mb-2">🟡</div>
                  <div className="font-bold text-gray-800">Trusted</div>
                  <div className="text-sm text-gray-600">Max GH₵200/order</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600 mb-2">🟢</div>
                  <div className="font-bold text-gray-800">Verified</div>
                  <div className="text-sm text-gray-600">No limits</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Ambassador Journey */}
        {userType === 'ambassador' && (
          <div className="space-y-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold mb-4">👑 Your Ambassador Journey</h2>
              <p className="text-gray-600 mb-8">Turn your local knowledge into sustainable income. Build Ghana's digital economy.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="bg-white dark:bg-gray-800 border-2 border-blue-200 dark:border-blue-700 shadow-lg hover:shadow-xl transition-all">
                <CardHeader className="text-center pb-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900 dark:to-blue-800 rounded-full flex items-center justify-center mx-auto mb-4 shadow-md">
                    <Users className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                  </div>
                  <CardTitle className="text-xl font-bold text-gray-900 dark:text-white">Apply</CardTitle>
                </CardHeader>
                <CardContent className="text-center pt-0">
                  <p className="text-base mb-6 text-gray-700 dark:text-gray-200 font-medium">Submit application with your local knowledge and shop owner connections</p>
                  <Link href="/ambassador-onboarding">
                    <Button className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white font-semibold px-6 py-2 shadow-md hover:shadow-lg transition-all">
                      Apply Now
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              <Card className="bg-white dark:bg-gray-800 border-2 border-green-200 dark:border-green-700 shadow-lg hover:shadow-xl transition-all">
                <CardHeader className="text-center pb-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-green-100 to-green-200 dark:from-green-900 dark:to-green-800 rounded-full flex items-center justify-center mx-auto mb-4 shadow-md">
                    <Handshake className="w-8 h-8 text-green-600 dark:text-green-400" />
                  </div>
                  <CardTitle className="text-xl font-bold text-gray-900 dark:text-white">Recruit</CardTitle>
                </CardHeader>
                <CardContent className="text-center pt-0">
                  <p className="text-base mb-6 text-gray-700 dark:text-gray-200 font-medium">Connect 20-50 local shops to the platform and help them go digital</p>
                  <Link href="/ambassador-shop-recruitment">
                    <Button className="bg-green-600 hover:bg-green-700 dark:bg-green-500 dark:hover:bg-green-600 text-white font-semibold px-6 py-2 shadow-md hover:shadow-lg transition-all">
                      Start Recruiting
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              <Card className="bg-white dark:bg-gray-800 border-2 border-purple-200 dark:border-purple-700 shadow-lg hover:shadow-xl transition-all">
                <CardHeader className="text-center pb-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-purple-200 dark:from-purple-900 dark:to-purple-800 rounded-full flex items-center justify-center mx-auto mb-4 shadow-md">
                    <DollarSign className="w-8 h-8 text-purple-600 dark:text-purple-400" />
                  </div>
                  <CardTitle className="text-xl font-bold text-gray-900 dark:text-white">Earn</CardTitle>
                </CardHeader>
                <CardContent className="text-center pt-0">
                  <p className="text-base mb-6 text-gray-700 dark:text-gray-200 font-medium">Earn 5% commission on all sales plus bonuses and territory rights</p>
                  <Link href="/ambassador-dashboard">
                    <Button className="bg-purple-600 hover:bg-purple-700 dark:bg-purple-500 dark:hover:bg-purple-600 text-white font-semibold px-6 py-2 shadow-md hover:shadow-lg transition-all">
                      View Earnings
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>

            <div className="bg-gradient-to-r from-green-100 to-blue-100 border-2 border-green-300 rounded-lg p-8">
              <h3 className="font-bold text-xl text-green-800 mb-4">💰 Your Potential Monthly Earnings:</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Interactive Calculator */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      How many shops can you recruit? 
                    </label>
                    <input 
                      type="range" 
                      min="5" 
                      max="50" 
                      defaultValue="15"
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                      onChange={(e) => {
                        const shops = parseInt(e.target.value);
                        const avgSales = shops * 850; // Average monthly sales per shop
                        const commission = avgSales * 0.05; // 5% commission
                        const bonus = shops > 25 ? 300 : shops > 15 ? 200 : 100; // Territory bonus
                        const total = commission + bonus;
                        
                        document.getElementById('calc-shops')!.textContent = shops.toString();
                        document.getElementById('calc-commission')!.textContent = `GH₵${commission.toFixed(0)}`;
                        document.getElementById('calc-bonus')!.textContent = `GH₵${bonus}`;
                        document.getElementById('calc-total')!.textContent = `GH₵${total.toFixed(0)}`;
                        
                        // Update progress bar
                        const progress = Math.min((total / 2500) * 100, 100);
                        const progressBar = document.getElementById('earnings-progress') as HTMLDivElement;
                        if (progressBar) {
                          progressBar.style.width = `${progress}%`;
                        }
                      }}
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>5 shops</span>
                      <span id="calc-shops" className="font-bold text-green-600">15</span>
                      <span>50 shops</span>
                    </div>
                  </div>
                  
                  <div className="bg-white rounded-lg p-4 shadow-sm">
                    <h4 className="font-semibold text-gray-800 mb-3">Your Monthly Breakdown:</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Sales Commission (5%):</span>
                        <span id="calc-commission" className="font-semibold text-green-600">GH₵637</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Territory Bonus:</span>
                        <span id="calc-bonus" className="font-semibold text-blue-600">GH₵200</span>
                      </div>
                      <hr className="my-2" />
                      <div className="flex justify-between text-lg font-bold">
                        <span>Total Monthly:</span>
                        <span id="calc-total" className="text-purple-600">GH₵837</span>
                      </div>
                    </div>
                    
                    {/* Gamified Progress Bar */}
                    <div className="mt-4">
                      <div className="flex justify-between text-xs mb-1">
                        <span>Earnings Progress</span>
                        <span className="text-purple-600">Next milestone: GH₵1,000</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div id="earnings-progress" className="bg-gradient-to-r from-green-400 to-purple-500 h-3 rounded-full transition-all duration-500" style={{width: '33%'}}></div>
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        🏆 Recruit 20+ shops to unlock Premium Territory status!
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Achievement Levels */}
                <div>
                  <h4 className="font-semibold text-gray-800 mb-3">🏆 Achievement Levels:</h4>
                  <div className="space-y-3">
                    <div className="flex items-center p-3 bg-white rounded-lg shadow-sm">
                      <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                      <div className="flex-1">
                        <div className="font-medium text-sm">Starter (5-10 shops)</div>
                        <div className="text-xs text-gray-600">GH₵300-600/month</div>
                      </div>
                      <div className="text-xs text-green-600">✅ Unlocked</div>
                    </div>
                    <div className="flex items-center p-3 bg-white rounded-lg shadow-sm">
                      <div className="w-3 h-3 bg-blue-500 rounded-full mr-3"></div>
                      <div className="flex-1">
                        <div className="font-medium text-sm">Rising Star (11-20 shops)</div>
                        <div className="text-xs text-gray-600">GH₵600-1,200/month</div>
                      </div>
                      <div className="text-xs text-blue-600">🎯 Current</div>
                    </div>
                    <div className="flex items-center p-3 bg-gray-50 rounded-lg shadow-sm">
                      <div className="w-3 h-3 bg-purple-400 rounded-full mr-3"></div>
                      <div className="flex-1">
                        <div className="font-medium text-sm">Territory Manager (21-35 shops)</div>
                        <div className="text-xs text-gray-600">GH₵1,200-2,000/month</div>
                      </div>
                      <div className="text-xs text-gray-400">🔒 6 shops to unlock</div>
                    </div>
                    <div className="flex items-center p-3 bg-gray-50 rounded-lg shadow-sm">
                      <div className="w-3 h-3 bg-orange-400 rounded-full mr-3"></div>
                      <div className="flex-1">
                        <div className="font-medium text-sm">Regional Leader (36+ shops)</div>
                        <div className="text-xs text-gray-600">GH₵2,000+ + equity</div>
                      </div>
                      <div className="text-xs text-gray-400">👑 Elite Level</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Social Proof & Success Stories */}
        {userType && (
          <div className="mt-12 bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 rounded-lg p-8">
            <h3 className="text-2xl font-bold text-center mb-6 text-gray-900 dark:text-white">
              🌟 Success Stories from Real Ghanaians
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {userType === 'buyer' && (
                <>
                  <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md">
                    <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full mx-auto mb-3 flex items-center justify-center">
                      <span className="text-xl">👩‍💼</span>
                    </div>
                    <p className="text-sm italic mb-2">"Saved 2 hours every week shopping. No more market stress!"</p>
                    <p className="font-semibold text-blue-600">- Akosua, Accra</p>
                    <div className="text-xs text-green-600 mt-1">💰 Saved GH₵200+ last month</div>
                  </div>
                  <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md">
                    <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-full mx-auto mb-3 flex items-center justify-center">
                      <span className="text-xl">👨‍🔧</span>
                    </div>
                    <p className="text-sm italic mb-2">"Found the exact spare parts I needed at the best price!"</p>
                    <p className="font-semibold text-green-600">- Kwame, Kumasi</p>
                    <div className="text-xs text-green-600 mt-1">⚡ Compare 15+ shops instantly</div>
                  </div>
                  <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md">
                    <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-full mx-auto mb-3 flex items-center justify-center">
                      <span className="text-xl">👨‍👩‍👧‍👦</span>
                    </div>
                    <p className="text-sm italic mb-2">"My family shops smart now. Always get the best deals!"</p>
                    <p className="font-semibold text-purple-600">- Ama, Tema</p>
                    <div className="text-xs text-green-600 mt-1">🏆 Top buyer - 89 purchases</div>
                  </div>
                </>
              )}
              {userType === 'seller' && (
                <>
                  <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md">
                    <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-full mx-auto mb-3 flex items-center justify-center">
                      <span className="text-xl">🏪</span>
                    </div>
                    <p className="text-sm italic mb-2">"Doubled my sales in 3 months! Digital ledger helped me get a loan."</p>
                    <p className="font-semibold text-green-600">- Kofi's Electronics</p>
                    <div className="text-xs text-green-600 mt-1">💰 GH₵15,000 monthly revenue</div>
                  </div>
                  <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md">
                    <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full mx-auto mb-3 flex items-center justify-center">
                      <span className="text-xl">👗</span>
                    </div>
                    <p className="text-sm italic mb-2">"Customers trust me more now. Verified badge brings more business!"</p>
                    <p className="font-semibold text-blue-600">- Grace Fashion Store</p>
                    <div className="text-xs text-green-600 mt-1">⭐ 4.9/5 rating - 340 reviews</div>
                  </div>
                  <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md">
                    <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-full mx-auto mb-3 flex items-center justify-center">
                      <span className="text-xl">🔧</span>
                    </div>
                    <p className="text-sm italic mb-2">"Went from New to Verified in 2 months. Now I handle big orders!"</p>
                    <p className="font-semibold text-purple-600">- Oti Hardware</p>
                    <div className="text-xs text-green-600 mt-1">📈 Credit score: 85/100</div>
                  </div>
                </>
              )}
              {userType === 'ambassador' && (
                <>
                  <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md">
                    <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-full mx-auto mb-3 flex items-center justify-center">
                      <span className="text-xl">👨‍🎓</span>
                    </div>
                    <p className="text-sm italic mb-2">"Earning GH₵1,800/month while helping my community go digital!"</p>
                    <p className="font-semibold text-purple-600">- Samuel, East Legon Ambassador</p>
                    <div className="text-xs text-green-600 mt-1">🏆 42 shops recruited this year</div>
                  </div>
                  <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md">
                    <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-full mx-auto mb-3 flex items-center justify-center">
                      <span className="text-xl">👩‍💼</span>
                    </div>
                    <p className="text-sm italic mb-2">"Started part-time, now it's my main income. Best decision ever!"</p>
                    <p className="font-semibold text-green-600">- Jennifer, Madina Territory</p>
                    <div className="text-xs text-green-600 mt-1">💰 GH₵2,340 last month earnings</div>
                  </div>
                  <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md">
                    <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full mx-auto mb-3 flex items-center justify-center">
                      <span className="text-xl">🎯</span>
                    </div>
                    <p className="text-sm italic mb-2">"From unemployed graduate to territory manager in 6 months!"</p>
                    <p className="font-semibold text-blue-600">- Michael, Tema Ambassador</p>
                    <div className="text-xs text-green-600 mt-1">🚀 Green Tier - Premium Territory</div>
                  </div>
                </>
              )}
            </div>
            
            {/* Urgency Driver */}
            <div className="mt-8 text-center">
              <div className="inline-flex items-center bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300 px-4 py-2 rounded-full text-sm font-medium mb-4">
                <span className="animate-pulse mr-2">🔥</span>
                {userType === 'ambassador' ? 
                  "Only 23 ambassador spots left in Greater Accra this month!" :
                  userType === 'seller' ?
                  "Join 89 new sellers who signed up this week!" :
                  "2,340 new products added just today - don't miss out!"
                }
              </div>
            </div>
          </div>
        )}

        {/* Reset Button */}
        {userType && (
          <div className="text-center mt-8">
            <Button variant="outline" onClick={() => setUserType(null)}>
              Explore Other Journeys
            </Button>
          </div>
        )}

        {/* Platform Features */}
        <div className="mt-16 border-t pt-12">
          <h2 className="text-3xl font-bold text-center mb-8">🌟 Why Empawa Dominates Ghana</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <Phone className="w-5 h-5 mr-2 text-blue-600" />
                  Ghana-First Design
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="text-sm space-y-2">
                  <li>✓ Mobile money integration (MTN, Vodafone)</li>
                  <li>✓ Traditional guarantor system</li>
                  <li>✓ Ghana Card verification</li>
                  <li>✓ Local language support</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <MapPin className="w-5 h-5 mr-2 text-green-600" />
                  Local Network Effects
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="text-sm space-y-2">
                  <li>✓ Ambassador economy creates jobs</li>
                  <li>✓ Market-by-market expansion</li>
                  <li>✓ Community trust building</li>
                  <li>✓ Local relationships matter</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <CreditCard className="w-5 h-5 mr-2 text-purple-600" />
                  Financial Inclusion
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="text-sm space-y-2">
                  <li>✓ Build credit through commerce</li>
                  <li>✓ Access to micro-loans</li>
                  <li>✓ Digital financial services</li>
                  <li>✓ B2B data monetization</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}