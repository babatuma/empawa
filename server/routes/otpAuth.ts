import { Express, Request, Response } from "express";
import { storage } from "../storage";
import { authService, serializeUser } from "../auth/authService";
import { smsService } from "../smsService";

// Rate limiting storage (in production, use Redis or database)
interface RateLimit {
  attempts: number;
  windowStart: number;
  lockoutUntil?: number;
}

const rateLimits = new Map<string, RateLimit>();
const failedAttempts = new Map<string, RateLimit>();

// Rate limiting configuration - User-friendly for Ghana mobile users
const SEND_OTP_RATE_LIMIT = {
  maxAttempts: 10, // Allow more attempts for Ghana connectivity issues
  windowMs: 10 * 60 * 1000, // 10 minutes window instead of 1 hour
};

const VERIFY_OTP_RATE_LIMIT = {
  maxAttempts: 5,
  lockoutMs: 15 * 60 * 1000, // 15 minutes
};

// Check rate limit for sending OTP
function checkSendOtpRateLimit(phone: string): { allowed: boolean; resetTime?: number } {
  const key = `send_otp:${phone}`;
  const now = Date.now();
  const limit = rateLimits.get(key);
  
  if (!limit) {
    // First attempt
    rateLimits.set(key, {
      attempts: 1,
      windowStart: now
    });
    return { allowed: true };
  }
  
  // Check if window has expired
  if (now - limit.windowStart > SEND_OTP_RATE_LIMIT.windowMs) {
    // Reset window
    rateLimits.set(key, {
      attempts: 1,
      windowStart: now
    });
    return { allowed: true };
  }
  
  // Check if limit exceeded
  if (limit.attempts >= SEND_OTP_RATE_LIMIT.maxAttempts) {
    const resetTime = limit.windowStart + SEND_OTP_RATE_LIMIT.windowMs;
    return { allowed: false, resetTime };
  }
  
  // Increment attempts
  limit.attempts++;
  return { allowed: true };
}

// Check rate limit for verifying OTP
function checkVerifyOtpRateLimit(phone: string): { allowed: boolean; lockoutUntil?: number } {
  const key = `verify_otp:${phone}`;
  const now = Date.now();
  const attempts = failedAttempts.get(key);
  
  if (!attempts) {
    return { allowed: true };
  }
  
  // Check if still in lockout period
  if (attempts.lockoutUntil && now < attempts.lockoutUntil) {
    return { allowed: false, lockoutUntil: attempts.lockoutUntil };
  }
  
  return { allowed: true };
}

// Record failed verification attempt
function recordFailedVerification(phone: string): void {
  const key = `verify_otp:${phone}`;
  const now = Date.now();
  const attempts = failedAttempts.get(key);
  
  if (!attempts) {
    failedAttempts.set(key, {
      attempts: 1,
      windowStart: now
    });
  } else {
    attempts.attempts++;
    
    // Apply lockout after max attempts
    if (attempts.attempts >= VERIFY_OTP_RATE_LIMIT.maxAttempts) {
      attempts.lockoutUntil = now + VERIFY_OTP_RATE_LIMIT.lockoutMs;
      console.log(`🚨 OTP verification lockout for ${phone}: ${attempts.attempts} failed attempts`);
    }
  }
}

// Clear failed attempts on successful verification
function clearFailedAttempts(phone: string): void {
  const key = `verify_otp:${phone}`;
  failedAttempts.delete(key);
}

