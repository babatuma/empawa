/**
 * Ops Console API Routes
 * 
 * All routes under /api/ops/* - protected by RBAC and with audit logging
 */

import type { Express, Request, Response } from "express";
import { rbacService, type AuthContext, type OpsRole } from './rbac';
import { auditService, type AuditAction } from './audit';
import { collectorRegistry } from './collectors/collectorRegistry';
// Feature flag checking for server-side
function isFeatureEnabled(flag: string): boolean {
  // For now, enable all ops console features - in production this would check env vars
  return true;
}

// Mock data stores for MVP - in production these would use database
const mockRoles = new Map([
  [1, { id: 1, name: 'ops_admin', description: 'Operations Administrator' }],
  [2, { id: 2, name: 'ops_analyst', description: 'Operations Analyst' }],
  [3, { id: 3, name: 'ambassador', description: 'Market Ambassador' }],
]);

const mockUserRoles = new Map([
  [1, [1]], // User 1 has ops_admin role
  [2, [2]], // User 2 has ops_analyst role  
  [3, [3]], // User 3 has ambassador role
]);

const mockUsers = new Map([
  [1, { id: 1, name: 'Admin User', phone: '+233201234567', role: 'ops', createdAt: new Date() }],
  [2, { id: 2, name: 'Analyst User', phone: '+233201234568', role: 'ops', createdAt: new Date() }],
  [3, { id: 3, name: 'Ambassador Kwame', phone: '+233201234569', role: 'ambassador', createdAt: new Date() }],
  [4, { id: 4, name: 'Seller Ama', phone: '+233501234567', role: 'seller', createdAt: new Date() }],
  [5, { id: 5, name: 'Buyer Kojo', phone: '+233501234568', role: 'buyer', createdAt: new Date() }],
]);

const mockDisputes = new Map([
  [1, {
    id: 1,
    raiserUserId: 5,
    category: 'item_not_received',
    status: 'open',
    title: 'Order never arrived',
    description: 'Placed order 3 days ago but never received the items',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(),
  }],
  [2, {
    id: 2,
    raiserUserId: 5,
    category: 'quality_issue',
    status: 'needs_info',
    title: 'Product not as described',
    description: 'The phone case I received is a different color than advertised',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(),
  }],
]);

const mockKycRecords = new Map([
  [1, {
    id: 1,
    userId: 4,
    method: 'ghana_card',
    status: 'pending',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(),
  }],
  [2, {
    id: 2,
    userId: 3,
    method: 'phone',
    status: 'verified',
    verifiedAt: new Date(),
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(),
  }],
]);

const mockActingSessions = new Map();
let nextActingSessionId = 1;

/**
 * Extract auth context from request
 */
function getAuthContext(req: Request): AuthContext {
  // In production, this would extract from JWT token
  const userId = parseInt(req.headers['x-user-id'] as string) || 1;
  const userRoleIds = mockUserRoles.get(userId) || [1];
  const roles = userRoleIds.map(roleId => {
    const role = mockRoles.get(roleId);
    return role?.name as OpsRole;
  }).filter(Boolean);

  return {
    userId,
    roles,
    ipAddress: req.ip,
    userAgent: req.get('User-Agent'),
  };
}

/**
 * Middleware to require ops console access
 */
function requireOpsAccess(req: Request, res: Response, next: Function) {
  if (!isFeatureEnabled('FF_OPS_CONSOLE')) {
    return res.status(403).json({ error: 'Ops console not enabled' });
  }

  const context = getAuthContext(req);
  
  if (!rbacService.isOpsStaff(context) && !rbacService.isAmbassador(context)) {
    return res.status(403).json({ error: 'Ops console access required' });
  }

  req.authContext = context;
  next();
}

/**
 * Middleware to require specific role
 */
function requireRole(roles: OpsRole[]) {
  return (req: Request, res: Response, next: Function) => {
    const context = req.authContext as AuthContext;
    
    try {
      rbacService.requireRole(context, roles);
      next();
    } catch (error) {
      return res.status(403).json({ error: error.message });
    }
  };
}

