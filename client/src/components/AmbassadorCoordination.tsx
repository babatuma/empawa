// Ambassador coordination system - Fatima as market coordinator

export interface BuyerRequest {
  id: string;
  buyerId: string;
  sellerId: string;
  sellerName: string;
  productName: string;
  productPrice?: number;
  context: 'product_inquiry' | 'price_check' | 'want_to_buy' | 'delivery_question';
  buyerMessage: string;
  timestamp: string;
  status: 'pending' | 'coordinating' | 'completed' | 'cancelled';
  ambassadorNotes?: string;
  sellerResponse?: string;
}

export class AmbassadorCoordination {
  // Generate smart coordination message for Fatima
  static createCoordinationContext(request: BuyerRequest) {
    const { context, productName, sellerName, productPrice, buyerMessage } = request;
    
    switch (context) {
      case 'product_inquiry':
        return {
          priority: 'medium' as const,
          actionType: 'Check availability with seller',
          ambassadorTask: `Call ${sellerName} to check if ${productName} is available`,
          expectedResponse: `Availability status and current condition`,
          suggestedSellerScript: `Fatima: "Madam, someone is asking about your ${productName}. Do you have it available today?"`,
          buyerFollowUp: `Jennifer will confirm availability and let you know within 30 minutes`
        };
      
      case 'price_check':
        return {
          priority: 'high' as const,
          actionType: 'Get current pricing',
          ambassadorTask: `Call ${sellerName} for today's ${productName} price`,
          expectedResponse: `Current price and any bulk discounts`,
          suggestedSellerScript: `Jennifer: "Madam, what's your ${productName} price today? Someone wants to buy."`,
          buyerFollowUp: `Jennifer is checking the current price and will respond shortly`
        };
      
      case 'want_to_buy':
        return {
          priority: 'high' as const,
          actionType: 'Coordinate purchase',
          ambassadorTask: `Arrange purchase of ${productName} with ${sellerName}`,
          expectedResponse: `Confirm availability, arrange pickup/delivery`,
          suggestedSellerScript: `Jennifer: "Madam, I have a buyer for ${productName} at GH₵${productPrice?.toFixed(2)}. Can you reserve it?"`,
          buyerFollowUp: `Jennifer is coordinating with ${sellerName}. She'll arrange pickup details`
        };
      
      case 'delivery_question':
        return {
          priority: 'medium' as const,
          actionType: 'Check delivery options',
          ambassadorTask: `Ask ${sellerName} about delivery for ${productName}`,
          expectedResponse: `Delivery availability, charges, and timing`,
          suggestedSellerScript: `Jennifer: "Madam, do you deliver ${productName}? What do you charge?"`,
          buyerFollowUp: `Jennifer is checking delivery options with ${sellerName}`
        };
      
      default:
        return {
          priority: 'medium' as const,
          actionType: 'General inquiry',
          ambassadorTask: `Contact ${sellerName} about ${productName}`,
          expectedResponse: `General information and availability`,
          suggestedSellerScript: `Jennifer: "Madam, someone is asking about your ${productName}."`,
          buyerFollowUp: `Jennifer will coordinate with ${sellerName} and get back to you`
        };
    }
  }

  // Create seller notification for Jennifer's interface
  static createSellerNotification(request: BuyerRequest) {
    const coordination = this.createCoordinationContext(request);
    
    return {
      sellerId: request.sellerId,
      sellerName: request.sellerName,
      productName: request.productName,
      buyerContext: request.context,
      priority: coordination.priority,
      actionRequired: coordination.ambassadorTask,
      suggestedScript: coordination.suggestedSellerScript,
      timestamp: request.timestamp,
      status: 'pending_contact' as const
    };
  }

  // Format buyer confirmation message
  static getBuyerConfirmationMessage(request: BuyerRequest) {
    const coordination = this.createCoordinationContext(request);
    
    return {
      title: "Request sent to Jennifer! 📱",
      message: coordination.buyerFollowUp,
      estimatedResponse: this.getResponseTime(request.context),
      ambassadorContact: {
        name: "Jennifer",
        phone: "+233244999888",
        availability: "Mon-Sat, 8AM-6PM"
      }
    };
  }

  private static getResponseTime(context: string): string {
    switch (context) {
      case 'want_to_buy':
        return "Within 15 minutes";
      case 'price_check':
        return "Within 30 minutes";
      default:
        return "Within 1 hour";
    }
  }
}

// Jennifer's dashboard interface helper
export function createAmbassadorDashboardCard(request: BuyerRequest) {
  const coordination = AmbassadorCoordination.createCoordinationContext(request);
  
  return {
    id: request.id,
    title: `${request.context.replace('_', ' ').toUpperCase()}`,
    seller: request.sellerName,
    product: request.productName,
    priority: coordination.priority,
    action: coordination.actionType,
    script: coordination.suggestedSellerScript,
    timestamp: request.timestamp,
    status: request.status
  };
}