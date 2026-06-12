// Empawa Service Worker - Ghana Bundle-Aware Caching
const CACHE_NAME = 'empawa-v2.4.0-ghana-optimized';
const OFFLINE_CACHE = 'empawa-offline-v1.2.0';

// Ghana Bundle-Aware Cache Strategy
const GHANA_BUNDLE_ASSETS = [
  '/',
  '/market-intelligence',
  '/fatima-chat', 
  '/seller-discovery',
  '/price-check',
  '/static/js/bundle.js',
  '/static/css/main.css',
  '/api/market-intelligence', // Critical market data
  '/api/categories',
  '/api/health', // Connectivity check
  '/manifest.json'
];

// WhatsApp-Only Bundle Assets (Ultra-light)
const WHATSAPP_BUNDLE_ASSETS = [
  '/',
  '/fatima-chat', // Voice-first experience
  '/manifest.json'
];

// Offline-First Pages for Poor Connections
const OFFLINE_PAGES = [
  '/',
  '/offline',
  '/price-check',
  '/seller-discovery'
];

// Offline Sales API Routes
const OFFLINE_SALES_ROUTES = [
  '/api/sales/offline',
  '/api/credit/ledger/offline', 
  '/api/receipts/offline'
];

// Install Event - Cache Strategy Based on Connection
self.addEventListener('install', (event) => {
  console.log('📱 Empawa SW installing - Ghana Bundle Optimized');
  
  event.waitUntil(
    Promise.all([
      // Always cache core assets
      caches.open(CACHE_NAME).then((cache) => {
        return cache.addAll(GHANA_BUNDLE_ASSETS);
      }),
      
      // Cache offline fallbacks
      caches.open(OFFLINE_CACHE).then((cache) => {
        return cache.addAll(OFFLINE_PAGES);
      })
    ])
  );
  
  self.skipWaiting();
});

// Activate Event
self.addEventListener('activate', (event) => {
  console.log('✅ Empawa SW activated');
  
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME && cacheName !== OFFLINE_CACHE) {
            console.log('🗑️ Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  
  self.clients.claim();
});

// Fetch Event - Ghana Connection-Aware Strategy
self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  
  // Handle API requests with Ghana-specific logic
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      handleAPIRequest(request)
    );
    return;
  }
  
  // Handle page requests
  if (request.destination === 'document') {
    event.respondWith(
      handlePageRequest(request)
    );
    return;
  }
  
  // Handle static assets
  event.respondWith(
    handleAssetRequest(request)
  );
});

// Ghana API Request Handler - Optimized for Poor Connections
async function handleAPIRequest(request) {
  const url = new URL(request.url);
  
  try {
    // Try network first for critical market data
    if (url.pathname.includes('/market-intelligence') || 
        url.pathname.includes('/live/prices')) {
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000); // 5s timeout
      
      try {
        const response = await fetch(request, {
          signal: controller.signal
        });
        clearTimeout(timeoutId);
        
        if (response.ok) {
          // Cache successful responses
          const cache = await caches.open(CACHE_NAME);
          cache.put(request, response.clone());
        }
        
        return response;
      } catch (fetchError) {
        clearTimeout(timeoutId);
        
        // Fallback to cache for poor connections
        const cachedResponse = await caches.match(request);
        if (cachedResponse) {
          console.log('📡 Serving cached API data due to poor connection');
          return cachedResponse;
        }
        
        // Return offline response
        return new Response(JSON.stringify({
          error: 'Network unavailable',
          message: 'Using WhatsApp-only mode. Send "price tomatoes Accra" to +233XXXXXXXX',
          offlineMode: true
        }), {
          headers: { 'Content-Type': 'application/json' },
          status: 503
        });
      }
    }
    
    // For non-critical API calls, try cache first
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
    
  } catch (error) {
    console.log('❌ API request failed:', error);
    
    // Return cached version if available
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Return WhatsApp fallback
    return new Response(JSON.stringify({
      error: 'Service unavailable',
      whatsappFallback: true,
      message: 'Switch to WhatsApp mode: Send "help" to our WhatsApp Business line',
      whatsappNumber: '+233XXXXXXXX'
    }), {
      headers: { 'Content-Type': 'application/json' },
      status: 503
    });
  }
}

