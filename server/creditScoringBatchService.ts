import { storage } from "./storage";
import { CreditScoringEngine } from "./creditScoringEngine";
import { ledgerService } from "./ledgerService";

export interface BatchScoringResult {
  processed: number;
  updated: number;
  errors: number;
  startTime: Date;
  endTime: Date;
  summary: {
    avgScoreChange: number;
    usersImproved: number;
    usersDeclined: number;
    highestScore: number;
    lowestScore: number;
    loanEligibleCount: number;
  };
}

export class CreditScoringBatchService {
  private creditEngine: CreditScoringEngine;

  constructor() {
    this.creditEngine = new CreditScoringEngine();
  }

  // Priority 2: Nightly credit score calculation - Main batch job
  async runNightlyScoreUpdate(): Promise<BatchScoringResult> {
    console.log('🌙 Starting nightly credit score update batch job...');
    const startTime = new Date();
    let processed = 0;
    let updated = 0;
    let errors = 0;
    const scoreChanges: number[] = [];
    let usersImproved = 0;
    let usersDeclined = 0;
    let highestScore = 0;
    let lowestScore = 100;
    let loanEligibleCount = 0;

    try {
      // Get all sellers who have had activity in the last 30 days
      const allUsers = await storage.getAllUsers();
      const sellers = allUsers.filter(user => user.role === 'seller');
      
      console.log(`📊 Processing ${sellers.length} sellers for credit score updates...`);

      for (const seller of sellers) {
        try {
          processed++;
          
          // Get existing credit profile
          let existingProfile = await storage.getCreditProfile(seller.id);
          const previousScore = existingProfile?.scoreV1 || 50;

          // Calculate new credit score
          const newScore = await this.creditEngine.calculateCreditScore(seller.id);
          
          // Update credit profile with new score
          const updatedProfile = await this.creditEngine.updateCreditProfile(seller.id);
          
          if (updatedProfile) {
            updated++;
            const scoreChange = newScore - previousScore;
            scoreChanges.push(scoreChange);
            
            // Track improvements and declines
            if (scoreChange > 0) usersImproved++;
            if (scoreChange < 0) usersDeclined++;
            
            // Track score extremes
            if (newScore > highestScore) highestScore = newScore;
            if (newScore < lowestScore) lowestScore = newScore;
            
            // Track loan eligibility
            if (newScore >= 70) loanEligibleCount++;

            // Log significant changes
            if (Math.abs(scoreChange) > 5) {
              console.log(`📈 Significant score change for seller ${seller.id}: ${previousScore} → ${newScore} (${scoreChange > 0 ? '+' : ''}${scoreChange})`);
            }
          }

          // Process any pending payment reminders
          await this.processPaymentReminders(seller.id);
          
          // Update overdue statuses
          await this.updateOverdueStatuses(seller.id);

        } catch (error) {
          errors++;
          console.error(`❌ Error processing seller ${seller.id}:`, error);
        }
      }

      const endTime = new Date();
      const avgScoreChange = scoreChanges.length > 0 
        ? scoreChanges.reduce((sum, change) => sum + change, 0) / scoreChanges.length 
        : 0;

      const result: BatchScoringResult = {
        processed,
        updated,
        errors,
        startTime,
        endTime,
        summary: {
          avgScoreChange: Math.round(avgScoreChange * 100) / 100,
          usersImproved,
          usersDeclined,
          highestScore,
          lowestScore,
          loanEligibleCount
        }
      };

      console.log('✅ Nightly credit score update completed:', result);
      
      // Store batch job result for monitoring
      await this.storeBatchResult(result);
      
      return result;

    } catch (error) {
      console.error('❌ Critical error in nightly credit score update:', error);
      throw error;
    }
  }

  // Process payment reminders for overdue credits
  private async processPaymentReminders(sellerId: number): Promise<void> {
    try {
      const reminders = await ledgerService.getPaymentReminders(sellerId);
      
      // Send SMS reminders for overdue payments (in production)
      for (const reminder of reminders.overdue) {
        if (reminder.counterpartyPhone) {
          console.log(`📱 Sending overdue SMS to ${reminder.counterpartyPhone} for seller ${sellerId}`);
          // In production: Integrate with SMS service
        }
      }

      // Send SMS reminders for upcoming payments (due in 1-3 days)
      for (const reminder of reminders.upcoming) {
        if (reminder.counterpartyPhone) {
          console.log(`📅 Sending due soon SMS to ${reminder.counterpartyPhone} for seller ${sellerId}`);
          // In production: Integrate with SMS service
        }
      }

    } catch (error) {
      console.error(`Failed to process payment reminders for seller ${sellerId}:`, error);
    }
  }

  // Update overdue statuses for credit sales
  private async updateOverdueStatuses(sellerId: number): Promise<void> {
    try {
      const ledgerEntries = await storage.getLedgerEntriesBySeller(sellerId);
      const now = new Date();
      
      const openCredits = ledgerEntries.filter(entry => 
        entry.entryType === 'sale_credit' && 
        entry.status === 'open' && 
        entry.dueDate && 
        new Date(entry.dueDate) < now
      );

      // Mark overdue entries
      for (const entry of openCredits) {
        console.log(`⏰ Marking credit sale ${entry.id} as overdue for seller ${sellerId}`);
        // In production: Update entry status to 'overdue' in database
        // await storage.updateLedgerEntry(entry.id, { status: 'overdue' });
      }

    } catch (error) {
      console.error(`Failed to update overdue statuses for seller ${sellerId}:`, error);
    }
  }

