import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  User, 
  Settings, 
  MessageSquare, 
  Phone,
  ShoppingCart
} from 'lucide-react';
import { BuyerMessageButtons } from '@/components/BuyerMessageButtons';
import { getTierDisplayInfo, getTechComfortDisplayInfo } from '@/components/SellerTierSystem';

const testSellers = [
  {
    id: "1",
    name: "Auntie Sarah",
    tier: 'traditional' as const,
    description: "Traditional market vendor - all messages go through Jennifer",
    productName: "Fresh Tomatoes",
    price: 5.50,
    location: "Kejetia Market"
  },
  {
    id: "2", 
    name: "Kwame Electronics",
    tier: 'comfortable' as const,
    description: "App-comfortable seller - can handle direct messages with coaching",
    productName: "Phone Cases",
    price: 25.00,
    location: "Adum Shopping Center"
  },
  {
    id: "3",
    name: "Fashion Boss",
    tier: 'power' as const,
    description: "Tech-savvy seller - full direct messaging capabilities",
    productName: "Designer Bags",
    price: 120.00,
    location: "Online Store"
  }
];

export function TierTestingSwitcher() {
  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold mb-2">🧪 Test Seller Tier System</h2>
        <p className="text-gray-600 dark:text-gray-300">
          Click the message buttons below to see how routing changes based on seller tier
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {testSellers.map((seller) => {
          const comfortInfo = getTechComfortDisplayInfo(seller.tier);
          
          return (
            <Card key={seller.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                    <User className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{seller.name}</CardTitle>
                    <Badge className={comfortInfo.color}>
                      {comfortInfo.icon} {comfortInfo.label}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <div className="text-sm text-gray-600 dark:text-gray-300">
                  {seller.description}
                </div>
                
                {/* Product Info */}
                <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
                  <div className="font-medium">{seller.productName}</div>
                  <div className="text-green-600 font-bold">GH₵{seller.price.toFixed(2)}</div>
                  <div className="text-xs text-gray-500">{seller.location}</div>
                </div>
                
                {/* Messaging Buttons - The tier system in action! */}
                <div className="space-y-2">
                  <div className="text-sm font-medium mb-2">Try messaging this seller:</div>
                  
                  <BuyerMessageButtons
                    sellerId={seller.id}
                    sellerName={seller.name}
                    productName={seller.productName}
                    productPrice={seller.price}
                    context="product_inquiry"
                    className="w-full"
                  />
                  
                  <BuyerMessageButtons
                    sellerId={seller.id}
                    sellerName={seller.name}
                    productName={seller.productName}
                    productPrice={seller.price}
                    context="want_to_buy"
                    className="w-full"
                  />
                </div>
                
                {/* Expected Routing */}
                <div className="text-xs bg-blue-50 dark:bg-blue-900/20 p-2 rounded border-l-4 border-blue-400">
                  <strong>Expected Route:</strong> {
                    seller.tier === 'traditional' ? 'Through Jennifer' :
                    seller.tier === 'comfortable' ? 'Direct + Jennifer Backup' :
                    'Direct to Seller'
                  }
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
      
      {/* Navigation to Management */}
      <div className="text-center pt-8 border-t">
        <Button 
          variant="outline" 
          className="mr-4"
          onClick={() => window.location.href = '/ops/seller-tiers'}
        >
          <Settings className="w-4 h-4 mr-2" />
          Manage Seller Tiers
        </Button>
        
        <Button 
          variant="outline"
          onClick={() => window.location.href = '/ops'}
        >
          <User className="w-4 h-4 mr-2" />
          Ops Console
        </Button>
      </div>
    </div>
  );
}