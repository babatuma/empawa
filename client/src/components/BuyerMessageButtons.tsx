import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { 
  MessageSquare, 
  Phone, 
  ShoppingCart, 
  DollarSign,
  Clock,
  Zap,
  Receipt
} from 'lucide-react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { SellerTierSystem, type SellerTierProfile } from '@/components/SellerTierSystem';
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";

interface BuyerMessageButtonsProps {
  sellerId: string;
  sellerName: string;
  productName?: string;
  productPrice?: number;
  context: 'product_inquiry' | 'price_check' | 'want_to_buy' | 'delivery_question';
  className?: string;
  showPhoneButton?: boolean;
}

export function BuyerMessageButtons({ 
  sellerId, 
  sellerName, 
  productName, 
  productPrice,
  context,
  className = "",
  showPhoneButton = true
}: BuyerMessageButtonsProps) {
  const { toast } = useToast();
  const { user } = useAuth();
  const [isCreatingConversation, setIsCreatingConversation] = useState(false);
  
  // Check for active reference codes
  const { data: referenceCodes = [] } = useQuery({
    queryKey: ['/api/reference-transactions/buyer'],
    enabled: !!user
  });
  
  const hasActiveCodes = referenceCodes.filter((code: any) => 
    ['pending', 'contacted', 'negotiating'].includes(code.status) && 
    new Date(code.expiresAt) > new Date()
  ).length > 0;

  // Get seller tier profile to determine messaging route
  const { data: sellerProfile, isLoading: profileLoading } = useQuery({
    queryKey: [`seller-profile-${sellerId}`],
    queryFn: async () => {
      console.log('🔧 Fetching seller profile for:', sellerId);
      
      // Direct fetch to bypass default query client issues
      const response = await fetch(`/api/sellers/${sellerId}/tier-profile`);
      if (!response.ok) {
        throw new Error(`Failed to fetch seller profile: ${response.status}`);
      }
      
      const result = await response.json();
      console.log('🔧 API returned seller profile:', result);
      return result;
    },
  });

  // Smart routing based on seller tier
  const createConversationMutation = useMutation({
    mutationFn: async ({ message, context }: { message: string; context: string }) => {
      console.log('🔧 Starting API call with:', { sellerId, message, context });
      console.log('🔧 Raw seller profile:', sellerProfile);
      
      // Determine routing based on seller profile (store for reuse)
      const routingInfo = { routeType: 'ambassador' as const }; // Default
      
      if (sellerProfile && sellerProfile.techComfort) {
        console.log('🔧 Tech comfort:', sellerProfile.techComfort);
        if (sellerProfile.techComfort === 'comfortable' || sellerProfile.techComfort === 'power') {
          routingInfo.routeType = 'direct';
        }
      }

      console.log('🔧 Final routing decision:', routingInfo);

      if (routingInfo?.routeType === 'direct') {
        // Direct to seller with smart context
        console.log('🔧 Making direct conversation API call');
        try {
          const response = await apiRequest('/api/conversations/create-with-context', 'POST', {
            sellerId: parseInt(sellerId),
            initialMessage: message,
            context,
            productName,
            productPrice
          });
          console.log('🔧 Direct API response:', response);
          return response;
        } catch (error) {
          console.error('🔧 Direct API error:', error);
          throw error;
        }
      } else {
        // Route through Jennifer (ambassador or hybrid)
        console.log('🔧 Making ambassador coordination API call');
        try {
          const response = await apiRequest('/api/ambassador/coordinate-buyer-request', 'POST', {
            sellerId: parseInt(sellerId),
            sellerName,
            buyerMessage: message,
            context,
            productName,
            productPrice,
            routingType: routingInfo?.routeType || 'ambassador'
          });
          console.log('🔧 Ambassador API response:', response);
          return response;
        } catch (error) {
          console.error('🔧 Ambassador API error:', error);
          throw error;
        }
      }
    },
    onSuccess: (data, variables) => {
      console.log('✅ Message sent successfully:', data);
      // Get routing decision from seller profile
      const routingInfo = sellerProfile ? 
        SellerTierSystem.getMessagingRoute(sellerProfile) : 
        { routeType: 'ambassador' as const };

      console.log('🔄 Routing decision:', routingInfo);
      const { message } = variables;

      // Always route through Fatima first for consistent UX
      const requestId = (data as any).requestId || (data as any).conversationId || Date.now();
      console.log('💬 Routing all messages through Fatima:', requestId);
      
      // Navigate to unified Fatima chat with full context
      const params = new URLSearchParams({
        sellerId: sellerId.toString(),
        sellerName: sellerName,
        message: message,
        product: productName || '',
        price: productPrice?.toString() || '',
        context: context,
        routingType: routingInfo?.routeType || 'ambassador'
      });
      console.log('🔧 Fatima chat params:', params.toString());
      console.log('🔧 About to navigate to:', `/fatima-chat?${params.toString()}`);
      window.location.href = `/fatima-chat?${params.toString()}`;
      
      toast({
        title: "Connected to Fatima!",
        description: `Fatima is coordinating your request with ${sellerName}.`,
        variant: "default",
      });
    },
    onError: (error) => {
      console.error('❌ Message sending failed:', error);
      toast({
        title: "Failed to send message",
        description: "Please try again or call directly.",
        variant: "destructive",
      });
      setIsCreatingConversation(false);
    }
  });

  const getContextMessage = () => {
    // Get routing decision from seller profile
    const routingInfo = sellerProfile ? 
      SellerTierSystem.getMessagingRoute(sellerProfile) : 
      { routeType: 'ambassador' as const };

    if (routingInfo?.routeType === 'direct') {
      // Direct messages to seller
      switch (context) {
        case 'product_inquiry':
          return `Hi! I'm interested in your ${productName}. Is it still available?`;
        case 'price_check':
          return `Hi ${sellerName}! What's your current price for ${productName}?`;
        case 'want_to_buy':
          return `Hi! I want to buy your ${productName} at GH₵${productPrice?.toFixed(2)}. When can I get it?`;
        case 'delivery_question':
          return `Hi ${sellerName}! Do you deliver ${productName}? What are your delivery charges?`;
        default:
          return `Hi ${sellerName}! I'm interested in your ${productName}.`;
      }
    } else {
      // Messages through Jennifer
      switch (context) {
        case 'product_inquiry':
          return `Hi Jennifer! I'm interested in ${productName} from ${sellerName}. Is it still available?`;
        case 'price_check':
          return `Hi Jennifer! Can you check the current price for ${productName} from ${sellerName}?`;
        case 'want_to_buy':
          return `Hi Jennifer! I want to buy ${productName} from ${sellerName} at GH₵${productPrice?.toFixed(2)}. Can you coordinate this?`;
        case 'delivery_question':
          return `Hi Jennifer! Does ${sellerName} deliver ${productName}? What are the delivery charges?`;
        default:
          return `Hi Jennifer! I'm interested in ${productName} from ${sellerName}. Can you help?`;
      }
    }
  };

  const getButtonText = () => {
    const routingInfo = sellerProfile ? 
      SellerTierSystem.getMessagingRoute(sellerProfile) : 
      { routeType: 'ambassador' as const };

    const isDirect = routingInfo?.routeType === 'direct';

    switch (context) {
      case 'product_inquiry':
        return isDirect ? 'Ask Seller' : 'Ask Jennifer';
      case 'price_check':
        return 'Get Price';
      case 'want_to_buy':
        return 'Buy Now';
      case 'delivery_question':
        return 'Ask Delivery';
      default:
        return isDirect ? 'Message Seller' : 'Ask Jennifer';
    }
  };

  const getButtonIcon = () => {
    switch (context) {
      case 'product_inquiry':
        return <MessageSquare className="w-4 h-4" />;
      case 'price_check':
        return <DollarSign className="w-4 h-4" />;
      case 'want_to_buy':
        return <ShoppingCart className="w-4 h-4" />;
      case 'delivery_question':
        return <Clock className="w-4 h-4" />;
      default:
        return <MessageSquare className="w-4 h-4" />;
    }
  };

  const handleQuickMessage = () => {
    setIsCreatingConversation(true);
    const message = getContextMessage();
    console.log('🔍 Starting message flow:', { sellerId, sellerName, context, message });
    console.log('🔍 Seller profile available:', sellerProfile);
    createConversationMutation.mutate({ message, context });
  };

  const handleCall = () => {
    // Call Jennifer (ambassador) instead of seller directly
    window.location.href = `tel:+233244999888`;
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex space-x-2">
        <Button
          onClick={handleQuickMessage}
          disabled={isCreatingConversation}
          size="sm"
          className="flex-1 bg-green-600 hover:bg-green-700 text-white h-8 text-xs"
          data-testid={`message-seller-${sellerId}`}
        >
          <div className="flex items-center space-x-1">
            {isCreatingConversation ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              getButtonIcon()
            )}
            <span>{isCreatingConversation ? 'Sending...' : getButtonText()}</span>
          </div>
        </Button>

        {showPhoneButton && (
          <Button
            onClick={handleCall}
            size="sm"
            variant="outline"
            className="h-8 px-3 border-green-600 text-green-600 hover:bg-green-50"
            data-testid={`call-seller-${sellerId}`}
          >
            <Phone className="w-4 h-4" />
          </Button>
        )}
      </div>
      
      {hasActiveCodes && user && (
        <Link href="/reference-codes">
          <Button
            size="sm"
            variant="outline"
            className="w-full h-8 border-purple-300 text-purple-700 hover:bg-purple-50"
            data-testid="button-show-reference-code-seller"
          >
            <Receipt className="w-3 h-3 mr-1" />
            Show Reference Code to This Seller
          </Button>
        </Link>
      )}
    </div>
  );
}

