import type { Express } from "express";
import { z } from "zod";
import { storage } from "./storage";
import { EntitlementMiddleware } from "../shared/middleware/EntitlementMiddleware";

// Tenant Configuration Management Admin Routes (MISSED BEFORE)
export function registerFoundationGovernanceAdminRoutes(app: Express) {

  // ====================================================================
  // TENANT CONFIGURATION MANAGEMENT (MISSED BEFORE)
  // ====================================================================

  // Get all tenant configurations
  app.get("/api/admin/foundation/tenant-configurations", 
    EntitlementMiddleware.requireCapability('admin_access'),
    async (req, res) => {
      try {
        const tenantId = req.query.tenantId as string || 'default_tenant';
        const configurations = await storage.getTenantConfigurations(tenantId);
        
        res.json({
          success: true,
          data: {
            configurations,
            tenantId,
            count: configurations.length
          }
        });
      } catch (error) {
        console.error('Tenant configurations error:', error);
        res.status(500).json({
          success: false,
          error: 'Failed to fetch tenant configurations'
        });
      }
    }
  );

  // Create or update tenant configuration
  app.post("/api/admin/foundation/tenant-configurations",
    EntitlementMiddleware.requireCapability('admin_access'),
    async (req, res) => {
      try {
        const configSchema = z.object({
          tenantId: z.string().min(1),
          configurationKey: z.string().min(1),
          configurationValue: z.any(),
          configType: z.string().min(1),
          description: z.string().optional()
        });

        const validatedData = configSchema.parse(req.body);
        
        const result = await storage.createTenantConfiguration({
          ...validatedData,
          createdBy: req.userId!
        });

        res.json({
          success: true,
          data: result,
          message: 'Tenant configuration created successfully'
        });
      } catch (error) {
        console.error('Create tenant config error:', error);
        res.status(400).json({
          success: false,
          error: error instanceof Error ? error.message : 'Failed to create tenant configuration'
        });
      }
    }
  );

  // Update tenant configuration
  app.patch("/api/admin/foundation/tenant-configurations/:id",
    EntitlementMiddleware.requireCapability('admin_access'),
    async (req, res) => {
      try {
        const id = parseInt(req.params.id);
        const updateSchema = z.object({
          configurationValue: z.any().optional(),
          configType: z.string().optional(),
          description: z.string().optional(),
          isActive: z.boolean().optional()
        });

        const validatedData = updateSchema.parse(req.body);
        
        const result = await storage.updateTenantConfiguration(id, {
          ...validatedData,
          updatedBy: req.userId!
        });

        res.json({
          success: true,
          data: result,
          message: 'Tenant configuration updated successfully'
        });
      } catch (error) {
        console.error('Update tenant config error:', error);
        res.status(400).json({
          success: false,
          error: error instanceof Error ? error.message : 'Failed to update tenant configuration'
        });
      }
    }
  );

  // Delete tenant configuration
  app.delete("/api/admin/foundation/tenant-configurations/:id",
    EntitlementMiddleware.requireCapability('admin_access'),
    async (req, res) => {
      try {
        const id = parseInt(req.params.id);
        await storage.deleteTenantConfiguration(id);

        res.json({
          success: true,
          message: 'Tenant configuration deleted successfully'
        });
      } catch (error) {
        console.error('Delete tenant config error:', error);
        res.status(400).json({
          success: false,
          error: 'Failed to delete tenant configuration'
        });
      }
    }
  );

  // ====================================================================
  // SMART COORDINATION SERVICE (MISSED BEFORE)
  // ====================================================================

  // Get all smart coordination rules
  app.get("/api/admin/foundation/smart-coordination-rules",
    EntitlementMiddleware.requireCapability('admin_access'),
    async (req, res) => {
      try {
        const tenantId = req.query.tenantId as string || 'default_tenant';
        const rules = await storage.getSmartCoordinationRules(tenantId);
        
        res.json({
          success: true,
          data: {
            rules,
            tenantId,
            count: rules.length
          }
        });
      } catch (error) {
        console.error('Smart coordination rules error:', error);
        res.status(500).json({
          success: false,
          error: 'Failed to fetch smart coordination rules'
        });
      }
    }
  );

  // Create smart coordination rule
  app.post("/api/admin/foundation/smart-coordination-rules",
    EntitlementMiddleware.requireCapability('admin_access'),
    async (req, res) => {
      try {
        const ruleSchema = z.object({
          ruleName: z.string().min(1),
          ruleType: z.string().min(1),
          triggerConditions: z.object({}).passthrough(),
          actionDefinition: z.object({}).passthrough(),
          priority: z.number().optional(),
          tenantId: z.string().min(1)
        });

        const validatedData = ruleSchema.parse(req.body);
        
        const result = await storage.createSmartCoordinationRule({
          ...validatedData,
          createdBy: req.userId!
        });

        res.json({
          success: true,
          data: result,
          message: 'Smart coordination rule created successfully'
        });
      } catch (error) {
        console.error('Create coordination rule error:', error);
        res.status(400).json({
          success: false,
          error: error instanceof Error ? error.message : 'Failed to create smart coordination rule'
        });
      }
    }
  );

  // Update smart coordination rule
  app.patch("/api/admin/foundation/smart-coordination-rules/:id",
    EntitlementMiddleware.requireCapability('admin_access'),
    async (req, res) => {
      try {
        const id = parseInt(req.params.id);
        const updateSchema = z.object({
          ruleName: z.string().optional(),
          ruleType: z.string().optional(),
          triggerConditions: z.object({}).passthrough().optional(),
          actionDefinition: z.object({}).passthrough().optional(),
          priority: z.number().optional(),
          isActive: z.boolean().optional()
        });

        const validatedData = updateSchema.parse(req.body);
        
        const result = await storage.updateSmartCoordinationRule(id, validatedData);

        res.json({
          success: true,
          data: result,
          message: 'Smart coordination rule updated successfully'
        });
      } catch (error) {
        console.error('Update coordination rule error:', error);
        res.status(400).json({
          success: false,
          error: error instanceof Error ? error.message : 'Failed to update smart coordination rule'
        });
      }
    }
  );

  // Delete smart coordination rule (MISSED BEFORE - ARCHITECT FEEDBACK)
  app.delete("/api/admin/foundation/smart-coordination-rules/:id",
    EntitlementMiddleware.requireCapability('admin_access'),
    async (req, res) => {
      try {
        const ruleId = parseInt(req.params.id);
        
        if (isNaN(ruleId)) {
          return res.status(400).json({
            success: false,
            error: 'Invalid rule ID'
          });
        }

        // Note: storage method needs to be implemented
        await storage.deleteSmartCoordinationRule(ruleId);
        
        res.json({
          success: true,
          message: 'Smart coordination rule deleted successfully',
          data: { deletedId: ruleId }
        });
      } catch (error) {
        console.error('Delete smart coordination rule error:', error);
        res.status(500).json({
          success: false,
          error: 'Failed to delete smart coordination rule'
        });
      }
    }
  );

  // ====================================================================
  // OPERATIONS GOVERNANCE (MISSED BEFORE)
  // ====================================================================

  // Get all operations governance policies
  app.get("/api/admin/foundation/operations-governance",
    EntitlementMiddleware.requireCapability('admin_access'),
    async (req, res) => {
      try {
        const tenantId = req.query.tenantId as string || 'default_tenant';
        const policies = await storage.getOperationsGovernancePolicies(tenantId);
        
        res.json({
          success: true,
          data: {
            policies,
            tenantId,
            count: policies.length
          }
        });
      } catch (error) {
        console.error('Operations governance error:', error);
        res.status(500).json({
          success: false,
          error: 'Failed to fetch operations governance policies'
        });
      }
    }
  );

  // Create operations governance policy
  app.post("/api/admin/foundation/operations-governance",
    EntitlementMiddleware.requireCapability('admin_access'),
    async (req, res) => {
      try {
        const policySchema = z.object({
          policyName: z.string().min(1),
          policyType: z.string().min(1),
          scope: z.string().min(1),
          policyDefinition: z.object({}).passthrough(),
          enforcementLevel: z.enum(['warning', 'error', 'block']).optional(),
          tenantId: z.string().min(1)
        });

        const validatedData = policySchema.parse(req.body);
        
        const result = await storage.createOperationsGovernancePolicy({
          ...validatedData,
          createdBy: req.userId!
        });

        res.json({
          success: true,
          data: result,
          message: 'Operations governance policy created successfully'
        });
      } catch (error) {
        console.error('Create governance policy error:', error);
        res.status(400).json({
          success: false,
          error: error instanceof Error ? error.message : 'Failed to create operations governance policy'
        });
      }
    }
  );

  // Update operations governance policy (MISSED BEFORE - ARCHITECT FEEDBACK)
  app.patch("/api/admin/foundation/operations-governance/:id",
    EntitlementMiddleware.requireCapability('admin_access'),
    async (req, res) => {
      try {
        const policyId = parseInt(req.params.id);
        const updateSchema = z.object({
          policyName: z.string().min(1).optional(),
          policyType: z.string().optional(),
          scope: z.string().optional(),
          policyDefinition: z.object({}).passthrough().optional(),
          enforcementLevel: z.enum(['warning', 'error', 'block']).optional()
        });

        if (isNaN(policyId)) {
          return res.status(400).json({
            success: false,
            error: 'Invalid policy ID'
          });
        }

        const updates = updateSchema.parse(req.body);
        const updatedPolicy = await storage.updateOperationsGovernancePolicy(policyId, updates);
        
        res.json({
          success: true,
          message: 'Operations governance policy updated successfully',
          data: { policy: updatedPolicy }
        });
      } catch (error) {
        console.error('Update operations governance policy error:', error);
        res.status(500).json({
          success: false,
          error: 'Failed to update operations governance policy'
        });
      }
    }
  );

  // Delete operations governance policy (MISSED BEFORE - ARCHITECT FEEDBACK)
  app.delete("/api/admin/foundation/operations-governance/:id",
    EntitlementMiddleware.requireCapability('admin_access'),
    async (req, res) => {
      try {
        const policyId = parseInt(req.params.id);
        
        if (isNaN(policyId)) {
          return res.status(400).json({
            success: false,
            error: 'Invalid policy ID'
          });
        }

        await storage.deleteOperationsGovernancePolicy(policyId);
        
        res.json({
          success: true,
          message: 'Operations governance policy deleted successfully',
          data: { deletedId: policyId }
        });
      } catch (error) {
        console.error('Delete operations governance policy error:', error);
        res.status(500).json({
          success: false,
          error: 'Failed to delete operations governance policy'
        });
      }
    }
  );

  // ====================================================================
  // USER & PERMISSION MANAGEMENT
  // ====================================================================

  // Get user permissions
  app.get("/api/admin/foundation/user-permissions/:userId",
    EntitlementMiddleware.requireCapability('admin_access'),
    async (req, res) => {
      try {
        const userId = parseInt(req.params.userId);
        const permissions = await storage.getUserPermissions(userId);
        
        res.json({
          success: true,
          data: {
            userId,
            permissions,
            count: permissions.length
          }
        });
      } catch (error) {
        console.error('User permissions error:', error);
        res.status(500).json({
          success: false,
          error: 'Failed to fetch user permissions'
        });
      }
    }
  );

  // Grant user permission
  app.post("/api/admin/foundation/user-permissions",
    EntitlementMiddleware.requireCapability('admin_access'),
    async (req, res) => {
      try {
        const permissionSchema = z.object({
          userId: z.number(),
          permissionKey: z.string().min(1),
          scope: z.string().min(1),
          scopeValue: z.string().optional(),
          expiresAt: z.string().optional()
        });

        const validatedData = permissionSchema.parse(req.body);
        
        const result = await storage.grantUserPermission({
          ...validatedData,
          grantedBy: req.userId!,
          expiresAt: validatedData.expiresAt ? new Date(validatedData.expiresAt) : undefined
        });

        res.json({
          success: true,
          data: result,
          message: 'User permission granted successfully'
        });
      } catch (error) {
        console.error('Grant permission error:', error);
        res.status(400).json({
          success: false,
          error: error instanceof Error ? error.message : 'Failed to grant user permission'
        });
      }
    }
  );

  // Revoke user permission
  app.delete("/api/admin/foundation/user-permissions/:id",
    EntitlementMiddleware.requireCapability('admin_access'),
    async (req, res) => {
      try {
        const id = parseInt(req.params.id);
        await storage.revokeUserPermission(id);

        res.json({
          success: true,
          message: 'User permission revoked successfully'
        });
      } catch (error) {
        console.error('Revoke permission error:', error);
        res.status(400).json({
          success: false,
          error: 'Failed to revoke user permission'
        });
      }
    }
  );

  // Get role permissions
  app.get("/api/admin/foundation/role-permissions",
    EntitlementMiddleware.requireCapability('admin_access'),
    async (req, res) => {
      try {
        const tenantId = req.query.tenantId as string || 'default_tenant';
        const roleName = req.query.roleName as string;
        
        const permissions = await storage.getRolePermissions(tenantId, roleName);
        
        res.json({
          success: true,
          data: {
            tenantId,
            roleName,
            permissions,
            count: permissions.length
          }
        });
      } catch (error) {
        console.error('Role permissions error:', error);
        res.status(500).json({
          success: false,
          error: 'Failed to fetch role permissions'
        });
      }
    }
  );

  console.log('✅ FOUNDATION & GOVERNANCE: Admin routes registered');
}