function asyncHandler(fn: (req: any, res: any, next?: any) => Promise<any>) {
  return (req: any, res: any, next: any) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

// Development utility to clear rate limits
function clearRateLimit(phone: string): void {
  const sendKey = `send_otp:${phone}`;
  const verifyKey = `verify_otp:${phone}`;
  rateLimits.delete(sendKey);
  failedAttempts.delete(verifyKey);
  console.log(`🔧 DEV: Cleared rate limits for ${phone}`);
}

export function registerOtpAuthRoutes(app: Express): void {
  // =============================================
  // DEVELOPMENT RATE LIMIT RESET (DEV ONLY)
  // =============================================
  
  // Development endpoint to clear rate limits
  app.post("/api/dev/clear-rate-limit", asyncHandler(async (req: Request, res: Response) => {
    if (process.env.NODE_ENV === 'production') {
      return res.status(404).json({ message: "Not found" });
    }
    
    const { phone } = req.body;
    if (!phone) {
      return res.status(400).json({ message: "Phone number required" });
    }
    
    clearRateLimit(phone);
    return res.json({ 
      message: `Rate limits cleared for ${phone}`,
      success: true 
    });
  }));

  // =============================================
  // OTP AUTHENTICATION ROUTES
  // =============================================

  // Send OTP for login authentication
  app.post("/api/auth/send-otp", asyncHandler(async (req: Request, res: Response) => {
    try {
      const { phone, action } = req.body;
      
      if (!phone || !action) {
        return res.status(400).json({ message: "Phone and action are required" });
      }

      // Validate phone format (Ghana numbers)
      const phoneRegex = /^\+233[0-9]{9}$/;
      if (!phoneRegex.test(phone)) {
        return res.status(400).json({ message: "Invalid Ghana phone number format" });
      }

      // Check rate limit
      const rateCheck = checkSendOtpRateLimit(phone);
      if (!rateCheck.allowed) {
        const resetTime = new Date(rateCheck.resetTime!);
        return res.status(429).json({ 
          message: `Too many OTP requests. Try again after ${resetTime.toLocaleTimeString()}`,
          retryAfter: Math.ceil((rateCheck.resetTime! - Date.now()) / 1000)
        });
      }

      // Generate 6-digit OTP
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      
      // Store OTP in memory with 5 minutes expiry
      const otpKey = `otp:${phone}:${action}`;
      storage.setOTP(otpKey, otp, 300); // 5 minutes expiry

      // Send OTP via SMS service
      try {
        const smsResult = await smsService.sendSMS({
          to: phone,
          message: `Your Empawa verification code is: ${otp}. Valid for 5 minutes. Do not share this code.`
        });
        
        if (!smsResult.success) {
          console.error('SMS sending failed:', smsResult.error);
          // Continue with process even if SMS fails (fallback to dev log)
        }
        
        console.log(`📱 SMS sent to ${phone} (${smsResult.success ? 'SUCCESS' : 'FAILED'}): Provider ${smsResult.provider}`);
      } catch (error) {
        console.error('SMS service error:', error);
      }
      
      // Log for development only
      if (process.env.NODE_ENV === 'development') {
        console.log(`🔐 OTP for ${phone} (${action}): ${otp}`);
      }

      const response: any = {
        message: "OTP sent successfully",
        phone,
        action
      };
      
      // Only include devOtp in development
      if (process.env.NODE_ENV === 'development') {
        response.devOtp = otp;
      }
      
      res.json(response);
    } catch (error) {
      console.error('Error sending OTP:', error);
      res.status(500).json({ message: "Failed to send OTP" });
    }
  }));

  // Verify OTP for login authentication
  app.post("/api/auth/verify-otp", asyncHandler(async (req: Request, res: Response) => {
    try {
      const { phone, otp, action } = req.body;
      
      if (!phone || !otp || !action) {
        return res.status(400).json({ message: "Phone, OTP, and action are required" });
      }

      // Validate OTP format
      if (!/^\d{6}$/.test(otp)) {
        return res.status(400).json({ message: "OTP must be 6 digits" });
      }

      // Check rate limit / lockout
      const rateCheck = checkVerifyOtpRateLimit(phone);
      if (!rateCheck.allowed) {
        const lockoutEnd = new Date(rateCheck.lockoutUntil!);
        return res.status(429).json({ 
          message: `Account temporarily locked due to failed attempts. Try again after ${lockoutEnd.toLocaleTimeString()}`,
          lockoutUntil: lockoutEnd.toISOString()
        });
      }

      // Check stored OTP
      const otpKey = `otp:${phone}:${action}`;
      const storedOtp = storage.getOTP(otpKey);
      
      if (!storedOtp) {
        return res.status(400).json({ message: "OTP expired or not found" });
      }

      // Development bypass: Accept "000000" as universal OTP
      const isDevelopmentBypass = process.env.NODE_ENV !== 'production' && otp === '000000';
      
      if (storedOtp !== otp && !isDevelopmentBypass) {
        // Record failed attempt
        recordFailedVerification(phone);
        return res.status(400).json({ message: "Invalid OTP code" });
      }
      
      if (isDevelopmentBypass) {
        console.log('🎭 DEVELOPMENT: Using OTP bypass code for', phone);
      }

      // OTP verified successfully - clean up
      storage.deleteOTP(otpKey);
      clearFailedAttempts(phone); // Clear failed attempts on success

      // For login action, find or create user and create session
      if (action === 'login') {
        // Check if user exists with this phone number
        const users = await storage.getAllUsers();
        let user = users.find((u: any) => u.phone === phone);
        
        if (!user) {
          // Map demo phone numbers to appropriate roles
          const phoneRoleMap: Record<string, { role: 'admin' | 'seller' | 'ambassador' | 'buyer', name: string }> = {
            '+233999999999': { role: 'admin', name: 'Admin User' },
            '+233501234567': { role: 'admin', name: 'Admin User' },
            '+233244123456': { role: 'seller', name: 'Demo Seller' },
            '+233201111222': { role: 'ambassador', name: 'Demo Ambassador' },
            '+233200123456': { role: 'buyer', name: 'Demo Buyer' }
          };
          
          const userMapping = phoneRoleMap[phone];
          const userRole = userMapping?.role || 'buyer';
          const userName = userMapping?.name || `User ${phone.slice(-4)}`;
          
          // Create new user with phone verification
          const newUser = await storage.createUser({
            phone,
            name: userName,
            role: userRole,
            phoneVerified: true,
            language: 'en'
          });
          user = newUser;
          
          console.log('🔑 NEW USER CREATED:', { phone, userId: user.id, role: userRole, name: userName });
        } else {
          // Check if user has the correct role for demo phones
          const phoneRoleMap: Record<string, { role: 'admin' | 'seller' | 'ambassador' | 'buyer', name: string }> = {
            '+233999999999': { role: 'admin', name: 'Admin User' },
            '+233501234567': { role: 'admin', name: 'Admin User' },
            '+233244123456': { role: 'seller', name: 'Demo Seller' },
            '+233201111222': { role: 'ambassador', name: 'Demo Ambassador' },
            '+233200123456': { role: 'buyer', name: 'Demo Buyer' }
          };
          
          const userMapping = phoneRoleMap[phone];
          if (userMapping && user.role !== userMapping.role) {
            console.log('🔑 UPGRADING USER ROLE:', { phone, userId: user.id, oldRole: user.role, newRole: userMapping.role });
            await storage.updateUser(user.id, { 
              phoneVerified: true,
              role: userMapping.role,
              name: userMapping.name
            });
            // Refresh user object
            const updatedUsers = await storage.getAllUsers();
            const refreshedUser = updatedUsers.find((u: any) => u.id === user!.id);
            if (refreshedUser) {
              user = refreshedUser;
              console.log('✅ USER REFRESHED AFTER ROLE UPGRADE:', { userId: user.id, newRole: user.role });
            } else {
              console.log('❌ FAILED TO REFRESH USER AFTER ROLE UPGRADE');
            }
          } else {
            // Mark existing user as phone verified
            await storage.updateUser(user.id, { phoneVerified: true });
          }
        }

        // Create authenticated session using AuthService
        const clientIP = req.ip || req.connection.remoteAddress || 'unknown';
        const userAgent = req.get('User-Agent') || 'unknown';
        
        const session = await authService.createOtpSession(user, clientIP, userAgent);
        
        // Set secure session cookie
        res.cookie('auth-token', session.token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict',
          maxAge: 8 * 60 * 60 * 1000 // 8 hours
        });
        
        res.json({
          message: "Login successful",
          action,
          user: {
            ...serializeUser(session.user),
            phoneVerified: true
          },
          token: session.token,
          refreshToken: session.refreshToken,
          expiresAt: session.expiresAt
        });
      } else {
        res.json({
          message: "OTP verified successfully",
          action
        });
      }
    } catch (error) {
      console.error('Error verifying OTP:', error);
      res.status(500).json({ message: "Failed to verify OTP" });
    }
  }));

  // Demo bypass route for presentations/testing
  app.post("/api/auth/demo-login", asyncHandler(async (req: Request, res: Response) => {
    try {
      const { demo, role } = req.body;
      
      if (!demo) {
        return res.status(400).json({ message: 'Invalid demo request' });
      }

      let userRole, userName, permissions;
      
      if (role === 'seller') {
        userRole = 'seller';
        userName = 'Demo Seller';
        permissions = ['seller:read', 'seller:write'];
      } else if (role === 'ambassador') {
        userRole = 'ambassador';
        userName = 'Demo Ambassador';
        permissions = ['ambassador_access', 'ambassador:read', 'ambassador:write', 'seller:read', 'buyer:read'];
      } else if (role === 'admin') {
        userRole = 'admin';
        userName = 'Demo Admin User';
        permissions = ['admin_access', 'full_admin', 'superadmin_access'];
      } else {
        userRole = 'buyer';
        userName = 'Demo Buyer';
        permissions = ['buyer:read', 'buyer:write'];
      }

      // Role-specific phone numbers for demo users
      const demoPhones = {
        admin: '+233501234567',
        seller: '+233244123456', 
        ambassador: '+233201111222',
        buyer: '+233200123456'
      };
      
      // Create demo user session  
      const demoUser = {
        id: 999999, // Demo user ID as number
        phone: demoPhones[userRole] || '+233200123456',
        name: userName,
        role: userRole,
        permissions
      };

      // Generate JWT token for demo user using createOtpSession
      const clientIP = req.ip || req.connection.remoteAddress || 'unknown';
      const userAgent = req.get('User-Agent') || 'unknown';
      
      const session = await authService.createOtpSession(demoUser, clientIP, userAgent);

      // Set secure session cookie
      res.cookie('auth-token', session.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 8 * 60 * 60 * 1000 // 8 hours
      });

      res.json({
        message: 'Demo login successful',
        user: demoUser,
        token: session.token,
        refreshToken: session.refreshToken,
        expiresAt: session.expiresAt
      });

    } catch (error) {
      console.error('Demo login error:', error);
      res.status(500).json({ message: 'Demo login failed' });
    }
  }));

  console.log('🔐 OTP Authentication routes registered');
}