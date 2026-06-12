// This component handles the automatic categorization of buyer messages 
// into seller smart messaging contexts

export interface ConversationContext {
  type: 'payment_overdue' | 'wants_to_buy' | 'regular_check_in' | 'price_inquiry' | 'delivery_question' | 'product_inquiry';
  description: string;
  priority: 'high' | 'medium' | 'low';
  suggestedAction: string;
  templates: string[];
  productName?: string;
  amount?: number;
  daysOverdue?: number;
}

export class ConversationBridge {
  static categorizeMessage(
    message: string, 
    buyerContext?: {
      productName?: string;
      productPrice?: number;
      previousOrders?: any[];
      lastOrderDate?: string;
    }
  ): ConversationContext {
    const lowerMessage = message.toLowerCase();
    
    // Product inquiry patterns
    if (
      lowerMessage.includes('interested in') ||
      lowerMessage.includes('still available') ||
      lowerMessage.includes('is it available') ||
      lowerMessage.includes('do you have')
    ) {
      return {
        type: 'product_inquiry',
        description: `Asked about ${buyerContext?.productName || 'product'} availability`,
        priority: 'medium',
        suggestedAction: 'Confirm availability and provide details',
        templates: [
          `Yes! ${buyerContext?.productName || 'This item'} is available. Ready for pickup/delivery today! 😊`,
          `Hi! ${buyerContext?.productName || 'The product'} is in stock. Would you like to reserve it?`,
          `Available now! ${buyerContext?.productName || 'Item'} - fresh quality. When do you need it?`
        ],
        productName: buyerContext?.productName
      };
    }

    // Price inquiry patterns
    if (
      lowerMessage.includes('price') ||
      lowerMessage.includes('how much') ||
      lowerMessage.includes('cost') ||
      lowerMessage.includes('current price')
    ) {
      return {
        type: 'price_inquiry',
        description: `Asking for current ${buyerContext?.productName || 'product'} prices`,
        priority: 'high',
        suggestedAction: 'Quote competitive prices with value proposition',
        templates: [
          `Current price: GH₵${buyerContext?.productPrice?.toFixed(2) || 'XX'} - best quality guaranteed! 🌟`,
          `${buyerContext?.productName || 'Product'} is GH₵${buyerContext?.productPrice?.toFixed(2) || 'XX'} today. Fresh stock just arrived!`,
          `Special price for you: GH₵${buyerContext?.productPrice?.toFixed(2) || 'XX'} + free delivery within 5km 🚚`
        ],
        productName: buyerContext?.productName,
        amount: buyerContext?.productPrice
      };
    }

    // Want to buy patterns
    if (
      lowerMessage.includes('want to buy') ||
      lowerMessage.includes('i want') ||
      lowerMessage.includes('buy now') ||
      lowerMessage.includes('purchase') ||
      lowerMessage.includes('when can i get')
    ) {
      return {
        type: 'wants_to_buy',
        description: `Ready to buy ${buyerContext?.productName || 'product'}`,
        priority: 'high',
        suggestedAction: 'Confirm order and arrange pickup/delivery',
        templates: [
          `Perfect! I'll reserve ${buyerContext?.productName || 'your order'} right now. Cash or mobile money? 💰`,
          `Great choice! ${buyerContext?.productName || 'Item'} ready for pickup. My location: [Address]`,
          `Excellent! ${buyerContext?.productName || 'Product'} is yours. When can you collect it?`
        ],
        productName: buyerContext?.productName,
        amount: buyerContext?.productPrice
      };
    }

    // Delivery questions
    if (
      lowerMessage.includes('deliver') ||
      lowerMessage.includes('delivery') ||
      lowerMessage.includes('bring') ||
      lowerMessage.includes('send') ||
      lowerMessage.includes('come to')
    ) {
      return {
        type: 'delivery_question',
        description: `Asking about ${buyerContext?.productName || 'product'} delivery`,
        priority: 'medium',
        suggestedAction: 'Explain delivery options and charges',
        templates: [
          `Yes, I deliver! Free delivery within 5km, GH₵5 beyond. Address please? 🚚`,
          `Delivery available! ${buyerContext?.productName || 'Your order'} can reach you in 2 hours. Where to?`,
          `I can bring ${buyerContext?.productName || 'it'} to you. Delivery charge depends on location - where are you?`
        ],
        productName: buyerContext?.productName
      };
    }

    // Default product inquiry
    return {
      type: 'product_inquiry',
      description: `General inquiry about ${buyerContext?.productName || 'products'}`,
      priority: 'medium',
      suggestedAction: 'Respond promptly and offer help',
      templates: [
        `Hi! Thanks for reaching out. How can I help you today? 😊`,
        `Hello! I'm here to help. What would you like to know?`,
        `Hi there! Happy to assist with any questions about my products.`
      ],
      productName: buyerContext?.productName
    };
  }

  // Convert buyer context to seller smart customer card data
  static createSellerSmartCard(
    buyerId: string,
    buyerName: string,
    conversation: any,
    context: ConversationContext
  ) {
    return {
      id: buyerId,
      name: buyerName,
      phone: conversation.buyerPhone || '+233244000000',
      lastActivity: 'Just now',
      priority: context.priority,
      context: {
        type: context.type,
        description: context.description,
        amount: context.amount,
        suggestedAction: context.suggestedAction,
        templates: context.templates
      },
      unreadCount: 1,
      relationship: {
        totalSpent: 0, // This would be calculated from order history
        lastPurchase: 'First time customer',
        trustScore: 'medium' as const
      }
    };
  }
}

// Helper function for API integration
export async function createSmartConversation(
  sellerId: string,
  buyerId: string,
  initialMessage: string,
  productContext?: {
    productName?: string;
    productPrice?: number;
  }
) {
  const context = ConversationBridge.categorizeMessage(initialMessage, productContext);
  
  // This would integrate with the backend to:
  // 1. Create conversation in database
  // 2. Add initial message
  // 3. Set smart context for seller view
  // 4. Trigger any notifications
  
  return {
    conversationId: `conv_${Date.now()}`,
    context,
    sellerId,
    buyerId,
    initialMessage
  };
}