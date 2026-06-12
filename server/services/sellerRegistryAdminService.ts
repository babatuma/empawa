import { storage } from "../storage";
import {
  type SellerKYCReview,
  type InsertSellerKYCReview,
  type SellerRegistryUpgradeReview,
  type InsertSellerRegistryUpgradeReview,
  type GhanaCardDocument,
  type InsertGhanaCardDocument,
  type AmbassadorAssignment,
  type InsertAmbassadorAssignment,
  type InsertSellerRegistryAdminLog,
  type KycRecord,
  type SellerRegistry,
  type RegistryUpgrade,
} from "@shared/schema";

// =============================================
// SELLER REGISTRY & KYC ADMIN SERVICE
// =============================================

export class SellerRegistryAdminService {
  
  // =============================================
  // KYC REVIEW MANAGEMENT
  // =============================================
  
  // Get pending KYC reviews for admin dashboard
  async getPendingKYCReviews(): Promise<Array<SellerKYCReview & { seller: any; kycRecord: KycRecord }>> {
    return await storage.getPendingKYCReviews();
  }
  
  // Assign KYC review to admin
  async assignKYCReview(kycRecordId: number, reviewerId: number, adminId: number): Promise<SellerKYCReview> {
    const kycReview: InsertSellerKYCReview = {
      kycRecordId,
      sellerId: 0, // Will be populated from KYC record
      assignedReviewerId: reviewerId,
      assignedAt: new Date(),
      reviewStatus: 'pending',
    };
    
    const created = await storage.createKYCReview(kycReview);
    
    // Log admin action
    await this.logAdminAction({
      adminUserId: adminId,
      actionType: 'kyc_review',
      actionSubtype: 'assigned',
      description: `Assigned KYC review ${kycRecordId} to reviewer ${reviewerId}`,
      kycReviewId: created.id,
    });
    
    return created;
  }
  
  // Start KYC review process
  async startKYCReview(reviewId: number, adminId: number): Promise<void> {
    await storage.updateKYCReview(reviewId, {
      reviewStartedAt: new Date(),
      reviewStatus: 'pending',
    });
    
    await this.logAdminAction({
      adminUserId: adminId,
      actionType: 'kyc_review',
      actionSubtype: 'started',
      description: `Started KYC review ${reviewId}`,
      kycReviewId: reviewId,
    });
  }
  
  // Complete KYC review with decision
  async completeKYCReview(params: {
    reviewId: number;
    adminId: number;
    decision: 'approved' | 'rejected' | 'needs_more_info';
    documentsValid: boolean;
    identityConfirmed: boolean;
    addressVerified: boolean;
    phoneNumberVerified: boolean;
    adminNotes: string;
    rejectionReason?: string;
    riskScore: number;
    confidenceScore: number;
  }): Promise<void> {
    const {
      reviewId,
      adminId,
      decision,
      documentsValid,
      identityConfirmed,
      addressVerified,
      phoneNumberVerified,
      adminNotes,
      rejectionReason,
      riskScore,
      confidenceScore,
    } = params;
    
    await storage.updateKYCReview(reviewId, {
      reviewCompletedAt: new Date(),
      reviewStatus: decision === 'approved' ? 'verified' : decision === 'rejected' ? 'rejected' : 'pending',
      documentsValid,
      identityConfirmed,
      addressVerified,
      phoneNumberVerified,
      adminNotes,
      approvalDecision: decision,
      rejectionReason,
      riskScore,
      confidenceScore,
    });
    
    // Update original KYC record
    const review = await storage.getKYCReviewById(reviewId);
    if (review) {
      await storage.updateKYCRecord(review.kycRecordId, {
        status: decision === 'approved' ? 'verified' : decision === 'rejected' ? 'rejected' : 'pending',
        reviewedByUserId: adminId,
        verifiedAt: decision === 'approved' ? new Date() : undefined,
        rejectionReason: rejectionReason || undefined,
      });
    }
    
    await this.logAdminAction({
      adminUserId: adminId,
      actionType: 'kyc_review',
      actionSubtype: decision,
      description: `Completed KYC review ${reviewId} with decision: ${decision}`,
      kycReviewId: reviewId,
    });
  }
  
  // =============================================
  // SELLER REGISTRY TIER MANAGEMENT
  // =============================================
  
