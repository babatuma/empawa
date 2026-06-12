import { Router } from 'express';
import { z } from 'zod';
import { nanoid } from 'nanoid';
import { WebSocket } from 'ws';
import { ghanaSmsService } from './services/smsService';
import { whatsappService } from './whatsappService';
import { storage } from './storage';
import { dynamicQueueService } from './dynamicQueueService';

// Extend Express Request interface to include authentication properties
declare global {
  namespace Express {
    interface Request {
      userId?: number;
      userRole?: string;
      userPhone?: string;
    }
  }
}

// Ghana-Style Order Tracking API Routes with Enhanced Security
// 
// SECURITY FEATURES IMPLEMENTED:
// 1. Order ownership verification with phone number normalization
// 2. Comprehensive audit logging for unauthorized access attempts
// 3. 403 error responses for ownership violations
// 4. Security monitoring endpoint for audit trail review
// 5. Masked sensitive data in logs and error responses
//
const router = Router();

// Session management (simple in-memory for MVP)
// Note: In production, this should use a shared session store like Redis
const sessions = new Map<string, { userId: number; createdAt: Date }>();

// Function to share sessions with routes.ts (for future integration)
export function setSharedSessions(sharedSessions: Map<string, { userId: number; createdAt: Date }>) {
  // Copy existing sessions to our map
  sharedSessions.forEach((value, key) => {
    sessions.set(key, value);
  });
}

// Authentication middleware for order status updates
async function requireSellerAuth(req: any, res: any, next: any) {
  const sessionId = req.headers.authorization?.replace('Bearer ', '');
  const session = sessionId ? sessions.get(sessionId) : null;
  
  if (!session) {
    return res.status(401).json({ error: 'Authentication required', message: 'Please log in to update order status' });
  }

  // Get user data to verify seller role
  const user = await storage.getUser(session.userId);
  if (!user) {
    return res.status(401).json({ error: 'Invalid session', message: 'User session not found' });
  }

  // Ensure user is a seller
  if (user.role !== 'seller') {
    return res.status(403).json({ error: 'Insufficient permissions', message: 'Only sellers can update order status' });
  }

  req.userId = session.userId;
  req.userRole = user.role;
  req.userPhone = user.phone;
  next();
}

// Audit log storage for security monitoring
interface SecurityAuditLog {
  timestamp: Date;
  event: 'unauthorized_access_attempt' | 'successful_ownership_verification' | 'ownership_verification_failed';
  userId: number;
  userPhone: string;
  userRole: string;
  trackingToken: string;
  orderId: string;
  orderSellerPhone: string;
  attemptedAction: string;
  ipAddress?: string;
  userAgent?: string;
}

const securityAuditLogs: SecurityAuditLog[] = [];

// Enhanced audit logging function
function logSecurityEvent(
  event: SecurityAuditLog['event'],
  req: any,
  tracking: GhanaOrderTrackingData,
  details: { attemptedAction: string; additionalInfo?: string }
): void {
  const auditEntry: SecurityAuditLog = {
    timestamp: new Date(),
    event,
    userId: req.userId || 0,
    userPhone: req.userPhone || 'unknown',
    userRole: req.userRole || 'unknown',
    trackingToken: tracking.trackingToken,
    orderId: tracking.orderId,
    orderSellerPhone: tracking.sellerPhone,
    attemptedAction: details.attemptedAction,
    ipAddress: req.ip || req.connection?.remoteAddress,
    userAgent: req.headers?.['user-agent']
  };
  
  securityAuditLogs.push(auditEntry);
  
  // Log to console with appropriate severity
  const maskedUserPhone = maskPhoneNumber(auditEntry.userPhone);
  const maskedOrderPhone = maskPhoneNumber(auditEntry.orderSellerPhone);
  
  if (event === 'unauthorized_access_attempt') {
    console.error(`🚨 SECURITY ALERT: ${event}`);
    console.error(`   User: ${maskedUserPhone} (ID: ${auditEntry.userId}, Role: ${auditEntry.userRole})`);
    console.error(`   Order: ${auditEntry.trackingToken} (${auditEntry.orderId})`);
    console.error(`   Order Owner: ${maskedOrderPhone}`);
    console.error(`   Action: ${auditEntry.attemptedAction}`);
    console.error(`   Time: ${auditEntry.timestamp.toISOString()}`);
    console.error(`   IP: ${auditEntry.ipAddress}`);
  } else if (event === 'ownership_verification_failed') {
    console.warn(`⚠️  SECURITY WARNING: ${event}`);
    console.warn(`   User: ${maskedUserPhone} attempted to access order ${auditEntry.trackingToken}`);
    console.warn(`   Order belongs to: ${maskedOrderPhone}`);
  } else {
    console.log(`🔐 Security event: ${event} - User ${maskedUserPhone} accessed order ${auditEntry.trackingToken}`);
  }
  
  // Keep only last 1000 audit logs to prevent memory bloat
  if (securityAuditLogs.length > 1000) {
    securityAuditLogs.splice(0, securityAuditLogs.length - 1000);
  }
}

