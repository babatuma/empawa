import { Express } from 'express';
import { z } from 'zod';
import { storage } from '../storage';
import { analytics } from '../analyticsService';
import { mobileMoneyService } from '../mobileMoneyService';
import { 
  insertPaymentsAdminSettingsSchema, 
  insertMomoReconciliationSchema, 
  insertPayoutAdministrationSchema, 
  insertFeeScheduleManagementSchema,
  insertPaymentsAuditLogsSchema,
  insertProviderPerformanceMetricsSchema,
  type SelectMomoPayment,
  type SelectPayoutAdministration,
  type SelectMomoReconciliation,
  // Financial Services Admin imports
  insertFinancialTransactionSchema,
  insertCreditApplicationSchema,
  insertFinancialAnalyticsSchema,
  insertFraudDetectionRuleSchema,
  type FinancialTransaction,
  type CreditApplication,
  type FinancialAnalytics,
  type FraudDetectionRule
} from '@shared/schema';
import { EntitlementMiddleware } from '../../shared/middleware/EntitlementMiddleware';

// Payment admin audit service
class PaymentAdminAuditService {
  static async logAdminAction(params: {
    adminUserId: number;
    adminEmail: string;
    adminRole: string;
    actionType: string;
    actionDescription: string;
    resourceType: string;
    resourceId?: string;
    oldValues?: any;
    newValues?: any;
    financialImpact?: number;
    request: any;
  }) {
    const auditLog = {
      adminUserId: params.adminUserId,
      adminEmail: params.adminEmail,
      adminRole: params.adminRole,
      sessionId: params.request.sessionId || `SESSION_${Date.now()}`,
      ipAddress: params.request.ip || params.request.connection?.remoteAddress,
      userAgent: params.request.get('User-Agent'),
      actionType: params.actionType as any,
      actionDescription: params.actionDescription,
      resourceType: params.resourceType,
      resourceId: params.resourceId,
      oldValues: params.oldValues || {},
      newValues: params.newValues || {},
      changedFields: Object.keys(params.newValues || {}),
      financialImpact: params.financialImpact ? params.financialImpact.toString() : null,
      currency: 'GHS',
      requestMethod: params.request.method,
      requestPath: params.request.path,
      requestPayload: params.request.body || {},
      responseStatus: 200,
      riskLevel: params.financialImpact && params.financialImpact > 1000 ? 'high' : 'low',
      requiresReview: params.financialImpact && params.financialImpact > 5000,
      metadata: {
        timestamp: new Date().toISOString(),
        source: 'payments_admin_console'
      }
    };

    try {
      await storage.createPaymentsAuditLog(auditLog);
      console.log(`🔒 Payment admin action logged: ${params.actionType} by ${params.adminEmail}`);
    } catch (error) {
      console.error('Failed to log payment admin action:', error);
    }
  }
}

// MoMo reconciliation service 
class MomoReconciliationService {
  static async processSettlementFile(params: {
    provider: string;
    settlementDate: string;
    settlementReference: string;
    fileData: any[];
    adminUserId: number;
  }) {
    const reconciliation = {
      settlementDate: params.settlementDate,
      provider: params.provider as any,
      settlementReference: params.settlementReference,
      totalAmount: '0',
      totalTransactions: params.fileData.length,
      totalFees: '0',
      netAmount: '0',
      status: 'pending' as any,
      processedFileRows: params.fileData.length,
      reconciledBy: params.adminUserId,
      reconciliationStarted: new Date().toISOString(),
      metadata: {
        fileProcessedAt: new Date().toISOString(),
        originalRowCount: params.fileData.length
      }
    };

    // Calculate totals from settlement file
    let totalAmount = 0;
    let totalFees = 0;
    
    for (const row of params.fileData) {
      totalAmount += parseFloat(row.amount || 0);
      totalFees += parseFloat(row.fee || 0);
    }

    reconciliation.totalAmount = totalAmount.toString();
    reconciliation.totalFees = totalFees.toString();
    reconciliation.netAmount = (totalAmount - totalFees).toString();

    // Match against our payment records
    const matchedTransactions = await this.matchTransactions(params.fileData);
    reconciliation.matchedTransactions = matchedTransactions.matched;
    reconciliation.unmatchedTransactions = matchedTransactions.unmatched;

    // Create reconciliation record
    const created = await storage.createMomoReconciliation(reconciliation);
    
    return {
      reconciliationId: created.id,
      summary: {
        totalAmount,
        totalTransactions: params.fileData.length,
        matchedTransactions: matchedTransactions.matched,
        unmatchedTransactions: matchedTransactions.unmatched,
        variance: matchedTransactions.variance
      }
    };
  }