  // Get pending registry upgrade requests
  async getPendingUpgradeRequests(): Promise<Array<SellerRegistryUpgradeReview & { seller: any; upgrade: RegistryUpgrade }>> {
    return await storage.getPendingUpgradeRequests();
  }
  
  // Process seller tier upgrade request
  async processSellerTierUpgrade(params: {
    upgradeId: number;
    adminId: number;
    decision: 'approved' | 'rejected' | 'needs_ambassador_visit';
    businessVerificationComplete: boolean;
    locationVerificationComplete: boolean;
    kycLevelSufficient: boolean;
    adminNotes: string;
    rejectionReason?: string;
    endorsingAmbassadorId?: number;
    verifiedMarketLocation?: string;
    gpsCoordinatesConfirmed?: boolean;
  }): Promise<void> {
    const {
      upgradeId,
      adminId,
      decision,
      businessVerificationComplete,
      locationVerificationComplete,
      kycLevelSufficient,
      adminNotes,
      rejectionReason,
      endorsingAmbassadorId,
      verifiedMarketLocation,
      gpsCoordinatesConfirmed,
    } = params;
    
    // Create or update upgrade review
    const reviewData: Partial<InsertSellerRegistryUpgradeReview> = {
      upgradeId,
      adminReviewStatus: decision === 'approved' ? 'approved' : decision === 'rejected' ? 'rejected' : 'pending',
      assignedAdminId: adminId,
      adminReviewCompletedAt: new Date(),
      businessVerificationComplete,
      locationVerificationComplete,
      kycLevelSufficient,
      adminDecision: decision,
      adminNotes,
      adminRejectionReason: rejectionReason,
      endorsingAmbassadorId,
      verifiedMarketLocation,
      gpsCoordinatesConfirmed,
    };
    
    const existingReview = await storage.getUpgradeReviewByUpgradeId(upgradeId);
    if (existingReview) {
      await storage.updateUpgradeReview(existingReview.id, reviewData);
    } else {
      await storage.createUpgradeReview({ ...reviewData, sellerId: 0 } as InsertSellerRegistryUpgradeReview);
    }
    
    // Update original upgrade request
    await storage.updateRegistryUpgrade(upgradeId, {
      upgradeStatus: decision === 'approved' ? 'approved' : decision === 'rejected' ? 'rejected' : 'pending',
      processedAt: decision !== 'needs_ambassador_visit' ? new Date() : undefined,
      processedBy: adminId,
      verificationNotes: adminNotes,
      rejectionReason: rejectionReason || undefined,
    });
    
    // If approved, update seller registry level
    if (decision === 'approved') {
      const upgrade = await storage.getRegistryUpgradeById(upgradeId);
      if (upgrade) {
        await storage.updateSellerRegistry(upgrade.registryId, {
          registryLevel: upgrade.toLevel,
          premiumActivatedAt: upgrade.toLevel === 'premium' ? new Date() : undefined,
        });
      }
    }
    
    await this.logAdminAction({
      adminUserId: adminId,
      actionType: 'upgrade_approval',
      actionSubtype: decision,
      description: `Processed tier upgrade ${upgradeId} with decision: ${decision}`,
      upgradeReviewId: existingReview?.id,
    });
  }
  
  // =============================================
  // AMBASSADOR ASSIGNMENT MANAGEMENT
  // =============================================
  
  // Assign ambassador to seller for verification/support
  async assignAmbassadorToSeller(params: {
    sellerId: number;
    ambassadorId: number;
    assignmentType: 'registry_verification' | 'ongoing_support' | 'tier_upgrade' | 'problem_resolution';
    priority: 'low' | 'normal' | 'high' | 'urgent';
    assignedBy: number;
    assignmentReason: string;
    specialInstructions?: string;
    registryUpgradeId?: number;
    kycReviewId?: number;
    expectedCompletionDate?: Date;
  }): Promise<AmbassadorAssignment> {
    const assignmentData: InsertAmbassadorAssignment = {
      sellerId: params.sellerId,
      ambassadorId: params.ambassadorId,
      assignmentType: params.assignmentType,
      assignmentStatus: 'active',
      priority: params.priority,
      assignedBy: params.assignedBy,
      assignmentReason: params.assignmentReason,
      specialInstructions: params.specialInstructions,
      registryUpgradeId: params.registryUpgradeId,
      kycReviewId: params.kycReviewId,
      expectedCompletionDate: params.expectedCompletionDate,
    };
    
    const assignment = await storage.createAmbassadorAssignment(assignmentData);
    
    await this.logAdminAction({
      adminUserId: params.assignedBy,
      targetSellerId: params.sellerId,
      actionType: 'ambassador_assignment',
      actionSubtype: 'created',
      description: `Assigned ambassador ${params.ambassadorId} to seller ${params.sellerId} for ${params.assignmentType}`,
      ambassadorAssignmentId: assignment.id,
    });
    
    return assignment;
  }
  