// Quick action buttons for different contexts
export function QuickMessageButtons({ 
  sellerId, 
  sellerName, 
  productName,
  productPrice,
  className = "" 
}: Omit<BuyerMessageButtonsProps, 'context'>) {
  const [selectedContext, setSelectedContext] = useState<string | null>(null);

  const quickActions = [
    {
      context: 'want_to_buy' as const,
      label: '🛒 Buy Now',
      color: 'bg-green-600 hover:bg-green-700',
    },
    {
      context: 'price_check' as const,
      label: '💰 Check Price',
      color: 'bg-blue-600 hover:bg-blue-700',
    },
    {
      context: 'delivery_question' as const,
      label: '🚚 Delivery?',
      color: 'bg-purple-600 hover:bg-purple-700',
    }
  ];

  if (selectedContext) {
    return (
      <div className={className}>
        <BuyerMessageButtons
          sellerId={sellerId}
          sellerName={sellerName}
          productName={productName}
          productPrice={productPrice}
          context={selectedContext as any}
          showPhoneButton={false}
        />
        <Button
          onClick={() => setSelectedContext(null)}
          variant="ghost"
          size="sm"
          className="mt-2 text-xs text-gray-600"
        >
          ← Other options
        </Button>
      </div>
    );
  }

  return (
    <div className={`space-y-2 ${className}`}>
      {quickActions.map((action) => (
        <Button
          key={action.context}
          onClick={() => setSelectedContext(action.context)}
          size="sm"
          className={`w-full ${action.color} text-white h-8 text-xs`}
        >
          {action.label}
        </Button>
      ))}
    </div>
  );
}