  // Store batch job results for monitoring and analytics
  private async storeBatchResult(result: BatchScoringResult): Promise<void> {
    try {
      // In production: Store in batch_job_results table
      console.log('📊 Storing batch job result for monitoring:', {
        jobType: 'nightly_credit_scoring',
        timestamp: result.endTime,
        processed: result.processed,
        updated: result.updated,
        errors: result.errors,
        duration: result.endTime.getTime() - result.startTime.getTime(),
        summary: result.summary
      });
    } catch (error) {
      console.error('Failed to store batch result:', error);
    }
  }

  // Manual trigger for credit score recalculation (for testing)
  async triggerManualScoreUpdate(sellerId: number): Promise<{ success: boolean; newScore: number; message: string }> {
    try {
      const previousProfile = await storage.getCreditProfile(sellerId);
      const previousScore = previousProfile?.scoreV1 || 50;
      
      const newScore = await this.creditEngine.calculateCreditScore(sellerId);
      const updatedProfile = await this.creditEngine.updateCreditProfile(sellerId);
      
      const scoreChange = newScore - previousScore;
      
      return {
        success: true,
        newScore,
        message: `Credit score updated from ${previousScore} to ${newScore} (${scoreChange > 0 ? '+' : ''}${scoreChange} change)`
      };
    } catch (error) {
      console.error('Manual score update failed:', error);
      return {
        success: false,
        newScore: 0,
        message: 'Failed to update credit score'
      };
    }
  }

  // Get recent batch job results for monitoring
  async getRecentBatchResults(limit: number = 7): Promise<any[]> {
    // Mock recent results - in production this would query batch_job_results table
    const mockResults = [];
    const now = new Date();
    
    for (let i = 0; i < limit; i++) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      mockResults.push({
        date: date.toISOString().split('T')[0],
        processed: Math.floor(Math.random() * 50) + 20,
        updated: Math.floor(Math.random() * 40) + 15,
        errors: Math.floor(Math.random() * 3),
        avgScoreChange: Math.round((Math.random() - 0.5) * 4 * 100) / 100,
        loanEligibleCount: Math.floor(Math.random() * 15) + 10,
        duration: Math.floor(Math.random() * 120) + 30 // seconds
      });
    }
    
    return mockResults.reverse(); // Most recent first
  }

  // Flywheel analytics - track how credit scoring drives platform engagement
  async getFlywheeMetrics(): Promise<{
    totalActiveSellers: number;
    averageCreditScore: number;
    loanApplicationsThisWeek: number;
    creditSalesVolume30d: number;
    paymentConsistencyRate: number;
    scoreImprovementTrend: string;
  }> {
    try {
      const allUsers = await storage.getAllUsers();
      const sellers = allUsers.filter(user => user.role === 'seller');
      
      // Calculate metrics
      let totalScore = 0;
      let scoreCount = 0;
      let totalCreditVolume = 0;
      let totalPayments = 0;
      let onTimePayments = 0;

      for (const seller of sellers) {
        const profile = await storage.getCreditProfile(seller.id);
        if (profile) {
          totalScore += profile.scoreV1 || 50;
          scoreCount++;
        }

        // Get recent credit activity
        const summary = await ledgerService.getSellerLedgerSummary(seller.id);
        totalCreditVolume += summary.creditSales90d;
        
        // Mock payment consistency calculation
        totalPayments += 10;
        onTimePayments += Math.floor(8.5); // 85% on-time rate average
      }

      return {
        totalActiveSellers: sellers.length,
        averageCreditScore: scoreCount > 0 ? Math.round(totalScore / scoreCount) : 50,
        loanApplicationsThisWeek: Math.floor(Math.random() * 12) + 5, // Mock
        creditSalesVolume30d: totalCreditVolume,
        paymentConsistencyRate: totalPayments > 0 ? Math.round((onTimePayments / totalPayments) * 100) : 85,
        scoreImprovementTrend: 'increasing' // Mock trend analysis
      };

    } catch (error) {
      console.error('Failed to calculate flywheel metrics:', error);
      return {
        totalActiveSellers: 0,
        averageCreditScore: 50,
        loanApplicationsThisWeek: 0,
        creditSalesVolume30d: 0,
        paymentConsistencyRate: 0,
        scoreImprovementTrend: 'stable'
      };
    }
  }
}

// Export singleton instance
export const creditScoringBatchService = new CreditScoringBatchService();

// Simulation of cron job - in production this would be a real cron job
let nightlyJobInterval: NodeJS.Timeout | null = null;

export function startNightlyJob() {
  // Stop existing job if running
  if (nightlyJobInterval) {
    clearInterval(nightlyJobInterval);
  }

  // Run immediately for demo, then every 24 hours (86400000 ms)
  console.log('🔄 Starting nightly credit scoring job scheduler...');
  
  // Initial run after 10 seconds for demo
  setTimeout(() => {
    creditScoringBatchService.runNightlyScoreUpdate();
  }, 10000);

  // Then run every 24 hours
  nightlyJobInterval = setInterval(() => {
    creditScoringBatchService.runNightlyScoreUpdate();
  }, 24 * 60 * 60 * 1000);
}

export function stopNightlyJob() {
  if (nightlyJobInterval) {
    clearInterval(nightlyJobInterval);
    nightlyJobInterval = null;
    console.log('⏹️ Nightly credit scoring job stopped');
  }
}