  // Update ambassador assignment status
  async updateAmbassadorAssignment(params: {
    assignmentId: number;
    adminId: number;
    status: 'active' | 'completed' | 'reassigned' | 'escalated';
    outcome?: 'successful' | 'failed' | 'partial' | 'escalated';
    ambassadorNotes?: string;
    sellerFeedback?: string;
    adminFeedback?: string;
    contactAttempts?: number;
    successfulContacts?: number;
    responseTimeHours?: number;
    completionTimeHours?: number;
  }): Promise<void> {
    const {
      assignmentId,
      adminId,
      status,
      outcome,
      ambassadorNotes,
      sellerFeedback,
      adminFeedback,
      contactAttempts,
      successfulContacts,
      responseTimeHours,
      completionTimeHours,
    } = params;
    
    await storage.updateAmbassadorAssignment(assignmentId, {
      assignmentStatus: status,
      assignmentOutcome: outcome,
      ambassadorNotes,
      sellerFeedback,
      adminFeedback,
      contactAttempts,
      successfulContacts,
      responseTimeHours,
      completionTimeHours,
      actualCompletionDate: status === 'completed' ? new Date() : undefined,
    });
    
    await this.logAdminAction({
      adminUserId: adminId,
      actionType: 'ambassador_assignment',
      actionSubtype: 'updated',
      description: `Updated ambassador assignment ${assignmentId} status to ${status}`,
      ambassadorAssignmentId: assignmentId,
    });
  }
  
  // =============================================
  // GHANA CARD DOCUMENT MANAGEMENT
  // =============================================
  
  // Upload and process Ghana Card document
  async uploadGhanaCardDocument(params: {
    kycReviewId: number;
    sellerId: number;
    documentType: 'ghana_card_front' | 'ghana_card_back' | 'selfie_with_card';
    fileUrl: string;
    originalFileName?: string;
    fileSize?: number;
    mimeType?: string;
  }): Promise<GhanaCardDocument> {
    const documentData: InsertGhanaCardDocument = {
      kycReviewId: params.kycReviewId,
      sellerId: params.sellerId,
      documentType: params.documentType,
      fileUrl: params.fileUrl,
      originalFileName: params.originalFileName,
      fileSize: params.fileSize,
      mimeType: params.mimeType,
      processingStatus: 'pending',
    };
    
    return await storage.createGhanaCardDocument(documentData);
  }
  
  // Verify Ghana Card document by admin
  async verifyGhanaCardDocument(params: {
    documentId: number;
    adminId: number;
    verified: boolean;
    adminNotes: string;
    imageQualityScore?: number;
    documentFlags?: string[];
    extractedCardNumber?: string;
    extractedName?: string;
    extractedDateOfBirth?: string;
  }): Promise<void> {
    await storage.updateGhanaCardDocument(params.documentId, {
      adminVerified: params.verified,
      adminVerifiedAt: new Date(),
      adminVerifiedBy: params.adminId,
      adminNotes: params.adminNotes,
      imageQualityScore: params.imageQualityScore,
      documentFlags: params.documentFlags ? JSON.stringify(params.documentFlags) : undefined,
      extractedCardNumber: params.extractedCardNumber,
      extractedName: params.extractedName,
      extractedDateOfBirth: params.extractedDateOfBirth,
      processingStatus: 'processed',
    });
  }
  
  // =============================================
  // ANALYTICS & REPORTING
  // =============================================
  
  // Get seller registry analytics
  async getSellerRegistryAnalytics(): Promise<{
    totalRegistrations: number;
    registrationsByLevel: Record<string, number>;
    pendingKYCReviews: number;
    pendingUpgrades: number;
    activeAmbassadorAssignments: number;
    recentActivity: Array<{
      date: string;
      registrations: number;
      upgrades: number;
      kyc_approvals: number;
    }>;
  }> {
    return await storage.getSellerRegistryAnalytics();
  }
  
