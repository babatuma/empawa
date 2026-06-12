import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { 
  User, 
  Phone, 
  MessageSquare, 
  ArrowLeft,
  X
} from 'lucide-react';

interface SellerMarketHeaderProps {
  title?: string;
  showBackButton?: boolean;
  onBackClick?: () => void;
  ambassadorName?: string;
}

export function SellerMarketHeader({ 
  title, 
  showBackButton = false, 
  onBackClick,
  ambassadorName = 'Jennifer'
}: SellerMarketHeaderProps) {
  const [showAmbassadorMenu, setShowAmbassadorMenu] = useState(false);

  const handleCall = () => {
    window.location.href = `tel:+233244999888`;
    setShowAmbassadorMenu(false);
  };

  const handleMessage = () => {
    // Navigate to in-app ambassador chat
    window.location.href = '/ambassador-chat';
    setShowAmbassadorMenu(false);
  };

  return (
    <>
      {/* Header */}
      <div className="bg-black text-white p-6 flex items-center justify-between relative">
        {showBackButton ? (
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-white hover:bg-gray-800 p-2"
            onClick={onBackClick}
            data-testid="back-button"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
        ) : (
          <div className="w-9" />
        )}
        
        {title && (
          <span className="text-xl font-semibold">{title}</span>
        )}
        
        {/* Ambassador Profile Button */}
        <Button
          variant="ghost"
          size="sm"
          className="text-white hover:bg-gray-800 p-2 rounded-full"
          onClick={() => setShowAmbassadorMenu(true)}
          data-testid="ambassador-profile"
        >
          <div className="flex items-center space-x-2">
            <User className="w-5 h-5 text-purple-400" />
            <span className="text-sm text-purple-400">{ambassadorName}</span>
          </div>
        </Button>
      </div>

      {/* Ambassador Menu Overlay */}
      {showAmbassadorMenu && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-3xl p-6 max-w-sm w-full border border-gray-700 relative">
            {/* Close Button */}
            <Button
              variant="ghost"
              size="sm"
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
              onClick={() => setShowAmbassadorMenu(false)}
              data-testid="close-ambassador-menu"
            >
              <X className="w-5 h-5" />
            </Button>

            {/* Ambassador Info */}
            <div className="text-center mb-6 pt-2">
              <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-3">
                <User className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-1">{ambassadorName}</h3>
              <p className="text-purple-400 text-sm">Your Business Partner</p>
              <p className="text-gray-400 text-xs mt-2 leading-relaxed">
                {ambassadorName} helps with customers, payments, and growing your business
              </p>
            </div>

            {/* Contact Options */}
            <div className="space-y-3">
              <Button
                className="w-full h-14 bg-green-600 hover:bg-green-700 text-white rounded-2xl flex items-center justify-center space-x-3"
                onClick={handleCall}
                data-testid="call-ambassador"
              >
                <Phone className="w-5 h-5" />
                <span>Call {ambassadorName}</span>
              </Button>
              
              <Button
                variant="outline"
                className="w-full h-14 border-gray-600 text-white hover:bg-gray-800 rounded-2xl flex items-center justify-center space-x-3"
                onClick={handleMessage}
                data-testid="message-ambassador"
              >
                <MessageSquare className="w-5 h-5" />
                <span>Send Message</span>
              </Button>
            </div>

            {/* Availability Info */}
            <div className="text-center mt-4 text-gray-500 text-xs">
              Available Mon-Sat, 8AM-6PM
            </div>
          </div>
        </div>
      )}
    </>
  );
}