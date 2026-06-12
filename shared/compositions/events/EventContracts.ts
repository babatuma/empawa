// Empawa Event Contracts - Strongly typed cross-component event system
export interface BaseEvent {
  type: string;
  timestamp: Date;
  source: string;
  userId?: string;
}

// Authentication Events
export interface AuthEvent extends BaseEvent {
  type: 'auth.phone_verified' | 'auth.login_success' | 'auth.logout';
  payload: {
    userId: string;
    phone?: string;
    method?: string;
  };
}

// Commerce Events  
export interface CommerceEvent extends BaseEvent {
  type: 'order.created' | 'order.completed' | 'order.cancelled' | 'payment.success' | 'payment.failed';
  payload: {
    orderId: string;
    buyerId?: string;
    sellerId?: string;
    amount: number;
    paymentMethod?: string;
    deliveryId?: string;
    onTime?: boolean;
  };
}

// Price Intelligence Events
export interface PriceEvent extends BaseEvent {
  type: 'price.discovered' | 'price.consensus_reached' | 'price.anomaly_detected' | 'market.price_change';
  payload: {
    product: string;
    location: string;
    price: number;
    oldPrice?: number;
    newPrice?: number;
    trend?: 'rising' | 'falling' | 'stable';
    quality?: number;
    confidence?: number;
    userId?: string;
  };
}

// Communication Events
export interface CommunicationEvent extends BaseEvent {
  type: 'message.sent' | 'message.delivered' | 'message.failed' | 'sms.received' | 'whatsapp.received' | 'voice.processed';
  payload: {
    messageId?: string;
    recipientId: string;
    senderId?: string;
    channel: 'sms' | 'whatsapp' | 'voice' | 'ussd';
    content?: string;
    status?: 'sent' | 'delivered' | 'failed';
    error?: string;
  };
}

// Social Events
export interface SocialEvent extends BaseEvent {
  type: 'post.created' | 'post.liked' | 'post.shared' | 'user.followed' | 'seller.post_engaged';
  payload: {
    postId?: string;
    authorId?: string;
    sellerId?: string;
    engagementType?: 'like' | 'share' | 'comment' | 'follow';
    content?: string;
  };
}

// Logistics Events
export interface LogisticsEvent extends BaseEvent {
  type: 'delivery.created' | 'delivery.assigned' | 'delivery.completed' | 'driver.location_updated';
  payload: {
    deliveryId: string;
    orderId?: string;
    driverId?: string;
    status?: string;
    location?: { latitude: number; longitude: number };
    estimatedTime?: number;
  };
}

// Enterprise Events
export interface EnterpriseEvent extends BaseEvent {
  type: 'api.key_created' | 'api.request_made' | 'webhook.sent' | 'report.generated';
  payload: {
    clientId?: string;
    apiKeyId?: string;
    endpoint?: string;
    webhookUrl?: string;
    reportType?: string;
    requestCount?: number;
  };
}

// Union of all event types
export type EmpawEvent = 
  | AuthEvent 
  | CommerceEvent 
  | PriceEvent 
  | CommunicationEvent 
  | SocialEvent 
  | LogisticsEvent 
  | EnterpriseEvent;

// Event handler type
export type EventHandler<T extends EmpawEvent = EmpawEvent> = (event: T) => Promise<void> | void;

// Event bus interface  
export interface IEventBus {
  publish<T extends EmpawEvent>(event: T): void;
  subscribe<T extends EmpawEvent>(eventType: T['type'], handler: EventHandler<T>): void;
  unsubscribe(eventType: string, handler: EventHandler): void;
}

// Type guards for event discrimination
export const isAuthEvent = (event: EmpawEvent): event is AuthEvent =>
  event.type.startsWith('auth.');

export const isCommerceEvent = (event: EmpawEvent): event is CommerceEvent =>
  event.type.startsWith('order.') || event.type.startsWith('payment.');

export const isPriceEvent = (event: EmpawEvent): event is PriceEvent =>
  event.type.startsWith('price.') || event.type.startsWith('market.');

export const isCommunicationEvent = (event: EmpawEvent): event is CommunicationEvent =>
  event.type.startsWith('message.') || event.type.startsWith('sms.') || 
  event.type.startsWith('whatsapp.') || event.type.startsWith('voice.');

export const isSocialEvent = (event: EmpawEvent): event is SocialEvent =>
  event.type.startsWith('post.') || event.type.startsWith('user.') || event.type.startsWith('seller.');

export const isLogisticsEvent = (event: EmpawEvent): event is LogisticsEvent =>
  event.type.startsWith('delivery.') || event.type.startsWith('driver.');

export const isEnterpriseEvent = (event: EmpawEvent): event is EnterpriseEvent =>
  event.type.startsWith('api.') || event.type.startsWith('webhook.') || event.type.startsWith('report.');

export default EmpawEvent;