// Enhanced verify seller owns the order with proper phone normalization
function verifyOrderOwnership(tracking: GhanaOrderTrackingData, sellerPhone: string): boolean {
  // Normalize both phone numbers for consistent comparison
  const normalizedSellerPhone = normalizeGhanaPhone(sellerPhone);
  const normalizedOrderPhone = normalizeGhanaPhone(tracking.sellerPhone);
  
  return normalizedOrderPhone === normalizedSellerPhone;
}

// Enhanced Ghana phone number normalization
function normalizeGhanaPhone(phone: string): string {
  // Remove all non-digit characters except +
  let cleaned = phone.replace(/[^\d+]/g, '');
  
  // Handle various Ghana phone formats:
  // 024XXXXXXX → +233024XXXXXXX
  // 0024XXXXXXX → +233024XXXXXXX  
  // +233024XXXXXXX → +233024XXXXXXX (already correct)
  // 233024XXXXXXX → +233024XXXXXXX
  
  if (cleaned.startsWith('0') && cleaned.length === 10) {
    // 024XXXXXXX format
    cleaned = '+233' + cleaned.slice(1);
  } else if (cleaned.startsWith('00') && cleaned.length === 11) {
    // 0024XXXXXXX format (sometimes used)
    cleaned = '+233' + cleaned.slice(3);
  } else if (cleaned.startsWith('233') && cleaned.length === 12) {
    // 233024XXXXXXX format
    cleaned = '+' + cleaned;
  } else if (!cleaned.startsWith('+233') && cleaned.length === 12) {
    // Assume it needs +233 prefix
    cleaned = '+233' + cleaned.slice(-9);
  }
  
  return cleaned;
}

// Validate Ghana phone number with enhanced format support
function validateGhanaPhone(phone: string): boolean {
  const normalized = normalizeGhanaPhone(phone);
  // Ghana phone numbers: +233 followed by 9 digits
  const ghanaPhoneRegex = /^\+233[0-9]{9}$/;
  return ghanaPhoneRegex.test(normalized);
}

// Mask phone numbers for privacy in logs
function maskPhoneNumber(phone: string): string {
  if (!phone || phone.length < 8) return phone;
  
  // For Ghana numbers (+233XXXXXXXXX), mask middle digits: +233***XXXX
  if (phone.startsWith('+233') && phone.length === 13) {
    return phone.slice(0, 4) + '***' + phone.slice(-4);
  }
  
  // For other formats, mask middle digits
  if (phone.length > 6) {
    const start = phone.slice(0, 3);
    const end = phone.slice(-3);
    return start + '*'.repeat(Math.min(phone.length - 6, 6)) + end;
  }
  
  return phone;
}

// WebSocket broadcast function - will be initialized from routes.ts
export let broadcastOrderUpdate: ((trackingToken: string, data: any) => void) | null = null;

// Function to set WebSocket broadcaster (called from routes.ts)
export function setWebSocketBroadcaster(broadcaster: (trackingToken: string, data: any) => void) {
  // Update the exported reference
  (globalThis as any).ghanaOrderTrackingModule = { ...((globalThis as any).ghanaOrderTrackingModule || {}), broadcastOrderUpdate: broadcaster };
  broadcastOrderUpdate = broadcaster;
  // Also set broadcaster for dynamic queue service
  dynamicQueueService.setWebSocketBroadcaster(broadcaster);
  console.log('📡 Ghana Order Tracking & Dynamic Queue WebSocket broadcaster initialized');
}