  // Get ambassador performance metrics
  async getAmbassadorPerformanceMetrics(): Promise<Array<{
    ambassadorId: number;
    ambassadorName: string;
    activeAssignments: number;
    completedAssignments: number;
    averageResponseTime: number;
    averageCompletionTime: number;
    successRate: number;
  }>> {
    return await storage.getAmbassadorPerformanceMetrics();
  }
  
  // =============================================
  // ADMIN ACTIVITY LOGGING
  // =============================================
  
  private async logAdminAction(data: Omit<InsertSellerRegistryAdminLog, 'createdAt'>): Promise<void> {
    const logData: InsertSellerRegistryAdminLog = {
      ...data,
      ipAddress: '', // Can be populated from request context
      userAgent: '', // Can be populated from request context
    };
    
    await storage.createSellerRegistryAdminLog(logData);
  }
  
  // Get admin activity logs
  async getAdminActivityLogs(params: {
    adminId?: number;
    sellerId?: number;
    actionType?: string;
    limit?: number;
    offset?: number;
  }): Promise<Array<any>> {
    return await storage.getSellerRegistryAdminLogs(params);
  }
  
  // =============================================
  // BATCH OPERATIONS
  // =============================================
  
  // Bulk approve KYC reviews
  async bulkApproveKYCReviews(reviewIds: number[], adminId: number): Promise<void> {
    for (const reviewId of reviewIds) {
      await this.completeKYCReview({
        reviewId,
        adminId,
        decision: 'approved',
        documentsValid: true,
        identityConfirmed: true,
        addressVerified: true,
        phoneNumberVerified: true,
        adminNotes: 'Bulk approved',
        riskScore: 10,
        confidenceScore: 90,
      });
    }
  }
  
  // Bulk assign ambassador to multiple sellers
  async bulkAssignAmbassador(params: {
    sellerIds: number[];
    ambassadorId: number;
    assignmentType: string;
    priority: string;
    assignedBy: number;
    assignmentReason: string;
  }): Promise<void> {
    for (const sellerId of params.sellerIds) {
      await this.assignAmbassadorToSeller({
        ...params,
        sellerId,
      });
    }
  }
  // =============================================
  // API COMPATIBILITY METHODS
  // =============================================
  
  // Wrapper for API compatibility - matches the route expectation
  async approveKYCReview(reviewId: number, adminId: number, requestBody: any): Promise<{success: boolean; kycReview?: any; sellerRegistry?: any; error?: string}> {
    try {
      const { reviewStatus, adminNotes } = requestBody;
      
      // Map frontend status to backend decision format
      let decision: 'approved' | 'rejected' | 'needs_more_info' = 'needs_more_info';
      if (reviewStatus === 'approved') decision = 'approved';
      else if (reviewStatus === 'rejected') decision = 'rejected';
      
      await this.completeKYCReview({
        reviewId,
        adminId,
        decision,
        documentsValid: decision === 'approved',
        identityConfirmed: decision === 'approved', 
        addressVerified: decision === 'approved',
        phoneNumberVerified: decision === 'approved',
        adminNotes: adminNotes || 'Admin KYC review completed',
        rejectionReason: decision === 'rejected' ? adminNotes : undefined,
        riskScore: decision === 'approved' ? 10 : 70,
        confidenceScore: decision === 'approved' ? 90 : 40,
      });
      
      // Get updated review and seller registry data
      const updatedReview = await storage.getKYCReviewById(reviewId);
      let sellerRegistry = null;
      
      if (updatedReview) {
        // Try to get associated seller registry
        const kycRecord = await storage.getKYCRecordById(updatedReview.kycRecordId);
        if (kycRecord) {
          sellerRegistry = await storage.getSellerRegistryByUserId(kycRecord.userId);
          
          // If KYC approved and seller has registry, update verification status
          if (decision === 'approved' && sellerRegistry) {
            await storage.updateSellerRegistry(sellerRegistry.id, {
              kycVerified: true,
              verifiedAt: new Date(),
            });
            sellerRegistry = await storage.getSellerRegistryByUserId(kycRecord.userId);
          }
        }
      }
      
      return {
        success: true,
        kycReview: updatedReview,
        sellerRegistry
      };
    } catch (error) {
      console.error('KYC approval error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'KYC approval failed'
      };
    }
  }
}

// Export singleton instance
export const sellerRegistryAdminService = new SellerRegistryAdminService();