  static async matchTransactions(settlementData: any[]) {
    let matched = 0;
    let unmatched = 0;
    let variance = 0;

    // In a real implementation, this would match against the momoPayments table
    // For now, simulate matching logic
    for (const transaction of settlementData) {
      const existsInOurRecords = Math.random() > 0.1; // 90% match rate simulation
      if (existsInOurRecords) {
        matched++;
      } else {
        unmatched++;
        variance += parseFloat(transaction.amount || 0);
      }
    }

    return { matched, unmatched, variance };
  }
}

// Fee calculation service
class FeeCalculationService {
  static async calculateFee(params: {
    amount: number;
    provider: string;
    transactionType: string;
    userRole: string;
  }): Promise<number> {
    // Get active fee schedules for this combination
    const feeSchedules = await storage.getActiveFeeSchedules({
      provider: params.provider,
      transactionType: params.transactionType,
      userRole: params.userRole,
      transactionAmount: params.amount
    });

    if (!feeSchedules.length) {
      return 0; // No applicable fees
    }

    // Apply highest priority fee schedule
    const schedule = feeSchedules[0];
    
    switch (schedule.calculationMethod) {
      case 'percentage':
        return params.amount * (parseFloat(schedule.percentageRate || '0'));
      case 'fixed':
        return parseFloat(schedule.fixedAmount || '0');
      case 'tiered':
        return this.calculateTieredFee(params.amount, schedule.tierStructure as any[]);
      default:
        return 0;
    }
  }

  static calculateTieredFee(amount: number, tiers: any[]): number {
    for (const tier of tiers.sort((a, b) => a.minAmount - b.minAmount)) {
      if (amount >= tier.minAmount && (tier.maxAmount === null || amount <= tier.maxAmount)) {
        if (tier.type === 'percentage') {
          return amount * tier.rate;
        } else {
          return tier.rate;
        }
      }
    }
    return 0;
  }
}

