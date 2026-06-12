// Commerce Core - Empawa's complete marketplace engine
export interface CommerceConfig {
  // Marketplace Features
  enableSocialCommerce: boolean;
  enableReservations: boolean;
  enableAuctions: boolean;
  enableInstantBuy: boolean;
  
  // Payment Integration
  acceptedPaymentMethods: ('momo' | 'cash' | 'credit' | 'bank_transfer')[];
  momoProviders: ('mtn_momo' | 'vodafone_cash' | 'airteltigo_money' | 'zeepay')[];
  creditTermsOptions: { days: number; interestRate: number }[];
  
  // Order Management
  enableOrderTracking: boolean;
  enableQueueManagement: boolean;
  defaultDeliveryFee: number;
  maxOrderValue: number;
  
  // Trust & Safety
  requireSellerVerification: boolean;
  enableBuyerProtection: boolean;
  enableDisputeResolution: boolean;
  trustScoreRequired: number; // Minimum trust score for certain actions
  
  // Gamification
  enableEmpawaCoins: boolean;
  enableLoyaltyProgram: boolean;
  enableReferralRewards: boolean;
  
  // Regional Features (Ghana-specific)
  enableMarketIntegration: boolean;
  enableAmbassadorCoordination: boolean;
  enableLocalPickup: boolean;
  supportLocalLanguages: boolean;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  category: string;
  images: string[];
  sellerId: string;
  sellerName: string;
  location: string;
  inStock: boolean;
  quantityAvailable?: number;
  specifications: Record<string, any>;
  socialProof: {
    views: number;
    likes: number;
    shares: number;
    reviews: number;
    rating: number;
  };
}

export interface CartItem {
  productId: string;
  product: Product;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  specifications?: Record<string, any>;
  addedAt: Date;
}

export interface Order {
  id: string;
  buyerId: string;
  sellerId: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: 'pending' | 'processing' | 'confirmed' | 'failed';
  orderStatus: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'completed' | 'cancelled';
  deliveryAddress?: string;
  pickupLocation?: string;
  estimatedDelivery?: Date;
  trackingNumber?: string;
  
  // Empawa-specific features
  isCreditSale: boolean;
  creditTerms?: { days: number; dueDate: Date; interestRate: number };
  empawaCoinsEarned: number;
  trustScoreImpact: number;
  reservationId?: string;
  queuePosition?: number;
  
  createdAt: Date;
  updatedAt: Date;
}

export interface CommerceState {
  cart: CartItem[];
  currentOrder: Order | null;
  orders: Order[];
  favoriteProducts: string[];
  recentlyViewed: Product[];
  empawaCoins: number;
  creditBalance: number;
  trustScore: number;
}

export class CommerceCore {
  private config: CommerceConfig;
  private state: CommerceState = {
    cart: [],
    currentOrder: null,
    orders: [],
    favoriteProducts: [],
    recentlyViewed: [],
    empawaCoins: 0,
    creditBalance: 0,
    trustScore: 5.0
  };

  constructor(config: CommerceConfig) {
    this.config = config;
  }

  // Product Discovery
  async searchProducts(query: string, filters?: {
    category?: string;
    location?: string;
    priceRange?: [number, number];
    inStockOnly?: boolean;
    trustScoreMin?: number;
  }): Promise<Product[]> {
    // In real implementation, this would search the product database
    // with Empawa's intelligent matching and social commerce features
    return [];
  }

  async getProductsByLocation(location: string): Promise<Product[]> {
    // Ghana market-specific product discovery
    return [];
  }

  // Cart Management
  addToCart(product: Product, quantity: number = 1, specifications?: Record<string, any>): { success: boolean; errors: string[] } {
    const errors: string[] = [];
    
    // Validation
    if (!product.inStock) {
      errors.push('Product is currently out of stock');
    }
    
    if (product.quantityAvailable && quantity > product.quantityAvailable) {
      errors.push(`Only ${product.quantityAvailable} items available`);
    }

    // Trust score check for high-value items
    if (product.price > 500 && this.state.trustScore < this.config.trustScoreRequired) {
      errors.push('Higher trust score required for this item');
    }

    if (errors.length > 0) {
      return { success: false, errors };
    }

    // Check if item already in cart
    const existingItemIndex = this.state.cart.findIndex(item => 
      item.productId === product.id && 
      JSON.stringify(item.specifications) === JSON.stringify(specifications)
    );

    if (existingItemIndex >= 0) {
      this.state.cart[existingItemIndex].quantity += quantity;
      this.state.cart[existingItemIndex].totalPrice = 
        this.state.cart[existingItemIndex].quantity * this.state.cart[existingItemIndex].unitPrice;
    } else {
      const cartItem: CartItem = {
        productId: product.id,
        product,
        quantity,
        unitPrice: product.price,
        totalPrice: product.price * quantity,
        specifications,
        addedAt: new Date()
      };
      this.state.cart.push(cartItem);
    }

    return { success: true, errors: [] };
  }

  removeFromCart(productId: string): boolean {
    const index = this.state.cart.findIndex(item => item.productId === productId);
    if (index >= 0) {
      this.state.cart.splice(index, 1);
      return true;
    }
    return false;
  }

