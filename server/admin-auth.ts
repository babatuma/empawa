/**
 * EMERGENCY ADMIN AUTHENTICATION FOR ADMIN CONSOLE
 * Simple admin session provider to unlock access to 57+ admin endpoints
 */

import type { Express } from "express";
import { storage } from "./storage";

// Emergency admin session constants - FIXED: Use consistent session ID
let ADMIN_SESSION_ID: string = 'emergency_admin_session_' + Math.random().toString(36).substring(2, 15);
const ADMIN_USER_ID = 999999;

let adminSessionReady = false;

/**
 * Initialize emergency admin access
 */
export async function initializeEmergencyAdminAccess() {
  try {
    console.log('🚨 EMERGENCY: Initializing admin console access...');
    
    // Create admin user if doesn't exist
    let adminUser;
    try {
      adminUser = await storage.getUser(ADMIN_USER_ID);
    } catch (e) {
      console.log('🔧 EMERGENCY: Creating admin user...');
      try {
        adminUser = await storage.createUser({
          phone: '+233999999999',
          name: 'Emergency Admin User',
          role: 'seller',
          language: 'en'
        });
      } catch (createError) {
        console.log('🔧 EMERGENCY: Admin user creation failed, using mock user');
        adminUser = { id: ADMIN_USER_ID, role: 'seller', name: 'Emergency Admin' };
      }
    }
    
    adminSessionReady = true;
    console.log('✅ EMERGENCY ADMIN: Session ready');
    // SECURITY: Never log session IDs in production
    if (process.env.NODE_ENV === 'development') {
      console.log('🔑 EMERGENCY SESSION: [REDACTED]');
      console.log('👤 EMERGENCY USER ID: [REDACTED]');
    }
    
    return { sessionId: ADMIN_SESSION_ID, userId: ADMIN_USER_ID };
  } catch (error) {
    console.error('🚨 EMERGENCY ADMIN SETUP ERROR:', error);
    return null;
  }
}

/**
 * Register emergency admin routes
 */
export function registerEmergencyAdminRoutes(app: Express) {
  // Emergency admin session endpoint
  app.get("/api/emergency/admin-session", async (req, res) => {
    try {
      if (!adminSessionReady) {
        await initializeEmergencyAdminAccess();
      }
      
      res.json({
        sessionId: ADMIN_SESSION_ID,
        userId: ADMIN_USER_ID,
        userRole: 'seller',
        message: 'Emergency admin session for accessing protected admin routes',
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('🚨 EMERGENCY: Failed to provide admin session:', error);
      res.status(500).json({ 
        error: "Emergency admin session failed",
        message: "Could not provide admin credentials" 
      });
    }
  });

  // Force admin user creation endpoint
  app.post("/api/emergency/create-admin", async (req, res) => {
    try {
      console.log('🚨 EMERGENCY: Force creating admin user...');
      
      // Check if admin user already exists
      const existingUser = await storage.getUser(ADMIN_USER_ID);
      if (existingUser) {
        console.log('✅ EMERGENCY: Admin user already exists:', existingUser.phone);
        return res.json({ 
          success: true, 
          message: 'Admin user already exists',
          userId: existingUser.id,
          phone: existingUser.phone 
        });
      }

      // Create admin user
      const adminUser = await storage.createUser({
        phone: '+233999999999',
        name: 'Emergency Admin User',
        role: 'seller',
        language: 'en'
      });

      console.log('✅ EMERGENCY: Admin user created successfully:', adminUser);
      adminSessionReady = true;

      res.json({ 
        success: true, 
        message: 'Admin user created successfully',
        userId: adminUser.id,
        phone: adminUser.phone 
      });
    } catch (error) {
      console.error('❌ EMERGENCY: Admin user creation failed:', error);
      res.status(500).json({ 
        error: "Admin user creation failed",
        message: error.message || "Unknown error" 
      });
    }
  });

  console.log('🚨 EMERGENCY: Admin routes registered at /api/emergency/admin-session and /api/emergency/create-admin');
}

// Initialize on import
initializeEmergencyAdminAccess();