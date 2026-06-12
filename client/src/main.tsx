import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// Temporarily disabled error suppression to debug service worker issues
// window.addEventListener('unhandledrejection', (event) => {
//   console.log('🔧 Caught and handled unhandled rejection');
//   event.preventDefault();
// });

// window.addEventListener('error', (event) => {
//   console.log('🔧 Caught and handled global error');
//   event.preventDefault();
// });

// Register Service Worker for Ghana offline capabilities
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((registration) => {
        console.log('🇬🇭 Empawa Service Worker registered for Ghana offline operations');
        
        // Set up background sync capability
        if ('sync' in window.ServiceWorkerRegistration.prototype) {
          console.log('✅ Background sync supported - Ghana vendors can work offline!');
          
          // Register background sync for offline operations
          return navigator.serviceWorker.ready.then(reg => {
            if (reg.sync) {
              return reg.sync.register('empawa-offline-sync').then(() => {
                console.log('🚀 Background sync registered for offline operations');
              });
            }
          });
        } else {
          console.log('⚠️ Background sync not supported - fallback to online event only');
        }
        
        // Listen for service worker updates
        registration.addEventListener('updatefound', () => {
          console.log('🔄 Service Worker update found');
        });
      })
      .catch((error) => {
        console.error('❌ Service Worker registration failed:', error);
      });
    
    // Handle messages from service worker
    navigator.serviceWorker.addEventListener('message', (event) => {
      if (event.data && event.data.type === 'BACKGROUND_SYNC_REQUEST') {
        console.log('📡 Background sync request received from service worker');
        
        // Dispatch custom event for SyncManager to handle
        window.dispatchEvent(new CustomEvent('background-sync-request', {
          detail: event.data
        }));
      }
    });
  });
}

createRoot(document.getElementById("root")!).render(<App />);
