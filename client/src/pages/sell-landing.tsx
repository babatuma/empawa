import { useState } from "react";
import { Link } from "wouter";
import { 
  Plus, 
  BarChart3, 
  TrendingUp, 
  Users, 
  MapPin,
  ArrowRight,
  CheckCircle,
  Star,
  Smartphone
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";

export default function SellLanding() {
  const { user } = useAuth();

  const benefits = [
    {
      icon: <TrendingUp className="w-6 h-6 text-green-500" />,
      title: "Smart Pricing Intelligence",
      description: "Know exactly what to charge with real-time market data from across Ghana"
    },
    {
      icon: <Users className="w-6 h-6 text-blue-500" />,
      title: "Ready Customer Base",
      description: "Connect with thousands of buyers already searching for your products"
    },
    {
      icon: <Smartphone className="w-6 h-6 text-purple-500" />,
      title: "Mobile-First Sales",
      description: "Record sales, track inventory, and manage customers from your phone"
    },
    {
      icon: <BarChart3 className="w-6 h-6 text-orange-500" />,
      title: "Financial Insights",
      description: "Build your credit profile and access financial services as you grow"
    }
  ];

  const quickActions = [
    {
      title: "Add Your First Product",
      description: "List your products and start selling today",
      icon: <Plus className="w-5 h-5" />,
      href: "/seller/add-product",
      primary: true
    },
    {
      title: "View Market Prices",
      description: "Check what others are charging",
      icon: <BarChart3 className="w-5 h-5" />,
      href: "/",
      primary: false
    },
    {
      title: "Seller Dashboard",
      description: "Track your sales and performance",
      icon: <TrendingUp className="w-5 h-5" />,
      href: "/seller-dashboard-mvp",
      primary: false
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 pb-24">
      <div className="max-w-4xl mx-auto">
        
        {/* Hero Section - Seller-Optimized */}
        <div className="bg-gradient-to-r from-green-500 to-blue-500 text-white p-8 text-center">
          <div className="text-4xl mb-4">🛍️ 🇬🇭</div>
          <h1 className="text-3xl font-bold mb-2">
            Start Selling on Ghana's Smart Marketplace
          </h1>
          <p className="text-white/90 text-lg mb-4">
            Join thousands of sellers using intelligent pricing and reaching more customers
          </p>
          <div className="flex items-center justify-center gap-4 text-sm text-white/80 mb-6">
            <span>📱 Mobile-First</span>
            <span>💰 Smart Pricing</span>
            <span>🏦 Build Credit</span>
            <span>🚀 Grow Fast</span>
          </div>
          
          {!user ? (
            <Link href="/signup?role=seller">
              <Button size="lg" className="bg-white text-green-600 hover:bg-gray-100 font-semibold px-8">
                Start Selling Free <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          ) : (
            <Link href="/seller/add-product">
              <Button size="lg" className="bg-white text-green-600 hover:bg-gray-100 font-semibold px-8">
                Add Your First Product <Plus className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          )}
        </div>

        <div className="p-6 space-y-8">
          
          {/* Quick Actions for Sellers */}
          {user && user.role === 'seller' && (
            <div>
              <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {quickActions.map((action, index) => (
                  <Link key={index} href={action.href}>
                    <Card className={`cursor-pointer transition-all hover:shadow-lg ${
                      action.primary ? 'ring-2 ring-green-500 bg-green-50 dark:bg-green-900/20' : ''
                    }`}>
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3 mb-2">
                          <div className={`p-2 rounded-lg ${
                            action.primary ? 'bg-green-500 text-white' : 'bg-gray-100 dark:bg-gray-700'
                          }`}>
                            {action.icon}
                          </div>
                          <div className="font-semibold">{action.title}</div>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{action.description}</p>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Why Sell Here? */}
          <div>
            <h2 className="text-2xl font-bold mb-6 text-center">Why Choose Empawa?</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {benefits.map((benefit, index) => (
                <Card key={index} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        {benefit.icon}
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg mb-2">{benefit.title}</h3>
                        <p className="text-gray-600 dark:text-gray-400">{benefit.description}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Success Stories */}
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-bold mb-4">Seller Success Stories</h2>
            <div className="space-y-4">
              <div className="border-l-4 border-green-500 pl-4">
                <p className="font-medium">"Increased my sales by 40% in the first month!"</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">- Ama, Tomato Seller, Kumasi</p>
              </div>
              <div className="border-l-4 border-blue-500 pl-4">
                <p className="font-medium">"Smart pricing helped me stay competitive and profitable"</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">- Kwame, Rice Trader, Tamale</p>
              </div>
              <div className="border-l-4 border-purple-500 pl-4">
                <p className="font-medium">"Got my first business loan thanks to my Empawa credit score"</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">- Efua, Gari Seller, Accra</p>
              </div>
            </div>
          </div>

          {/* Call to Action */}
          <div className="text-center bg-gradient-to-r from-green-100 to-blue-100 dark:from-gray-800 dark:to-gray-700 rounded-lg p-8">
            <h2 className="text-2xl font-bold mb-4">Ready to Start Selling?</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Join Ghana's smartest marketplace and grow your business with intelligent tools
            </p>
            {!user ? (
              <Link href="/signup?role=seller">
                <Button size="lg" className="bg-green-500 hover:bg-green-600 text-white px-8">
                  Sign Up as Seller <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
            ) : (
              <Link href="/seller-dashboard-mvp">
                <Button size="lg" className="bg-green-500 hover:bg-green-600 text-white px-8">
                  Go to Dashboard <BarChart3 className="w-5 h-5 ml-2" />
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}