export function registerPaymentsAdminRoutes(app: Express) {

  // ====================================================================
  // PAYMENTS ADMINISTRATION SETTINGS
  // ====================================================================

  // Get all payment admin settings
  app.get('/api/admin/payments/settings', 
    EntitlementMiddleware.requireCapability('payments_admin'),
    async (req, res) => {
      try {
        const settings = await storage.getAllPaymentsAdminSettings();
        res.json(settings);
      } catch (error) {
        res.status(500).json({ error: 'Failed to fetch settings' });
      }
    }
  );

  // Update payment admin setting
  app.put('/api/admin/payments/settings/:category/:key',
    EntitlementMiddleware.requireCapability('payments_admin'),
    async (req, res) => {
      try {
        const { category, key } = req.params;
        const { value, description, requiresApproval } = req.body;

        const oldSetting = await storage.getPaymentsAdminSetting(category, key);
        
        const setting = {
          configCategory: category,
          configKey: key,
          configValue: value,
          description,
          requiresApproval: requiresApproval || false,
          updatedBy: req.userId!,
          effectiveFrom: new Date().toISOString()
        };

        const updated = await storage.updatePaymentsAdminSetting(setting);

        // Log admin action
        await PaymentAdminAuditService.logAdminAction({
          adminUserId: req.userId!,
          adminEmail: req.userEmail || 'unknown',
          adminRole: req.userRole || 'admin',
          actionType: 'payment_approved',
          actionDescription: `Updated payment setting: ${category}.${key}`,
          resourceType: 'payment_setting',
          resourceId: `${category}:${key}`,
          oldValues: oldSetting,
          newValues: setting,
          request: req
        });

        res.json(updated);
      } catch (error) {
        res.status(500).json({ error: 'Failed to update setting' });
      }
    }
  );

  // ====================================================================
  // MOMO RECONCILIATION
  // ====================================================================

  // Get reconciliation records
  app.get('/api/admin/payments/reconciliation',
    EntitlementMiddleware.requireCapability('payments_admin'),
    async (req, res) => {
      try {
        const { provider, status, startDate, endDate, page = 1, limit = 50 } = req.query;
        
        const reconciliations = await storage.getMomoReconciliations({
          provider: provider as string,
          status: status as string,
          startDate: startDate as string,
          endDate: endDate as string,
          page: parseInt(page as string),
          limit: parseInt(limit as string)
        });

        res.json(reconciliations);
      } catch (error) {
        res.status(500).json({ error: 'Failed to fetch reconciliations' });
      }
    }
  );

  // Process settlement file upload
  app.post('/api/admin/payments/reconciliation/process',
    EntitlementMiddleware.requireCapability('payments_admin'),
    async (req, res) => {
      try {
        const { provider, settlementDate, settlementReference, settlementData } = req.body;

        const result = await MomoReconciliationService.processSettlementFile({
          provider,
          settlementDate,
          settlementReference,
          fileData: settlementData,
          adminUserId: req.userId!
        });

        // Log admin action
        await PaymentAdminAuditService.logAdminAction({
          adminUserId: req.userId!,
          adminEmail: req.userEmail || 'unknown',
          adminRole: req.userRole || 'admin',
          actionType: 'reconciliation_completed',
          actionDescription: `Processed settlement file for ${provider} on ${settlementDate}`,
          resourceType: 'reconciliation',
          resourceId: result.reconciliationId,
          newValues: { settlementData: result.summary },
          financialImpact: result.summary.totalAmount,
          request: req
        });

        res.json(result);
      } catch (error) {
        res.status(500).json({ error: 'Failed to process settlement file' });
      }
    }
  );

  // Update reconciliation status
  app.put('/api/admin/payments/reconciliation/:id/status',
    EntitlementMiddleware.requireCapability('payments_admin'),
    async (req, res) => {
      try {
        const { id } = req.params;
        const { status, notes } = req.body;

        const updated = await storage.updateMomoReconciliationStatus(id, status, notes, req.userId!);

        await PaymentAdminAuditService.logAdminAction({
          adminUserId: req.userId!,
          adminEmail: req.userEmail || 'unknown',
          adminRole: req.userRole || 'admin',
          actionType: 'reconciliation_completed',
          actionDescription: `Updated reconciliation ${id} status to ${status}`,
          resourceType: 'reconciliation',
          resourceId: id,
          newValues: { status, notes },
          request: req
        });

        res.json(updated);
      } catch (error) {
        res.status(500).json({ error: 'Failed to update reconciliation status' });
      }
    }
  );

  // ====================================================================
  // PAYOUT ADMINISTRATION  
  // ====================================================================

  // Get payouts
  app.get('/api/admin/payments/payouts',
    EntitlementMiddleware.requireCapability('payments_admin'),
    async (req, res) => {
      try {
        const { status, type, recipientType, page = 1, limit = 50 } = req.query;
        
        const payouts = await storage.getPayouts({
          status: status as string,
          type: type as string,
          recipientType: recipientType as string,
          page: parseInt(page as string),
          limit: parseInt(limit as string)
        });

        res.json(payouts);
      } catch (error) {
        res.status(500).json({ error: 'Failed to fetch payouts' });
      }
    }
  );

  // Create payout
  app.post('/api/admin/payments/payouts',
    EntitlementMiddleware.requireCapability('payments_admin'),
    async (req, res) => {
      try {
        const payoutData = insertPayoutAdministrationSchema.parse(req.body);
        
        // Calculate fees
        const feeAmount = await FeeCalculationService.calculateFee({
          amount: parseFloat(payoutData.amount),
          provider: payoutData.provider || 'mtn_momo',
          transactionType: 'payout',
          userRole: payoutData.recipientType
        });

        const payout = {
          ...payoutData,
          feeAmount: feeAmount.toString(),
          netAmount: (parseFloat(payoutData.amount) - feeAmount).toString(),
          createdBy: req.userId!,
          status: 'queued' as any,
          requiresApproval: parseFloat(payoutData.amount) > 500 // Require approval for amounts > 500 GHS
        };

        const created = await storage.createPayout(payout);

        await PaymentAdminAuditService.logAdminAction({
          adminUserId: req.userId!,
          adminEmail: req.userEmail || 'unknown',
          adminRole: req.userRole || 'admin',
          actionType: 'payout_created',
          actionDescription: `Created payout of GHS ${payout.amount} for ${payout.recipientName}`,
          resourceType: 'payout',
          resourceId: created.id,
          newValues: payout,
          financialImpact: parseFloat(payout.amount),
          request: req
        });

        res.json(created);
      } catch (error) {
        res.status(400).json({ error: 'Invalid payout data' });
      }
    }
  );

  // Approve payout
  app.put('/api/admin/payments/payouts/:id/approve',
    EntitlementMiddleware.requireCapability('payments_admin'),
    async (req, res) => {
      try {
        const { id } = req.params;
        const { notes } = req.body;

        const approved = await storage.approvePayout(id, req.userId!, notes);

        await PaymentAdminAuditService.logAdminAction({
          adminUserId: req.userId!,
          adminEmail: req.userEmail || 'unknown',
          adminRole: req.userRole || 'admin',
          actionType: 'payment_approved',
          actionDescription: `Approved payout ${id}`,
          resourceType: 'payout',
          resourceId: id,
          newValues: { status: 'approved', approvalNotes: notes },
          financialImpact: parseFloat(approved.amount),
          request: req
        });

        res.json(approved);
      } catch (error) {
        res.status(500).json({ error: 'Failed to approve payout' });
      }
    }
  );

  // Process payout batch
  app.post('/api/admin/payments/payouts/process-batch',
    EntitlementMiddleware.requireCapability('payments_admin'),
    async (req, res) => {
      try {
        const { payoutIds, batchReference } = req.body;

        const results = [];
        for (const payoutId of payoutIds) {
          try {
            const payout = await storage.getPayoutById(payoutId);
            if (!payout) continue;

            // Process through mobile money service
            const paymentResult = await mobileMoneyService.requestPayout({
              phoneNumber: payout.recipientPhone,
              amount: parseFloat(payout.netAmount),
              description: payout.description || `Payout: ${payout.payoutType}`,
              reference: payoutId
            });

            if (paymentResult.success) {
              await storage.updatePayoutStatus(payoutId, 'processing', paymentResult.transactionId);
            } else {
              await storage.updatePayoutStatus(payoutId, 'failed', undefined, paymentResult.message);
            }

            results.push({
              payoutId,
              success: paymentResult.success,
              message: paymentResult.message,
              transactionId: paymentResult.transactionId
            });

          } catch (error) {
            results.push({
              payoutId,
              success: false,
              message: error instanceof Error ? error.message : 'Unknown error'
            });
          }
        }

        const totalAmount = results.reduce((sum, result) => {
          if (result.success) {
            // Get amount from payout record - simplified for demo
            return sum + 100; // Placeholder amount
          }
          return sum;
        }, 0);

        await PaymentAdminAuditService.logAdminAction({
          adminUserId: req.userId!,
          adminEmail: req.userEmail || 'unknown',
          adminRole: req.userRole || 'admin',
          actionType: 'settlement_processed',
          actionDescription: `Processed payout batch ${batchReference} with ${results.length} payouts`,
          resourceType: 'payout_batch',
          resourceId: batchReference,
          newValues: { results, batchReference },
          financialImpact: totalAmount,
          request: req
        });

        res.json({
          batchReference,
          processed: results.length,
          successful: results.filter(r => r.success).length,
          failed: results.filter(r => !r.success).length,
          results
        });
      } catch (error) {
        res.status(500).json({ error: 'Failed to process payout batch' });
      }
    }
  );

  // ====================================================================
  // FEE SCHEDULE MANAGEMENT
  // ====================================================================

  // Get fee schedules
  app.get('/api/admin/payments/fee-schedules',
    EntitlementMiddleware.requireCapability('payments_admin'),
    async (req, res) => {
      try {
        const feeSchedules = await storage.getAllFeeSchedules();
        res.json(feeSchedules);
      } catch (error) {
        res.status(500).json({ error: 'Failed to fetch fee schedules' });
      }
    }
  );

  // Create fee schedule
  app.post('/api/admin/payments/fee-schedules',
    EntitlementMiddleware.requireCapability('payments_admin'),
    async (req, res) => {
      try {
        const feeScheduleData = insertFeeScheduleManagementSchema.parse(req.body);
        
        const feeSchedule = {
          ...feeScheduleData,
          createdBy: req.userId!,
          status: 'draft',
          requiresApproval: true
        };

        const created = await storage.createFeeSchedule(feeSchedule);

        await PaymentAdminAuditService.logAdminAction({
          adminUserId: req.userId!,
          adminEmail: req.userEmail || 'unknown',
          adminRole: req.userRole || 'admin',
          actionType: 'fee_updated',
          actionDescription: `Created fee schedule: ${feeSchedule.feeName}`,
          resourceType: 'fee_schedule',
          resourceId: created.id.toString(),
          newValues: feeSchedule,
          request: req
        });

        res.json(created);
      } catch (error) {
        res.status(400).json({ error: 'Invalid fee schedule data' });
      }
    }
  );

  // Update fee schedule
  app.put('/api/admin/payments/fee-schedules/:id',
    EntitlementMiddleware.requireCapability('payments_admin'),
    async (req, res) => {
      try {
        const { id } = req.params;
        const updates = req.body;

        const oldSchedule = await storage.getFeeScheduleById(parseInt(id));
        const updated = await storage.updateFeeSchedule(parseInt(id), updates);

        await PaymentAdminAuditService.logAdminAction({
          adminUserId: req.userId!,
          adminEmail: req.userEmail || 'unknown',
          adminRole: req.userRole || 'admin',
          actionType: 'fee_updated',
          actionDescription: `Updated fee schedule: ${updated.feeName}`,
          resourceType: 'fee_schedule',
          resourceId: id,
          oldValues: oldSchedule,
          newValues: updates,
          request: req
        });

        res.json(updated);
      } catch (error) {
        res.status(500).json({ error: 'Failed to update fee schedule' });
      }
    }
  );

  // ====================================================================
  // PROVIDER PERFORMANCE MONITORING
  // ====================================================================

  // Get provider metrics
  app.get('/api/admin/payments/provider-metrics',
    EntitlementMiddleware.requireCapability('payments_admin'),
    async (req, res) => {
      try {
        const { provider, timeWindow = '24h', metricType } = req.query;
        
        const metrics = await storage.getProviderPerformanceMetrics({
          provider: provider as string,
          timeWindow: timeWindow as string,
          metricType: metricType as string
        });

        res.json(metrics);
      } catch (error) {
        res.status(500).json({ error: 'Failed to fetch provider metrics' });
      }
    }
  );

  // Get payments audit logs
  app.get('/api/admin/payments/audit-logs',
    EntitlementMiddleware.requireCapability('payments_admin'),
    async (req, res) => {
      try {
        const { 
          adminUserId, 
          actionType, 
          resourceType, 
          startDate, 
          endDate, 
          riskLevel,
          page = 1, 
          limit = 50 
        } = req.query;
        
        const auditLogs = await storage.getPaymentsAuditLogs({
          adminUserId: adminUserId ? parseInt(adminUserId as string) : undefined,
          actionType: actionType as string,
          resourceType: resourceType as string,
          startDate: startDate as string,
          endDate: endDate as string,
          riskLevel: riskLevel as string,
          page: parseInt(page as string),
          limit: parseInt(limit as string)
        });

        res.json(auditLogs);
      } catch (error) {
        res.status(500).json({ error: 'Failed to fetch audit logs' });
      }
    }
  );

  // Get payment analytics dashboard data
  app.get('/api/admin/payments/analytics/dashboard',
    EntitlementMiddleware.requireCapability('payments_admin'),
    async (req, res) => {
      try {
        const { timeframe = '7d' } = req.query;
        
        // Get comprehensive payment analytics
        const [
          transactionVolume,
          reconciliationStatus,
          payoutSummary,
          providerHealth,
          recentActivity
        ] = await Promise.all([
          storage.getTransactionVolumeMetrics(timeframe as string),
          storage.getReconciliationStatusSummary(),
          storage.getPayoutSummary(),
          storage.getProviderHealthSummary(),
          storage.getRecentPaymentActivity(50)
        ]);

        const dashboard = {
          transactionVolume,
          reconciliationStatus,
          payoutSummary,
          providerHealth,
          recentActivity,
          lastUpdated: new Date().toISOString()
        };

        res.json(dashboard);
      } catch (error) {
        res.status(500).json({ error: 'Failed to fetch dashboard data' });
      }
    }
  );

  // ==============================================
  // COMPREHENSIVE FINANCIAL SERVICES ADMIN APIS
  // ==============================================

  // Financial Transaction Management APIs
  app.get('/api/admin/financial/transactions',
    EntitlementMiddleware.requireCapability('financial_admin'),
    async (req, res) => {
      try {
        const filters = {
          status: req.query.status as string,
          provider: req.query.provider as string,
          transactionType: req.query.transactionType as string,
          riskLevel: req.query.riskLevel as string,
          startDate: req.query.startDate as string,
          endDate: req.query.endDate as string,
          userId: req.query.userId ? parseInt(req.query.userId as string) : undefined,
          page: req.query.page ? parseInt(req.query.page as string) : 1,
          limit: req.query.limit ? parseInt(req.query.limit as string) : 50
        };

        const transactions = await storage.getAllFinancialTransactions(filters);
        res.json(transactions);
      } catch (error) {
        console.error('Failed to fetch financial transactions:', error);
        res.status(500).json({ error: 'Failed to fetch transactions' });
      }
    }
  );

  app.post('/api/admin/financial/transactions/:id/approve',
    EntitlementMiddleware.requireCapability('financial_admin'),
    async (req, res) => {
      try {
        const { id } = req.params;
        const { notes } = req.body;
        const adminUserId = req.userId!;

        const transaction = await storage.approveTransaction(
          parseInt(id),
          adminUserId,
          notes
        );

        if (transaction) {
          await PaymentAdminAuditService.logAdminAction({
            adminUserId,
            adminEmail: 'admin@empawa.com',
            adminRole: 'financial_admin',
            actionType: 'transaction_approved',
            actionDescription: `Approved financial transaction ${id}`,
            resourceType: 'financial_transaction',
            resourceId: id,
            newValues: { status: 'approved', notes },
            financialImpact: parseFloat(transaction.amount),
            request: req
          });
        }

        res.json(transaction);
      } catch (error) {
        console.error('Failed to approve transaction:', error);
        res.status(500).json({ error: 'Failed to approve transaction' });
      }
    }
  );

  app.post('/api/admin/financial/transactions/:id/flag',
    EntitlementMiddleware.requireCapability('financial_admin'),
    async (req, res) => {
      try {
        const { id } = req.params;
        const { reason } = req.body;
        const adminUserId = req.userId!;

        const flagged = await storage.flagTransactionForReview(
          parseInt(id),
          reason,
          adminUserId
        );

        if (flagged) {
          await PaymentAdminAuditService.logAdminAction({
            adminUserId,
            adminEmail: 'admin@empawa.com',
            adminRole: 'financial_admin',
            actionType: 'transaction_flagged',
            actionDescription: `Flagged transaction ${id} for review: ${reason}`,
            resourceType: 'financial_transaction',
            resourceId: id,
            newValues: { flagged: true, flagReason: reason },
            request: req
          });
        }

        res.json({ success: flagged });
      } catch (error) {
        console.error('Failed to flag transaction:', error);
        res.status(500).json({ error: 'Failed to flag transaction' });
      }
    }
  );

  // Credit Application Management APIs
  app.get('/api/admin/financial/credit-applications',
    EntitlementMiddleware.requireCapability('financial_admin'),
    async (req, res) => {
      try {
        const filters = {
          status: req.query.status as string,
          userId: req.query.userId ? parseInt(req.query.userId as string) : undefined,
          page: req.query.page ? parseInt(req.query.page as string) : 1,
          limit: req.query.limit ? parseInt(req.query.limit as string) : 50
        };

        const applications = await storage.getAllCreditApplications(filters);
        res.json(applications);
      } catch (error) {
        console.error('Failed to fetch credit applications:', error);
        res.status(500).json({ error: 'Failed to fetch credit applications' });
      }
    }
  );

  app.post('/api/admin/financial/credit-applications/:id/approve',
    EntitlementMiddleware.requireCapability('financial_admin'),
    async (req, res) => {
      try {
        const { id } = req.params;
        const { approvedAmount, approvedRate, notes } = req.body;
        const adminUserId = req.userId!;

        const application = await storage.approveCreditApplication(
          parseInt(id),
          parseFloat(approvedAmount),
          parseFloat(approvedRate),
          adminUserId,
          notes
        );

        if (application) {
          await PaymentAdminAuditService.logAdminAction({
            adminUserId,
            adminEmail: 'admin@empawa.com',
            adminRole: 'financial_admin',
            actionType: 'credit_approved',
            actionDescription: `Approved credit application ${id} for GHS ${approvedAmount}`,
            resourceType: 'credit_application',
            resourceId: id,
            newValues: { status: 'approved', approvedAmount, approvedRate, notes },
            financialImpact: parseFloat(approvedAmount),
            request: req
          });
        }

        res.json(application);
      } catch (error) {
        console.error('Failed to approve credit application:', error);
        res.status(500).json({ error: 'Failed to approve credit application' });
      }
    }
  );

  app.post('/api/admin/financial/credit-applications/:id/reject',
    EntitlementMiddleware.requireCapability('financial_admin'),
    async (req, res) => {
      try {
        const { id } = req.params;
        const { reason } = req.body;
        const adminUserId = req.userId!;

        const application = await storage.rejectCreditApplication(
          parseInt(id),
          adminUserId,
          reason
        );

        if (application) {
          await PaymentAdminAuditService.logAdminAction({
            adminUserId,
            adminEmail: 'admin@empawa.com',
            adminRole: 'financial_admin',
            actionType: 'credit_rejected',
            actionDescription: `Rejected credit application ${id}: ${reason}`,
            resourceType: 'credit_application',
            resourceId: id,
            newValues: { status: 'rejected', reason },
            request: req
          });
        }

        res.json(application);
      } catch (error) {
        console.error('Failed to reject credit application:', error);
        res.status(500).json({ error: 'Failed to reject credit application' });
      }
    }
  );

  // Financial Analytics & Metrics APIs
  app.get('/api/admin/financial/metrics-summary',
    EntitlementMiddleware.requireCapability('financial_admin'),
    async (req, res) => {
      try {
        const { timeframe = '7d' } = req.query;
        const metrics = await storage.getFinancialMetricsSummary(timeframe as string);
        res.json(metrics);
      } catch (error) {
        console.error('Failed to fetch financial metrics:', error);
        res.status(500).json({ error: 'Failed to fetch financial metrics' });
      }
    }
  );

  app.get('/api/admin/financial/analytics/:period',
    EntitlementMiddleware.requireCapability('financial_admin'),
    async (req, res) => {
      try {
        const { period } = req.params;
        const { startDate, endDate } = req.query;
        
        const analytics = await storage.getFinancialAnalyticsByPeriod(
          period,
          startDate as string,
          endDate as string
        );
        
        res.json(analytics);
      } catch (error) {
        console.error('Failed to fetch financial analytics:', error);
        res.status(500).json({ error: 'Failed to fetch analytics' });
      }
    }
  );

  // Fraud Detection & Prevention APIs
  app.get('/api/admin/financial/fraud-rules',
    EntitlementMiddleware.requireCapability('financial_admin'),
    async (req, res) => {
      try {
        const rules = await storage.getFraudDetectionRules();
        res.json(rules);
      } catch (error) {
        console.error('Failed to fetch fraud rules:', error);
        res.status(500).json({ error: 'Failed to fetch fraud rules' });
      }
    }
  );

  app.post('/api/admin/financial/fraud-rules',
    EntitlementMiddleware.requireCapability('financial_admin'),
    async (req, res) => {
      try {
        const validatedData = insertFraudDetectionRuleSchema.parse(req.body);
        const rule = await storage.createFraudDetectionRule(validatedData);
        
        await PaymentAdminAuditService.logAdminAction({
          adminUserId: req.userId!,
          adminEmail: 'admin@empawa.com',
          adminRole: 'financial_admin',
          actionType: 'fraud_rule_created',
          actionDescription: `Created fraud detection rule: ${validatedData.ruleName}`,
          resourceType: 'fraud_rule',
          resourceId: rule.id.toString(),
          newValues: validatedData,
          request: req
        });

        res.json(rule);
      } catch (error) {
        console.error('Failed to create fraud rule:', error);
        res.status(500).json({ error: 'Failed to create fraud rule' });
      }
    }
  );

  app.get('/api/admin/financial/fraud-alerts',
    EntitlementMiddleware.requireCapability('financial_admin'),
    async (req, res) => {
      try {
        const { limit = 100 } = req.query;
        const alerts = await storage.getFraudAlerts(parseInt(limit as string));
        res.json(alerts);
      } catch (error) {
        console.error('Failed to fetch fraud alerts:', error);
        res.status(500).json({ error: 'Failed to fetch fraud alerts' });
      }
    }
  );

  // Settlement & Payout APIs
  app.get('/api/admin/financial/settlements',
    EntitlementMiddleware.requireCapability('financial_admin'),
    async (req, res) => {
      try {
        const filters = {
          status: req.query.status as string,
          provider: req.query.provider as string,
          startDate: req.query.startDate as string,
          endDate: req.query.endDate as string,
          page: req.query.page ? parseInt(req.query.page as string) : 1,
          limit: req.query.limit ? parseInt(req.query.limit as string) : 50
        };

        const settlements = await storage.getSettlements(filters);
        res.json(settlements);
      } catch (error) {
        console.error('Failed to fetch settlements:', error);
        res.status(500).json({ error: 'Failed to fetch settlements' });
      }
    }
  );

  app.post('/api/admin/financial/settlements/:id/process',
    EntitlementMiddleware.requireCapability('financial_admin'),
    async (req, res) => {
      try {
        const { id } = req.params;
        const adminUserId = req.userId!;

        const processed = await storage.processSettlement(parseInt(id), adminUserId);
        
        if (processed) {
          await PaymentAdminAuditService.logAdminAction({
            adminUserId,
            adminEmail: 'admin@empawa.com',
            adminRole: 'financial_admin',
            actionType: 'settlement_processed',
            actionDescription: `Processed settlement ${id}`,
            resourceType: 'settlement',
            resourceId: id,
            newValues: { status: 'processed' },
            request: req
          });
        }

        res.json({ success: processed });
      } catch (error) {
        console.error('Failed to process settlement:', error);
        res.status(500).json({ error: 'Failed to process settlement' });
      }
    }
  );

  // Provider Performance & Management APIs
  app.get('/api/admin/financial/provider-performance',
    EntitlementMiddleware.requireCapability('financial_admin'),
    async (req, res) => {
      try {
        const { provider, timeWindow = '24h' } = req.query;
        const metrics = await storage.getProviderPerformanceMetrics(
          provider as string,
          timeWindow as string
        );
        res.json(metrics);
      } catch (error) {
        console.error('Failed to fetch provider performance:', error);
        res.status(500).json({ error: 'Failed to fetch provider performance' });
      }
    }
  );

  console.log('🏦 Comprehensive Financial Services Admin routes registered');
}