// Page Request Handler
async function handlePageRequest(request) {
  try {
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, networkResponse.clone());
      return networkResponse;
    }
    
    throw new Error('Network response not ok');
    
  } catch (error) {
    console.log('📄 Serving cached page due to network error');
    
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Serve offline page
    return caches.match('/offline') || new Response('Offline - Use WhatsApp mode');
  }
}

// Asset Request Handler  
async function handleAssetRequest(request) {
  try {
    // Try cache first for assets
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
    
  } catch (error) {
    console.log('🎨 Asset failed to load:', request.url);
    return new Response('Asset unavailable', { status: 404 });
  }
}

// Background Sync for Offline Sales System & Price Alerts
self.addEventListener('sync', (event) => {
  console.log('🔄 Service Worker: Background sync triggered:', event.tag);
  
  if (event.tag === 'empawa-offline-sync') {
    event.waitUntil(syncOfflineOperations());
  } else if (event.tag === 'price-alert-sync') {
    event.waitUntil(syncPriceAlerts());
  }
});

// Sync Offline Sales Operations (Sales, Credit, Receipts)
async function syncOfflineOperations() {
  try {
    console.log('🚀 Service Worker: Starting offline sales sync...');
    
    // Signal the main app to trigger sync via SyncManager
    const clients = await self.clients.matchAll({ includeUncontrolled: true });
    
    if (clients.length === 0) {
      console.log('📱 Service Worker: No active clients - rescheduling sync');
      // Throw error to make browser reschedule when app is closed
      throw new Error('No active clients available for sync - will retry later');
    }
    
    // Send sync request to all active clients
    const syncPromises = clients.map(client => {
      return new Promise((resolve) => {
        // Send message to trigger sync
        client.postMessage({
          type: 'BACKGROUND_SYNC_REQUEST',
          source: 'service_worker',
          timestamp: Date.now()
        });
        
        console.log('📡 Service Worker: Sync request sent to client');
        resolve();
      });
    });
    
    await Promise.all(syncPromises);
    console.log('✅ Service Worker: Background sync requests completed');
    
  } catch (error) {
    console.error('❌ Service Worker: Background sync failed:', error);
    
    // Re-register sync for retry if possible
    try {
      await self.registration.sync.register('empawa-offline-sync');
      console.log('🔄 Service Worker: Re-registered sync for retry');
    } catch (regError) {
      console.error('Failed to re-register sync:', regError);
    }
    
    // Re-throw to schedule retry
    throw error;
  }
}

async function syncPriceAlerts() {
  try {
    // Sync pending price alerts when connection returns
    console.log('🔄 Syncing price alerts...');
    
    const alerts = await getStoredPriceAlerts();
    for (const alert of alerts) {
      await fetch('/api/price-alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(alert)
      });
    }
    
    await clearStoredPriceAlerts();
    console.log('✅ Price alerts synced');
    
  } catch (error) {
    console.log('❌ Price alert sync failed:', error);
  }
}

// Push Notifications for Price Alerts
self.addEventListener('push', (event) => {
  const options = {
    body: event.data ? event.data.text() : 'Price alert triggered!',
    icon: '/icons/icon-192x192.png',
    badge: '/icons/badge-72x72.png',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    },
    actions: [
      {
        action: 'explore',
        title: 'View Sellers',
        icon: '/icons/action-sellers.png'
      },
      {
        action: 'close',
        title: 'Dismiss',
        icon: '/icons/action-close.png'
      }
    ]
  };
  
  event.waitUntil(
    self.registration.showNotification('Empawa Price Alert', options)
  );
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  
  if (event.action === 'explore') {
    event.waitUntil(
      clients.openWindow('/seller-discovery')
    );
  }
});

// Utility functions for IndexedDB operations
async function getStoredPriceAlerts() {
  // In real implementation, get from IndexedDB
  return [];
}

async function clearStoredPriceAlerts() {
  // In real implementation, clear from IndexedDB
  return true;
}