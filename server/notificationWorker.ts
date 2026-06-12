import { storage } from "./storage";
import { notificationService } from "./notificationService";
import { enterprisePriceAlertsEngine } from "./enterprise/priceAlertsEngine";
import { isFeatureEnabled } from "../client/src/lib/feature-flags";

class NotificationWorker {
  private intervalId: NodeJS.Timeout | null = null;
  
  start() {
    // Run every 10 minutes (600,000 ms) 
    this.intervalId = setInterval(() => {
      Promise.all([
        this.processPriceAlerts().catch(error => {
          console.error('🚨 Consumer price alert worker error:', error);
        }),
        this.processEnterprisePriceAlerts().catch(error => {
          console.error('🚨 Enterprise price alert worker error:', error);
        })
      ]);
    }, 10 * 60 * 1000);
    
    console.log('📢 Notification worker started - checking price alerts every 10 minutes');
  }
  
  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      console.log('📢 Notification worker stopped');
    }
  }
  
  private async processPriceAlerts() {
    if (!isFeatureEnabled('FF_ALERT_NOTIFICATIONS')) {
      return;
    }
    
    console.log('🔔 Processing price alerts...');
    
    try {
      // Get all active price alerts
      const alerts = await storage.getActivePriceAlertsV2();
      console.log(`📊 Found ${alerts.length} active price alerts`);
      
      let triggeredCount = 0;
      
      for (const alert of alerts) {
        try {
          // Get current price for the product in the city
          const currentPrice = await this.getCurrentPrice(alert.productSlug, alert.city);
          
          if (currentPrice && this.shouldTriggerAlert(alert, currentPrice)) {
            console.log(`🚨 Alert triggered for ${alert.productSlug} in ${alert.city}: ${currentPrice} <= ${alert.targetPriceMinor / 100}`);
            
            // Queue notification
            await notificationService.sendPriceAlert({
              userId: alert.userId,
              productSlug: alert.productSlug,
              city: alert.city,
              targetPrice: alert.targetPriceMinor / 100,
              currentPrice: currentPrice,
              alertId: alert.id
            });
            
            // Deactivate the alert (one-time trigger)
            await storage.deactivatePriceAlertV2(alert.id.toString());
            triggeredCount++;
          }
        } catch (alertError) {
          console.error(`❌ Error processing alert ${alert.id}:`, alertError);
        }
      }
      
      if (triggeredCount > 0) {
        console.log(`✅ Triggered ${triggeredCount} price alerts`);
      }
      
    } catch (error) {
      console.error('❌ Error in price alert processing:', error);
    }
  }
  
  private async getCurrentPrice(productSlug: string, city: string): Promise<number | null> {
    try {
      // Use the price check service to get current market price
      const priceData = await storage.getPriceEvents(productSlug, city);
      
      if (priceData && priceData.length > 0) {
        // Return the lowest current price
        const prices = priceData.map((p: any) => p.priceMinor / 100);
        return Math.min(...prices);
      }
      
      return null;
    } catch (error) {
      console.error(`❌ Error getting price for ${productSlug} in ${city}:`, error);
      return null;
    }
  }
  
  private shouldTriggerAlert(alert: any, currentPrice: number): boolean {
    const targetPrice = alert.targetPriceMinor / 100;
    
    // Trigger if current price is at or below target price
    return currentPrice <= targetPrice;
  }
  
  /**
   * Process enterprise price alerts - focused on our core strength
   */
  private async processEnterprisePriceAlerts() {
    try {
      console.log('🏢 Processing enterprise price intelligence alerts...');
      await enterprisePriceAlertsEngine.monitorPriceChanges();
    } catch (error) {
      console.error('❌ Enterprise price alerts processing failed:', error);
    }
  }
  
  // Manual trigger for testing
  async triggerManual() {
    console.log('🧪 Manual trigger: Processing all price alerts');
    await Promise.all([
      this.processPriceAlerts(),
      this.processEnterprisePriceAlerts()
    ]);
  }
}

export const notificationWorker = new NotificationWorker();