export function registerOpsRoutes(app: Express): void {
  // Apply ops access middleware to all ops routes
  app.use('/api/ops', requireOpsAccess);

  // =============================================
  // AUTH & SESSION MANAGEMENT
  // =============================================

  // Create scoped acting session
  app.post('/api/ops/sessions/acting', requireRole(['ops_admin', 'ambassador']), async (req, res) => {
    try {
      const context = req.authContext as AuthContext;
      const { targetUserId, scope, reason } = req.body;

      if (!targetUserId || !scope || !reason) {
        return res.status(400).json({ error: 'targetUserId, scope, and reason are required' });
      }

      // Create acting session
      const actingSession = {
        id: nextActingSessionId++,
        issuerUserId: context.userId,
        targetUserId,
        scope,
        reason,
        expiresAt: new Date(Date.now() + 20 * 60 * 1000), // 20 minutes
        createdAt: new Date(),
      };

      mockActingSessions.set(actingSession.id, actingSession);

      // Log the session creation
      await auditService.logAction(context, 'CREATE', 'acting_session', actingSession.id.toString(), {
        after: actingSession,
        reason,
      });

      res.json({ actingSession });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Delete acting session
  app.delete('/api/ops/sessions/acting/:id', requireRole(['ops_admin', 'ambassador']), async (req, res) => {
    try {
      const context = req.authContext as AuthContext;
      const sessionId = parseInt(req.params.id);

      const session = mockActingSessions.get(sessionId);
      if (!session) {
        return res.status(404).json({ error: 'Acting session not found' });
      }

      mockActingSessions.delete(sessionId);

      await auditService.logAction(context, 'DELETE', 'acting_session', sessionId.toString(), {
        before: session,
        reason: 'Session terminated',
      });

      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // =============================================
  // ONBOARDING (AMBASSADOR MODE)
  // =============================================

  // Onboard new seller
  app.post('/api/ops/onboarding/seller', requireRole(['ambassador']), async (req, res) => {
    try {
      const context = req.authContext as AuthContext;
      const { phone, name, handle, location, categories = [], initialProducts = [] } = req.body;

      if (!phone || !name || !handle) {
        return res.status(400).json({ error: 'phone, name, and handle are required' });
      }

      // Create seller user
      const newSeller = {
        id: Math.max(...mockUsers.keys()) + 1,
        name,
        phone,
        role: 'seller',
        createdAt: new Date(),
      };

      // Create seller profile
      const sellerProfile = {
        userId: newSeller.id,
        displayName: name,
        handle,
        location,
        categories,
        followersCount: 0,
        ratingAvg: '0',
        isVerified: false,
      };

      mockUsers.set(newSeller.id, newSeller);

      // Create referral record
      const referral = {
        id: Math.max(0, ...Array.from(mockUsers.keys())) + 1,
        referrerUserId: context.userId,
        refereeUserId: newSeller.id,
        channel: 'ambassador',
        code: `AMB-${context.userId}-${Date.now()}`,
        rewardStatus: 'pending',
        createdAt: new Date(),
      };

      await auditService.logAction(context, 'CREATE', 'seller_profile', newSeller.id.toString(), {
        after: { user: newSeller, profile: sellerProfile, referral },
        reason: 'Ambassador onboarding',
      });

      res.json({ 
        seller: newSeller, 
        profile: sellerProfile,
        referral: referral,
        initialProducts: initialProducts.length 
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Onboard new buyer
  app.post('/api/ops/onboarding/buyer', requireRole(['ambassador']), async (req, res) => {
    try {
      const context = req.authContext as AuthContext;
      const { phone, name, location } = req.body;

      if (!phone || !name) {
        return res.status(400).json({ error: 'phone and name are required' });
      }

      const newBuyer = {
        id: Math.max(...mockUsers.keys()) + 1,
        name,
        phone,
        role: 'buyer',
        createdAt: new Date(),
      };

      mockUsers.set(newBuyer.id, newBuyer);

      await auditService.logAction(context, 'CREATE', 'buyer_profile', newBuyer.id.toString(), {
        after: newBuyer,
        reason: 'Ambassador onboarding',
      });

      res.json({ buyer: newBuyer });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // =============================================
  // USER & CONTENT MANAGEMENT
  // =============================================

  // Get users with filters
  app.get('/api/ops/users', async (req, res) => {
    try {
      const { role, status, limit = 50 } = req.query;
      
      let users = Array.from(mockUsers.values());

      if (role) {
        users = users.filter(user => user.role === role);
      }

      // Apply limit
      users = users.slice(0, parseInt(limit as string));

      res.json({ users, total: users.length });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Update user status
  app.patch('/api/ops/users/:id/status', requireRole(['ops_admin', 'ops_analyst']), async (req, res) => {
    try {
      const context = req.authContext as AuthContext;
      const userId = parseInt(req.params.id);
      const { status, reason } = req.body;

      const user = mockUsers.get(userId);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      const beforeUser = { ...user };
      const updatedUser = { ...user, status };
      mockUsers.set(userId, updatedUser);

      await auditService.logAction(context, 'UPDATE', 'user', userId.toString(), {
        before: beforeUser,
        after: updatedUser,
        reason,
      });

      res.json({ user: updatedUser });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // =============================================
  // DISPUTES & TRUST
  // =============================================

  // Get disputes with filters
  app.get('/api/ops/disputes', async (req, res) => {
    try {
      const { status, category, limit = 50 } = req.query;
      
      let disputes = Array.from(mockDisputes.values());

      if (status) {
        disputes = disputes.filter(dispute => dispute.status === status);
      }

      if (category) {
        disputes = disputes.filter(dispute => dispute.category === category);
      }

      // Sort by created date (newest first)
      disputes.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

      // Apply limit
      disputes = disputes.slice(0, parseInt(limit as string));

      res.json({ disputes, total: disputes.length });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Resolve dispute
  app.post('/api/ops/disputes/:id/resolve', requireRole(['ops_admin', 'ops_analyst']), async (req, res) => {
    try {
      const context = req.authContext as AuthContext;
      const disputeId = parseInt(req.params.id);
      const { outcome, creditAdjustments = [], affectsCredit = false, reason } = req.body;

      const dispute = mockDisputes.get(disputeId);
      if (!dispute) {
        return res.status(404).json({ error: 'Dispute not found' });
      }

      const beforeDispute = { ...dispute };
      const resolvedDispute = {
        ...dispute,
        status: 'resolved',
        resolutionJson: { outcome, creditAdjustments, affectsCredit },
        updatedAt: new Date(),
      };

      mockDisputes.set(disputeId, resolvedDispute);

      await auditService.logAction(context, 'UPDATE', 'dispute', disputeId.toString(), {
        before: beforeDispute,
        after: resolvedDispute,
        reason,
      });

      res.json({ dispute: resolvedDispute });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // =============================================
  // KYC & VERIFICATION
  // =============================================

  // Get KYC records
  app.get('/api/ops/kyc', async (req, res) => {
    try {
      const { status, method, limit = 50 } = req.query;
      
      let records = Array.from(mockKycRecords.values());

      if (status) {
        records = records.filter(record => record.status === status);
      }

      if (method) {
        records = records.filter(record => record.method === method);
      }

      // Sort by created date (oldest first for queue processing)
      records.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

      // Apply limit
      records = records.slice(0, parseInt(limit as string));

      res.json({ records, total: records.length });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Verify KYC record
  app.post('/api/ops/kyc/:id/verify', requireRole(['ops_admin', 'ops_analyst']), async (req, res) => {
    try {
      const context = req.authContext as AuthContext;
      const recordId = parseInt(req.params.id);
      const { reason } = req.body;

      const record = mockKycRecords.get(recordId);
      if (!record) {
        return res.status(404).json({ error: 'KYC record not found' });
      }

      const beforeRecord = { ...record };
      const verifiedRecord = {
        ...record,
        status: 'verified',
        verifiedAt: new Date(),
        reviewedByUserId: context.userId,
        updatedAt: new Date(),
      };

      mockKycRecords.set(recordId, verifiedRecord);

      await auditService.logAction(context, 'APPROVE', 'kyc_record', recordId.toString(), {
        before: beforeRecord,
        after: verifiedRecord,
        reason,
      });

      res.json({ record: verifiedRecord });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // =============================================
  // ANALYTICS & MONITORING
  // =============================================

  // Get ops metrics overview
  app.get('/api/ops/metrics/overview', async (req, res) => {
    try {
      const metrics = {
        dau: mockUsers.size,
        priceChecksPerDay: 145,
        priceAlerts: 23,
        sellerPosts: 67,
        orders: 34,
        repayments: 12,
        disputesOpen: Array.from(mockDisputes.values()).filter(d => d.status === 'open').length,
        avgDeliveryTime: 2.3,
        momoSuccessRate: 94.5,
      };

      res.json({ metrics });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get audit logs
  app.get('/api/ops/audit-logs', requireRole(['ops_admin', 'ops_analyst']), async (req, res) => {
    try {
      const { actor, action, resourceType, startDate, endDate, limit = 100 } = req.query;

      const filters: any = { limit: parseInt(limit as string) };
      
      if (actor) filters.actorUserId = parseInt(actor as string);
      if (action) filters.action = action;
      if (resourceType) filters.resourceType = resourceType;
      if (startDate) filters.startDate = new Date(startDate as string);
      if (endDate) filters.endDate = new Date(endDate as string);

      const logs = await auditService.getAuditLogs(filters);

      res.json({ logs, total: logs.length });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Export audit logs
  app.post('/api/ops/audit-logs/export', requireRole(['ops_admin']), async (req, res) => {
    try {
      const context = req.authContext as AuthContext;
      const { startDate, endDate, format = 'json', reason } = req.body;

      if (!reason) {
        return res.status(400).json({ error: 'Reason is required for audit log export' });
      }

      const exportData = await auditService.exportAuditLogs(
        context,
        { startDate: startDate ? new Date(startDate) : undefined, endDate: endDate ? new Date(endDate) : undefined, format },
        reason
      );

      const filename = `audit-logs-${new Date().toISOString().split('T')[0]}.${format}`;
      
      res.setHeader('Content-Type', format === 'csv' ? 'text/csv' : 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.send(exportData);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // =============================================
  // COLLECTOR MANAGEMENT SYSTEM
  // =============================================

  // Get collector registry stats (dashboard overview)
  app.get('/api/ops/collectors/stats', async (req, res) => {
    try {
      const context = req.authContext as AuthContext;
      rbacService.requirePermission(context, 'collectors', 'read');

      const stats = collectorRegistry.getRegistryStats();

      await auditService.logAction(context, 'READ', 'collector_stats', 'registry', {
        stats,
      });

      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get all collectors (admin/ambassador view)
  app.get('/api/ops/collectors', async (req, res) => {
    try {
      const context = req.authContext as AuthContext;
      rbacService.requirePermission(context, 'collectors', 'read');

      const collectors = collectorRegistry.getAllCollectors();
      const { status, market, tier } = req.query;

      let filteredCollectors = collectors;
      
      if (status) {
        filteredCollectors = filteredCollectors.filter(c => c.status === status);
      }
      if (market) {
        filteredCollectors = filteredCollectors.filter(c => c.assignedMarkets.includes(market as string));
      }
      if (tier) {
        filteredCollectors = filteredCollectors.filter(c => c.trustTier === tier);
      }

      await auditService.logAction(context, 'READ', 'collectors', 'list', {
        count: filteredCollectors.length,
        filters: { status, market, tier },
      });

      res.json({ collectors: filteredCollectors });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get individual collector details
  app.get('/api/ops/collectors/:id', async (req, res) => {
    try {
      const context = req.authContext as AuthContext;
      rbacService.requirePermission(context, 'collectors', 'read');

      const collector = collectorRegistry.getCollector(req.params.id);
      if (!collector) {
        return res.status(404).json({ error: 'Collector not found' });
      }

      await auditService.logAction(context, 'READ', 'collector', req.params.id, {
        collector: { id: collector.id, name: collector.name, status: collector.status },
      });

      res.json(collector);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Initiate collector registration (OTP phase)
  app.post('/api/ops/collectors/register/initiate', async (req, res) => {
    try {
      const context = req.authContext as AuthContext;
      rbacService.requirePermission(context, 'collectors', 'create');

      const { phone, name } = req.body;
      if (!phone || !name) {
        return res.status(400).json({ error: 'Phone and name are required' });
      }

      const result = await collectorRegistry.initiatePhoneVerification(phone, name);

      await auditService.logAction(context, 'CREATE', 'otp_session', result.sessionId, {
        phone,
        name,
        initiatedBy: context.userId,
      });

      res.json(result);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Complete collector registration (OTP verification)
  app.post('/api/ops/collectors/register/complete', async (req, res) => {
    try {
      const context = req.authContext as AuthContext;
      rbacService.requirePermission(context, 'collectors', 'create');

      const { sessionId, otp, name, preferredLanguage, requestedMarkets, referredBy } = req.body;
      if (!sessionId || !otp || !name || !preferredLanguage) {
        return res.status(400).json({ error: 'sessionId, otp, name, and preferredLanguage are required' });
      }

      const result = await collectorRegistry.verifyPhoneAndRegister(sessionId, otp, {
        name,
        preferredLanguage,
        requestedMarkets: requestedMarkets || [],
        referredBy,
      });

      if (result.success) {
        await auditService.logAction(context, 'CREATE', 'collector', result.collectorId!, {
          collector: {
            id: result.collectorId,
            name,
            language: preferredLanguage,
            status: 'pending'
          },
          registeredBy: context.userId,
        });
      }

      res.json(result);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Approve pending collector
  app.post('/api/ops/collectors/:id/approve', async (req, res) => {
    try {
      const context = req.authContext as AuthContext;
      rbacService.requirePermission(context, 'collectors', 'update');

      const collector = collectorRegistry.getCollector(req.params.id);
      if (!collector) {
        return res.status(404).json({ error: 'Collector not found' });
      }

      if (collector.status !== 'pending') {
        return res.status(400).json({ error: 'Collector is not in pending status' });
      }

      const oldStatus = collector.status;
      collector.status = 'active';
      collector.onboardingData.coordinatorApproved = true;
      collector.updatedAt = new Date().toISOString();

      await auditService.logAction(context, 'UPDATE', 'collector', req.params.id, {
        before: { status: oldStatus },
        after: { status: 'active' },
        approvedBy: context.userId,
        reason: req.body.reason || 'Collector approved for data collection',
      });

      res.json({ success: true, collector });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Assign markets to collector
  app.post('/api/ops/collectors/:id/assign-markets', async (req, res) => {
    try {
      const context = req.authContext as AuthContext;
      rbacService.requirePermission(context, 'collectors', 'update');

      const { markets, coverageHours } = req.body;
      if (!markets || !Array.isArray(markets) || markets.length === 0) {
        return res.status(400).json({ error: 'Markets array is required' });
      }

      const collector = collectorRegistry.getCollector(req.params.id);
      if (!collector) {
        return res.status(404).json({ error: 'Collector not found' });
      }

      const oldMarkets = [...collector.assignedMarkets];
      const success = await collectorRegistry.assignMarkets(req.params.id, markets, `USER_${context.userId}`);

      if (success) {
        await auditService.logAction(context, 'UPDATE', 'collector_markets', req.params.id, {
          before: { markets: oldMarkets },
          after: { markets: collector.assignedMarkets },
          assignedBy: context.userId,
          coverageHours,
        });

        res.json({ success: true, assignedMarkets: collector.assignedMarkets });
      } else {
        res.status(500).json({ error: 'Failed to assign markets' });
      }
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Suspend collector
  app.post('/api/ops/collectors/:id/suspend', requireRole(['ops_admin']), async (req, res) => {
    try {
      const context = req.authContext as AuthContext;
      const { reason } = req.body;

      const collector = collectorRegistry.getCollector(req.params.id);
      if (!collector) {
        return res.status(404).json({ error: 'Collector not found' });
      }

      if (!reason) {
        return res.status(400).json({ error: 'Suspension reason is required' });
      }

      const oldStatus = collector.status;
      collector.status = 'suspended';
      collector.updatedAt = new Date().toISOString();

      await auditService.logAction(context, 'UPDATE', 'collector', req.params.id, {
        before: { status: oldStatus },
        after: { status: 'suspended' },
        suspendedBy: context.userId,
        reason,
      });

      res.json({ success: true, collector });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Reactivate suspended collector
  app.post('/api/ops/collectors/:id/reactivate', requireRole(['ops_admin']), async (req, res) => {
    try {
      const context = req.authContext as AuthContext;
      const { reason } = req.body;

      const collector = collectorRegistry.getCollector(req.params.id);
      if (!collector) {
        return res.status(404).json({ error: 'Collector not found' });
      }

      if (collector.status !== 'suspended') {
        return res.status(400).json({ error: 'Collector is not suspended' });
      }

      const oldStatus = collector.status;
      collector.status = 'active';
      collector.updatedAt = new Date().toISOString();

      await auditService.logAction(context, 'UPDATE', 'collector', req.params.id, {
        before: { status: oldStatus },
        after: { status: 'active' },
        reactivatedBy: context.userId,
        reason: reason || 'Collector reactivated after review',
      });

      res.json({ success: true, collector });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
}

// Extend Express Request type to include authContext
declare global {
  namespace Express {
    interface Request {
      authContext?: AuthContext;
    }
  }
}