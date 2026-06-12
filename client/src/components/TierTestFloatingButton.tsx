import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { TestTube, User, MessageSquare, ArrowRight } from 'lucide-react';
import { BuyerMessageButtons } from '@/components/BuyerMessageButtons';
import { getTechComfortDisplayInfo } from '@/components/SellerTierSystem';

const quickTestSellers = [
  {
    id: "1",
    name: "Auntie Sarah (Traditional)",
    tier: 'traditional' as const,
    productName: "Fresh Tomatoes",
    price: 5.50,
    route: "→ Jennifer coordinates everything"
  },
  {
    id: "2", 
    name: "Kwame (App-Comfortable)",
    tier: 'comfortable' as const,
    productName: "Phone Cases", 
    price: 25.00,
    route: "→ Direct message + Jennifer backup"
  },
  {
    id: "3",
    name: "Fashion Boss (Tech-Savvy)",
    tier: 'power' as const,
    productName: "Designer Bags",
    price: 120.00,
    route: "→ Direct to seller only"
  }
];

export function TierTestFloatingButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button 
          size="sm" 
          className="fixed bottom-20 right-4 z-50 shadow-lg hover:shadow-xl transition-shadow bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
        >
          <TestTube className="w-4 h-4 mr-1" />
          Test Tiers
        </Button>
      </DialogTrigger>
      
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <TestTube className="w-5 h-5" />
            <span>🧪 Seller Tier System Testing</span>
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="text-sm text-gray-600 dark:text-gray-300 bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
            <strong>💡 How to test:</strong> Click the message buttons below and watch how they route differently based on each seller's tech comfort level!
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {quickTestSellers.map((seller) => {
              const comfortInfo = getTechComfortDisplayInfo(seller.tier);
              
              return (
                <div key={seller.id} className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-center space-x-2">
                    <User className="w-4 h-4" />
                    <span className="font-medium text-sm">{seller.name}</span>
                  </div>
                  
                  <Badge className={`${comfortInfo.color} text-xs`}>
                    {comfortInfo.icon} {comfortInfo.label}
                  </Badge>
                  
                  <div className="text-xs text-gray-600 dark:text-gray-300">
                    {seller.productName} - GH₵{seller.price.toFixed(2)}
                  </div>
                  
                  <BuyerMessageButtons
                    sellerId={seller.id}
                    sellerName={seller.name}
                    productName={seller.productName}
                    productPrice={seller.price}
                    context="product_inquiry"
                    className="w-full text-xs py-1"
                    showPhoneButton={false}
                  />
                  
                  <div className="text-xs text-blue-600 dark:text-blue-400 flex items-center">
                    <ArrowRight className="w-3 h-3 mr-1" />
                    {seller.route}
                  </div>
                </div>
              );
            })}
          </div>
          
          <div className="border-t pt-4 flex justify-between">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => {
                window.location.href = '/test-tiers';
                setIsOpen(false);
              }}
            >
              Full Testing Page
            </Button>
            
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => {
                window.location.href = '/ops/seller-tiers';
                setIsOpen(false);
              }}
            >
              Manage Tiers
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}