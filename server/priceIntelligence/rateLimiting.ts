import type { Request, Response, NextFunction } from 'express';

/**
 * Rate Limiting for Price Intelligence Data Ingestion
 * Prevents abuse and maintains API quality
 */

interface RateLimitStore {
  [key: string]: {
    requests: number;
    windowStart: number;
  };
}

class RateLimiter {
  private store: RateLimitStore = {};
  private windowMs: number;
  private maxRequests: number;

  constructor(windowMs: number = 60000, maxRequests: number = 100) {
    this.windowMs = windowMs; // 1 minute window
    this.maxRequests = maxRequests; // 100 requests per minute
    
    // Cleanup old entries every 5 minutes
    setInterval(() => this.cleanup(), 5 * 60 * 1000);
  }

  isAllowed(key: string): boolean {
    const now = Date.now();
    const entry = this.store[key];

    if (!entry) {
      this.store[key] = {
        requests: 1,
        windowStart: now
      };
      return true;
    }

    // Reset window if expired
    if (now - entry.windowStart > this.windowMs) {
      entry.requests = 1;
      entry.windowStart = now;
      return true;
    }

    // Check if limit exceeded
    if (entry.requests >= this.maxRequests) {
      return false;
    }

    entry.requests++;
    return true;
  }

  getStats(key: string): { requests: number; remainingRequests: number; resetTime: number } {
    const entry = this.store[key];
    if (!entry) {
      return {
        requests: 0,
        remainingRequests: this.maxRequests,
        resetTime: Date.now() + this.windowMs
      };
    }

    return {
      requests: entry.requests,
      remainingRequests: Math.max(0, this.maxRequests - entry.requests),
      resetTime: entry.windowStart + this.windowMs
    };
  }

  private cleanup(): void {
    const now = Date.now();
    for (const key in this.store) {
      if (now - this.store[key].windowStart > this.windowMs * 2) {
        delete this.store[key];
      }
    }
  }
}

// Create rate limiters for different endpoints
const ingestionRateLimiter = new RateLimiter(60000, 1000); // 1000 requests per minute for internal calls
const statusRateLimiter = new RateLimiter(60000, 60); // 60 requests per minute for status checks

export function createRateLimit(limiter: RateLimiter, keyGenerator?: (req: Request) => string) {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = keyGenerator ? keyGenerator(req) : req.ip;
    
    if (!limiter.isAllowed(key)) {
      const stats = limiter.getStats(key);
      
      res.set({
        'X-RateLimit-Limit': '1000',
        'X-RateLimit-Remaining': '0',
        'X-RateLimit-Reset': Math.ceil(stats.resetTime / 1000).toString(),
        'Retry-After': Math.ceil((stats.resetTime - Date.now()) / 1000).toString()
      });
      
      return res.status(429).json({
        error: 'Rate limit exceeded',
        message: 'Too many requests. Please try again later.',
        retryAfter: Math.ceil((stats.resetTime - Date.now()) / 1000)
      });
    }

    const stats = limiter.getStats(key);
    res.set({
      'X-RateLimit-Limit': '1000',
      'X-RateLimit-Remaining': stats.remainingRequests.toString(),
      'X-RateLimit-Reset': Math.ceil(stats.resetTime / 1000).toString()
    });

    next();
  };
}

// Export specific rate limiters
export const ingestionRateLimit = createRateLimit(ingestionRateLimiter, (req) => {
  // Use API key for internal calls, fall back to IP
  const apiKey = req.headers['x-api-key'] || req.headers['authorization']?.replace('Bearer ', '');
  return apiKey || req.ip;
});

export const statusRateLimit = createRateLimit(statusRateLimiter);

// Payload size limiter
export function payloadSizeLimit(maxSize: number = 1024 * 1024) { // 1MB default
  return (req: Request, res: Response, next: NextFunction) => {
    const contentLength = parseInt(req.headers['content-length'] || '0');
    
    if (contentLength > maxSize) {
      return res.status(413).json({
        error: 'Payload too large',
        message: `Request payload exceeds ${maxSize} bytes limit`,
        maxSize
      });
    }
    
    next();
  };
}