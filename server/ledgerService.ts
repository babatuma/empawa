import { storage } from "./storage";
import type { LedgerEntry, CreditProfile, User } from "@shared/schema";
import { PaymentReminderSMSService } from "./smsService";

export class LedgerService {
  // Record a credit sale - core 4-step workflow
  async recordCreditSale({
    sellerId,
    customerName,
    customerPhone,
    amount,
    description,
    dueDate,
    orderId
  }: {
    sellerId: number;
    customerName: string;
    customerPhone: string;
    amount: number;
    description?: string;
    dueDate: Date;
    orderId?: number;
  }): Promise<LedgerEntry> {
    // Step 1: Create immutable ledger entry
    const ledgerEntry = await storage.createLedgerEntry({
      sellerUserId: sellerId,
      counterpartyType: 'buyer',
      counterpartyName: customerName,
      counterpartyPhone: customerPhone,
      entryType: 'sale_credit',
      amount: amount.toString(),
      currency: 'GHS',
      dueDate: dueDate,
      orderId: orderId,
      status: 'open',
      description: description || `Credit sale to ${customerName}`,
    });

    // Step 2: Send SMS receipt with real SMS service (non-blocking)
    try {
      const seller = await storage.getUser(sellerId);
      await PaymentReminderSMSService.sendCreditSaleConfirmation(
        customerName,
        customerPhone,
        amount,
        dueDate,
        seller?.name || 'Your seller'
      );
    } catch (error) {
      console.error('SMS confirmation error:', error);
      // Don't fail the entire transaction if SMS fails
    }

    // Step 3: Schedule payment reminders
    try {
      await this.schedulePaymentReminder(ledgerEntry.id, customerPhone, dueDate);
    } catch (error) {
      console.error('Payment reminder scheduling error:', error);
      // Don't fail the transaction if scheduling fails
    }

    return ledgerEntry;
  }

  // Record cash sale
  async recordCashSale({
    sellerId,
    customerName,
    customerPhone,
    amount,
    description,
    orderId
  }: {
    sellerId: number;
    customerName: string;
    customerPhone?: string;
    amount: number;
    description?: string;
    orderId?: number;
  }): Promise<LedgerEntry> {
    return await storage.createLedgerEntry({
      sellerUserId: sellerId,
      counterpartyType: 'buyer',
      counterpartyName: customerName,
      counterpartyPhone: customerPhone,
      entryType: 'sale_cash',
      amount: amount.toString(),
      currency: 'GHS',
      orderId: orderId,
      status: 'closed', // Cash sales are immediately closed
      description: description || `Cash sale to ${customerName}`,
    });
  }

  // Record repayment
  async recordRepayment({
    sellerId,
    originalEntryId,
    amount,
    paymentMethod = 'momo'
  }: {
    sellerId: number;
    originalEntryId: number;
    amount: number;
    paymentMethod?: string;
  }): Promise<LedgerEntry> {
    // Create repayment entry
    const repaymentEntry = await storage.createLedgerEntry({
      sellerUserId: sellerId,
      counterpartyType: 'buyer',
      counterpartyName: 'Repayment',
      entryType: 'repayment',
      amount: amount.toString(),
      currency: 'GHS',
      status: 'closed',
      description: `Repayment via ${paymentMethod}`,
    });

    // Mark original credit entry as closed
    await storage.updateLedgerEntryStatus(originalEntryId, 'closed');

    return repaymentEntry;
  }

  // Get seller's ledger summary
  async getSellerLedgerSummary(sellerId: number): Promise<{
    totalSales90d: number;
    creditSales90d: number;
    openCredits: LedgerEntry[];
    overdueCredits: LedgerEntry[];
    recentEntries: LedgerEntry[];
  }> {
    const allEntries = await storage.getLedgerEntriesBySeller(sellerId);
    const now = new Date();
    const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);

    // Filter entries from last 90 days
    const recent90d = allEntries.filter(entry => 
      new Date(entry.createdAt) >= ninetyDaysAgo
    );

    // Calculate totals
    const totalSales90d = recent90d
      .filter(entry => entry.entryType === 'sale_cash' || entry.entryType === 'sale_credit')
      .reduce((sum, entry) => sum + parseFloat(entry.amount), 0);

    const creditSales90d = recent90d
      .filter(entry => entry.entryType === 'sale_credit')
      .reduce((sum, entry) => sum + parseFloat(entry.amount), 0);

    // Get open and overdue credits
    const openCredits = allEntries.filter(entry => 
      entry.status === 'open' && entry.entryType === 'sale_credit'
    );

    const overdueCredits = openCredits.filter(entry => 
      entry.dueDate && new Date(entry.dueDate) < now
    );

    return {
      totalSales90d,
      creditSales90d,
      openCredits,
      overdueCredits,
      recentEntries: allEntries.slice(0, 10) // Latest 10 entries
    };
  }

  // Send SMS receipt using real SMS service
  private async sendSmsReceipt(
    phone: string, 
    customerName: string, 
    amount: number, 
    dueDate: Date,
    sellerName: string
  ): Promise<void> {
    await PaymentReminderSMSService.sendCreditSaleConfirmation(
      customerName,
      phone,
      amount,
      dueDate,
      sellerName
    );
  }

  // Schedule payment reminders (Priority 2: Automated Reminders)
  async schedulePaymentReminder(ledgerEntryId: number, customerPhone: string, dueDate: Date): Promise<void> {
    // In production, integrate with job scheduler like Bull Queue
    console.log(`📅 Scheduled payment reminders for ledger entry ${ledgerEntryId} to ${customerPhone} due ${dueDate.toDateString()}`);
    
    // Mock scheduling: Send immediate SMS confirmation
    if (customerPhone) {
      console.log(`SMS to ${customerPhone}: Your credit purchase has been recorded. Payment due: ${dueDate.toDateString()}. Thank you for your business!`);
    }
    
    // In production, this would:
    // 1. Schedule reminder SMS 3 days before due date
    // 2. Schedule reminder SMS on due date
    // 3. Schedule overdue notification 1 day after
    // 4. Update credit score based on payment behavior
  }

  // Get payment reminders for a seller (P2-2: Automated Reminders)
  async getPaymentReminders(sellerId: number): Promise<{
    upcoming: any[];
    overdue: any[];
  }> {
    const ledgerEntries = await storage.getLedgerEntriesBySeller(sellerId);
    const now = new Date();
    const threeDaysFromNow = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);

    const openCredits = ledgerEntries.filter(entry => 
      entry.status === 'open' && entry.entryType === 'sale_credit' && entry.dueDate
    );

    const upcoming = openCredits.filter(entry => {
      const dueDate = new Date(entry.dueDate!);
      return dueDate <= threeDaysFromNow && dueDate >= now;
    });

    const overdue = openCredits.filter(entry => {
      const dueDate = new Date(entry.dueDate!);
      return dueDate < now;
    });

    return { upcoming, overdue };
  }

  // Mark entries as overdue (batch job)
  async markOverdueEntries(): Promise<void> {
    const overdueEntries = await storage.getOverdueLedgerEntries();
    
    for (const entry of overdueEntries) {
      await storage.updateLedgerEntryStatus(entry.id, 'overdue');
      
      // Send reminder SMS
      if (entry.counterpartyPhone) {
        console.log(`Overdue reminder SMS to ${entry.counterpartyPhone} for GHS ${entry.amount}`);
      }
    }
  }
}

export const ledgerService = new LedgerService();