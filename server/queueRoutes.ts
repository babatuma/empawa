import type { Express } from "express";
import { queueService } from "./queueService";
import { z } from "zod";
import { authenticateEnterpriseUser, authenticateApiKey } from "./enterprise/middleware";
import { storage } from "./storage";
import { enterpriseAuditLogger } from "./enterprise/auditLogger";

// Helper function to convert decimal strings to numbers for frontend
function serializeOrder(order: any) {
  return {
    ...order,
    totalAmount: typeof order.totalAmount === 'string' ? parseFloat(order.totalAmount) : order.totalAmount,
    items: order.items?.map((item: any) => ({
      ...item,
      unitPrice: typeof item.unitPrice === 'string' ? parseFloat(item.unitPrice) : item.unitPrice,
      totalPrice: typeof item.totalPrice === 'string' ? parseFloat(item.totalPrice) : item.totalPrice
    })) || []
  };
}

// REAL tenant authorization using database mapping (CRITICAL SECURITY)
async function ensureSellerAuthorized(orgId: string, sellerId: number, userId?: string, ipAddress?: string, userAgent?: string): Promise<boolean> {
  try {
    console.log(`🔐 REAL authorization check: seller ${sellerId} for organization ${orgId}`);
    
    // Use REAL database validation instead of hardcoded checks
    const isAuthorized = await storage.validateSellerBelongsToOrganization(sellerId, orgId);
    
    if (!isAuthorized) {
      // Log unauthorized access attempt for security audit
      await enterpriseAuditLogger.logSecurityEvent({
        organizationId: orgId,
        userId: userId,
        eventType: 'unauthorized_access',
        severity: 'high',
        details: {
          reason: 'seller_not_authorized_for_organization',
          sellerId: sellerId,
          attemptedOrganization: orgId,
          endpoint: 'queue_management',
          actualSellerOrganization: await storage.getSellerOrganization(sellerId)
        },
        ipAddress: ipAddress,
        userAgent: userAgent
      });
      
      console.log(`❌ SECURITY: Seller ${sellerId} NOT authorized for organization ${orgId}`);
      return false;
    }
    
    console.log(`✅ VERIFIED: Seller ${sellerId} authorized for organization ${orgId}`);
    return true;
  } catch (error) {
    console.error(`💥 Authorization error for seller ${sellerId}:`, error);
    
    // Log system error for investigation
    await enterpriseAuditLogger.logSecurityEvent({
      organizationId: orgId,
      userId: userId,
      eventType: 'system_error',
      severity: 'high',
      details: {
        error: error instanceof Error ? error.message : 'Unknown error',
        sellerId: sellerId,
        function: 'ensureSellerAuthorized'
      },
      ipAddress: ipAddress,
      userAgent: userAgent
    });
    
    return false; // FAIL CLOSED on any error
  }
}

async function ensureOrderAuthorized(orgId: string, orderId: string, userId?: string, ipAddress?: string, userAgent?: string): Promise<boolean> {
  try {
    console.log(`🔐 REAL order authorization: order ${orderId} for organization ${orgId}`);
    
    // Get order details to check seller ownership
    const order = await queueService.getOrderById(orderId);
    if (!order) {
      console.log(`❌ Order ${orderId} not found`);
      
      await enterpriseAuditLogger.logSecurityEvent({
        organizationId: orgId,
        userId: userId,
        eventType: 'unauthorized_access',
        severity: 'medium',
        details: {
          reason: 'order_not_found',
          orderId: orderId,
          endpoint: 'queue_management'
        },
        ipAddress: ipAddress,
        userAgent: userAgent
      });
      
      return false;
    }
    
    // Check if order's seller is authorized for this organization using REAL validation
    if (order.sellerId) {
      const sellerAuthorized = await ensureSellerAuthorized(orgId, order.sellerId, userId, ipAddress, userAgent);
      if (!sellerAuthorized) {
        console.log(`❌ SECURITY: Order ${orderId} seller ${order.sellerId} not authorized for org ${orgId}`);
        
        await enterpriseAuditLogger.logSecurityEvent({
          organizationId: orgId,
          userId: userId,
          eventType: 'unauthorized_access',
          severity: 'high',
          details: {
            reason: 'order_seller_not_authorized_for_organization',
            orderId: orderId,
            sellerId: order.sellerId,
            attemptedOrganization: orgId
          },
          ipAddress: ipAddress,
          userAgent: userAgent
        });
        
        return false;
      }
    }
    
    console.log(`✅ VERIFIED: Order ${orderId} authorized for organization ${orgId}`);
    return true;
  } catch (error) {
    console.error(`💥 Order authorization error for order ${orderId}:`, error);
    
    await enterpriseAuditLogger.logSecurityEvent({
      organizationId: orgId,
      userId: userId,
      eventType: 'system_error',
      severity: 'high',
      details: {
        error: error instanceof Error ? error.message : 'Unknown error',
        orderId: orderId,
        function: 'ensureOrderAuthorized'
      },
      ipAddress: ipAddress,
      userAgent: userAgent
    });
    
    return false; // FAIL CLOSED on any error
  }
}

