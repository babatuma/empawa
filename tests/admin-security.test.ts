/**
 * GHANA COMPLIANCE: Admin Security Integration Tests
 * Critical tests to verify authorization and access control for seller registry operations
 * Required for production deployment in Ghana's regulatory environment
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import request from 'supertest';
import { app } from '../server/index';
import { storage } from '../server/storage';

describe('Admin Security Integration Tests - Ghana Compliance', () => {
  let adminSessionId: string;
  let normalUserSessionId: string;
  let adminUserId: number;
  let normalUserId: number;

  beforeEach(async () => {
    // Create test users
    const adminUser = await storage.createUser({
      phone: '+233501234567',
      role: 'admin',
      kycLevel: 'ghana_card',
      name: 'Test Admin'
    });
    adminUserId = adminUser.id;

    const normalUser = await storage.createUser({
      phone: '+233501234568', 
      role: 'seller',
      kycLevel: 'phone',
      name: 'Test Seller'
    });
    normalUserId = normalUser.id;

    // Create admin session
    adminSessionId = 'admin_session_' + Date.now();
    await storage.createSession(adminSessionId, adminUserId);

    // Create normal user session
    normalUserSessionId = 'user_session_' + Date.now();
    await storage.createSession(normalUserSessionId, normalUserId);
  });

  afterEach(async () => {
    // Cleanup test data
    await storage.deleteUser(adminUserId);
    await storage.deleteUser(normalUserId);
    await storage.deleteSession(adminSessionId);
    await storage.deleteSession(normalUserSessionId);
  });

  describe('Authorization Enforcement Tests', () => {
    it('should REJECT non-admin access to seller registry analytics', async () => {
      const response = await request(app)
        .get('/api/admin/seller-registry/analytics')
        .set('Authorization', `Bearer ${normalUserSessionId}`)
        .expect(403);

      expect(response.body.error).toBe('Access Forbidden');
      expect(response.body.code).toBe('CAPABILITY_REQUIRED');
    });

    it('should REJECT anonymous access to seller registry analytics', async () => {
      const response = await request(app)
        .get('/api/admin/seller-registry/analytics')
        .expect(403);

      expect(response.body.error).toBe('Access Forbidden');
    });

    it('should ALLOW admin access to seller registry analytics', async () => {
      const response = await request(app)
        .get('/api/admin/seller-registry/analytics')
        .set('Authorization', `Bearer ${adminSessionId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
    });

    it('should REJECT non-admin access to KYC reviews', async () => {
      const response = await request(app)
        .get('/api/admin/seller-registry/kyc-reviews/pending')
        .set('Authorization', `Bearer ${normalUserSessionId}`)
        .expect(403);

      expect(response.body.error).toBe('Access Forbidden');
    });

    it('should REJECT non-admin access to upgrade approvals', async () => {
      const response = await request(app)
        .patch('/api/admin/seller-registry/upgrade/123')
        .set('Authorization', `Bearer ${normalUserSessionId}`)
        .send({ status: 'approved', reviewNotes: 'Test' })
        .expect(403);

      expect(response.body.error).toBe('Access Forbidden');
    });

    it('should REJECT non-admin access to Ghana Card documents', async () => {
      const response = await request(app)
        .get('/api/admin/seller-registry/sellers/123/ghana-card-documents')
        .set('Authorization', `Bearer ${normalUserSessionId}`)
        .expect(403);

      expect(response.body.error).toBe('Access Forbidden');
    });

    it('should REJECT non-admin access to ambassador assignments', async () => {
      const response = await request(app)
        .get('/api/admin/seller-registry/ambassador-assignments')
        .set('Authorization', `Bearer ${normalUserSessionId}`)
        .expect(403);

      expect(response.body.error).toBe('Access Forbidden');
    });
  });

  describe('Admin Session Verification Tests', () => {
    it('should verify admin session correctly', async () => {
      const response = await request(app)
        .get('/api/admin/verify-session')
        .set('Authorization', `Bearer ${adminSessionId}`)
        .expect(200);

      expect(response.body.userId).toBe(adminUserId);
      expect(response.body.userRole).toBe('admin');
      expect(response.body.isAdmin).toBe(true);
      expect(response.body.permissions).toContain('admin_kyc_management');
      expect(response.body.permissions).toContain('admin_registry_management');
      expect(response.body.sessionExpiry).toBeDefined();
    });

    it('should REJECT non-admin session verification', async () => {
      const response = await request(app)
        .get('/api/admin/verify-session')
        .set('Authorization', `Bearer ${normalUserSessionId}`)
        .expect(403);

      expect(response.body.error).toBe('admin_access_required');
    });

    it('should verify admin capabilities correctly', async () => {
      const response = await request(app)
        .get('/api/admin/verify-capability/admin_kyc_management')
        .set('Authorization', `Bearer ${adminSessionId}`)
        .expect(200);

      expect(response.body.hasAccess).toBe(true);
      expect(response.body.missingCapabilities).toEqual([]);
    });

    it('should REJECT invalid capability requests', async () => {
      const response = await request(app)
        .get('/api/admin/verify-capability/invalid_capability')
        .set('Authorization', `Bearer ${adminSessionId}`)
        .expect(200);

      expect(response.body.hasAccess).toBe(false);
      expect(response.body.missingCapabilities).toContain('invalid_capability');
      expect(response.body.reason).toContain('not granted');
    });
  });

  describe('Audit Logging Tests', () => {
    it('should log audit trail for KYC approval actions', async () => {
      // Create a test KYC review
      const kycReview = await storage.createKYCReview({
        sellerId: normalUserId,
        kycRecordId: 1,
        reviewStatus: 'pending',
        verificationLevel: 'basic'
      });

      // Approve the KYC review
      const response = await request(app)
        .patch(`/api/admin/seller-registry/kyc-reviews/${kycReview.id}`)
        .set('Authorization', `Bearer ${adminSessionId}`)
        .send({ reviewStatus: 'approved', adminNotes: 'Test approval' })
        .expect(200);

      expect(response.body.success).toBe(true);

      // Verify audit log was created
      const auditLogs = await storage.getAdminAuditLogs({
        userId: adminUserId,
        resource: 'kyc_review',
        action: 'APPROVE'
      });

      expect(auditLogs.length).toBeGreaterThan(0);
      const auditLog = auditLogs[0];
      expect(auditLog.userId).toBe(adminUserId);
      expect(auditLog.action).toBe('APPROVE');
      expect(auditLog.resource).toBe('kyc_review');
      expect(auditLog.success).toBe(true);
      expect(auditLog.tags).toContain('kyc_action');
      expect(auditLog.tags).toContain('compliance_required');
    });

    it('should log audit trail for registry upgrade actions', async () => {
      // Create a test registry upgrade
      const upgrade = await storage.createRegistryUpgrade({
        registryId: 1,
        fromLevel: 'basic',
        toLevel: 'verified',
        upgradeReason: 'Test upgrade'
      });

      // Approve the upgrade
      const response = await request(app)
        .patch(`/api/admin/seller-registry/upgrade/${upgrade.id}`)
        .set('Authorization', `Bearer ${adminSessionId}`)
        .send({ status: 'approved', reviewNotes: 'Test approval' })
        .expect(200);

      expect(response.body.success).toBe(true);

      // Verify audit log was created
      const auditLogs = await storage.getAdminAuditLogs({
        userId: adminUserId,
        resource: 'seller_registry_upgrade',
        action: 'APPROVE'
      });

      expect(auditLogs.length).toBeGreaterThan(0);
      const auditLog = auditLogs[0];
      expect(auditLog.userId).toBe(adminUserId);
      expect(auditLog.action).toBe('APPROVE');
      expect(auditLog.resource).toBe('seller_registry_upgrade');
      expect(auditLog.success).toBe(true);
      expect(auditLog.tags).toContain('registry_upgrade');
      expect(auditLog.tags).toContain('compliance_required');
    });

    it('should log failed access attempts for security monitoring', async () => {
      // Attempt unauthorized access
      await request(app)
        .get('/api/admin/seller-registry/analytics')
        .set('Authorization', `Bearer ${normalUserSessionId}`)
        .expect(403);

      // Verify access denial was logged
      const auditLogs = await storage.getAdminAuditLogs({
        userId: normalUserId,
        success: false,
        tags: ['access_denied']
      });

      expect(auditLogs.length).toBeGreaterThan(0);
      const auditLog = auditLogs[0];
      expect(auditLog.userId).toBe(normalUserId);
      expect(auditLog.success).toBe(false);
      expect(auditLog.tags).toContain('access_denied');
    });
  });

  describe('Ghana Card PII Security Tests', () => {
    it('should encrypt Ghana Card documents before storage', async () => {
      const { ghanaCardEncryption } = await import('../server/security/ghanaCardEncryption');
      
      const ghanaCardData = {
        cardNumber: 'GHA-123456789-12',
        fullName: 'Kwame Asante',
        dateOfBirth: '1985-03-15',
        placeOfBirth: 'Accra',
        nationality: 'Ghanaian',
        idType: 'Ghana Card',
        issueDate: '2020-01-01',
        expiryDate: '2030-01-01'
      };

      const encryptedDoc = await ghanaCardEncryption.encryptGhanaCard(ghanaCardData);
      
      expect(encryptedDoc.encryptedData).toBeDefined();
      expect(encryptedDoc.encryptionKeyId).toBe('ghana_card_key_v1');
      expect(encryptedDoc.algorithm).toBe('aes-256-gcm');
      expect(encryptedDoc.accessLevel).toBe('HIGHLY_SENSITIVE');
      
      // Verify encryption worked - encrypted data should not contain plaintext
      expect(encryptedDoc.encryptedData).not.toContain('Kwame Asante');
      expect(encryptedDoc.encryptedData).not.toContain('GHA-123456789-12');
    });

    it('should decrypt Ghana Card documents correctly', async () => {
      const { ghanaCardEncryption } = await import('../server/security/ghanaCardEncryption');
      
      const originalData = {
        cardNumber: 'GHA-987654321-09',
        fullName: 'Ama Osei',
        dateOfBirth: '1990-07-22',
        placeOfBirth: 'Kumasi',
        nationality: 'Ghanaian',
        idType: 'Ghana Card',
        issueDate: '2021-01-01',
        expiryDate: '2031-01-01'
      };

      const encryptedDoc = await ghanaCardEncryption.encryptGhanaCard(originalData);
      const decryptedData = await ghanaCardEncryption.decryptGhanaCard(encryptedDoc);
      
      expect(decryptedData).toEqual(originalData);
    });

    it('should redact PII data for logging compliance', async () => {
      const { ghanaCardEncryption } = await import('../server/security/ghanaCardEncryption');
      
      const ghanaCardData = {
        cardNumber: 'GHA-123456789-12',
        fullName: 'Kwame Asante',
        dateOfBirth: '1985-03-15',
        placeOfBirth: 'Accra',
        nationality: 'Ghanaian',
        idType: 'Ghana Card',
        issueDate: '2020-01-01',
        expiryDate: '2030-01-01'
      };

      const redactedData = ghanaCardEncryption.redactPIIForLogging(ghanaCardData);
      
      // Verify sensitive data is masked/redacted
      expect(redactedData.cardNumber).not.toBe('GHA-123456789-12');
      expect(redactedData.cardNumber).toContain('*');
      expect(redactedData.fullName).not.toBe('Kwame Asante');
      expect(redactedData.fullName).toContain('Kwame');
      expect(redactedData.dateOfBirth).toContain('****');
      expect(redactedData.placeOfBirth).toBeUndefined(); // Should be redacted
    });
  });

  describe('End-to-End KYC Workflow Tests', () => {
    it('should complete full KYC approval workflow with audit trail', async () => {
      // Step 1: Create seller
      const seller = await storage.createUser({
        phone: '+233501234569',
        role: 'seller',
        kycLevel: 'phone',
        name: 'Test Seller KYC'
      });

      // Step 2: Create seller registry
      const registry = await storage.createSellerRegistry({
        sellerId: seller.id,
        businessName: 'Test Business',
        registryLevel: 'basic',
        businessLocation: 'Accra'
      });

      // Step 3: Create KYC review
      const kycReview = await storage.createKYCReview({
        sellerId: seller.id,
        kycRecordId: 1,
        reviewStatus: 'pending',
        verificationLevel: 'basic'
      });

      // Step 4: Admin approves KYC
      const approvalResponse = await request(app)
        .patch(`/api/admin/seller-registry/kyc-reviews/${kycReview.id}`)
        .set('Authorization', `Bearer ${adminSessionId}`)
        .send({ 
          reviewStatus: 'approved', 
          adminNotes: 'Documents verified successfully',
          verificationChecks: {
            identity_document: true,
            ghana_card: true,
            phone_verification: true,
            address_verification: true
          }
        })
        .expect(200);

      expect(approvalResponse.body.success).toBe(true);

      // Step 5: Verify seller registry was updated
      const updatedRegistry = await storage.getSellerRegistry(registry.id);
      expect(updatedRegistry.registryLevel).toBe('verified'); // Should be upgraded

      // Step 6: Verify audit trail exists
      const auditLogs = await storage.getAdminAuditLogs({
        userId: adminUserId,
        resource: 'kyc_review'
      });
      expect(auditLogs.length).toBeGreaterThan(0);

      // Cleanup
      await storage.deleteUser(seller.id);
    });

    it('should handle KYC rejection workflow with proper audit logging', async () => {
      // Create test data
      const seller = await storage.createUser({
        phone: '+233501234570',
        role: 'seller',
        kycLevel: 'phone',
        name: 'Test Seller Reject'
      });

      const kycReview = await storage.createKYCReview({
        sellerId: seller.id,
        kycRecordId: 1,
        reviewStatus: 'pending',
        verificationLevel: 'basic'
      });

      // Admin rejects KYC
      const rejectionResponse = await request(app)
        .patch(`/api/admin/seller-registry/kyc-reviews/${kycReview.id}`)
        .set('Authorization', `Bearer ${adminSessionId}`)
        .send({ 
          reviewStatus: 'rejected', 
          adminNotes: 'Documents incomplete - missing Ghana Card'
        })
        .expect(200);

      expect(rejectionResponse.body.success).toBe(true);

      // Verify audit trail for rejection
      const auditLogs = await storage.getAdminAuditLogs({
        userId: adminUserId,
        resource: 'kyc_review',
        action: 'REJECT'
      });
      expect(auditLogs.length).toBeGreaterThan(0);
      expect(auditLogs[0].newValues).toContain('rejected');

      // Cleanup
      await storage.deleteUser(seller.id);
    });
  });
});

// Export test utilities for other test files
export {
  adminSessionId,
  normalUserSessionId,
  adminUserId,
  normalUserId
};