// Load environment variables from .env file first
import { config } from 'dotenv';
config();

import express, { type Request, Response, NextFunction } from "express";
import cookieParser from "cookie-parser";
import { registerRoutes } from "./routes";
import { registerOtpAuthRoutes } from "./routes/otpAuth";
import { setupVite, serveStatic, log } from "./vite";
import jwt from "jsonwebtoken";

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('🚨 UNHANDLED PROMISE REJECTION:');
  console.error('🚨 Promise:', promise);
  console.error('🚨 Reason:', reason);
  if (reason instanceof Error) {
    console.error('🚨 Stack:', reason.stack);
  }
});

process.on('uncaughtException', (error) => {
  console.error('🚨 Uncaught Exception:', error);
  console.error('🚨 Stack:', error.stack);
});

const app = express();

// PRODUCTION: Configure trust proxy for production-grade rate limiting
// This enables proper IP address detection behind reverse proxies/load balancers
if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1); // Trust first proxy (load balancer)
  console.log('🏭 PRODUCTION: Express trust proxy configured for rate limiting');
} else {
  // Development mode - trust all proxies for testing
  app.set('trust proxy', true);
  console.log('🎭 DEVELOPMENT: Express trust proxy enabled for testing');
}

app.use(cookieParser()); // Enable cookie parsing for req.cookies
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  // Demo login bypass route - registered first to ensure availability for presentations
  app.post('/api/auth/demo-login', (req, res) => {
    try {
      const { demo, role } = req.body;
      console.log('🎭 DEMO: Received request with role:', role);
      
      if (!demo) {
        return res.status(400).json({ message: 'Invalid demo request' });
      }

      // Simple JWT token for demo purposes
      const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production';
      
      const userRole = role === 'seller' ? 'seller' : 
                        (role === 'ambassador' ? 'ambassador' : 
                        (role === 'admin' ? 'admin' : 'buyer'));
      const userName = role === 'seller' ? 'Demo Seller' : 
                       (role === 'ambassador' ? 'Demo Ambassador' : 
                       (role === 'admin' ? 'Demo Admin User' : 'Demo Buyer'));
      
      console.log('🎭 DEMO: Creating user with role:', userRole, 'name:', userName);
      
      // Get permissions for this role
      let permissions;
      if (userRole === 'seller') {
        permissions = ['user_access', 'seller:read', 'seller:write'];
      } else if (userRole === 'ambassador') {
        permissions = ['user_access', 'ambassador_access', 'ambassador:read', 'ambassador:write', 'seller:read', 'buyer:read', 'messaging_send', 'seller_registry_read', 'price_intelligence_read', 'analytics_read'];
      } else if (userRole === 'admin') {
        permissions = ['user_access', 'admin_access', 'full_admin', 'superadmin_access'];
      } else {
        permissions = ['user_access', 'buyer:read'];
      }

      // Role-specific phone numbers for demo users
      const demoPhones = {
        admin: '+233501234567',
        seller: '+233244123456', 
        ambassador: '+233201111222',
        buyer: '+233200123456'
      };
      
      const demoUser = {
        id: 999999,
        phone: demoPhones[userRole] || '+233200123456',
        name: userName,
        role: userRole,
        permissions: permissions,
        tenantId: undefined,
        organizationId: undefined,
        organizationRole: undefined,
        organizationPermissions: []
      };

      const sessionId = 'demo-session-' + Date.now();
      
      const token = jwt.sign(
        { 
          userId: demoUser.id, 
          phone: demoUser.phone,
          role: demoUser.role, 
          sessionId,
          type: 'access' 
        }, 
        JWT_SECRET, 
        { expiresIn: '8h' }
      );

      const refreshToken = jwt.sign(
        { 
          sessionId,
          type: 'refresh' 
        }, 
        JWT_SECRET, 
        { expiresIn: '7d' }
      );

      // Set secure session cookie
      res.cookie('auth-token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 8 * 60 * 60 * 1000 // 8 hours
      });

      res.json({
        message: 'Demo login successful',
        user: demoUser, // Already has consistent shape with admin role
        token,
        refreshToken,
        expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString()
      });

      console.log('🎭 Demo login successful for presentation - Role:', userRole);
    } catch (error) {
      console.error('Demo login error:', error);
      res.status(500).json({ message: 'Demo login failed' });
    }
  });

  // Register critical OTP authentication routes first (bypass failing routes.ts)
  registerOtpAuthRoutes(app);
  
  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    console.error('🚨 Express Error Handler:', err);
    res.status(status).json({ message });
    // Don't throw the error - this causes unhandled rejections
  });

  // API catch-all guard: Ensure all /api requests return JSON, never HTML
  app.use('/api', (_req, res) => res.status(404).json({ message: 'Not Found' }));

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || '5000', 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, () => {
    log(`serving on port ${port}`);
    
    // Initialize credit scoring batch service (Priority 2: Nightly credit score calculation)
    setTimeout(async () => {
      try {
        const { startNightlyJob } = await import('./creditScoringBatchService');
        await startNightlyJob();
        console.log('✅ Credit scoring batch service initialized');
      } catch (error) {
        console.error('❌ Failed to initialize credit scoring batch service:', error);
      }
    }, 2000);
    
    // Initialize notification worker (10-minute price alert checks)
    setTimeout(async () => {
      try {
        const { notificationWorker } = await import('./notificationWorker');
        notificationWorker.start();
        console.log('✅ Notification worker initialized');
      } catch (error) {
        console.error('❌ Failed to initialize notification worker:', error);
      }
    }, 3000);
  });
})();