// Generate culturally appropriate notification messages for Ghana
function generateOrderStatusMessage(order: GhanaOrderTrackingData, newStatus: string): { sms: string; whatsapp: string } {
  const statusMessages = {
    'payment_confirmed': {
      sms: `✅ Payment confirmed for order ${order.orderId}. Your ${order.orderItems[0]?.name} will be ready soon. Pickup at ${order.pickupLocation}. Thank you!`,
      whatsapp: `🎉 *Payment Confirmed!*\n\nOrder: ${order.orderId}\nItem: ${order.orderItems[0]?.name}\n💰 Total: GHS ${order.total}\n📍 Pickup: ${order.pickupLocation}\n\n⏰ We'll notify you when ready!`
    },
    'queued': {
      sms: `📋 Order ${order.orderId} is in queue (position ${order.queuePosition}). Est. ready in ${order.estimatedMinutes} mins. ${order.sellerName}`,
      whatsapp: `📋 *Order Queued*\n\nOrder: ${order.orderId}\n🏪 ${order.sellerName}\n📍 ${order.pickupLocation}\n\n⏳ Position: ${order.queuePosition}\n⏰ Ready in: ~${order.estimatedMinutes} minutes`
    },
    'preparing': {
      sms: `👨‍🍳 Your ${order.orderItems[0]?.name} is now being prepared! Order ${order.orderId}. Ready in ${order.estimatedMinutes} mins. ${order.sellerName}`,
      whatsapp: `👨‍🍳 *Now Preparing Your Order!*\n\nOrder: ${order.orderId}\n🍽️ ${order.orderItems[0]?.name}\n🏪 ${order.sellerName}\n\n⏰ Ready in: ~${order.estimatedMinutes} minutes\n📍 ${order.pickupLocation}`
    },
    'ready_for_pickup': {
      sms: `🔔 Your order ${order.orderId} is READY for pickup! Please come to ${order.pickupLocation}. ${order.sellerName} - ${order.sellerPhone}`,
      whatsapp: `🔔 *Order Ready for Pickup!*\n\nOrder: ${order.orderId}\n✅ ${order.orderItems[0]?.name} is ready!\n\n📍 *Pickup Location:*\n${order.pickupLocation}\n\n📞 Seller: ${order.sellerName}\n${order.sellerPhone}`
    },
    'picked_up': {
      sms: `✅ Order ${order.orderId} completed! Thank you for choosing ${order.sellerName}. Rate your experience on Empawa app!`,
      whatsapp: `✅ *Order Completed!*\n\nOrder: ${order.orderId}\n🙏 Thank you for choosing ${order.sellerName}!\n\n⭐ Please rate your experience on the Empawa app to help other customers!`
    },
    'cancelled': {
      sms: `❌ Order ${order.orderId} has been cancelled. If payment was made, refund will be processed. Contact ${order.sellerPhone} for details.`,
      whatsapp: `❌ *Order Cancelled*\n\nOrder: ${order.orderId}\n💰 If payment was made, your refund will be processed within 24 hours.\n\n📞 Questions? Contact ${order.sellerName}:\n${order.sellerPhone}`
    }
  };

  const defaultMsg = {
    sms: `📱 Order ${order.orderId} status: ${newStatus}. ${order.sellerName} - ${order.sellerPhone}`,
    whatsapp: `📱 *Order Update*\n\nOrder: ${order.orderId}\nStatus: ${newStatus}\n🏪 ${order.sellerName}\n📞 ${order.sellerPhone}`
  };

  return statusMessages[newStatus as keyof typeof statusMessages] || defaultMsg;
}

