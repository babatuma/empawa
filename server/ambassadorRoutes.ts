/**
 * Ambassador Dashboard Routes
 * Routes for ambassador alerts and tasks functionality
 */

import type { Express, Request, Response } from "express";
import { RBACMiddleware } from "./auth/rbacMiddleware";

/**
 * Register ambassador dashboard routes
 */
export function registerAmbassadorRoutes(app: Express) {
  
  // GET /api/ambassador/alerts - Get ambassador-specific alerts
  app.get('/api/ambassador/alerts', 
    RBACMiddleware.requireAuth(),
    RBACMiddleware.requirePermissions({ requiredPermissions: ['ambassador_access'] }),
    async (req: Request, res: Response) => {
      try {
        const userId = req.userId;
        if (!userId) {
          return res.status(401).json({ message: 'Authentication required' });
        }

        // For now, return mock alerts data
        // In production, this would fetch real alerts from storage
        const mockAlerts = [
          {
            id: 1,
            severity: 'high',
            title: 'Seller Registry Verification Needed',
            message: '3 sellers in your territory need verification documents',
            type: 'verification_required',
            isResolved: false,
            createdAt: new Date(),
            sellerId: 123,
            territory: 'Accra Central'
          },
          {
            id: 2,
            severity: 'medium',
            title: 'Price Discrepancy Alert',
            message: 'Tomato prices vary significantly in Kaneshie Market',
            type: 'price_anomaly',
            isResolved: false,
            createdAt: new Date(),
            market: 'Kaneshie Market',
            product: 'Tomato'
          }
        ];

        res.json(mockAlerts);
      } catch (error) {
        console.error('Error fetching ambassador alerts:', error);
        res.status(500).json({ message: 'Failed to fetch alerts' });
      }
    }
  );

  // GET /api/ambassador/tasks - Get ambassador-specific tasks
  app.get('/api/ambassador/tasks',
    RBACMiddleware.requireAuth(),
    RBACMiddleware.requirePermissions({ requiredPermissions: ['ambassador_access'] }),
    async (req: Request, res: Response) => {
      try {
        const userId = req.userId;
        if (!userId) {
          return res.status(401).json({ message: 'Authentication required' });
        }

        // For now, return mock tasks data
        // In production, this would fetch real tasks from storage
        const mockTasks = [
          {
            id: 1,
            priority: 'critical',
            title: 'Complete Seller Onboarding',
            description: 'Help Kwame Trader complete his seller profile setup',
            status: 'pending',
            dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
            sellerId: 456,
            sellerName: 'Kwame Trader',
            territory: 'Kumasi',
            estimatedTime: 30, // minutes
            type: 'onboarding'
          },
          {
            id: 2,
            priority: 'high',
            title: 'Price Data Collection',
            description: 'Collect rice prices from 5 sellers in Tamale Market',
            status: 'pending',
            dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days
            territory: 'Northern Region',
            estimatedTime: 120, // minutes
            type: 'data_collection'
          },
          {
            id: 3,
            priority: 'medium',
            title: 'Follow up on Mobile Money Setup',
            description: 'Ensure Ama Seller has successfully linked her MTN MoMo account',
            status: 'in_progress',
            dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1 week
            sellerId: 789,
            sellerName: 'Ama Seller',
            territory: 'Accra Central',
            estimatedTime: 15, // minutes
            type: 'payment_setup'
          }
        ];

        res.json(mockTasks);
      } catch (error) {
        console.error('Error fetching ambassador tasks:', error);
        res.status(500).json({ message: 'Failed to fetch tasks' });
      }
    }
  );

  console.log('✅ Ambassador dashboard routes registered');
}