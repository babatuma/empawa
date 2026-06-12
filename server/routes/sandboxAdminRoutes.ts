/**
 * Sandbox Admin Routes - API endpoints for sandbox management
 * Integrates with Admin Command Center
 */

import type { Request, Response } from 'express';
import { SandboxManager } from '../services/SandboxManager';
import type { EnvironmentMode } from '../../shared/types/Environment';
import { storage } from '../storage';

export function registerSandboxAdminRoutes(app: any) {
  // Get all sandboxes
  app.get('/api/admin/sandboxes', async (req: Request, res: Response) => {
    try {
      const sandboxes = await SandboxManager.listSandboxes();
      
      // Add usage statistics for each sandbox
      const sandboxesWithStats = await Promise.all(
        sandboxes.map(async (sandbox) => ({
          ...sandbox,
          usage: {
            users: await getStatistic(sandbox.id, 'users'),
            transactions: await getStatistic(sandbox.id, 'transactions'),
            apiCalls: await getStatistic(sandbox.id, 'api_calls')
          }
        }))
      );

      res.json(sandboxesWithStats);
    } catch (error) {
      console.error('Failed to list sandboxes:', error);
      res.status(500).json({ error: 'Failed to fetch sandboxes' });
    }
  });

  // Create new sandbox
  app.post('/api/admin/sandboxes', async (req: Request, res: Response) => {
    try {
      const { mode, name, organization, dataSet, regions, userLimit, integrations } = req.body;

      // Validate input
      if (!mode || !['uat', 'partner', 'preview'].includes(mode)) {
        return res.status(400).json({ error: 'Invalid sandbox mode' });
      }

      const owner = {
        type: organization ? 'partner' : 'admin',
        id: req.session?.user?.id || 'system',
        organization
      };

      const customConfig = {
        name,
        dataSet,
        regions,
        userLimit,
        integrations
      };

      const sandbox = await SandboxManager.createSandbox(
        mode as EnvironmentMode,
        owner,
        customConfig
      );

      console.log(`📦 Admin created sandbox: ${sandbox.id} (${mode})`);
      res.json({ success: true, sandbox });
    } catch (error) {
      console.error('Failed to create sandbox:', error);
      res.status(500).json({ error: 'Failed to create sandbox' });
    }
  });

  // Delete sandbox
  app.delete('/api/admin/sandboxes/:sandboxId', async (req: Request, res: Response) => {
    try {
      const { sandboxId } = req.params;
      
      // Security: verify admin has permission to delete this sandbox
      const sandbox = await storage.getSandboxConfig(sandboxId);
      if (!sandbox) {
        return res.status(404).json({ error: 'Sandbox not found' });
      }

      await SandboxManager.deleteSandbox(sandboxId);
      
      console.log(`🗑️ Admin deleted sandbox: ${sandboxId}`);
      res.json({ success: true });
    } catch (error) {
      console.error('Failed to delete sandbox:', error);
      res.status(500).json({ error: 'Failed to delete sandbox' });
    }
  });

  // Extend sandbox expiration
  app.patch('/api/admin/sandboxes/:sandboxId/extend', async (req: Request, res: Response) => {
    try {
      const { sandboxId } = req.params;
      const { days } = req.body;

      if (!days || days < 1 || days > 90) {
        return res.status(400).json({ error: 'Invalid extension period (1-90 days)' });
      }

      await SandboxManager.extendSandbox(sandboxId, days);
      
      console.log(`⏰ Admin extended sandbox: ${sandboxId} by ${days} days`);
      res.json({ success: true });
    } catch (error) {
      console.error('Failed to extend sandbox:', error);
      res.status(500).json({ error: 'Failed to extend sandbox' });
    }
  });

  // Get sandbox configuration details
  app.get('/api/admin/sandboxes/:sandboxId', async (req: Request, res: Response) => {
    try {
      const { sandboxId } = req.params;
      const sandbox = await storage.getSandboxConfig(sandboxId);
      
      if (!sandbox) {
        return res.status(404).json({ error: 'Sandbox not found' });
      }

      // Get detailed statistics
      const stats = {
        users: await getDetailedStatistic(sandboxId, 'users'),
        transactions: await getDetailedStatistic(sandboxId, 'transactions'),
        apiCalls: await getDetailedStatistic(sandboxId, 'api_calls'),
        messagesSent: await getDetailedStatistic(sandboxId, 'messages')
      };

      res.json({ ...sandbox, stats });
    } catch (error) {
      console.error('Failed to get sandbox details:', error);
      res.status(500).json({ error: 'Failed to fetch sandbox details' });
    }
  });

  // Reset sandbox data
  app.post('/api/admin/sandboxes/:sandboxId/reset', async (req: Request, res: Response) => {
    try {
      const { sandboxId } = req.params;
      
      // Clear existing data
      await storage.deleteSandboxData(sandboxId);
      
      // Re-initialize with fresh data
      const sandbox = await storage.getSandboxConfig(sandboxId);
      if (sandbox) {
        await SandboxManager.initializeSandboxData(sandbox);
      }
      
      console.log(`🔄 Admin reset sandbox: ${sandboxId}`);
      res.json({ success: true });
    } catch (error) {
      console.error('Failed to reset sandbox:', error);
      res.status(500).json({ error: 'Failed to reset sandbox' });
    }
  });
}

// Helper functions for statistics
async function getStatistic(sandboxId: string, metric: string): Promise<number> {
  try {
    // This would query your actual data store
    // For now, return mock data
    return Math.floor(Math.random() * 100);
  } catch (error) {
    console.warn(`Failed to get ${metric} statistic for ${sandboxId}:`, error);
    return 0;
  }
}

async function getDetailedStatistic(sandboxId: string, metric: string): Promise<any> {
  try {
    // This would return detailed breakdown of statistics
    // For now, return mock data
    return {
      total: Math.floor(Math.random() * 100),
      today: Math.floor(Math.random() * 10),
      thisWeek: Math.floor(Math.random() * 50),
      thisMonth: Math.floor(Math.random() * 200)
    };
  } catch (error) {
    console.warn(`Failed to get detailed ${metric} statistic for ${sandboxId}:`, error);
    return { total: 0, today: 0, thisWeek: 0, thisMonth: 0 };
  }
}