  updateCartQuantity(productId: string, quantity: number): boolean {
    const item = this.state.cart.find(item => item.productId === productId);
    if (item) {
      if (quantity <= 0) {
        return this.removeFromCart(productId);
      }
      item.quantity = quantity;
      item.totalPrice = item.unitPrice * quantity;
      return true;
    }
    return false;
  }

  clearCart(): void {
    this.state.cart = [];
  }

  getCartTotal(): number {
    return this.state.cart.reduce((total, item) => total + item.totalPrice, 0);
  }

  // Order Processing
  async createOrder(orderDetails: {
    paymentMethod: string;
    deliveryAddress?: string;
    pickupLocation?: string;
    useCredit?: boolean;
    creditTermDays?: number;
    reservationRequired?: boolean;
  }): Promise<{ success: boolean; order?: Order; errors: string[] }> {
    const errors: string[] = [];

    if (this.state.cart.length === 0) {
      errors.push('Cart is empty');
      return { success: false, errors };
    }

    // Payment method validation
    if (!this.config.acceptedPaymentMethods.includes(orderDetails.paymentMethod as any)) {
      errors.push(`Payment method ${orderDetails.paymentMethod} not supported`);
    }

    // Credit sale validation
    if (orderDetails.useCredit) {
      const creditCheck = this.validateCreditSale(this.getCartTotal());
      if (!creditCheck.approved) {
        errors.push(...creditCheck.reasons);
      }
    }

    if (errors.length > 0) {
      return { success: false, errors };
    }

    // Create order
    const order: Order = {
      id: this.generateOrderId(),
      buyerId: 'current_buyer', // In real implementation, get from auth
      sellerId: this.state.cart[0].product.sellerId, // Assume single seller for now
      items: [...this.state.cart],
      subtotal: this.getCartTotal(),
      deliveryFee: orderDetails.deliveryAddress ? this.config.defaultDeliveryFee : 0,
      totalAmount: this.getCartTotal() + (orderDetails.deliveryAddress ? this.config.defaultDeliveryFee : 0),
      paymentMethod: orderDetails.paymentMethod,
      paymentStatus: 'pending',
      orderStatus: 'pending',
      deliveryAddress: orderDetails.deliveryAddress,
      pickupLocation: orderDetails.pickupLocation,
      
      // Empawa-specific features
      isCreditSale: orderDetails.useCredit || false,
      creditTerms: orderDetails.useCredit ? {
        days: orderDetails.creditTermDays || 30,
        dueDate: new Date(Date.now() + (orderDetails.creditTermDays || 30) * 24 * 60 * 60 * 1000),
        interestRate: this.getCreditInterestRate(orderDetails.creditTermDays || 30)
      } : undefined,
      empawaCoinsEarned: this.calculateEmpawaCoins(this.getCartTotal()),
      trustScoreImpact: this.calculateTrustScoreImpact(orderDetails),
      
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.state.currentOrder = order;
    this.state.orders.push(order);
    
    // Award Empawa coins if enabled
    if (this.config.enableEmpawaCoins) {
      this.state.empawaCoins += order.empawaCoinsEarned;
    }

    // Clear cart after successful order
    this.clearCart();

    return { success: true, order, errors: [] };
  }

  // Reservation System (Uber Eats style)
  async createReservation(reservationDetails: {
    sellerId: string;
    items: CartItem[];
    pickupTime: Date;
    tier: 'basic' | 'express';
    specialInstructions?: string;
  }): Promise<{ success: boolean; reservationId?: string; errors: string[] }> {
    const errors: string[] = [];

    if (!this.config.enableReservations) {
      errors.push('Reservations not enabled for this configuration');
      return { success: false, errors };
    }

    // Validate pickup time
    const now = new Date();
    if (reservationDetails.pickupTime <= now) {
      errors.push('Pickup time must be in the future');
    }

    // Express tier validation (15-minute guarantee)
    if (reservationDetails.tier === 'express') {
      const timeDiff = reservationDetails.pickupTime.getTime() - now.getTime();
      if (timeDiff < 15 * 60 * 1000) { // 15 minutes
        errors.push('Express reservations require at least 15 minutes notice');
      }
    }

    if (errors.length > 0) {
      return { success: false, errors };
    }

    const reservationId = this.generateReservationId();
    return { success: true, reservationId, errors: [] };
  }

  // Social Commerce Features
  addToFavorites(productId: string): boolean {
    if (!this.state.favoriteProducts.includes(productId)) {
      this.state.favoriteProducts.push(productId);
      return true;
    }
    return false;
  }

  removeFromFavorites(productId: string): boolean {
    const index = this.state.favoriteProducts.indexOf(productId);
    if (index >= 0) {
      this.state.favoriteProducts.splice(index, 1);
      return true;
    }
    return false;
  }

  addToRecentlyViewed(product: Product): void {
    // Remove if already in list
    this.state.recentlyViewed = this.state.recentlyViewed.filter(p => p.id !== product.id);
    
    // Add to front of list
    this.state.recentlyViewed.unshift(product);
    
    // Keep only last 20 items
    if (this.state.recentlyViewed.length > 20) {
      this.state.recentlyViewed = this.state.recentlyViewed.slice(0, 20);
    }
  }

  // Credit System
  private validateCreditSale(amount: number): { approved: boolean; reasons: string[] } {
    const reasons: string[] = [];

    if (this.state.trustScore < 7.0) {
      reasons.push('Trust score too low for credit sales');
    }

    if (this.state.creditBalance > 0) {
      reasons.push('Outstanding credit balance must be cleared first');
    }

    if (amount > 1000) {
      reasons.push('Credit amount exceeds maximum limit');
    }

    return {
      approved: reasons.length === 0,
      reasons
    };
  }

  private getCreditInterestRate(days: number): number {
    const rates: Record<number, number> = {
      7: 0.02,   // 2% for 7 days
      14: 0.05,  // 5% for 14 days
      30: 0.10,  // 10% for 30 days
    };
    return rates[days] || 0.15; // 15% default for other terms
  }

  // Gamification
  private calculateEmpawaCoins(amount: number): number {
    if (!this.config.enableEmpawaCoins) return 0;
    
    // 1 coin per GH₵10 spent
    return Math.floor(amount / 10);
  }

  private calculateTrustScoreImpact(orderDetails: any): number {
    // Positive impact for successful orders
    return orderDetails.useCredit ? 0.1 : 0.05;
  }

  // Utility methods
  private generateOrderId(): string {
    return 'EMP' + Date.now().toString(36).toUpperCase();
  }

  private generateReservationId(): string {
    return 'RES' + Date.now().toString(36).toUpperCase();
  }

  // Getters
  getCart(): CartItem[] {
    return [...this.state.cart];
  }

  getCurrentOrder(): Order | null {
    return this.state.currentOrder;
  }

  getOrders(): Order[] {
    return [...this.state.orders];
  }

  getFavorites(): string[] {
    return [...this.state.favoriteProducts];
  }

  getRecentlyViewed(): Product[] {
    return [...this.state.recentlyViewed];
  }

  getEmpawaCoins(): number {
    return this.state.empawaCoins;
  }

  getTrustScore(): number {
    return this.state.trustScore;
  }

  getState(): CommerceState {
    return { ...this.state };
  }
}

// Preset configurations for different Empawa verticals
export const CommerceConfigs = {
  buyer: {
    enableSocialCommerce: true,
    enableReservations: true,
    enableAuctions: true,
    enableInstantBuy: true,
    acceptedPaymentMethods: ['momo', 'cash', 'credit'],
    momoProviders: ['mtn_momo', 'vodafone_cash'],
    creditTermsOptions: [
      { days: 7, interestRate: 0.02 },
      { days: 14, interestRate: 0.05 },
      { days: 30, interestRate: 0.10 }
    ],
    enableOrderTracking: true,
    enableQueueManagement: true,
    defaultDeliveryFee: 5.00,
    maxOrderValue: 2000,
    requireSellerVerification: false,
    enableBuyerProtection: true,
    enableDisputeResolution: true,
    trustScoreRequired: 5.0,
    enableEmpawaCoins: true,
    enableLoyaltyProgram: true,
    enableReferralRewards: true,
    enableMarketIntegration: true,
    enableAmbassadorCoordination: true,
    enableLocalPickup: true,
    supportLocalLanguages: true
  },

  seller: {
    enableSocialCommerce: true,
    enableReservations: true,
    enableAuctions: false,
    enableInstantBuy: true,
    acceptedPaymentMethods: ['momo', 'cash'],
    momoProviders: ['mtn_momo', 'vodafone_cash', 'airteltigo_money'],
    creditTermsOptions: [
      { days: 7, interestRate: 0.03 },
      { days: 14, interestRate: 0.06 }
    ],
    enableOrderTracking: true,
    enableQueueManagement: true,
    defaultDeliveryFee: 0,
    maxOrderValue: 5000,
    requireSellerVerification: true,
    enableBuyerProtection: false,
    enableDisputeResolution: true,
    trustScoreRequired: 7.0,
    enableEmpawaCoins: false,
    enableLoyaltyProgram: false,
    enableReferralRewards: false,
    enableMarketIntegration: true,
    enableAmbassadorCoordination: true,
    enableLocalPickup: true,
    supportLocalLanguages: true
  },

  enterprise: {
    enableSocialCommerce: false,
    enableReservations: false,
    enableAuctions: false,
    enableInstantBuy: true,
    acceptedPaymentMethods: ['bank_transfer'],
    momoProviders: [],
    creditTermsOptions: [],
    enableOrderTracking: true,
    enableQueueManagement: false,
    defaultDeliveryFee: 0,
    maxOrderValue: 50000,
    requireSellerVerification: true,
    enableBuyerProtection: false,
    enableDisputeResolution: false,
    trustScoreRequired: 0,
    enableEmpawaCoins: false,
    enableLoyaltyProgram: false,
    enableReferralRewards: false,
    enableMarketIntegration: false,
    enableAmbassadorCoordination: false,
    enableLocalPickup: false,
    supportLocalLanguages: false
  }
} satisfies Record<string, CommerceConfig>;