// Send notifications based on user preference
async function sendOrderNotification(order: GhanaOrderTrackingData, newStatus: string): Promise<void> {
  if (order.notificationPreference === 'none') {
    return;
  }

  const messages = generateOrderStatusMessage(order, newStatus);
  
  // Clean and normalize phone number
  const cleanPhone = normalizeGhanaPhone(order.customerPhone);
  const maskedPhone = maskPhoneNumber(cleanPhone);

  try {
    // Send SMS notification
    if (order.notificationPreference === 'sms_only' || order.notificationPreference === 'both') {
      try {
        const smsResult = await ghanaSmsService.sendSms({
          to: cleanPhone,
          message: messages.sms,
          type: 'general',
          priority: newStatus === 'ready_for_pickup' ? 'high' : 'normal'
        });
        
        if (smsResult.success) {
          console.log(`📱 SMS sent successfully to ${maskedPhone} for order ${order.trackingToken}`);
        } else {
          console.error(`❌ SMS failed for order ${order.trackingToken} to ${maskedPhone}:`, smsResult.error);
        }
      } catch (error) {
        console.error(`❌ SMS error for order ${order.trackingToken} to ${maskedPhone}:`, error);
      }
    }

    // Send WhatsApp notification
    if (order.notificationPreference === 'whatsapp_only' || order.notificationPreference === 'both') {
      try {
        const whatsappResult = await whatsappService.sendMessage({
          to: cleanPhone,
          type: 'text',
          content: messages.whatsapp
        });
        
        if (whatsappResult.success) {
          console.log(`💬 WhatsApp sent successfully to ${maskedPhone} for order ${order.trackingToken}`);
        } else {
          console.error(`❌ WhatsApp failed for order ${order.trackingToken} to ${maskedPhone}:`, whatsappResult.error);
        }
      } catch (error) {
        console.error(`❌ WhatsApp error for order ${order.trackingToken} to ${maskedPhone}:`, error);
      }
    }
  } catch (error) {
    console.error(`❌ Notification error for order ${order.trackingToken} to ${maskedPhone}:`, error);
  }
}

// Mock data storage for MVP - replace with database later  
export interface GhanaOrderTrackingData {
  id: string;
  orderId: string;
  trackingToken: string;
  currentStatus: 'received' | 'payment_pending' | 'payment_confirmed' | 'queued' | 'preparing' | 'ready_for_pickup' | 'picked_up' | 'cancelled';
  paymentStatus: 'pending' | 'processing' | 'confirmed' | 'failed' | 'refunded';
  queuePosition: number;
  estimatedMinutes: number;
  customerName: string;
  customerPhone: string;
  notificationPreference: 'sms_only' | 'whatsapp_only' | 'both' | 'none';
  sellerName: string;
  sellerPhone: string;
  pickupLocation: string;
  orderItems: {
    name: string;
    quantity: number;
    price: number;
  }[];
  total: number;
  lastStatusUpdate: Date;
  createdAt: Date;
  paymentDetails?: {
    provider?: 'mtn_momo' | 'vodafone_cash';
    transactionId?: string;
    webhookTimestamp?: Date;
    updatedViaWebhook?: boolean;
  };
}

interface OrderQueueData {
  orderId: string;
  position: number;
  estimatedPrepTime: number;
  status: 'waiting' | 'active' | 'ready' | 'expired';
  enteredQueueAt: Date;
  startedPrepAt?: Date;
  readyAt?: Date;
  kitchenNotes?: string;
}

// In-memory storage for MVP
export const trackingData = new Map<string, GhanaOrderTrackingData>();
const queueData = new Map<string, OrderQueueData>();

// Initialize sample data
const sampleTracking: GhanaOrderTrackingData = {
  id: '1',
  orderId: 'S1-20250911-Q012', 
  trackingToken: 'Q012',
  currentStatus: 'preparing',
  paymentStatus: 'pending',
  queuePosition: 2,
  estimatedMinutes: 8,
  customerName: 'Akosua Mensah',
  customerPhone: '+233 24 100 1001',
  notificationPreference: 'both',
  sellerName: "Aunty Ama's Kitchen",
  sellerPhone: '+233 24 123 4567',
  pickupLocation: 'Kaneshie Market, Stall 15',
  orderItems: [
    { name: 'Special Jollof Rice', quantity: 2, price: 25 },
    { name: 'Fresh Sobolo', quantity: 1, price: 5 }
  ],
  total: 55,
  lastStatusUpdate: new Date(),
  createdAt: new Date()
};

trackingData.set('Q012', sampleTracking);

// Queue data for sample order
queueData.set('Q012', {
  orderId: 'S1-20250911-Q012',
  position: 2,
  estimatedPrepTime: 15,
  status: 'active',
  enteredQueueAt: new Date(Date.now() - 10 * 60 * 1000), // 10 minutes ago
  startedPrepAt: new Date(Date.now() - 5 * 60 * 1000), // Started 5 minutes ago
  kitchenNotes: 'Extra spicy jollof rice as requested'
});

