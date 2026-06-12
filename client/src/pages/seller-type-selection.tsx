import React from 'react';
import { useLocation } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Store,
  ShoppingBag,
  Users,
  Package,
  ArrowRight,
  Check
} from 'lucide-react';

export default function SellerTypeSelection() {
  const [, setLocation] = useLocation();

  const selectSellerType = (type: 'market' | 'shop') => {
    // Store selection in localStorage for now
    localStorage.setItem('sellerType', type);
    
    // Redirect to appropriate dashboard
    if (type === 'market') {
      setLocation('/seller/market-dashboard');
    } else {
      setLocation('/seller/shop-dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            What type of seller are you?
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            Choose the experience that fits your business
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* MARKET VENDOR - Simple Mode */}
          <Card 
            className="cursor-pointer hover:shadow-xl transition-all duration-300 border-2 hover:border-green-500 group"
            onClick={() => selectSellerType('market')}
          >
            <CardHeader className="text-center pb-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-green-200 transition-colors">
                <ShoppingBag className="w-8 h-8 text-green-600" />
              </div>
              <CardTitle className="text-xl text-green-700">Market Vendor</CardTitle>
              <p className="text-gray-600 text-sm">Perfect for market stalls and small vendors</p>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Check className="w-4 h-4 text-green-500" />
                  <span className="text-sm">Record sales instantly</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Check className="w-4 h-4 text-green-500" />
                  <span className="text-sm">Track who owes you money</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Check className="w-4 h-4 text-green-500" />
                  <span className="text-sm">Ambassador manages your products</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Check className="w-4 h-4 text-green-500" />
                  <span className="text-sm">Ultra-simple interface</span>
                </div>
              </div>
              
              <Button className="w-full bg-green-600 hover:bg-green-700 group-hover:bg-green-700">
                Choose Market Mode
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
              
              <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
                <p className="text-xs text-green-700 dark:text-green-300 text-center">
                  🌟 <strong>Best for:</strong> Market vendors, roadside sellers, small-scale businesses
                </p>
              </div>
            </CardContent>
          </Card>

          {/* SHOP OWNER - Full Control Mode */}
          <Card 
            className="cursor-pointer hover:shadow-xl transition-all duration-300 border-2 hover:border-blue-500 group"
            onClick={() => selectSellerType('shop')}
          >
            <CardHeader className="text-center pb-4">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-blue-200 transition-colors">
                <Store className="w-8 h-8 text-blue-600" />
              </div>
              <CardTitle className="text-xl text-blue-700">Shop Owner</CardTitle>
              <p className="text-gray-600 text-sm">Full business management and control</p>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Check className="w-4 h-4 text-blue-500" />
                  <span className="text-sm">Complete product management</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Check className="w-4 h-4 text-blue-500" />
                  <span className="text-sm">Inventory tracking</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Check className="w-4 h-4 text-blue-500" />
                  <span className="text-sm">Business analytics</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Check className="w-4 h-4 text-blue-500" />
                  <span className="text-sm">Ambassador business advisor</span>
                </div>
              </div>
              
              <Button className="w-full bg-blue-600 hover:bg-blue-700 group-hover:bg-blue-700">
                Choose Shop Mode
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
              
              <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                <p className="text-xs text-blue-700 dark:text-blue-300 text-center">
                  🏪 <strong>Best for:</strong> Established shops, multiple products, full business control
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bottom Note */}
        <div className="text-center mt-8">
          <p className="text-gray-500 text-sm">
            Don't worry - you can always change this later in settings
          </p>
        </div>
      </div>
    </div>
  );
}