import React, { useState } from 'react';
import { Link } from 'wouter';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Store, 
  Star,
  Shield,
  Users,
  QrCode,
  Share2,
  ArrowLeft,
  Copy,
  Phone,
  Sparkles,
  TrendingUp
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';

export default function SellerShopMarketMode() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [showQR, setShowQR] = useState(false);
  
  // Mock seller reputation data
  const shopData = {
    shopName: "Mama Akosua's Store",
    location: "East Legon, Accra", 
    phone: "+233244123456",
    verified: true,
    rating: 4.8,
    totalCustomers: 1247,
    responseRate: 97,
    shopHandle: "mama-akosua-rice"
  };

  const shareShop = async () => {
    const shopUrl = `${window.location.origin}/seller/${shopData.shopHandle}`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: shopData.shopName,
          text: `Check out ${shopData.shopName} on Empawa!`,
          url: shopUrl,
        });
      } catch (err) {
        console.log('Share cancelled');
      }
    } else {
      navigator.clipboard.writeText(shopUrl);
      toast({
        title: "Shop link copied! 📋",
        description: "Share with customers so they can find you easily",
        duration: 3000,
      });
    }
  };

  const generateQRCode = () => {
    // In a real implementation, this would generate a proper QR code
    // For now, we'll show a placeholder and copy the link
    const shopUrl = `${window.location.origin}/seller/${shopData.shopHandle}`;
    navigator.clipboard.writeText(shopUrl);
    toast({
      title: "QR Code Ready! 📱",
      description: "Shop link copied - customers can scan to find you",
      duration: 3000,
    });
    setShowQR(true);
  };

  return (
    <div className="min-h-screen bg-black pb-24">
      <div className="max-w-md mx-auto">
        
        {/* Header - Cash App Style Minimal */}
        <div className="bg-black text-white p-6 flex items-center justify-between">
          <Link href="/seller">
            <Button variant="ghost" size="sm" className="text-white hover:bg-gray-800 p-2">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-yellow-400" />
            <span className="text-lg font-light">My Reputation</span>
          </div>
          <div className="w-9" /> {/* Spacer */}
        </div>

        {/* MASSIVE TRUST SCORE - Cash App Balance Style */}
        <div className="bg-black text-white px-6 pb-8">
          <div className="text-center">
            {/* Giant Rating Like Cash App Balance */}
            <div className="flex items-center justify-center mb-4">
              <Star className="w-12 h-12 fill-yellow-400 text-yellow-400 mr-3" />
              <div className="text-7xl font-light text-white tracking-tight">
                {shopData.rating}
              </div>
            </div>
            
            <div className="text-gray-400 text-xl font-light mb-2">Customer Rating</div>
            
            {/* Trending Indicator */}
            <div className="flex items-center justify-center space-x-2 mb-6">
              <TrendingUp className="w-4 h-4 text-green-400" />
              <span className="text-green-400 text-sm font-medium">+0.2 this month</span>
            </div>

            {/* Social Proof - Cash App Card Style */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-gray-900 rounded-2xl p-4 text-center border border-gray-800">
                <div className="text-2xl font-bold text-white">{shopData.totalCustomers.toLocaleString()}</div>
                <div className="text-gray-400 text-sm">Happy Customers</div>
              </div>
              <div className="bg-gray-900 rounded-2xl p-4 text-center border border-gray-800">
                <div className="text-2xl font-bold text-white">{shopData.responseRate}%</div>
                <div className="text-gray-400 text-sm">Response Rate</div>
              </div>
            </div>
          </div>
        </div>

        {/* ACTION BUTTONS - Cash App Style Single Purpose */}
        <div className="px-6 space-y-4">
          
          {/* Primary Action - Share (Like Cash App's Send Money) */}
          <Button 
            size="lg" 
            className="w-full h-16 bg-white text-black hover:bg-gray-100 border-0 text-xl font-semibold rounded-full transition-all duration-200 active:scale-95 shadow-lg"
            data-testid="button-share-shop"
            onClick={shareShop}
          >
            <Share2 className="w-6 h-6 mr-3" />
            Share My Shop
          </Button>

          {/* Secondary Action - QR Code (Progressive Disclosure) */}
          {!showQR && (
            <Button 
              size="lg" 
              variant="outline"
              className="w-full h-14 bg-transparent text-white border-gray-700 hover:bg-gray-900 text-lg font-medium rounded-full transition-all duration-200"
              data-testid="button-generate-qr"
              onClick={generateQRCode}
            >
              <QrCode className="w-5 h-5 mr-3" />
              Show QR Code
            </Button>
          )}

          {/* QR Code Display - Cash App Receipt Style */}
          {showQR && (
            <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
              <div className="bg-gray-50 p-4 text-center border-b">
                <div className="text-lg font-bold text-gray-800">Your Shop Code</div>
                <div className="text-sm text-gray-600">Let customers scan to find you</div>
              </div>
              
              <div className="p-8 text-center">
                {/* QR Code - Larger, more prominent */}
                <div className="w-56 h-56 mx-auto bg-gray-50 border border-gray-200 rounded-2xl flex items-center justify-center mb-6">
                  <div className="text-center">
                    <QrCode className="w-20 h-20 mx-auto text-gray-600 mb-3" />
                    <div className="text-xs text-gray-500">QR Code for</div>
                    <div className="text-sm font-bold text-gray-800">{shopData.shopName}</div>
                  </div>
                </div>
                
                {/* Simple instruction */}
                <div className="text-base text-gray-700 font-medium mb-6">
                  Show this to customers
                </div>
                
                {/* Close button */}
                <Button 
                  variant="ghost" 
                  size="lg"
                  onClick={() => setShowQR(false)}
                  className="text-gray-600 hover:bg-gray-100 rounded-full w-full"
                >
                  Done
                </Button>
              </div>
            </div>
          )}

          {/* Confidence Builder - Success Message */}
          <div className="bg-gray-900 rounded-3xl p-6 border border-gray-800">
            <div className="text-center space-y-3">
              <div className="flex items-center justify-center space-x-2">
                <Sparkles className="w-5 h-5 text-yellow-400" />
                <span className="text-white font-medium">You're doing great!</span>
              </div>
              
              <div className="text-gray-400 text-sm leading-relaxed">
                Your ambassador handles all technical updates.<br/>
                Focus on making sales and building relationships.
              </div>
              
              {/* Contact Info - Simplified */}
              <div className="pt-4 border-t border-gray-800">
                <div className="flex items-center justify-center space-x-3">
                  <Phone className="w-4 h-4 text-gray-500" />
                  <span className="text-gray-300 text-sm">{user?.phone}</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}