import type { Request, Response, NextFunction } from "express";
import { storage } from "../storage";

/**
 * CRITICAL SECURITY MIDDLEWARE: Seller Status Enforcement
 * 
 * Prevents suspended/banned sellers from:
 * - Receiving orders
 * - Publishing products  
 * - Engaging with customers
 * - Appearing in search results
 * 
 * This is the PRIMARY backend protection against the security vulnerability
 * where admins suspend sellers but they remain active in the marketplace.
 */

export interface SellerStatusRequest extends Request {
  sellerId?: number;
  sellerStatus?: 'active' | 'suspended' | 'banned';
  sellerProfile?: any;
}

/**
 * Middleware to check if a seller is active before allowing operations
 * 
 * Usage: Add to any route that involves seller actions
 * app.post('/api/orders', requireSellerActive, ...)
 */
export const requireSellerActive = async (
  req: SellerStatusRequest, 
  res: Response, 
  next: NextFunction
) => {
  try {
    const sellerId = req.sellerId || 
                     parseInt(req.params.sellerId) || 
                     parseInt(req.body.sellerId) || 
                     req.body.seller?.id;

    if (!sellerId) {
      return next(); // No seller involved, continue
    }

    // Fetch seller profile with status
    const sellerProfile = await storage.getSellerProfileByUserId(sellerId);
    
    if (!sellerProfile) {
      return res.status(404).json({
        error: "Seller not found",
        code: "SELLER_NOT_FOUND"
      });
    }

    // Check seller status - CRITICAL SECURITY CHECK
    if (sellerProfile.status !== 'active') {
      // Log security violation
      console.warn(`🚨 SECURITY: Blocked ${sellerProfile.status} seller ${sellerId} from operation ${req.method} ${req.path}`);
      
      // Create audit log entry
      await storage.createOpsAuditLog({
        userId: sellerId,
        action: 'BLOCKED_SUSPENDED_SELLER_ACCESS',
        entityType: 'seller',
        entityId: sellerId.toString(),
        details: {
          sellerStatus: sellerProfile.status,
          attemptedOperation: `${req.method} ${req.path}`,
          suspensionReason: sellerProfile.suspensionReason,
          ipAddress: req.ip,
          userAgent: req.get('User-Agent')
        },
        ipAddress: req.ip
      } as any);

      return res.status(403).json({
        error: sellerProfile.status === 'suspended' 
          ? "Seller account is suspended. Please contact support." 
          : "Seller account is banned.",
        code: sellerProfile.status === 'suspended' ? "SELLER_SUSPENDED" : "SELLER_BANNED",
        status: sellerProfile.status,
        suspensionReason: sellerProfile.suspensionReason,
        suspensionExpiresAt: sellerProfile.suspensionExpiresAt,
        appealContact: "support@empawa.com"
      });
    }

    // Add seller info to request for downstream use
    req.sellerStatus = sellerProfile.status;
    req.sellerProfile = sellerProfile;
    
    next();
  } catch (error) {
    console.error('❌ Seller status enforcement error:', error);
    return res.status(500).json({
      error: "Unable to verify seller status",
      code: "SELLER_STATUS_CHECK_FAILED"
    });
  }
};

/**
 * Extract seller ID from various request sources
 */
export const extractSellerId = (req: Request): number | null => {
  // Check URL params
  if (req.params.sellerId) return parseInt(req.params.sellerId);
  if (req.params.id) return parseInt(req.params.id);
  
  // Check request body
  if (req.body.sellerId) return parseInt(req.body.sellerId);
  if (req.body.seller?.id) return parseInt(req.body.seller.id);
  
  // Check query params  
  if (req.query.sellerId) return parseInt(req.query.sellerId as string);
  
  return null;
};

/**
 * Middleware variant that extracts seller ID automatically
 */
export const enforceSellerStatus = async (
  req: SellerStatusRequest,
  res: Response, 
  next: NextFunction
) => {
  req.sellerId = extractSellerId(req) || undefined;
  return requireSellerActive(req, res, next);
};

/**
 * Check if seller can be contacted (not suspended/banned)
 * Used for messaging, reviews, etc.
 */
export const requireSellerContactable = async (
  req: SellerStatusRequest,
  res: Response,
  next: NextFunction  
) => {
  return requireSellerActive(req, res, next);
};

/**
 * Bulk status check for multiple sellers
 * Returns only active sellers
 */
export const filterActiveSellers = async (sellerIds: number[]): Promise<number[]> => {
  if (sellerIds.length === 0) return [];
  
  try {
    const activeSellerProfiles = await storage.getActiveSellerProfiles(sellerIds);
    return activeSellerProfiles.map(profile => profile.userId);
  } catch (error) {
    console.error('❌ Bulk seller status filter error:', error);
    return []; // Fail safe: return no sellers rather than potentially inactive ones
  }
};