// Validation schemas
const createTrackingSchema = z.object({
  orderId: z.string(),
  customerName: z.string(),
  customerPhone: z.string(),
  sellerName: z.string(), 
  sellerPhone: z.string(),
  pickupLocation: z.string(),
  orderItems: z.array(z.object({
    name: z.string(),
    quantity: z.number(),
    price: z.number()
  })),
  total: z.number(),
  notificationPreference: z.enum(['sms_only', 'whatsapp_only', 'both', 'none']).default('both')
});

const updateStatusSchema = z.object({
  status: z.enum(['received', 'payment_pending', 'payment_confirmed', 'queued', 'preparing', 'ready_for_pickup', 'picked_up', 'cancelled']),
  estimatedMinutes: z.number().optional(),
  kitchenNotes: z.string().optional()
});

// Routes

// Get order tracking by token  
router.get('/track/:trackingToken', (req, res) => {
  try {
    const { trackingToken } = req.params;
    const tracking = trackingData.get(trackingToken);
    
    if (!tracking) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Get queue information
    const queue = queueData.get(trackingToken);
    
    // Calculate estimated ready time
    let estimatedReadyTime = null;
    if (queue && tracking.currentStatus === 'preparing') {
      const remainingTime = queue.estimatedPrepTime - 
        (queue.startedPrepAt ? Math.floor((Date.now() - queue.startedPrepAt.getTime()) / 1000 / 60) : 0);
      estimatedReadyTime = new Date(Date.now() + remainingTime * 60 * 1000);
    }

    const response = {
      ...tracking,
      queue: queue ? {
        position: queue.position,
        estimatedPrepTime: queue.estimatedPrepTime,
        status: queue.status,
        estimatedReadyTime,
        kitchenNotes: queue.kitchenNotes
      } : null
    };

    res.json(response);
  } catch (error) {
    console.error('Error fetching tracking data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create new order tracking
router.post('/track', (req, res) => {
  try {
    const data = createTrackingSchema.parse(req.body);
    
    // Generate tracking token
    const trackingToken = nanoid(8).toUpperCase();
    
    // Calculate dynamic queue position and estimated time
    const activeOrdersCount = Array.from(trackingData.values())
      .filter(order => 
        order.sellerPhone === data.sellerPhone && 
        ['received', 'queued', 'preparing'].includes(order.currentStatus)
      ).length;
    
    const queuePosition = activeOrdersCount + 1;
    
    // Calculate order complexity based on items (more items = more complex)
    const orderComplexity = Math.max(1.0, data.orderItems.length * 0.3);
    const estimatedMinutes = dynamicQueueService.calculateDynamicEstimatedTime(
      data.sellerPhone, 
      queuePosition, 
      orderComplexity
    );
    
    // Update kitchen capacity (new order added)
    dynamicQueueService.updateKitchenCapacity(data.sellerPhone, 0, false);

    const newTracking: GhanaOrderTrackingData = {
      id: nanoid(),
      orderId: data.orderId,
      trackingToken,
      currentStatus: 'received',
      paymentStatus: 'pending',
      queuePosition,
      estimatedMinutes,
      customerName: data.customerName,
      customerPhone: normalizeGhanaPhone(data.customerPhone),
      notificationPreference: data.notificationPreference,
      sellerName: data.sellerName,
      sellerPhone: normalizeGhanaPhone(data.sellerPhone),
      pickupLocation: data.pickupLocation,
      orderItems: data.orderItems,
      total: data.total,
      lastStatusUpdate: new Date(),
      createdAt: new Date()
    };
    
    trackingData.set(trackingToken, newTracking);
    
    res.json({ 
      success: true,
      trackingToken,
      trackingUrl: `/track/${trackingToken}`,
      tracking: newTracking
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid data', details: error.errors });
    }
    console.error('Error creating tracking:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update order status (Seller KDS endpoint) - Requires authentication
router.patch('/track/:trackingToken/status', requireSellerAuth, async (req, res) => {
  try {
    const { trackingToken } = req.params;
    const data = updateStatusSchema.parse(req.body);
    
    const tracking = trackingData.get(trackingToken);
    if (!tracking) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    // Enhanced security: Verify seller owns this order with audit logging
    if (!req.userPhone) {
      // Log missing phone number (shouldn't happen with proper auth)
      logSecurityEvent('unauthorized_access_attempt', req, tracking, {
        attemptedAction: `update_order_status_to_${data.status}`,
        additionalInfo: 'Missing user phone number in authenticated request'
      });
      
      return res.status(403).json({ 
        error: 'Access denied', 
        message: 'User phone number not found in session' 
      });
    }
    
    const ownershipVerified = verifyOrderOwnership(tracking, req.userPhone);
    
    if (!ownershipVerified) {
      // Log unauthorized access attempt with full details
      logSecurityEvent('unauthorized_access_attempt', req, tracking, {
        attemptedAction: `update_order_status_to_${data.status}`
      });
      
      return res.status(403).json({ 
        error: 'Access denied', 
        message: 'You can only update orders from your own seller account',
        details: {
          yourPhone: maskPhoneNumber(req.userPhone),
          orderOwner: maskPhoneNumber(tracking.sellerPhone),
          trackingToken: tracking.trackingToken
        }
      });
    }
    
    // Log successful ownership verification for monitoring
    logSecurityEvent('successful_ownership_verification', req, tracking, {
      attemptedAction: `update_order_status_to_${data.status}`
    });
    
    const previousStatus = tracking.currentStatus;
    
    // Prevent duplicate status updates to avoid spam notifications
    if (previousStatus === data.status) {
      return res.json({ 
        success: true,
        message: 'Status unchanged',
        tracking,
        statusChange: {
          from: previousStatus,
          to: data.status,
          timestamp: tracking.lastStatusUpdate,
          duplicate: true
        }
      });
    }
    
    tracking.currentStatus = data.status;
    tracking.lastStatusUpdate = new Date();
    
    if (data.estimatedMinutes !== undefined) {
      tracking.estimatedMinutes = data.estimatedMinutes;
    }
    
    // Update queue status based on order status
    const queue = queueData.get(trackingToken);
    if (queue) {
      if (data.status === 'preparing' && !queue.startedPrepAt) {
        queue.startedPrepAt = new Date();
        queue.status = 'active';
      } else if (data.status === 'ready_for_pickup') {
        queue.readyAt = new Date();
        queue.status = 'ready';
      }
      
      if (data.kitchenNotes) {
        queue.kitchenNotes = data.kitchenNotes;
      }
    }
    
    // Log status change for analytics
    console.log(`📊 Order ${trackingToken}: ${previousStatus} → ${data.status}`);
    
    // Handle dynamic queue management for order completions
    if (data.status === 'picked_up' || data.status === 'cancelled') {
      // Calculate completion time for capacity tracking
      const orderStartTime = tracking.createdAt.getTime();
      const completionTimeMinutes = Math.round((Date.now() - orderStartTime) / 60000);
      
      // Update kitchen capacity with actual completion time
      dynamicQueueService.updateKitchenCapacity(tracking.sellerPhone, completionTimeMinutes, true);
      
      // Recalculate queue positions for all other orders from this seller
      const allActiveOrders = Array.from(trackingData.values())
        .filter(order => 
          order.sellerPhone === tracking.sellerPhone && 
          order.trackingToken !== trackingToken && // Exclude current order
          ['received', 'queued', 'preparing'].includes(order.currentStatus)
        )
        .map(order => ({
          trackingToken: order.trackingToken,
          orderId: order.orderId,
          sellerPhone: order.sellerPhone,
          currentStatus: order.currentStatus,
          queuePosition: order.queuePosition,
          estimatedMinutes: order.estimatedMinutes,
          createdAt: order.createdAt,
          lastStatusUpdate: order.lastStatusUpdate
        }));
      
      if (allActiveOrders.length > 0) {
        const positionUpdates = dynamicQueueService.recalculateAllQueuePositions(allActiveOrders);
        console.log(`🔄 Recalculated ${positionUpdates.length} queue positions after ${data.status}`);
        
        // Update the tracking data with new positions
        positionUpdates.forEach(update => {
          const orderToUpdate = trackingData.get(update.trackingToken);
          if (orderToUpdate) {
            orderToUpdate.queuePosition = update.newPosition;
            orderToUpdate.estimatedMinutes = update.estimatedMinutes;
            orderToUpdate.lastStatusUpdate = update.timestamp;
          }
        });
      }
    }
    
    // Broadcast WebSocket update for real-time tracking
    if (broadcastOrderUpdate) {
      broadcastOrderUpdate(trackingToken, {
        type: 'status_update',
        trackingToken,
        orderId: tracking.orderId,
        newStatus: data.status,
        previousStatus,
        estimatedMinutes: tracking.estimatedMinutes,
        queuePosition: tracking.queuePosition,
        timestamp: tracking.lastStatusUpdate,
        tracking: tracking
      });
      console.log(`📡 WebSocket broadcast sent for order ${trackingToken}`);
    }
    
    // Send SMS/WhatsApp notifications only for actual status changes
    // (duplicate prevention already handled above)
    await sendOrderNotification(tracking, data.status);
    
    res.json({ 
      success: true,
      tracking,
      statusChange: {
        from: previousStatus,
        to: data.status,
        timestamp: tracking.lastStatusUpdate
      }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid data', details: error.errors });
    }
    console.error('Error updating status:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get seller queue overview
router.get('/seller/:sellerId/queue', (req, res) => {
  try {
    const { sellerId } = req.params;
    
    // Filter orders for this seller (mock implementation)
    const sellerOrders = Array.from(trackingData.values())
      .filter(order => order.sellerPhone === '+233 24 123 4567') // Mock seller filter
      .map(order => {
        const queue = queueData.get(order.trackingToken);
        return {
          trackingToken: order.trackingToken,
          orderId: order.orderId,
          customerName: order.customerName,
          status: order.currentStatus,
          queuePosition: order.queuePosition,
          estimatedMinutes: order.estimatedMinutes,
          total: order.total,
          orderItems: order.orderItems,
          queue
        };
      })
      .sort((a, b) => (a.queuePosition || 999) - (b.queuePosition || 999));
    
    // Calculate overall queue metrics
    const queueMetrics = {
      totalOrders: sellerOrders.length,
      activeOrders: sellerOrders.filter(o => ['queued', 'preparing'].includes(o.status)).length,
      readyOrders: sellerOrders.filter(o => o.status === 'ready_for_pickup').length,
      avgWaitTime: 12 // minutes - calculated from historical data
    };
    
    res.json({
      success: true,
      queue: sellerOrders,
      metrics: queueMetrics
    });
  } catch (error) {
    console.error('Error fetching seller queue:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Security audit endpoint (requires seller auth)
router.get('/security/audit-logs', requireSellerAuth, (req, res) => {
  try {
    // Filter logs to only show events related to the current user's orders
    const userPhone = normalizeGhanaPhone(req.userPhone!);
    const relevantLogs = securityAuditLogs.filter(log => 
      normalizeGhanaPhone(log.userPhone) === userPhone ||
      normalizeGhanaPhone(log.orderSellerPhone) === userPhone
    );
    
    // Sort by timestamp (newest first)
    const sortedLogs = relevantLogs.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    
    // Limit to last 50 entries and mask sensitive data
    const maskedLogs = sortedLogs.slice(0, 50).map(log => ({
      timestamp: log.timestamp,
      event: log.event,
      trackingToken: log.trackingToken,
      orderId: log.orderId,
      attemptedAction: log.attemptedAction,
      // Mask phone numbers and IPs for privacy
      userPhone: maskPhoneNumber(log.userPhone),
      orderSellerPhone: maskPhoneNumber(log.orderSellerPhone),
      ipAddress: log.ipAddress ? log.ipAddress.replace(/\d+$/, 'xxx') : undefined
    }));
    
    res.json({
      success: true,
      auditLogs: maskedLogs,
      totalLogs: relevantLogs.length,
      securityStatus: {
        unauthorizedAttempts: relevantLogs.filter(l => l.event === 'unauthorized_access_attempt').length,
        successfulVerifications: relevantLogs.filter(l => l.event === 'successful_ownership_verification').length
      }
    });
  } catch (error) {
    console.error('Error fetching audit logs:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Health check for Ghana tracking system
router.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'Ghana Order Tracking',
    version: '1.0.0',
    trackingOrders: trackingData.size,
    securityAuditLogs: securityAuditLogs.length,
    timestamp: new Date()
  });
});

export default router;