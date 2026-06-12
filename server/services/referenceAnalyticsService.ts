// Reference Analytics Service - Comprehensive analytics for reference code performance
import { storage } from '../storage';
import { ReferenceTransaction } from '@shared/schema';

export interface ReferenceMetrics {
  totalCreated: number;
  totalCompleted: number;
  totalExpired: number;
  completionRate: number;
  averageResponseTime: number;
  averageDealValue: number;
  popularProducts: Array<{ product: string; count: number }>;
  topPerformingSellers: Array<{ sellerId: number; name: string; deals: number; rating: number }>;
}

export interface ChannelPerformance {
  channel: 'sms' | 'whatsapp' | 'ussd' | 'web';
  created: number;
  completed: number;
  completionRate: number;
  averageResponseTime: number;
}

export interface UserAnalytics {
  userId: number;
  referencesCreated: number;
  dealsCompleted: number;
  totalSavings: number;
  averageDealValue: number;
  preferredChannel: string;
  engagementScore: number;
}

export class ReferenceAnalyticsService {
  
  // Get comprehensive reference code analytics
  static async getReferenceMetrics(
    timeframe: 'daily' | 'weekly' | 'monthly' = 'daily',
    startDate?: Date,
    endDate?: Date
  ): Promise<ReferenceMetrics> {
    try {
      const dateRange = this.calculateDateRange(timeframe, startDate, endDate);
      const transactions = await storage.getReferenceTransactionsByDateRange(dateRange.start, dateRange.end);
      
      // Calculate basic metrics
      const totalCreated = transactions.length;
      const completed = transactions.filter(t => t.status === 'completed');
      const expired = transactions.filter(t => t.status === 'expired');
      const totalCompleted = completed.length;
      const totalExpired = expired.length;
      const completionRate = totalCreated > 0 ? (totalCompleted / totalCreated) * 100 : 0;
      
      // Calculate response times
      const responseTimes = transactions
        .filter(t => t.sellerContactedAt && t.createdAt)
        .map(t => {
          const contacted = new Date(t.sellerContactedAt!).getTime();
          const created = new Date(t.createdAt!).getTime();
          return (contacted - created) / (1000 * 60); // minutes
        });
      const averageResponseTime = responseTimes.length > 0 
        ? responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length 
        : 0;
      
      // Calculate average deal value
      const dealValues = completed
        .filter(t => t.actualPrice)
        .map(t => parseFloat(t.actualPrice!));
      const averageDealValue = dealValues.length > 0
        ? dealValues.reduce((a, b) => a + b, 0) / dealValues.length
        : 0;
      
      // Popular products
      const productCounts = this.aggregateByField(transactions, 'productType');
      const popularProducts = Object.entries(productCounts)
        .map(([product, count]) => ({ product, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);
      
      // Top performing sellers (would need seller data)
      const topPerformingSellers = await this.getTopPerformingSellers(transactions);
      
      return {
        totalCreated,
        totalCompleted,
        totalExpired,
        completionRate,
        averageResponseTime,
        averageDealValue,
        popularProducts,
        topPerformingSellers
      };
      
    } catch (error) {
      console.error('❌ Error calculating reference metrics:', error);
      return this.getEmptyMetrics();
    }
  }

  // Channel performance analytics
  static async getChannelPerformance(
    timeframe: 'daily' | 'weekly' | 'monthly' = 'daily'
  ): Promise<ChannelPerformance[]> {
    try {
      const dateRange = this.calculateDateRange(timeframe);
      const transactions = await storage.getReferenceTransactionsByDateRange(dateRange.start, dateRange.end);
      
      const channels = ['sms', 'whatsapp', 'ussd', 'web'] as const;
      const performance: ChannelPerformance[] = [];
      
      for (const channel of channels) {
        const channelTransactions = transactions.filter(t => 
          t.metadata && JSON.parse(t.metadata).channel === channel
        );
        
        const created = channelTransactions.length;
        const completed = channelTransactions.filter(t => t.status === 'completed').length;
        const completionRate = created > 0 ? (completed / created) * 100 : 0;
        
        // Calculate average response time for this channel
        const responseTimes = channelTransactions
          .filter(t => t.sellerContactedAt && t.createdAt)
          .map(t => {
            const contacted = new Date(t.sellerContactedAt!).getTime();
            const created = new Date(t.createdAt!).getTime();
            return (contacted - created) / (1000 * 60);
          });
        const averageResponseTime = responseTimes.length > 0
          ? responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length
          : 0;
        
        performance.push({
          channel,
          created,
          completed,
          completionRate,
          averageResponseTime
        });
      }
      
      return performance;
      
    } catch (error) {
      console.error('❌ Error calculating channel performance:', error);
      return [];
    }
  }

  // User-specific analytics
  static async getUserAnalytics(userId: number): Promise<UserAnalytics | null> {
    try {
      const transactions = await storage.getReferenceTransactionsByBuyer(userId);
      const user = await storage.getUser(userId);
      
      if (!user) return null;
      
      const referencesCreated = transactions.length;
      const completed = transactions.filter(t => t.status === 'completed');
      const dealsCompleted = completed.length;
      
      // Calculate total savings (estimated price vs actual price)
      let totalSavings = 0;
      for (const transaction of completed) {
        if (transaction.estimatedPrice && transaction.actualPrice) {
          const estimated = parseFloat(transaction.estimatedPrice);
          const actual = parseFloat(transaction.actualPrice);
          if (actual < estimated) {
            totalSavings += (estimated - actual);
          }
        }
      }
      
      // Average deal value
      const dealValues = completed
        .filter(t => t.actualPrice)
        .map(t => parseFloat(t.actualPrice!));
      const averageDealValue = dealValues.length > 0
        ? dealValues.reduce((a, b) => a + b, 0) / dealValues.length
        : 0;
      
      // Preferred channel (from metadata)
      const channelUsage = this.aggregateByField(
        transactions.filter(t => t.metadata),
        t => JSON.parse(t.metadata!).channel
      );
      const preferredChannel = Object.entries(channelUsage)
        .sort(([,a], [,b]) => b - a)[0]?.[0] || 'unknown';
      
      // Engagement score (based on activity, completion rate, etc.)
      const engagementScore = this.calculateEngagementScore({
        referencesCreated,
        dealsCompleted,
        recentActivity: transactions.filter(t => {
          const createdAt = new Date(t.createdAt!);
          const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
          return createdAt > thirtyDaysAgo;
        }).length
      });
      
      return {
        userId,
        referencesCreated,
        dealsCompleted,
        totalSavings,
        averageDealValue,
        preferredChannel,
        engagementScore
      };
      
    } catch (error) {
      console.error(`❌ Error calculating user analytics for ${userId}:`, error);
      return null;
    }
  }

  // Real-time dashboard metrics
  static async getDashboardMetrics(): Promise<any> {
    try {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
      const thisWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
      
      // Today's metrics
      const todayTransactions = await storage.getReferenceTransactionsByDateRange(today, now);
      const todayMetrics = await this.getReferenceMetrics('daily', today, now);
      
      // Yesterday's metrics for comparison
      const yesterdayTransactions = await storage.getReferenceTransactionsByDateRange(yesterday, today);
      const yesterdayMetrics = await this.getReferenceMetrics('daily', yesterday, today);
      
      // Week metrics
      const weekMetrics = await this.getReferenceMetrics('weekly', thisWeek, now);
      
      // Active references (pending/quoted)
      const activeReferences = await storage.getActiveReferenceTransactions();
      
      // Recent activity
      const recentActivity = await storage.getRecentReferenceActivity(20);
      
      return {
        today: {
          ...todayMetrics,
          change: {
            created: todayMetrics.totalCreated - yesterdayMetrics.totalCreated,
            completed: todayMetrics.totalCompleted - yesterdayMetrics.totalCompleted,
            completionRate: todayMetrics.completionRate - yesterdayMetrics.completionRate
          }
        },
        week: weekMetrics,
        active: {
          pending: activeReferences.filter(r => r.status === 'pending').length,
          quoted: activeReferences.filter(r => r.status === 'quoted').length,
          confirmed: activeReferences.filter(r => r.status === 'confirmed').length
        },
        recentActivity: recentActivity.map(activity => ({
          type: activity.type,
          referenceCode: activity.referenceCode,
          timestamp: activity.timestamp,
          details: activity.details
        }))
      };
      
    } catch (error) {
      console.error('❌ Error calculating dashboard metrics:', error);
      return this.getEmptyDashboard();
    }
  }

  // Conversion funnel analysis
  static async getConversionFunnel(timeframe: 'daily' | 'weekly' | 'monthly' = 'daily'): Promise<any> {
    try {
      const dateRange = this.calculateDateRange(timeframe);
      const transactions = await storage.getReferenceTransactionsByDateRange(dateRange.start, dateRange.end);
      
      const funnel = {
        created: transactions.length,
        contacted: transactions.filter(t => t.sellerContactedAt).length,
        quoted: transactions.filter(t => t.status === 'quoted' || t.actualPrice).length,
        confirmed: transactions.filter(t => t.status === 'confirmed').length,
        completed: transactions.filter(t => t.status === 'completed').length
      };
      
      const rates = {
        contactRate: funnel.created > 0 ? (funnel.contacted / funnel.created) * 100 : 0,
        quoteRate: funnel.contacted > 0 ? (funnel.quoted / funnel.contacted) * 100 : 0,
        confirmationRate: funnel.quoted > 0 ? (funnel.confirmed / funnel.quoted) * 100 : 0,
        completionRate: funnel.confirmed > 0 ? (funnel.completed / funnel.confirmed) * 100 : 0,
        overallConversion: funnel.created > 0 ? (funnel.completed / funnel.created) * 100 : 0
      };
      
      return { funnel, rates };
      
    } catch (error) {
      console.error('❌ Error calculating conversion funnel:', error);
      return { funnel: {}, rates: {} };
    }
  }

  // Helper methods
  private static calculateDateRange(timeframe: string, start?: Date, end?: Date): { start: Date; end: Date } {
    const now = end || new Date();
    let startDate = start;
    
    if (!startDate) {
      switch (timeframe) {
        case 'daily':
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          break;
        case 'weekly':
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case 'monthly':
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
          break;
        default:
          startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      }
    }
    
    return { start: startDate, end: now };
  }

  private static aggregateByField(items: any[], field: string | ((item: any) => string)): { [key: string]: number } {
    const result: { [key: string]: number } = {};
    
    for (const item of items) {
      const key = typeof field === 'function' ? field(item) : item[field];
      if (key) {
        result[key] = (result[key] || 0) + 1;
      }
    }
    
    return result;
  }

  private static async getTopPerformingSellers(transactions: ReferenceTransaction[]): Promise<any[]> {
    try {
      // This would need seller data integration
      const sellerPerformance: { [key: number]: { deals: number; totalValue: number } } = {};
      
      for (const transaction of transactions.filter(t => t.status === 'completed')) {
        const sellerId = transaction.sellerId || 0;
        if (!sellerPerformance[sellerId]) {
          sellerPerformance[sellerId] = { deals: 0, totalValue: 0 };
        }
        
        sellerPerformance[sellerId].deals++;
        if (transaction.actualPrice) {
          sellerPerformance[sellerId].totalValue += parseFloat(transaction.actualPrice);
        }
      }
      
      return Object.entries(sellerPerformance)
        .map(([sellerId, data]) => ({
          sellerId: parseInt(sellerId),
          name: `Seller ${sellerId}`,
          deals: data.deals,
          rating: 4.2 // Placeholder
        }))
        .sort((a, b) => b.deals - a.deals)
        .slice(0, 10);
        
    } catch (error) {
      return [];
    }
  }

  private static calculateEngagementScore(params: {
    referencesCreated: number;
    dealsCompleted: number;
    recentActivity: number;
  }): number {
    const { referencesCreated, dealsCompleted, recentActivity } = params;
    
    let score = 0;
    
    // Base activity score
    score += Math.min(referencesCreated * 10, 50);
    
    // Completion bonus
    if (referencesCreated > 0) {
      score += (dealsCompleted / referencesCreated) * 30;
    }
    
    // Recent activity bonus
    score += Math.min(recentActivity * 5, 20);
    
    return Math.min(Math.round(score), 100);
  }

  private static getEmptyMetrics(): ReferenceMetrics {
    return {
      totalCreated: 0,
      totalCompleted: 0,
      totalExpired: 0,
      completionRate: 0,
      averageResponseTime: 0,
      averageDealValue: 0,
      popularProducts: [],
      topPerformingSellers: []
    };
  }

  private static getEmptyDashboard(): any {
    return {
      today: this.getEmptyMetrics(),
      week: this.getEmptyMetrics(),
      active: { pending: 0, quoted: 0, confirmed: 0 },
      recentActivity: []
    };
  }
}