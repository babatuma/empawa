/**
 * Unified Notification Service for Empawa
 * Handles web notifications, push notifications, and SMS alerts
 */
import { smsService, PaymentReminderSMSService } from './smsService';
import type { User } from '@shared/schema';

export enum NotificationType {
  PRICE_ALERT = 'price_alert',
  PAYMENT_REMINDER = 'payment_reminder', 
  CREDIT_SCORE_UPDATE = 'credit_score_update',
  ORDER_STATUS = 'order_status',
  SELLER_MESSAGE = 'seller_message',
  SYSTEM_ANNOUNCEMENT = 'system_announcement',
  ACHIEVEMENT_UNLOCKED = 'achievement_unlocked',
  SAVINGS_MILESTONE = 'savings_milestone'
}

export enum NotificationChannel {
  WEB = 'web',
  PUSH = 'push', 
  SMS = 'sms',
  EMAIL = 'email'
}

export interface NotificationPayload {
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, any>;
  urgency?: 'low' | 'normal' | 'high';
  actionUrl?: string;
  imageUrl?: string;
}

export interface NotificationPreferences {
  userId: number;
  channels: {
    web: boolean;
    push: boolean;
    sms: boolean;
    email: boolean;
  };
  types: {
    [key in NotificationType]: boolean;
  };
}

// In-memory storage for web notifications (should be moved to database in production)
class WebNotificationStore {
  private notifications: Map<number, Array<{
    id: string;
    payload: NotificationPayload;
    read: boolean;
    createdAt: Date;
  }>> = new Map();