// Request validation schemas
const addToQueueSchema = z.object({
  sellerId: z.number(),
  customerName: z.string().min(2),
  customerPhone: z.string().regex(/^(\+233|0)[235]\d{8}$/),
  channel: z.enum(['qr', 'app', 'pos', 'phone', 'whatsapp', 'vip']),
  items: z.array(z.object({
    menuItemId: z.number(),
    name: z.string(),
    quantity: z.number().min(1),
    unitPrice: z.number().positive(),
    totalPrice: z.number().positive(),
    preparationTime: z.number().optional(),
    notes: z.string().optional()
  })),
  totalAmount: z.number().positive(),
  orderType: z.enum(['pickup', 'delivery']).optional().default('pickup'),
  specialInstructions: z.string().optional(),
  deliveryAddress: z.string().optional(),
  paymentMethod: z.string().optional(),
  channelMetadata: z.record(z.any()).optional()
});

const updateStatusSchema = z.object({
  status: z.enum(['pending', 'preparing', 'ready', 'completed', 'cancelled']),
  notes: z.string().optional()
});

export function registerQueueRoutes(app: Express) {
  
  // Add order to queue (requires authentication)
  app.post('/api/queue/orders', authenticateApiKey, async (req, res) => {
    try {
      const validatedData = addToQueueSchema.parse(req.body);

      // CRITICAL: Enforce REAL seller-to-organization authorization for API keys
      if (!req.enterpriseOrg) {
        return res.status(403).json({
          error: 'Forbidden',
          message: 'Valid API key with organization context required'
        });
      }
      
      // REAL seller validation using database mapping (NOT TODO anymore!)
      const isSellerAuthorized = await ensureSellerAuthorized(
        req.enterpriseOrg.id, 
        validatedData.sellerId,
        'api-key-user', // API key doesn't have user context
        req.ip,
        req.get('User-Agent')
      );
      
      if (!isSellerAuthorized) {
        console.log(`❌ SECURITY VIOLATION: API key for org ${req.enterpriseOrg.id} attempted to access unauthorized seller ${validatedData.sellerId}`);
        
        return res.status(403).json({
          error: 'Forbidden',
          message: `Seller ${validatedData.sellerId} is not authorized for your organization. Contact support if this is incorrect.`,
          code: 'SELLER_NOT_AUTHORIZED'
        });
      }
      
      console.log(`📋 New queue order from ${validatedData.channel}:`, {
        seller: validatedData.sellerId,
        customer: validatedData.customerName,
        phone: validatedData.customerPhone,
        items: validatedData.items.length,
        total: `GH₵${validatedData.totalAmount}`,
        channel: validatedData.channel
      });
      
      const order = await queueService.addToQueue(validatedData);
      
      res.json({
        success: true,
        message: 'Order added to queue successfully',
        ...serializeOrder(order)
      });
      
    } catch (error) {
      console.error('Error adding order to queue:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          error: 'Invalid request data',
          details: error.errors
        });
      }
      
      res.status(500).json({
        error: 'Failed to add order to queue',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Get active orders for a seller (requires seller authentication)
  app.get('/api/queue/active/:sellerId', authenticateEnterpriseUser, async (req, res) => {
    try {
      const sellerId = parseInt(req.params.sellerId);
      
      if (isNaN(sellerId)) {
        return res.status(400).json({ error: 'Invalid seller ID' });
      }

      // Authorization check - ensure seller belongs to user's organization
      if (!req.enterpriseUser || !req.enterpriseOrg) {
        return res.status(403).json({ 
          error: 'Forbidden', 
          message: 'Organization authorization required' 
        });
      }

      const isAuthorized = await ensureSellerAuthorized(
        req.enterpriseOrg.id, 
        sellerId,
        req.enterpriseUser?.id,
        req.ip,
        req.get('User-Agent')
      );
      if (!isAuthorized) {
        return res.status(403).json({
          error: 'Forbidden',
          message: 'Seller not authorized for your organization'
        });
      }
      
      const activeOrders = await queueService.getActiveOrders(sellerId);
      
      console.log(`📊 Fetched ${activeOrders.length} active orders for seller ${sellerId}`);
      
      res.json(activeOrders.map(serializeOrder));
      
    } catch (error) {
      console.error('Error fetching active orders:', error);
      res.status(500).json({
        error: 'Failed to fetch active orders'
      });
    }
  });

  // Get ready orders for a seller (requires seller authentication)  
  app.get('/api/queue/ready/:sellerId', authenticateEnterpriseUser, async (req, res) => {
    try {
      const sellerId = parseInt(req.params.sellerId);
      
      if (isNaN(sellerId)) {
        return res.status(400).json({ error: 'Invalid seller ID' });
      }

      // Authorization check - ensure seller belongs to user's organization
      if (!req.enterpriseUser || !req.enterpriseOrg) {
        return res.status(403).json({ 
          error: 'Forbidden', 
          message: 'Organization authorization required' 
        });
      }

      const isAuthorized = await ensureSellerAuthorized(
        req.enterpriseOrg.id, 
        sellerId,
        req.enterpriseUser?.id,
        req.ip,
        req.get('User-Agent')
      );
      if (!isAuthorized) {
        return res.status(403).json({
          error: 'Forbidden',
          message: 'Seller not authorized for your organization'
        });
      }
      
      const readyOrders = await queueService.getReadyOrders(sellerId);
      
      console.log(`✅ Fetched ${readyOrders.length} ready orders for seller ${sellerId}`);
      
      res.json(readyOrders.map(serializeOrder));
      
    } catch (error) {
      console.error('Error fetching ready orders:', error);
      res.status(500).json({
        error: 'Failed to fetch ready orders'
      });
    }
  });

  // Update order status (requires seller authentication)
  app.patch('/api/queue/orders/:orderId/status', authenticateEnterpriseUser, async (req, res) => {
    try {
      const { orderId } = req.params;
      const validatedData = updateStatusSchema.parse(req.body);

      // Authorization check - verify the order belongs to user's organization
      if (!req.enterpriseUser || !req.enterpriseOrg) {
        return res.status(403).json({ 
          error: 'Forbidden', 
          message: 'Organization authorization required' 
        });
      }

      const isAuthorized = await ensureOrderAuthorized(
        req.enterpriseOrg.id, 
        orderId,
        req.enterpriseUser?.id,
        req.ip,
        req.get('User-Agent')
      );
      if (!isAuthorized) {
        return res.status(403).json({
          error: 'Forbidden', 
          message: 'Order not authorized for your organization'
        });
      }
      
      console.log(`🔄 Updating order ${orderId} status to: ${validatedData.status}`);
      
      const updatedOrder = await queueService.updateOrderStatus(
        orderId, 
        validatedData.status, 
        validatedData.notes
      );
      
      if (!updatedOrder) {
        return res.status(404).json({ error: 'Order not found' });
      }
      
      res.json({
        success: true,
        message: `Order status updated to ${validatedData.status}`,
        order: serializeOrder(updatedOrder)
      });
      
    } catch (error) {
      console.error('Error updating order status:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          error: 'Invalid request data',
          details: error.errors
        });
      }
      
      res.status(500).json({
        error: 'Failed to update order status'
      });
    }
  });

  // Get queue status for customers
  app.get('/api/queue/status/:sellerId', async (req, res) => {
    try {
      const sellerId = parseInt(req.params.sellerId);
      const orderId = req.query.orderId as string;
      
      if (isNaN(sellerId)) {
        return res.status(400).json({ error: 'Invalid seller ID' });
      }
      
      const queueStatus = await queueService.getQueueStatus(sellerId, orderId);
      
      res.json(queueStatus);
      
    } catch (error) {
      console.error('Error fetching queue status:', error);
      res.status(500).json({
        error: 'Failed to fetch queue status'
      });
    }
  });

  // Get specific order details (requires authentication to prevent PII exposure)
  app.get('/api/queue/orders/:orderId', authenticateEnterpriseUser, async (req, res) => {
    try {
      const { orderId } = req.params;
      
      const order = await queueService.getOrderById(orderId);
      
      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }

      // Authorization check - verify order belongs to user's organization
      if (!req.enterpriseUser || !req.enterpriseOrg) {
        return res.status(403).json({ 
          error: 'Forbidden', 
          message: 'Organization authorization required' 
        });
      }

      const isAuthorized = await ensureOrderAuthorized(
        req.enterpriseOrg.id, 
        orderId,
        req.enterpriseUser?.id,
        req.ip,
        req.get('User-Agent')
      );
      if (!isAuthorized) {
        return res.status(403).json({
          error: 'Forbidden', 
          message: 'Order not authorized for your organization'
        });
      }
      
      res.json(serializeOrder(order));
      
    } catch (error) {
      console.error('Error fetching order:', error);
      res.status(500).json({
        error: 'Failed to fetch order'
      });
    }
  });

  // Get queue analytics for seller dashboard (requires seller authentication)
  app.get('/api/queue/analytics/:sellerId', authenticateEnterpriseUser, async (req, res) => {
    try {
      const sellerId = parseInt(req.params.sellerId);
      const days = parseInt(req.query.days as string) || 7;
      
      if (isNaN(sellerId)) {
        return res.status(400).json({ error: 'Invalid seller ID' });
      }

      // Authorization check - ensure seller belongs to user's organization
      if (!req.enterpriseUser || !req.enterpriseOrg) {
        return res.status(403).json({ 
          error: 'Forbidden', 
          message: 'Organization authorization required' 
        });
      }

      const isAuthorized = await ensureSellerAuthorized(
        req.enterpriseOrg.id, 
        sellerId,
        req.enterpriseUser?.id,
        req.ip,
        req.get('User-Agent')
      );
      if (!isAuthorized) {
        return res.status(403).json({
          error: 'Forbidden',
          message: 'Seller not authorized for your organization'
        });
      }
      
      // Mock analytics data for now - would come from actual database queries
      const mockAnalytics = {
        totalOrders: Math.floor(Math.random() * 50) + 10,
        qrOrders: Math.floor(Math.random() * 15) + 3,
        appOrders: Math.floor(Math.random() * 20) + 5,
        posOrders: Math.floor(Math.random() * 8) + 2,
        phoneOrders: Math.floor(Math.random() * 12) + 1,
        whatsappOrders: Math.floor(Math.random() * 10) + 2,
        vipOrders: Math.floor(Math.random() * 5) + 1,
        averageQueueTime: Math.floor(Math.random() * 10) + 8,
        averagePreparationTime: Math.floor(Math.random() * 8) + 15,
        onTimeCompletionRate: 85 + Math.floor(Math.random() * 15),
        customerSatisfactionAvg: 4.2 + Math.random() * 0.8,
        totalRevenue: (Math.random() * 2000) + 500,
        averageOrderValue: 15 + Math.random() * 25
      };
      
      res.json(mockAnalytics);
      
    } catch (error) {
      console.error('Error fetching queue analytics:', error);
      res.status(500).json({
        error: 'Failed to fetch queue analytics'
      });
    }
  });

  // Get order history for seller
  app.get('/api/queue/orders/seller/:sellerId/history', async (req, res) => {
    try {
      const sellerId = parseInt(req.params.sellerId);
      const limit = parseInt(req.query.limit as string) || 50;
      const status = req.query.status as string;
      
      if (isNaN(sellerId)) {
        return res.status(400).json({ error: 'Invalid seller ID' });
      }
      
      // Mock order history - would come from database with proper filtering
      const mockOrderHistory = [
        {
          id: 'Q001',
          customerName: 'Kwame Asante',
          customerPhone: '+233541234567',
          channel: 'app',
          totalAmount: 45.00,
          status: 'completed',
          items: [
            { name: 'Jollof Rice', quantity: 2, totalPrice: 50.00 },
            { name: 'Sobolo', quantity: 1, totalPrice: 5.00 }
          ],
          createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          completedAt: new Date(Date.now() - 1.5 * 60 * 60 * 1000).toISOString(),
          timeInQueue: 25
        },
        {
          id: 'Q002',
          customerName: 'Akosua Mensah',
          customerPhone: '+233201234567',
          channel: 'qr',
          totalAmount: 30.00,
          status: 'completed',
          items: [
            { name: 'Banku with Tilapia', quantity: 1, totalPrice: 30.00 }
          ],
          createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
          completedAt: new Date(Date.now() - 2.5 * 60 * 60 * 1000).toISOString(),
          timeInQueue: 28
        }
      ];
      
      const filteredHistory = status 
        ? mockOrderHistory.filter(order => order.status === status)
        : mockOrderHistory;
      
      res.json(filteredHistory.slice(0, limit));
      
    } catch (error) {
      console.error('Error fetching order history:', error);
      res.status(500).json({
        error: 'Failed to fetch order history'
      });
    }
  });

  // Bulk status update for multiple orders
  app.patch('/api/queue/orders/bulk-status', async (req, res) => {
    try {
      const { orderIds, status, notes } = req.body;
      
      if (!Array.isArray(orderIds) || orderIds.length === 0) {
        return res.status(400).json({ error: 'Order IDs array is required' });
      }
      
      if (!['pending', 'preparing', 'ready', 'completed', 'cancelled'].includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
      }
      
      console.log(`🔄 Bulk updating ${orderIds.length} orders to status: ${status}`);
      
      const results = [];
      for (const orderId of orderIds) {
        try {
          const updatedOrder = await queueService.updateOrderStatus(orderId, status, notes);
          results.push({ orderId, success: true, order: updatedOrder });
        } catch (error) {
          results.push({ 
            orderId, 
            success: false, 
            error: error instanceof Error ? error.message : 'Unknown error'
          });
        }
      }
      
      res.json({
        success: true,
        message: `Bulk status update completed`,
        results
      });
      
    } catch (error) {
      console.error('Error in bulk status update:', error);
      res.status(500).json({
        error: 'Failed to perform bulk status update'
      });
    }
  });
}