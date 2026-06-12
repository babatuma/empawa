import { useEffect, useCallback, useState } from "react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

interface ShortcutMap {
  [key: string]: {
    action: () => void;
    description: string;
    context?: string;
  };
}

// Global keyboard shortcuts
export function useKeyboardShortcuts() {
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const shortcuts: ShortcutMap = {
    // Navigation
    'h': { action: () => navigate('/'), description: 'Go to Home', context: 'global' },
    'd': { action: () => navigate('/seller'), description: 'Go to Dashboard', context: 'seller' },
    's': { action: () => navigate('/seller/record-sale'), description: 'Record Sale', context: 'seller' },
    'r': { action: () => navigate('/seller/receivables'), description: 'View Receivables', context: 'seller' },
    'p': { action: () => navigate('/price-check-hub'), description: 'Price Check', context: 'buyer' },
    'm': { action: () => navigate('/money'), description: 'Money Hub', context: 'global' },
    
    // Actions
    'n': { action: () => navigate('/add-product'), description: 'New Product', context: 'seller' },
    'f': { action: () => document.getElementById('search-input')?.focus(), description: 'Focus Search', context: 'global' },
    'c': { action: () => navigator.clipboard && showClipboardToast(), description: 'Quick Copy', context: 'global' },
    
    // Quick Actions (with modifiers)
    'cmd+s': { action: () => triggerQuickSave(), description: 'Quick Save', context: 'forms' },
    'cmd+r': { action: () => window.location.reload(), description: 'Refresh Page', context: 'global' },
    'cmd+k': { action: () => showShortcutsHelp(), description: 'Show Shortcuts', context: 'global' },
    
    // Escape actions
    'Escape': { action: () => closeModalsOrGoBack(), description: 'Close/Go Back', context: 'global' }
  };

  const showClipboardToast = () => {
    toast({
      title: "📋 Clipboard Ready",
      description: "Use Ctrl+V to paste copied content",
    });
  };

  const triggerQuickSave = () => {
    const activeForm = document.querySelector('form');
    if (activeForm) {
      const submitButton = activeForm.querySelector('button[type="submit"]') as HTMLButtonElement;
      submitButton?.click();
    }
  };

  const showShortcutsHelp = () => {
    toast({
      title: "⌨️ Keyboard Shortcuts",
      description: "Press H for home, S for sales, R for receivables, N for new product",
    });
  };

  const closeModalsOrGoBack = () => {
    // Check for open modals first
    const openModal = document.querySelector('[role="dialog"]');
    if (openModal) {
      const closeButton = openModal.querySelector('[aria-label="Close"]') as HTMLButtonElement;
      closeButton?.click();
      return;
    }
    
    // Otherwise go back
    if (window.history.length > 1) {
      window.history.back();
    } else {
      navigate('/');
    }
  };

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    // Don't trigger shortcuts when user is typing in inputs
    if (
      event.target instanceof HTMLInputElement ||
      event.target instanceof HTMLTextAreaElement ||
      event.target instanceof HTMLSelectElement
    ) {
      // Only allow escape and cmd+shortcuts in inputs
      if (event.key !== 'Escape' && !event.metaKey && !event.ctrlKey) {
        return;
      }
    }

    const key = event.key.toLowerCase();
    const modifierKey = event.metaKey || event.ctrlKey ? 'cmd+' : '';
    const shortcutKey = modifierKey + key;

    const shortcut = shortcuts[shortcutKey] || shortcuts[key];
    
    if (shortcut) {
      event.preventDefault();
      shortcut.action();
    }
  }, [navigate, toast]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return { shortcuts };
}

// Keyboard shortcuts help modal
interface ShortcutsHelpProps {
  isOpen: boolean;
  onClose: () => void;
  context?: 'seller' | 'buyer' | 'global';
}

export function ShortcutsHelp({ isOpen, onClose, context = 'global' }: ShortcutsHelpProps) {
  const shortcuts = [
    { category: 'Navigation', items: [
      { key: 'H', description: 'Home' },
      { key: 'D', description: 'Dashboard' },
      { key: 'S', description: 'Record Sale' },
      { key: 'R', description: 'Receivables' },
      { key: 'P', description: 'Price Check' },
      { key: 'M', description: 'Money Hub' }
    ]},
    { category: 'Actions', items: [
      { key: 'N', description: 'New Product' },
      { key: 'F', description: 'Focus Search' },
      { key: '⌘ + K', description: 'Show Shortcuts' },
      { key: '⌘ + S', description: 'Quick Save' },
      { key: 'Esc', description: 'Close/Go Back' }
    ]},
    { category: 'Quick Tips', items: [
      { key: 'Tip', description: 'Shortcuts work on any page' },
      { key: 'Tip', description: 'Hold ⌘ for system shortcuts' },
      { key: 'Tip', description: 'Press Esc to close modals' }
    ]}
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">⌨️ Keyboard Shortcuts</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-xl"
            aria-label="Close"
          >
            ×
          </button>
        </div>
        
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {shortcuts.map((section) => (
            <div key={section.category}>
              <h3 className="font-semibold text-sm text-gray-600 dark:text-gray-400 mb-2">
                {section.category}
              </h3>
              <div className="space-y-1">
                {section.items.map((item, index) => (
                  <div key={index} className="flex justify-between items-center py-1">
                    <span className="text-sm">{item.description}</span>
                    <kbd className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 rounded border">
                      {item.key}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
            Press ⌘ + K anytime to show this help
          </p>
        </div>
      </div>
    </div>
  );
}

// Hook for managing shortcuts help
export function useShortcutsHelp() {
  const [isOpen, setIsOpen] = useState(false);
  
  const showHelp = () => setIsOpen(true);
  const hideHelp = () => setIsOpen(false);
  
  return { isOpen, showHelp, hideHelp };
}