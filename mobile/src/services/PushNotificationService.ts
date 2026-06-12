/**
 * Push Notification Service for React Native
 * Integrates with Admin Command Center notification controls
 */

import PushNotification from 'react-native-push-notification';
import {Platform} from 'react-native';

class PushNotificationService {
  private static instance: PushNotificationService;

  public static getInstance(): PushNotificationService {
    if (!PushNotificationService.instance) {
      PushNotificationService.instance = new PushNotificationService();
    }
    return PushNotificationService.instance;
  }

  public static initialize(): void {
    const service = PushNotificationService.getInstance();
    service.configure();
    console.log('📱 Push notification service initialized');
  }

  private configure(): void {
    PushNotification.configure({
      // Called when notification is opened
      onNotification: function (notification) {
        console.log('📱 Notification received:', notification);
        
        // Handle notification tap
        if (notification.userInteraction) {
          // Navigate to appropriate screen based on notification data
          // This can be controlled from Admin Command Center
        }
      },

      // Called when device receives notification (FCM/APNS)
      onRegistration: function (token) {
        console.log('📱 Push token registered:', token.token);
        // Send token to backend for admin targeting
        // This allows Admin Command Center to send targeted notifications
      },

      // FCM/APNS configuration
      senderID: 'YOUR_SENDER_ID', // Firebase sender ID
      permissions: {
        alert: true,
        badge: true,
        sound: true,
      },
      popInitialNotification: true,
      requestPermissions: Platform.OS === 'ios',
    });

    // Create notification channel (Android)
    if (Platform.OS === 'android') {
      PushNotification.createChannel(
        {
          channelId: 'empawa-default',
          channelName: 'Empawa Ghana',
          channelDescription: 'Default notification channel for Empawa',
          playSound: true,
          soundName: 'default',
          importance: 4,
          vibrate: true,
        },
        (created) => console.log(`📱 Notification channel created: ${created}`)
      );
    }
  }

  public scheduleLocalNotification(title: string, message: string, date?: Date): void {
    PushNotification.localNotificationSchedule({
      title,
      message,
      date: date || new Date(Date.now() + 1000), // Default: 1 second from now
      channelId: 'empawa-default',
    });
  }

  public cancelAllNotifications(): void {
    PushNotification.cancelAllLocalNotifications();
  }
}

export default PushNotificationService;