  addNotification(userId: number, payload: NotificationPayload) {
    const notificationId = `web_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const userNotifications = this.notifications.get(userId) || [];
    
    userNotifications.unshift({
      id: notificationId,
      payload,
      read: false,
      createdAt: new Date()
    });

    // Keep only last 50 notifications per user
    if (userNotifications.length > 50) {
      userNotifications.splice(50);
    }

    this.notifications.set(userId, userNotifications);
    return notificationId;
  }

  getUserNotifications(userId: number, unreadOnly = false) {
    const notifications = this.notifications.get(userId) || [];
    return unreadOnly ? notifications.filter(n => !n.read) : notifications;
  }

  markAsRead(userId: number, notificationId: string) {
    const notifications = this.notifications.get(userId) || [];
    const notification = notifications.find(n => n.id === notificationId);
    if (notification) {
      notification.read = true;
    }
  }

  markAllAsRead(userId: number) {
    const notifications = this.notifications.get(userId) || [];
    notifications.forEach(n => n.read = true);
  }
}

class EmpawaPushNotificationService {
  private subscriptions: Map<number, Array<{
    endpoint: string;
    keys: {
      p256dh: string;
      auth: string;
    };
  }>> = new Map();

  // Stub implementation - would integrate with Firebase FCM or similar
  async sendPushNotification(userId: number, payload: NotificationPayload): Promise<boolean> {
    console.log(`🔔 [PUSH STUB] Sending push to user ${userId}:`, {
      title: payload.title,
      body: payload.message,
      icon: '/icons/empawa-logo-192.png',
      badge: '/icons/empawa-badge-72.png',
      tag: payload.type,
      data: payload.data,
      actions: payload.actionUrl ? [{
        action: 'view',
        title: 'View',
        icon: '/icons/view-16.png'
      }] : []
    });

    // Simulate push notification delivery
    return true;
  }

  async subscribeToPush(userId: number, subscription: {
    endpoint: string;
    keys: { p256dh: string; auth: string; };
  }) {
    const userSubs = this.subscriptions.get(userId) || [];
    userSubs.push(subscription);
    this.subscriptions.set(userId, userSubs);
  }
}

class EmpawaNotificationService {
  private webStore = new WebNotificationStore();
  private pushService = new EmpawaPushNotificationService();

  // Default notification preferences for new users
  private getDefaultPreferences(): Omit<NotificationPreferences, 'userId'> {
    return {
      channels: {
        web: true,
        push: true,
        sms: true,
        email: false
      },
      types: {
        [NotificationType.PRICE_ALERT]: true,
        [NotificationType.PAYMENT_REMINDER]: true,
        [NotificationType.CREDIT_SCORE_UPDATE]: true,
        [NotificationType.ORDER_STATUS]: true,
        [NotificationType.SELLER_MESSAGE]: true,
        [NotificationType.SYSTEM_ANNOUNCEMENT]: false,
        [NotificationType.ACHIEVEMENT_UNLOCKED]: true,
        [NotificationType.SAVINGS_MILESTONE]: true
      }
    };
  }

  // Send notification through all appropriate channels
  async sendNotification(
    user: User,
    payload: NotificationPayload,
    channels?: NotificationChannel[]
  ): Promise<{
    web: boolean;
    push: boolean;
    sms: boolean;
    email: boolean;
  }> {
    const results = {
      web: false,
      push: false,
      sms: false,
      email: false
    };

    // Default to all channels if none specified
    const targetChannels = channels || [
      NotificationChannel.WEB,
      NotificationChannel.PUSH,
      NotificationChannel.SMS
    ];

    // Web notifications
    if (targetChannels.includes(NotificationChannel.WEB)) {
      try {
        this.webStore.addNotification(user.id, payload);
        results.web = true;
      } catch (error) {
        console.error('Failed to send web notification:', error);
      }
    }

    // Push notifications
    if (targetChannels.includes(NotificationChannel.PUSH)) {
      try {
        results.push = await this.pushService.sendPushNotification(user.id, payload);
      } catch (error) {
        console.error('Failed to send push notification:', error);
      }
    }

    // SMS notifications
    if (targetChannels.includes(NotificationChannel.SMS) && user.phone) {
      try {
        const smsResult = await smsService.sendSMS({
          to: user.phone,
          message: `${payload.title}\n${payload.message}`
        });
        results.sms = smsResult.success;
      } catch (error) {
        console.error('Failed to send SMS notification:', error);
      }
    }

    return results;
  }

  // Specialized methods for common notification types
  async sendPriceAlert(params: {
    userId: number;
    productSlug: string;
    city: string;
    targetPrice: number;
    currentPrice: number;
    alertId: string;
  }) {
    // Get user to send notification
    const { storage } = await import('./storage');
    const user = await storage.getUser(params.userId);
    if (!user) {
      console.error(`❌ User ${params.userId} not found for price alert`);
      return false;
    }

    return await this.sendPriceAlertToUser(user, params.productSlug, params.currentPrice, params.targetPrice, params.city);
  }

  async sendPriceAlertToUser(user: User, productName: string, currentPrice: number, targetPrice: number, city: string) {
    const savings = targetPrice - currentPrice;
    const payload: NotificationPayload = {
      type: NotificationType.PRICE_ALERT,
      title: `🎯 Price Alert!`,
      message: `${productName} in ${city} is now GH₵${currentPrice.toFixed(2)} - Save GH₵${Math.abs(savings).toFixed(2)}!`,
      urgency: 'high',
      actionUrl: `/price-check?product=${encodeURIComponent(productName)}&city=${city}`,
      data: {
        productName,
        currentPrice,
        targetPrice,
        city,
        savings
      }
    };

    return await this.sendNotification(user, payload);
  }

  async sendPaymentReminder(user: User, amount: number, dueDate: Date, sellerName: string, daysUntilDue: number) {
    let urgency: 'low' | 'normal' | 'high' = 'normal';
    let title = '💰 Payment Reminder';
    
    if (daysUntilDue <= 0) {
      urgency = 'high';
      title = '🚨 Payment Overdue';
    } else if (daysUntilDue <= 1) {
      urgency = 'high';
      title = '⏰ Payment Due Soon';
    }

    const payload: NotificationPayload = {
      type: NotificationType.PAYMENT_REMINDER,
      title,
      message: `Payment of GH₵${amount.toFixed(2)} to ${sellerName} is ${daysUntilDue <= 0 ? 'overdue' : `due in ${daysUntilDue} days`}`,
      urgency,
      actionUrl: '/credit-ledger',
      data: {
        amount,
        dueDate: dueDate.toISOString(),
        sellerName,
        daysUntilDue
      }
    };

    // For payment reminders, also use the specialized SMS service
    if (user.phone) {
      await PaymentReminderSMSService.sendPaymentReminder(
        user.name,
        user.phone,
        amount,
        dueDate,
        sellerName,
        daysUntilDue
      );
    }

    return await this.sendNotification(user, payload, [NotificationChannel.WEB, NotificationChannel.PUSH]);
  }

  async sendCreditScoreUpdate(user: User, newScore: number, change: number, sellerName?: string) {
    const isImprovement = change > 0;
    const payload: NotificationPayload = {
      type: NotificationType.CREDIT_SCORE_UPDATE,
      title: `📈 Credit Score ${isImprovement ? 'Improved' : 'Updated'}`,
      message: `Your business score is now ${newScore} (${change > 0 ? '+' : ''}${change})${sellerName ? ` after transaction with ${sellerName}` : ''}`,
      urgency: isImprovement ? 'normal' : 'low',
      actionUrl: '/profile/credit',
      data: {
        newScore,
        change,
        sellerName
      }
    };

    return await this.sendNotification(user, payload);
  }

  async sendOrderStatusUpdate(user: User, orderId: number, status: string, sellerName: string) {
    const statusMessages = {
      'paid': 'Your payment has been confirmed',
      'shipped': 'Your order is on the way',
      'delivered': 'Your order has been delivered',
      'cancelled': 'Your order has been cancelled'
    };

    const payload: NotificationPayload = {
      type: NotificationType.ORDER_STATUS,
      title: `📦 Order Update`,
      message: `${statusMessages[status as keyof typeof statusMessages] || `Order status: ${status}`} - ${sellerName}`,
      urgency: status === 'delivered' ? 'normal' : 'low',
      actionUrl: `/orders/${orderId}`,
      data: {
        orderId,
        status,
        sellerName
      }
    };

    return await this.sendNotification(user, payload);
  }

  async sendAchievementUnlocked(user: User, achievementName: string, coinsEarned: number) {
    const payload: NotificationPayload = {
      type: NotificationType.ACHIEVEMENT_UNLOCKED,
      title: `🏆 Achievement Unlocked!`,
      message: `You earned "${achievementName}" and gained ${coinsEarned} Empawa Coins!`,
      urgency: 'normal',
      actionUrl: '/profile/achievements',
      data: {
        achievementName,
        coinsEarned
      }
    };

    return await this.sendNotification(user, payload);
  }

  // Web notification management
  async getWebNotifications(userId: number, unreadOnly = false) {
    return this.webStore.getUserNotifications(userId, unreadOnly);
  }

  async markNotificationAsRead(userId: number, notificationId: string) {
    this.webStore.markAsRead(userId, notificationId);
  }

  async markAllNotificationsAsRead(userId: number) {
    this.webStore.markAllAsRead(userId);
  }

  // Push subscription management
  async subscribeToPush(userId: number, subscription: any) {
    return await this.pushService.subscribeToPush(userId, subscription);
  }
}

// Singleton instance
export const notificationService = new EmpawaNotificationService();

// Background job for processing price alerts
export class PriceAlertProcessor {
  static async processPriceAlerts(currentPrices: Array<{
    productSlug: string;
    city: string;
    avgPriceMinor: number;
  }>) {
    console.log('🔔 Processing price alerts...');
    
    // This would query active price alerts from database and check against current prices
    // For now, it's a stub that logs the processing
    currentPrices.forEach(price => {
      console.log(`📊 Price check: ${price.productSlug} in ${price.city} = GH₵${(price.avgPriceMinor / 100).toFixed(2)}`);
    });
  }
}