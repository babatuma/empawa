import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { 
  Zap, 
  Search, 
  Heart, 
  Trophy, 
  Phone, 
  CreditCard, 
  Timer, 
  Users,
  Award,
  Star,
  ShoppingCart,
  TrendingUp,
  Bell,
  Filter,
  MapPin
} from "lucide-react";

export default function FeatureDemo() {
  const [activeDemo, setActiveDemo] = useState("credit");

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            ✨ Empawa Feature Showcase ✨
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            All the social commerce enhancements in one place
          </p>
        </div>

        <Tabs value={activeDemo} onValueChange={setActiveDemo} className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="credit">Credit Score</TabsTrigger>
            <TabsTrigger value="auctions">Live Auctions</TabsTrigger>
            <TabsTrigger value="mobile">Mobile Money</TabsTrigger>
            <TabsTrigger value="gamification">Gamification</TabsTrigger>
            <TabsTrigger value="search">Enhanced Search</TabsTrigger>
          </TabsList>

          {/* Credit Score Integration */}
          <TabsContent value="credit" className="space-y-6">
            <Card className="border-green-200">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Zap className="w-6 h-6 text-green-600" />
                  <span>Silent Credit Scoring</span>
                  <Badge className="bg-green-100 text-green-800">✅ Implemented</Badge>
                </CardTitle>
                <CardDescription>
                  Credit building integrated into seller workflow - no technical "flywheel" concept
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                  <div className="text-center">
                    <div className="text-4xl font-bold text-green-600 mb-2">78</div>
                    <div className="text-sm text-gray-600">Credit Score</div>
                    <Badge className="bg-green-100 text-green-800 text-xs mt-1">
                      +12 this month
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Loan Eligibility</span>
                      <span>80 target</span>
                    </div>
                    <Progress value={97.5} className="h-3" />
                    <p className="text-xs text-center">2 points to GHS 7,500 loan</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">GHS 7,500</div>
                    <div className="text-sm text-gray-600">Loan Amount</div>
                    <Link href="/record-sale">
                      <Button size="sm" className="mt-2 bg-green-600">
                        Record Sale →
                      </Button>
                    </Link>
                  </div>
                </div>
                <div className="border-t pt-4 grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="font-semibold text-green-600">94.2%</div>
                    <div className="text-xs text-gray-600">On-Time Rate</div>
                  </div>
                  <div>
                    <div className="font-semibold text-blue-600">47</div>
                    <div className="text-xs text-gray-600">Customers</div>
                  </div>
                  <div>
                    <div className="font-semibold text-purple-600">GHS 103</div>
                    <div className="text-xs text-gray-600">Avg Sale</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Live Auctions */}
          <TabsContent value="auctions" className="space-y-6">
            <Card className="border-orange-200">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Timer className="w-6 h-6 text-orange-600" />
                  <span>Live Auctions</span>
                  <Badge className="bg-orange-100 text-orange-800">🔧 Backend Ready</Badge>
                </CardTitle>
                <CardDescription>
                  Real-time bidding with countdown timers and social engagement
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-orange-50 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold">Kente Fabric Auction</h3>
                    <Badge className="bg-red-100 text-red-800 animate-pulse">
                      <Timer className="w-3 h-3 mr-1" />
                      2h 15m left
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Current Bid</p>
                      <p className="text-2xl font-bold text-orange-600">GHS 450</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Bidders</p>
                      <p className="text-lg font-semibold">23 active</p>
                    </div>
                  </div>
                  <div className="flex justify-between items-center mt-4">
                    <div className="flex -space-x-2">
                      <div className="w-8 h-8 bg-gray-300 rounded-full border-2 border-white"></div>
                      <div className="w-8 h-8 bg-gray-400 rounded-full border-2 border-white"></div>
                      <div className="w-8 h-8 bg-gray-500 rounded-full border-2 border-white"></div>
                      <div className="w-8 h-8 bg-gray-600 rounded-full border-2 border-white flex items-center justify-center text-white text-xs">
                        +20
                      </div>
                    </div>
                    <Button size="sm" className="bg-orange-600">Place Bid</Button>
                  </div>
                </div>
                <Link href="/auctions">
                  <Button variant="outline" className="w-full">
                    View All Live Auctions
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Mobile Money Integration */}
          <TabsContent value="mobile" className="space-y-6">
            <Card className="border-blue-200">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Phone className="w-6 h-6 text-blue-600" />
                  <span>Mobile Money Integration</span>
                  <Badge className="bg-blue-100 text-blue-800">✅ Implemented</Badge>
                </CardTitle>
                <CardDescription>
                  MTN Mobile Money, Vodafone Cash, and AirtelTigo support
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <Card className="bg-yellow-50 border-yellow-200">
                    <CardContent className="p-4 text-center">
                      <Phone className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
                      <h4 className="font-semibold text-yellow-800">MTN MoMo</h4>
                      <p className="text-xs text-yellow-700">Real-time payments</p>
                      <Badge className="bg-green-100 text-green-800 text-xs mt-2">
                        Active
                      </Badge>
                    </CardContent>
                  </Card>
                  <Card className="bg-red-50 border-red-200">
                    <CardContent className="p-4 text-center">
                      <CreditCard className="w-8 h-8 text-red-600 mx-auto mb-2" />
                      <h4 className="font-semibold text-red-800">Vodafone Cash</h4>
                      <p className="text-xs text-red-700">Instant transfers</p>
                      <Badge className="bg-green-100 text-green-800 text-xs mt-2">
                        Active
                      </Badge>
                    </CardContent>
                  </Card>
                  <Card className="bg-orange-50 border-orange-200">
                    <CardContent className="p-4 text-center">
                      <Phone className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                      <h4 className="font-semibold text-orange-800">AirtelTigo</h4>
                      <p className="text-xs text-orange-700">Quick checkout</p>
                      <Badge className="bg-green-100 text-green-800 text-xs mt-2">
                        Active
                      </Badge>
                    </CardContent>
                  </Card>
                </div>
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-semibold mb-2">Payment Status Tracking</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Payment to Ama's Fashion</span>
                      <Badge className="bg-green-100 text-green-800">Completed</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">GHS 150 - Kente purchase</span>
                      <Badge className="bg-yellow-100 text-yellow-800">Processing</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Gamification & Rewards */}
          <TabsContent value="gamification" className="space-y-6">
            <Card className="border-purple-200">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Trophy className="w-6 h-6 text-purple-600" />
                  <span>Gamification & Rewards</span>
                  <Badge className="bg-purple-100 text-purple-800">✅ Implemented</Badge>
                </CardTitle>
                <CardDescription>
                  Buyer levels, achievement badges, and Empawa Coins reward system
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Buyer Level System */}
                <div className="bg-purple-50 p-4 rounded-lg">
                  <h4 className="font-semibold mb-3 flex items-center">
                    <Award className="w-4 h-4 mr-2" />
                    Your Level: Silver
                  </h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Progress to Gold</span>
                      <span>750 / 1000 points</span>
                    </div>
                    <Progress value={75} className="h-2" />
                    <p className="text-xs text-purple-700">250 points to Gold level</p>
                  </div>
                </div>

                {/* Achievement Badges */}
                <div>
                  <h4 className="font-semibold mb-3">Achievement Badges</h4>
                  <div className="grid grid-cols-4 gap-3">
                    <div className="text-center">
                      <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-1">
                        <Star className="w-6 h-6 text-green-600" />
                      </div>
                      <p className="text-xs">First Purchase</p>
                    </div>
                    <div className="text-center">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-1">
                        <ShoppingCart className="w-6 h-6 text-blue-600" />
                      </div>
                      <p className="text-xs">Shopping Spree</p>
                    </div>
                    <div className="text-center">
                      <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-1">
                        <Heart className="w-6 h-6 text-yellow-600" />
                      </div>
                      <p className="text-xs">Social Butterfly</p>
                    </div>
                    <div className="text-center opacity-50">
                      <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-1">
                        <TrendingUp className="w-6 h-6 text-gray-400" />
                      </div>
                      <p className="text-xs">Credit Builder</p>
                    </div>
                  </div>
                </div>

                {/* Empawa Coins */}
                <div className="bg-yellow-50 p-4 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="font-semibold">Empawa Coins</h4>
                    <div className="text-2xl font-bold text-yellow-600">1,250</div>
                  </div>
                  <p className="text-sm text-yellow-700 mb-3">Earn coins through purchases, reviews, and social engagement</p>
                  <Button size="sm" className="bg-yellow-600 text-white w-full">
                    Redeem Rewards
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Enhanced Search */}
          <TabsContent value="search" className="space-y-6">
            <Card className="border-indigo-200">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Search className="w-6 h-6 text-indigo-600" />
                  <span>Enhanced Search & Filtering</span>
                  <Badge className="bg-indigo-100 text-indigo-800">✅ Implemented</Badge>
                </CardTitle>
                <CardDescription>
                  Advanced filtering with location, price, and social metrics
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-indigo-50 p-4 rounded-lg">
                    <h4 className="font-semibold mb-2 flex items-center">
                      <Filter className="w-4 h-4 mr-2" />
                      Smart Filters
                    </h4>
                    <div className="space-y-2">
                      <div className="flex items-center text-sm">
                        <MapPin className="w-4 h-4 text-indigo-600 mr-2" />
                        <span>Location-based search</span>
                      </div>
                      <div className="flex items-center text-sm">
                        <TrendingUp className="w-4 h-4 text-indigo-600 mr-2" />
                        <span>Social popularity ranking</span>
                      </div>
                      <div className="flex items-center text-sm">
                        <Star className="w-4 h-4 text-indigo-600 mr-2" />
                        <span>Seller rating filter</span>
                      </div>
                    </div>
                  </div>
                  <div className="bg-indigo-50 p-4 rounded-lg">
                    <h4 className="font-semibold mb-2 flex items-center">
                      <Bell className="w-4 h-4 mr-2" />
                      Price Alerts
                    </h4>
                    <div className="space-y-2">
                      <div className="text-sm">
                        <div className="flex justify-between">
                          <span>Kente Cloth</span>
                          <Badge className="bg-green-100 text-green-800">Active</Badge>
                        </div>
                        <p className="text-xs text-gray-600">Alert when under GHS 200</p>
                      </div>
                      <div className="text-sm">
                        <div className="flex justify-between">
                          <span>Electronics</span>
                          <Badge className="bg-yellow-100 text-yellow-800">Watching</Badge>
                        </div>
                        <p className="text-xs text-gray-600">Monitor 5% price drops</p>
                      </div>
                    </div>
                  </div>
                </div>
                <Link href="/enhanced-search">
                  <Button variant="outline" className="w-full">
                    Try Advanced Search
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Quick Navigation */}
        <Card className="bg-green-50 border-green-200">
          <CardContent className="p-6">
            <h3 className="font-bold text-lg mb-4 text-center">🚀 Quick Access to Features</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Link href="/seller">
                <Button variant="outline" className="w-full h-16 flex flex-col">
                  <Zap className="w-5 h-5 mb-1" />
                  <span className="text-xs">Credit Dashboard</span>
                </Button>
              </Link>
              <Link href="/auctions">
                <Button variant="outline" className="w-full h-16 flex flex-col">
                  <Timer className="w-5 h-5 mb-1" />
                  <span className="text-xs">Live Auctions</span>
                </Button>
              </Link>
              <Link href="/credit-payment">
                <Button variant="outline" className="w-full h-16 flex flex-col">
                  <Phone className="w-5 h-5 mb-1" />
                  <span className="text-xs">Mobile Payments</span>
                </Button>
              </Link>
              <Link href="/enhanced-search">
                <Button variant="outline" className="w-full h-16 flex flex-col">
                  <Search className="w-5 h-5 mb-1" />
                  <span className="text-xs">Smart Search</span>
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}