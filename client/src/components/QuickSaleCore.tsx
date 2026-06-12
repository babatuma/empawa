import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { CheckCircle, DollarSign, CreditCard, Clock, Search, Package, Plus, Minus, ShoppingCart, X, User, Calendar, Receipt, Shield, Wifi, WifiOff, RotateCcw, AlertCircle, CloudOff, Building2, Users } from 'lucide-react';
import { SyncManager, SyncStats } from '@/lib/offline/sync-manager';
import { indexedDBEngine } from '@/lib/offline/indexeddb-engine';
import { useAuth } from '@/hooks/use-auth';

// Phase 1: Device utilities for multi-user coordination
const getDeviceId = (): string => {
  try {
    // Try to get existing device ID from localStorage
    let deviceId = localStorage.getItem('empawa-device-id');
    if (!deviceId) {
      // Generate new device ID if none exists
      deviceId = crypto.randomUUID();
      localStorage.setItem('empawa-device-id', deviceId);
    }
    return deviceId;
  } catch (error) {
    // Fallback for environments without localStorage or crypto
    return `device-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
};

const getDeviceName = (): string => {
  try {
    // Try to get existing device name from localStorage
    let deviceName = localStorage.getItem('empawa-device-name');
    if (!deviceName) {
      // Generate a Ghana market-appropriate default name
      const userAgent = navigator.userAgent;
      if (userAgent.includes('Mobile')) {
        if (userAgent.includes('Android')) deviceName = 'Android Mobile';
        else if (userAgent.includes('iPhone')) deviceName = 'iPhone';
        else deviceName = 'Mobile Device';
      } else if (userAgent.includes('Tablet') || userAgent.includes('iPad')) {
        deviceName = 'Tablet Device';
      } else {
        if (userAgent.includes('Mac')) deviceName = 'Mac Desktop';
        else if (userAgent.includes('Windows')) deviceName = 'Windows Desktop';
        else deviceName = 'Desktop Computer';
      }
      localStorage.setItem('empawa-device-name', deviceName);
    }
    return deviceName;
  } catch (error) {
    return 'Unknown Device';
  }
};

interface QuickProduct {
  name: string;
  icon: string;
  price: number;
  unit: string;
  unitStep: number;
  popular: boolean;
}

interface CartItem {
  product: QuickProduct;
  quantity: number;
  subtotal: number;
}

interface QuickSaleCoreProps {
  sellerId?: number;
  onSaleComplete?: (sale: any) => void;
}

// Sync status component for Ghana's offline capabilities
const SyncStatusBadge = ({ stats, onRetry }: { stats: SyncStats; onRetry: () => void }) => {
  const getStatusColor = () => {
    switch (stats.currentStatus) {
      case 'syncing': return 'bg-blue-500 hover:bg-blue-600';
      case 'success': return 'bg-green-500 hover:bg-green-600';
      case 'error': return 'bg-red-500 hover:bg-red-600';
      case 'offline': return 'bg-gray-500 hover:bg-gray-600';
      default: return 'bg-gray-400 hover:bg-gray-500';
    }
  };

  const getStatusIcon = () => {
    switch (stats.currentStatus) {
      case 'syncing': return <RotateCcw className="h-3 w-3 animate-spin" />;
      case 'success': return <CheckCircle className="h-3 w-3" />;
      case 'error': return <AlertCircle className="h-3 w-3" />;
      case 'offline': return <CloudOff className="h-3 w-3" />;
      default: return <Wifi className="h-3 w-3" />;
    }
  };

  const getStatusText = () => {
    if (stats.pendingOperations > 0) {
      return `${stats.pendingOperations} pending`;
    }
    switch (stats.currentStatus) {
      case 'syncing': return 'Syncing...';
      case 'success': return stats.connectionStatus === 'online' ? 'Online' : 'Synced';
      case 'error': return 'Sync failed';
      case 'offline': return 'Offline mode';
      default: return 'Ready';
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Badge 
        className={`${getStatusColor()} text-white cursor-pointer`}
        onClick={stats.currentStatus === 'error' ? onRetry : undefined}
        data-testid="sync-status-badge"
      >
        <div className="flex items-center gap-1">
          {getStatusIcon()}
          <span className="text-xs">{getStatusText()}</span>
        </div>
      </Badge>
      {stats.connectionStatus === 'offline' && (
        <Badge variant="outline" className="text-orange-600 border-orange-600" data-testid="connection-status">
          <WifiOff className="h-3 w-3 mr-1" />
          No network
        </Badge>
      )}
    </div>
  );
};

// Ghana-specific quick products
const GHANA_QUICK_PRODUCTS: QuickProduct[] = [
  { name: 'Rice', icon: '🍚', price: 8.50, unit: 'bowl', unitStep: 1, popular: true },
  { name: 'Gari', icon: '🌾', price: 4.20, unit: 'cup', unitStep: 1, popular: true },
  { name: 'Plantain', icon: '🍌', price: 2.50, unit: 'piece', unitStep: 1, popular: true },
  { name: 'Tomato', icon: '🍅', price: 12.00, unit: 'kg', unitStep: 0.5, popular: true },
  { name: 'Onion', icon: '🧅', price: 9.80, unit: 'kg', unitStep: 0.5, popular: true },
  { name: 'Pepper', icon: '🌶️', price: 15.30, unit: 'kg', unitStep: 0.1, popular: true },
  { name: 'Bread', icon: '🍞', price: 3.50, unit: 'loaf', unitStep: 1, popular: true },
  { name: 'Egg', icon: '🥚', price: 18.00, unit: 'crate', unitStep: 1, popular: true },
];

// LocalStorage utilities for cart persistence
const STORAGE_KEY = 'empawa-quick-sale-state';
const SAVED_SALES_KEY = 'empawa-saved-sales';

interface PersistedState {
  cart: CartItem[];
  customAmount: number;
  paymentType: 'cash' | 'mobile_money' | 'credit';
  customerData: {
    customerName: string;
    customerPhone: string;
  };
  timestamp: number;
}

interface SavedSale {
  id: string;
  cart: CartItem[];
  customAmount: number;
  paymentType: 'cash' | 'mobile_money' | 'credit';
  customerData: {
    customerName: string;
    customerPhone: string;
  };
  timestamp: number;
  total: number;
  label: string; // User-friendly label
}

const saveStateToStorage = (state: PersistedState) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn('Failed to save state to localStorage:', error);
  }
};

const loadStateFromStorage = (): PersistedState | null => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return null;
    
    const state = JSON.parse(saved);
    
    // Check if state is too old (older than 2 hours)
    const twoHoursAgo = Date.now() - (2 * 60 * 60 * 1000);
    if (state.timestamp < twoHoursAgo) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    
    return state;
  } catch (error) {
    console.warn('Failed to load state from localStorage:', error);
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
};

const clearStoredState = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.warn('Failed to clear stored state:', error);
  }
};

// Save for Later utilities for Phase 2B
const saveForLater = (sale: Omit<SavedSale, 'id' | 'timestamp'>): string => {
  try {
    const savedSales = loadSavedSales();
    const newSale: SavedSale = {
      ...sale,
      id: Date.now().toString(),
      timestamp: Date.now(),
    };
    
    savedSales.push(newSale);
    
    // Keep only last 10 saved sales to prevent storage overflow
    if (savedSales.length > 10) {
      savedSales.splice(0, savedSales.length - 10);
    }
    
    localStorage.setItem(SAVED_SALES_KEY, JSON.stringify(savedSales));
    return newSale.id;
  } catch (error) {
    console.warn('Failed to save sale for later:', error);
    return '';
  }
};

const loadSavedSales = (): SavedSale[] => {
  try {
    const saved = localStorage.getItem(SAVED_SALES_KEY);
    if (!saved) return [];
    
    const sales = JSON.parse(saved);
    
    // Remove sales older than 24 hours
    const oneDayAgo = Date.now() - (24 * 60 * 60 * 1000);
    return sales.filter((sale: SavedSale) => sale.timestamp > oneDayAgo);
  } catch (error) {
    console.warn('Failed to load saved sales:', error);
    return [];
  }
};

const deleteSavedSale = (id: string) => {
  try {
    const savedSales = loadSavedSales();
    const filtered = savedSales.filter(sale => sale.id !== id);
    localStorage.setItem(SAVED_SALES_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.warn('Failed to delete saved sale:', error);
  }
};

const restoreSavedSale = (id: string): SavedSale | null => {
  try {
    const savedSales = loadSavedSales();
    return savedSales.find(sale => sale.id === id) || null;
  } catch (error) {
    console.warn('Failed to restore saved sale:', error);
    return null;
  }
};

export function QuickSaleCore({ sellerId, onSaleComplete }: QuickSaleCoreProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth(); // Phase 1: Add organization context for multi-user coordination
  
  // Offline sync state management for Ghana's unreliable connectivity
  const [syncStats, setSyncStats] = useState<SyncStats>({
    totalOperations: 0,
    pendingOperations: 0,
    successfulSyncs: 0,
    failedSyncs: 0,
    lastSyncAt: null,
    currentStatus: 'idle',
    connectionStatus: navigator.onLine ? 'online' : 'offline'
  });
  const [syncManager, setSyncManager] = useState<SyncManager | null>(null);

  // Initialize offline sync system with service worker integration
  useEffect(() => {
    let manager: SyncManager | null = null;
    let unsubscribe: (() => void) | null = null;
    
    // Set up background sync listener for service worker
    const handleBackgroundSync = (event: CustomEvent) => {
      console.log('🚀 Background sync requested by service worker');
      if (manager) {
        manager.syncNow().catch(error => {
          console.error('Background sync failed:', error);
        });
      }
    };
    
    // Listen for background sync requests from service worker
    window.addEventListener('background-sync-request', handleBackgroundSync as EventListener);
    
    const initializeSync = async () => {
      manager = new SyncManager();
      
      // Subscribe to sync updates for UI feedback
      unsubscribe = manager.subscribe((stats) => {
        setSyncStats(stats);
      });
      
      // Initialize sync manager for background operations
      await manager.initialize();
      setSyncManager(manager);
    };
    
    initializeSync().catch(error => {
      console.error('Failed to initialize sync manager:', error);
    });
    
    return () => {
      if (unsubscribe) unsubscribe();
      if (manager) manager.stop();
      window.removeEventListener('background-sync-request', handleBackgroundSync as EventListener);
    };
  }, []);

  // Manual retry function for failed syncs
  const handleManualRetry = useCallback(async () => {
    if (syncManager) {
      try {
        await syncManager.syncNow();
        toast({
          title: "🔄 Sync retry initiated",
          description: "Attempting to sync pending operations...",
        });
      } catch (error) {
        toast({
          title: "❌ Retry failed",
          description: "Unable to retry sync. Check your connection.",
          variant: "destructive"
        });
      }
    }
  }, [syncManager, toast]);
  
  // Fetch credit terms on component mount
  useEffect(() => {
    const fetchCreditTerms = async () => {
      try {
        const response = await apiRequest('/api/credit/terms');
        const data = await response.json();
        setCreditTerms(data.terms || []);
      } catch (error) {
        console.error('Failed to fetch credit terms:', error);
        // Fallback to default terms
        setCreditTerms([
          { key: '7d', label: '7 Days', dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] },
          { key: '14d', label: '14 Days', dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] }
        ]);
      }
    };
    
    fetchCreditTerms();
  }, []);

  // Product-first state management with persistence
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customAmount, setCustomAmount] = useState<number>(0);
  const [paymentType, setPaymentType] = useState<'cash' | 'mobile_money' | 'credit'>('cash');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCart, setShowCart] = useState(false);
  const [showCustomAmount, setShowCustomAmount] = useState(false);
  const [showMoMoFlow, setShowMoMoFlow] = useState(false);
  const [showCreditFlow, setShowCreditFlow] = useState(false);
  const [customAmountInput, setCustomAmountInput] = useState<string>('');
  const [customProducts, setCustomProducts] = useState<QuickProduct[]>([]);
  const [customProduct, setCustomProduct] = useState({ name: '', price: 0, unit: 'piece' });
  const [showCustomProduct, setShowCustomProduct] = useState(false);
  
  // Customer data
  const [customerData, setCustomerData] = useState({
    customerName: '',
    customerPhone: '',
    smsCodeSent: false,
    smsVerificationCode: '',
    isCustomerVerified: false
  });
  
  // Load persisted state on mount
  useEffect(() => {
    const savedState = loadStateFromStorage();
    if (savedState) {
      setCart(savedState.cart);
      setCustomAmount(savedState.customAmount);
      setPaymentType(savedState.paymentType);
      setCustomerData(prev => ({
        ...prev,
        customerName: savedState.customerData.customerName,
        customerPhone: savedState.customerData.customerPhone
      }));
      toast({
        title: "🔄 Cart Restored",
        description: "Your previous cart has been restored",
      });
    }
  }, [toast]);
  
  // Save state to localStorage whenever critical state changes
  const saveCurrentState = useCallback(() => {
    const stateToSave: PersistedState = {
      cart,
      customAmount,
      paymentType,
      customerData: {
        customerName: customerData.customerName,
        customerPhone: customerData.customerPhone,
      },
      timestamp: Date.now()
    };
    saveStateToStorage(stateToSave);
  }, [cart, customAmount, paymentType, customerData.customerName, customerData.customerPhone]);
  
  // Auto-save state when key data changes
  useEffect(() => {
    if (cart.length > 0 || customAmount > 0 || customerData.customerName || customerData.customerPhone) {
      saveCurrentState();
    }
  }, [cart, customAmount, customerData.customerName, customerData.customerPhone, saveCurrentState]);
  
  // Credit terms and due date selection
  const [creditTerms, setCreditTerms] = useState<any[]>([]);
  const [selectedDueDate, setSelectedDueDate] = useState('7d');
  
  // Sophisticated Credit Verification Flow
  const [creditFlowStep, setCreditFlowStep] = useState<'phone' | 'verify_customer' | 'sms_verify' | 'due_date' | 'confirm_terms'>('phone');
  const [customerSmsVerification, setCustomerSmsVerification] = useState({
    codeSent: false,
    verificationCode: '',
    isVerified: false,
    isPending: false
  });
  
  // Customer lookup state
  const [customerLookup, setCustomerLookup] = useState({
    isLookingUp: false,
    foundCustomer: null as any,
    isNewCustomer: false,
    customerAccepted: false
  });

  // Cash receipt flow state
  const [cashReceiptFlow, setCashReceiptFlow] = useState({
    showPrompt: false,
    needsReceipt: false,
    showPhoneField: false
  });
  
  // Receipt display state
  const [showReceipt, setShowReceipt] = useState<any>(null);
  
  // Phase 2B: Save for Later functionality
  const [savedSales, setSavedSales] = useState<SavedSale[]>([]);
  const [showSavedSales, setShowSavedSales] = useState(false);

  // Enhanced customer lookup state for better UX
  const [lookupTimer, setLookupTimer] = useState<NodeJS.Timeout | null>(null);
  const [minDisplayTimer, setMinDisplayTimer] = useState<NodeJS.Timeout | null>(null);
  
  // ESC key handler for universal escape mechanism
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        // Priority-based escape: close the most specific/nested UI first
        if (showReceipt) {
          setShowReceipt(null);
        } else if (showCustomProduct) {
          setShowCustomProduct(false);
        } else if (showCustomAmount) {
          setShowCustomAmount(false);
        } else if (showCart) {
          setShowCart(false);
        } else if (showMoMoFlow) {
          setShowMoMoFlow(false);
        } else if (showCreditFlow) {
          setShowCreditFlow(false);
        } else if (paymentType === 'cash' && cashReceiptFlow.showPhoneField) {
          setCashReceiptFlow({ showPrompt: true, needsReceipt: false, showPhoneField: false });
        } else if (paymentType === 'cash' && cashReceiptFlow.showPrompt) {
          setCashReceiptFlow({ showPrompt: false, needsReceipt: false, showPhoneField: false });
        } else if (paymentType !== 'cash') {
          // Exit from credit or mobile money flows back to cash
          setPaymentType('cash');
        }
        
        // Visual feedback for ESC key usage
        toast({
          title: "⚡ Quick Exit",
          description: "ESC pressed - returned to main view",
          duration: 1500,
        });
      }
    };
    
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [showReceipt, showCustomProduct, showCustomAmount, showCart, showMoMoFlow, showCreditFlow, paymentType, cashReceiptFlow, toast]);

  // SMS Confirmation state for two-way verification
  const [smsConfirmation, setSmsConfirmation] = useState({
    isPending: false,
    confirmationCode: '',
    status: 'none', // 'none', 'sent', 'approved', 'declined'
    message: ''
  });

  // Reset customer acceptance when phone changes
  useEffect(() => {
    setCustomerLookup(prev => ({ 
      ...prev, 
      customerAccepted: false,
      ...(customerData.customerPhone.length < 10 ? { 
        foundCustomer: null, 
        isNewCustomer: false 
      } : {})
    }));
  }, [customerData.customerPhone]);

  // Real-time phone detection with debouncing for credit and MoMo
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (customerData.customerPhone.length >= 10 && (paymentType === 'credit' || paymentType === 'mobile_money')) {
        handleCustomerLookup(customerData.customerPhone);
      }
    }, 800); // 800ms debounce for real-time detection

    return () => clearTimeout(timeoutId);
  }, [customerData.customerPhone, paymentType]);

  // Calculations
  const cartSubtotal = cart.reduce((sum, item) => sum + item.subtotal, 0);
  const finalTotal = cartSubtotal + customAmount;
  const hasItems = cart.length > 0 || customAmount > 0;
  const topProducts = GHANA_QUICK_PRODUCTS.filter(p => p.popular).slice(0, 4);

  // Cart management functions
  const addToCart = (product: QuickProduct, quantity: number = 1) => {
    setCart(prev => {
      const existingIndex = prev.findIndex(item => item.product.name === product.name);
      
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex].quantity += quantity;
        updated[existingIndex].subtotal = updated[existingIndex].quantity * product.price;
        return updated;
      } else {
        return [...prev, { 
          product, 
          quantity, 
          subtotal: quantity * product.price 
        }];
      }
    });
  };

  const updateCartItem = (productName: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(productName);
      return;
    }
    
    setCart(prev => prev.map(item => 
      item.product.name === productName 
        ? { ...item, quantity: newQuantity, subtotal: newQuantity * item.product.price }
        : item
    ));
  };

  const removeFromCart = (productName: string) => {
    setCart(prev => prev.filter(item => item.product.name !== productName));
  };

  const clearCart = () => {
    setCart([]);
    setCustomAmount(0);
  };

  // SMS Verification for Credit Flow
  const handleSendCustomerSMSVerification = async (phone: string) => {
    setCustomerSmsVerification(prev => ({ ...prev, isPending: true }));
    
    try {
      const response = await apiRequest('/api/credit/send-verification', {
        method: 'POST',
        body: { phone, customerName: customerData.customerName }
      });
      
      if (response.ok) {
        setCustomerSmsVerification(prev => ({ ...prev, codeSent: true, isPending: false }));
        toast({
          title: "📱 Verification Code Sent",
          description: `SMS verification code sent to ${phone}`
        });
      } else {
        throw new Error('Failed to send verification');
      }
    } catch (error) {
      setCustomerSmsVerification(prev => ({ ...prev, isPending: false }));
      toast({
        title: "❌ SMS Failed",
        description: "Could not send verification code",
        variant: "destructive"
      });
    }
  };
  
  const handleVerifyCustomerSMS = async (code: string) => {
    setCustomerSmsVerification(prev => ({ ...prev, isPending: true }));
    
    try {
      const response = await apiRequest('/api/credit/verify-code', {
        method: 'POST',
        body: { phone: customerData.customerPhone, code }
      });
      
      if (response.ok) {
        setCustomerSmsVerification(prev => ({ ...prev, isVerified: true, isPending: false }));
        setCreditFlowStep('due_date');
        toast({
          title: "✅ Customer Verified",
          description: "Phone number confirmed by customer"
        });
      } else {
        throw new Error('Invalid verification code');
      }
    } catch (error) {
      setCustomerSmsVerification(prev => ({ ...prev, isPending: false }));
      toast({
        title: "❌ Invalid Code",
        description: "Please check the verification code",
        variant: "destructive"
      });
    }
  };

  // Customer lookup with credit intelligence
  const handleCustomerLookup = async (phone: string) => {
    if (!phone.trim() || phone.length < 10) {
      setCustomerLookup({ isLookingUp: false, foundCustomer: null, isNewCustomer: false, customerAccepted: false });
      return;
    }

    setCustomerLookup(prev => ({ ...prev, isLookingUp: true }));

    try {
      const response = await apiRequest(`/api/credit/recognize?phone=${encodeURIComponent(phone)}`);
      
      if (response.ok) {
        const customerProfile = await response.json();
        
        // Map backend response to frontend expected structure
        const mappedCustomer = {
          customerName: customerProfile.customer?.displayName || 'Customer',
          displayName: customerProfile.customer?.displayName || 'Customer',
          trustLevel: customerProfile.creditSummary?.riskLevel === 'low' ? 'high' : 
                     customerProfile.creditSummary?.riskLevel === 'medium' ? 'medium' : 'low',
          unifiedCredit: {
            maxCreditLimit: customerProfile.creditProfile?.maxCreditLimit || 0,
            currentBalance: customerProfile.creditProfile?.currentBalance || 0,
            availableCredit: customerProfile.creditProfile?.availableCredit || 0
          },
          paymentHistory: {
            onTimePaymentRate: customerProfile.creditProfile?.trustScore || 85
          },
          recommendations: {
            suggestedCreditLimit: customerProfile.creditProfile?.maxCreditLimit || 0
          },
          // Keep original data for debugging
          originalData: customerProfile
        };
        
        // AUTO-FILL customer name immediately for speed (Ghana market preference)
        setCustomerData(prev => ({
          ...prev,
          customerPhone: phone,
          customerName: mappedCustomer.displayName // Automatically fill customer name
        }));
        setCustomerLookup({ 
          isLookingUp: false, 
          foundCustomer: mappedCustomer, 
          isNewCustomer: false,
          customerAccepted: true // Auto-accept for speed
        });
        
        console.log('✅ Found customer with credit profile:', customerProfile);
      } else {
        // Customer not found (404)
        setCustomerLookup({ 
          isLookingUp: false, 
          foundCustomer: null, 
          isNewCustomer: true,
          customerAccepted: false 
        });
        console.log('❌ Customer not found');
        
        // Auto-trigger MoMo verification for new customers (NEW FEATURE - Like Lemfi)
        if (phone.length >= 10) {
          console.log('🔍 Auto-triggering MoMo verification for new customer:', phone);
          handleSmartMoMoVerification(phone);
        }
      }
    } catch (error: any) {
      console.error('❌ API Error:', error);
      console.log('Customer lookup failed:', error);
      
      // Check if this is a 404 (customer not found) vs actual error
      if (error?.message?.includes('404') || error?.status === 404) {
        // This is expected - customer not found, proceed as new customer
        setCustomerLookup({ 
          isLookingUp: false, 
          foundCustomer: null, 
          isNewCustomer: true,
          customerAccepted: false 
        });
        console.log('✅ Treating 404 as new customer');
        
        // Auto-trigger MoMo verification for new customers (NEW FEATURE - Like Lemfi)
        if (phone.length >= 10) {
          console.log('🔍 Auto-triggering MoMo verification for new customer:', phone);
          handleSmartMoMoVerification(phone);
        }
      } else {
        // Actual error - network issue, server error, etc.
        setCustomerLookup({ 
          isLookingUp: false, 
          foundCustomer: null, 
          isNewCustomer: false,
          customerAccepted: false 
        });
      }
    }
  };

  // Smart MoMo Account Verification (NEW FEATURE - Optional Enhancement)
  const [momoVerification, setMomoVerification] = useState({
    isVerifying: false,
    verified: false,
    provider: null as string | null,
    accountHolder: null as string | null,
    error: null as string | null
  });

  const handleSmartMoMoVerification = async (phoneNumber: string) => {
    if (!phoneNumber || phoneNumber.length < 10) {
      setMomoVerification(prev => ({ ...prev, verified: false, provider: null, accountHolder: null, error: null }));
      return;
    }

    setMomoVerification(prev => ({ ...prev, isVerifying: true, error: null }));

    try {
      // Use fetch with credentials to automatically send httpOnly cookies
      const response = await fetch('/api/mobile-money/verify-account', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include', // This sends httpOnly cookies automatically
        body: JSON.stringify({ phoneNumber })
      });

      if (response.ok) {
        const verification = await response.json();
        setMomoVerification({
          isVerifying: false,
          verified: verification.verification.accountExists,
          provider: verification.verification.provider,
          accountHolder: verification.verification.accountHolder,
          error: null
        });
        console.log('✅ Smart MoMo verification successful');
      } else {
        const errorData = await response.json();
        setMomoVerification({
          isVerifying: false,
          verified: false,
          provider: null,
          accountHolder: null,
          error: errorData.verification?.error || 'Account not found'
        });
        console.log('❌ MoMo account not found');
      }
    } catch (error) {
      console.error('❌ Smart MoMo verification failed:', error);
      setMomoVerification({
        isVerifying: false,
        verified: false,
        provider: null,
        accountHolder: null,
        error: 'Verification failed'
      });
    }
  };

  // Custom product handlers
  const handleCustomProduct = () => {
    setCustomProduct({ name: searchQuery, price: 0, unit: 'piece' });
    setShowCustomProduct(true);
  };

  const handleSaveCustomProduct = () => {
    if (customProduct.name.trim() && customProduct.price > 0) {
      const newProduct: QuickProduct = {
        name: customProduct.name.trim(),
        icon: '📦',
        price: customProduct.price,
        unit: customProduct.unit,
        unitStep: 1,
        popular: false
      };

      setCustomProducts(prev => [...prev, newProduct]);
      addToCart(newProduct);
      setShowCustomProduct(false);
      setCustomProduct({ name: '', price: 0, unit: 'piece' });
      setSearchQuery('');
    }
  };

  // Custom amount handler
  const handleCustomAmountSubmit = (amount: number) => {
    if (amount > 0) {
      setCustomAmount(amount);
      setShowCustomAmount(false);
      setCustomAmountInput('');
      toast({
        title: "✅ Custom Amount Added",
        description: `GH¢${amount.toFixed(2)} added to cart`,
      });
    }
  };

  // Payment method selection with MoMo auto-trigger
  const handlePaymentSelect = (selectedPaymentType: 'cash' | 'mobile_money' | 'credit') => {
    setPaymentType(selectedPaymentType);
    
    // Auto-trigger MoMo flow when no valid customer phone number
    if (selectedPaymentType === 'mobile_money') {
      if (!customerData.customerPhone || customerData.customerPhone.length < 10) {
        setShowMoMoFlow(true);
      } else {
        setShowMoMoFlow(false);
      }
    } else {
      setShowMoMoFlow(false);
    }
  };
  
  // Phase 2A: Explicit flow confirmation for better UX
  const handleConfirmPaymentFlow = () => {
    // Guard against empty submissions
    const hasItems = cart.length > 0 || customAmount > 0;
    if (!hasItems) {
      toast({
        title: "Nothing to collect",
        description: "Add items or amount first",
        variant: "destructive"
      });
      return;
    }

    // Prevent double submission
    if (recordSale.isPending) {
      return;
    }

    if (paymentType === 'cash') {
      // Simple cash payment - complete immediately without complex receipt flow
      recordSale.mutate({ customerName: 'Cash Customer', customerPhone: '' });
      return;
    } else if (paymentType === 'mobile_money') {
      // MoMo flow requires valid phone - show phone collection UI
      if (!customerData.customerPhone || customerData.customerPhone.length < 10) {
        // Trigger MoMo phone collection flow
        setShowMoMoFlow(true);
      } else {
        // Phone already available, check verification requirements
        
        // Block if customer lookup is still in progress (race condition fix)
        if (customerLookup.isLookingUp) {
          toast({
            title: "Recognizing customer",
            description: "Please wait while we verify customer details",
            variant: "default"
          });
          return;
        }
        
        // Block payment for unverified new customers
        if (customerLookup.isNewCustomer && !momoVerification.verified) {
          toast({
            title: "Verification Required",
            description: "Please verify MoMo account for new customers before proceeding",
            variant: "destructive"
          });
          setShowMoMoFlow(true); // Guide user back to verification flow
          return;
        }
        
        // Process payment - customer is verified or not new
        recordSale.mutate({ customerName: 'MoMo Customer', customerPhone: customerData.customerPhone });
      }
    } else if (paymentType === 'credit') {
      // Credit flow requires customer verification and due date
      setCreditFlowStep('phone');
      setShowCreditFlow(true);
    }
  };

  // Phase 2B: Save for Later handlers
  const handleSaveForLater = () => {
    const hasItems = cart.length > 0 || customAmount > 0;
    if (!hasItems) { 
      toast({ 
        title: "Nothing to save", 
        description: "Add items or amount first", 
        variant: "destructive" 
      }); 
      return; 
    }
    const label = (customerData.customerName?.trim()) || (cart[0]?.product.name ? `${cart[0].product.name}${cart.length>1?` +${cart.length-1}`:''}` : 'Custom');
    const id = saveForLater({
      cart,
      customAmount,
      paymentType,
      customerData: { customerName: customerData.customerName, customerPhone: customerData.customerPhone },
      total: finalTotal,
      label,
    });
    if (id) { 
      setSavedSales(loadSavedSales()); 
      toast({ 
        title: "💾 Saved", 
        description: `Saved as "${label}"` 
      }); 
    }
  };

  const handleRestoreSale = (id: string) => {
    const sale = restoreSavedSale(id);
    if (!sale) return;
    setCart(sale.cart);
    setCustomAmount(sale.customAmount);
    setPaymentType(sale.paymentType);
    setCustomerData(prev => ({ 
      ...prev, 
      customerName: sale.customerData.customerName, 
      customerPhone: sale.customerData.customerPhone 
    }));
    deleteSavedSale(id);
    setSavedSales(loadSavedSales());
    setShowSavedSales(false);
    toast({ 
      title: "↩️ Restored", 
      description: sale.label 
    });
  };

  const handleDeleteSavedSale = (id: string) => {
    deleteSavedSale(id);
    setSavedSales(loadSavedSales());
    toast({ 
      title: "🗑️ Deleted" 
    });
  };

  // Enhanced customer lookup with minimum display duration
  const handleCustomerLookupWithMinDisplay = async (phone: string) => {
    // Start loading state immediately
    setCustomerLookup(prev => ({ ...prev, isLookingUp: true }));
    
    // Perform actual lookup
    const startTime = Date.now();
    await handleCustomerLookup(phone);
    const lookupDuration = Date.now() - startTime;
    
    // Ensure minimum display of 400ms to prevent flicker
    const minDisplayTime = 400;
    if (lookupDuration < minDisplayTime) {
      setTimeout(() => {
        setCustomerLookup(prev => ({ ...prev, isLookingUp: false }));
      }, minDisplayTime - lookupDuration);
    } else {
      setCustomerLookup(prev => ({ ...prev, isLookingUp: false }));
    }
  };

  // Cash receipt flow handlers
  const handleReceiptChoice = (needsReceipt: boolean) => {
    if (needsReceipt) {
      setCashReceiptFlow({ showPrompt: false, needsReceipt: true, showPhoneField: true });
    } else {
      // No receipt needed - record sale immediately
      setCashReceiptFlow({ showPrompt: false, needsReceipt: false, showPhoneField: false });
      recordSale.mutate({ customerName: 'Cash Customer', customerPhone: '' });
    }
  };

  const handleCashSaleWithPhone = () => {
    // Record sale with customer phone for receipt
    setCashReceiptFlow({ showPrompt: false, needsReceipt: false, showPhoneField: false });
    recordSale.mutate({ 
      customerName: customerData.customerName || 'Cash Customer', 
      customerPhone: customerData.customerPhone 
    });
  };

  // Offline-first sale mutation for Ghana's unreliable connectivity
  const recordSale = useMutation({
    mutationFn: async (saleCustomerData: { customerName: string; customerPhone: string }) => {
      
      // Route to different endpoints based on payment type
      if (paymentType === 'credit') {
        // Credit sales: Use the credit-enabled endpoint with validation
        const creditPayload = {
          productName: cart.length > 0 ? cart[0].product.name : 'Mixed Items',
          amount: finalTotal,
          paymentType: 'credit',
          customerName: saleCustomerData.customerName || 'Customer',
          customerPhone: saleCustomerData.customerPhone,
          description: `Credit sale: ${cart.length} items${customAmount > 0 ? ' + custom amount' : ''}`,
          dueDate: creditTerms.find(t => t.key === selectedDueDate)?.dueDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          dueDateTerm: selectedDueDate
        };
        
        return await apiRequest('/api/sales', {
          method: 'POST',
          body: creditPayload
        });
      } else {
        // Cash/MoMo sales: Use the simple cart endpoint
        const cartPayload = {
          items: cart.map(item => ({
            productName: item.product.name,
            quantity: item.quantity,
            unitPrice: item.product.price,
            subtotal: item.subtotal
          })),
          customAmount,
          totalAmount: finalTotal,
          paymentType,
          ...saleCustomerData,
          sellerId: sellerId || user?.id || 999999, // Phase 1: Use authenticated user ID
          // Phase 1: Add organization context for multi-user coordination
          ...(user?.organizationId && {
            organizationId: user.organizationId,
            organizationRole: user.organizationRole,
            deviceId: getDeviceId(), // Track which device made the sale
            deviceName: getDeviceName() // Human-readable device identifier
          }),
          timestamp: new Date().toISOString()
        };
        
        return await apiRequest('/api/pos/sales-cart', {
          method: 'POST',
          body: cartPayload
        });
      }
    },
    onSuccess: (result) => {
      // Create receipt data
      const receiptData = {
        id: (result as any)?.id || (result as any)?.data?.id || Date.now().toString(),
        customerName: customerData.customerName || 'Cash Customer',
        customerPhone: customerData.customerPhone,
        paymentMethod: paymentType,
        subtotal: finalTotal,
        items: cart.map(item => ({
          name: item.product.name,
          quantity: item.quantity,
          selectedPrice: item.product.price,
          totalPrice: item.subtotal
        })),
        customAmount: customAmount,
        timestamp: new Date().toISOString()
      };
      
      // Show receipt
      setShowReceipt(receiptData);
      
      // Different success messages based on payment type
      if (paymentType === 'cash') {
        toast({
          title: "💵 Cash Sale Complete!",
          description: `GH¢${finalTotal.toFixed(2)} received in cash`,
        });
      } else if (paymentType === 'mobile_money') {
        toast({
          title: "📱 MoMo Request Sent!",
          description: `GH¢${finalTotal.toFixed(2)} payment request sent to ${customerData.customerPhone}`,
        });
      } else if (paymentType === 'credit') {
        const customerName = customerLookup.foundCustomer?.displayName || customerData.customerName || 'Customer';
        toast({
          title: "📋 Credit Sale Approved!",
          description: `GH¢${finalTotal.toFixed(2)} credit extended to ${customerName}. Due: 7 days`,
        });
      }
      
      // Reset for next sale
      setCart([]);
      setCustomAmount(0);
      setPaymentType('cash');
      setShowCart(false);
      setShowCustomAmount(false);
      setSearchQuery('');
      setCustomerData({ customerName: '', customerPhone: '', smsCodeSent: false, smsVerificationCode: '', isCustomerVerified: false });
      setCustomerLookup({ isLookingUp: false, foundCustomer: null, isNewCustomer: false, customerAccepted: false });
      
      // Clear persisted state after successful sale
      clearStoredState();
      setCashReceiptFlow({ showPrompt: false, needsReceipt: false, showPhoneField: false });
      
      // Clean up timers
      if (lookupTimer) clearTimeout(lookupTimer);
      if (minDisplayTimer) clearTimeout(minDisplayTimer);
      
      onSaleComplete?.(result);
    },
    onError: (error: any) => {
      // Different error messages based on payment type
      if (paymentType === 'credit' && error.message?.includes('credit limit')) {
        toast({
          title: "❌ Credit Limit Exceeded",
          description: error.message || "Customer has insufficient credit available",
          variant: "destructive"
        });
      } else if (paymentType === 'mobile_money') {
        toast({
          title: "📱 MoMo Failed",
          description: error.message || "Could not send payment request",
          variant: "destructive"
        });
      } else {
        toast({
          title: "💸 Sale Failed",
          description: error.message || "Please try again",
          variant: "destructive"
        });
      }
    }
  });

  // Filter products for search
  const allProducts = [...GHANA_QUICK_PRODUCTS, ...customProducts];
  const filteredProducts = allProducts.filter(product =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white pb-32">
      {/* Premium Header with Offline Sync Status */}
      <div className="bg-gradient-to-r from-emerald-500 via-emerald-600 to-amber-500 py-6 px-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <h1 className="text-xl font-bold text-center">Quick Catalog</h1>
            <p className="text-sm opacity-90 text-center">Lightning-fast sales for Ghana</p>
            
            {/* Phase 1: Organization context for multi-user coordination */}
            {user?.organizationId && (
              <div className="flex items-center justify-center gap-2 mt-2 text-xs opacity-90" data-testid="organization-context">
                <Building2 className="h-3 w-3" />
                <span>{user.organizationName || 'Organization'}</span>
                {user.organizationRole && (
                  <>
                    <span>•</span>
                    <span className="capitalize">{user.organizationRole.replace('_', ' ')}</span>
                  </>
                )}
                <span>•</span>
                <Users className="h-3 w-3 ml-1" />
                <span>{getDeviceName()}</span>
              </div>
            )}
          </div>
          <div className="absolute top-4 right-4">
            <SyncStatusBadge stats={syncStats} onRetry={handleManualRetry} />
          </div>
        </div>
      </div>

      {/* Quick Catalog Content */}
      <div className="p-6 space-y-6">
        
        {/* Top 4 Frequent Items */}
        <div className="grid grid-cols-2 gap-4">
          {topProducts.map((product, index) => (
            <button
              key={product.name}
              onClick={() => addToCart(product)}
              className="bg-gradient-to-br from-emerald-500/10 to-amber-500/10 border border-emerald-400/30 rounded-2xl p-4 hover:from-emerald-500/20 hover:to-amber-500/20 transition-all duration-200 hover:scale-105 shadow-lg backdrop-blur-sm"
              data-testid={`quick-product-${index}`}
            >
              <div className="text-center">
                <div className="text-3xl mb-2">{product.icon}</div>
                <div className="font-semibold text-white">{product.name}</div>
                <div className="text-emerald-400 font-bold">GH¢{product.price.toFixed(2)}</div>
                <div className="text-xs text-white/70">per {product.unit}</div>
              </div>
            </button>
          ))}
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 h-5 w-5" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products..."
            className="pl-12 bg-slate-800/50 border-slate-600 text-white placeholder-slate-400 rounded-xl h-12 backdrop-blur-sm"
            data-testid="search-products"
          />
        </div>

        {/* Search Results */}
        {searchQuery && (
          <div className="space-y-2">
            {filteredProducts.map((product, index) => (
              <button
                key={`${product.name}-${index}`}
                onClick={() => addToCart(product)}
                className="w-full bg-slate-800/50 hover:bg-slate-700/50 border border-slate-600 rounded-xl p-4 flex items-center space-x-4 transition-colors backdrop-blur-sm"
                data-testid={`search-product-${index}`}
              >
                <span className="text-2xl">{product.icon}</span>
                <div className="flex-1 text-left">
                  <div className="font-medium text-white">{product.name}</div>
                  <div className="text-sm text-emerald-400">GH¢{product.price.toFixed(2)} per {product.unit}</div>
                </div>
                {customProducts.includes(product) && (
                  <Badge variant="secondary" className="bg-blue-500/20 text-blue-300 border-blue-400/30">📦 Custom</Badge>
                )}
              </button>
            ))}
            
            {/* Add Custom Product */}
            {searchQuery && filteredProducts.length === 0 && (
              <button
                onClick={handleCustomProduct}
                className="w-full bg-blue-600/20 hover:bg-blue-600/30 border border-blue-400/50 border-dashed rounded-xl p-4 flex items-center space-x-4 transition-colors"
                data-testid="add-custom-product"
              >
                <Package className="h-6 w-6 text-blue-400" />
                <div className="text-left text-blue-300">
                  Add "{searchQuery}" as custom product
                </div>
              </button>
            )}
          </div>
        )}

        {/* Custom Amount Tile */}
        <button
          onClick={() => setShowCustomAmount(true)}
          className="w-full bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-400/40 rounded-2xl p-6 hover:from-amber-500/30 hover:to-orange-500/30 transition-all duration-200 hover:scale-105 shadow-lg backdrop-blur-sm"
          data-testid="custom-amount-tile"
        >
          <div className="flex items-center justify-center space-x-3">
            <DollarSign className="h-8 w-8 text-amber-400" />
            <div>
              <div className="font-bold text-xl text-white">GH¢ Custom Amount</div>
              <div className="text-sm text-amber-300/80">Services, negotiations, etc.</div>
            </div>
          </div>
        </button>
      </div>

      {/* Sticky Bottom Cart Summary */}

      {/* Sticky Bottom Cart Summary - FIXED */}
      {hasItems && (
        <div className="fixed bottom-20 left-0 right-0 bg-gradient-to-r from-emerald-600 to-amber-600 shadow-2xl backdrop-blur-sm border-t border-emerald-400/30">
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <button onClick={() => setShowCart(!showCart)} className="flex items-center text-white hover:bg-white/10 rounded-lg p-2 -m-2 transition-colors" data-testid="toggle-cart">
                <div className="relative inline-block">
                  <ShoppingCart className="h-6 w-6" />
                  {cart.length > 0 && (
                    <span className="pointer-events-none absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-red-600 text-white text-[10px] leading-none flex items-center justify-center ring-2 ring-slate-900/90">
                      {cart.length > 99 ? '99+' : cart.length}
                    </span>
                  )}
                </div>
              </button>
              <div className="text-right">
                <div className="text-2xl font-bold text-white font-mono whitespace-nowrap">GH¢{finalTotal.toFixed(2)}</div>
                <div className="text-xs text-white/60 whitespace-nowrap">Total</div>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex bg-white/10 rounded-xl p-1">
                <button onClick={() => setPaymentType('cash')} className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${paymentType === 'cash' ? 'bg-emerald-600 text-white shadow-lg' : 'text-white/80 hover:bg-white/5'}`}>Cash</button>
                <button onClick={() => setPaymentType('mobile_money')} className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${paymentType === 'mobile_money' ? 'bg-emerald-600 text-white shadow-lg' : 'text-white/80 hover:bg-white/5'}`}>MoMo</button>
                <button onClick={() => setPaymentType('credit')} className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${paymentType === 'credit' ? 'bg-emerald-600 text-white shadow-lg' : 'text-white/80 hover:bg-white/5'}`}>Credit</button>
              </div>
              <div className="flex gap-2">
                <Button 
                  onClick={handleConfirmPaymentFlow} 
                  disabled={
                    recordSale.isPending || 
                    (paymentType === 'mobile_money' && customerData.customerPhone.length >= 10 && 
                     customerLookup.isLookingUp)
                  } 
                  className="flex-1 bg-white text-emerald-700 hover:bg-white/90"
                >
                  {paymentType === 'mobile_money' ? 'Send Payment Request' : 'Collect'}
                </Button>
                <Button onClick={() => setShowCustomAmount(true)} variant="secondary" className="bg-emerald-700/30 text-white hover:bg-emerald-700/40">+ Amount</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Expanded Cart Items - Premium Item Management */}
      {showCart && hasItems && (
        <div className="fixed bottom-[280px] left-0 right-0 bg-slate-900/95 backdrop-blur-sm border-t border-white/10 max-h-80 overflow-y-auto z-40">
          <div className="p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-white font-medium text-lg">Cart Items ({cart.length})</span>
              <button onClick={() => setShowCart(false)} className="text-white/60 hover:text-white" data-testid="close-cart">
                <X className="h-5 w-5" />
              </button>
            </div>
            
            {/* Cart Items List */}
            <div className="space-y-3">
              {cart.map((item, index) => (
                <div key={index} className="flex items-center justify-between bg-white/10 rounded-lg p-3">
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{item.product.icon}</span>
                    <div>
                      <div className="text-white font-medium">{item.product.name}</div>
                      <div className="text-xs text-white/60">GH¢{item.product.price.toFixed(2)} per {item.product.unit}</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => updateCartItem(item.product.name, Math.max(0, item.quantity - item.product.unitStep))}
                        className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white"
                        data-testid={`decrease-${item.product.name}`}
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="text-white font-mono min-w-[3rem] text-center font-bold">{item.quantity}{item.product.unit === 'kg' ? 'kg' : ''}</span>
                      <button
                        onClick={() => updateCartItem(item.product.name, item.quantity + item.product.unitStep)}
                        className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white"
                        data-testid={`increase-${item.product.name}`}
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="text-right min-w-[4rem]">
                      <div className="text-white font-bold font-mono">GH¢{item.subtotal.toFixed(2)}</div>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.product.name)}
                      className="w-8 h-8 rounded-full bg-red-500/20 hover:bg-red-500/40 flex items-center justify-center text-red-400 hover:text-red-300"
                      data-testid={`remove-${item.product.name}`}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
              
              {/* Custom Amount Display */}
              {customAmount > 0 && (
                <div className="flex items-center justify-between bg-amber-500/20 rounded-lg p-3 border border-amber-400/30">
                  <div className="flex items-center space-x-3">
                    <DollarSign className="h-6 w-6 text-amber-400" />
                    <div>
                      <div className="text-white font-medium">Custom Amount</div>
                      <div className="text-xs text-amber-300">Services, negotiations, etc.</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="text-amber-400 font-bold font-mono text-lg">GH¢{customAmount.toFixed(2)}</div>
                    <button
                      onClick={() => setCustomAmount(0)}
                      className="w-8 h-8 rounded-full bg-red-500/20 hover:bg-red-500/40 flex items-center justify-center text-red-400 hover:text-red-300"
                      data-testid="remove-custom-amount"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Custom Product Modal */}
      {showCustomProduct && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-6 z-50">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-white">Add Custom Product</h3>
            <div className="space-y-4">
              <Input
                value={customProduct.name}
                onChange={(e) => setCustomProduct(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Product name"
                className="bg-slate-50 dark:bg-slate-800"
              />
              <Input
                type="number"
                value={customProduct.price}
                onChange={(e) => setCustomProduct(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
                placeholder="Price (¢)"
                className="bg-slate-50 dark:bg-slate-800"
              />
              <Input
                value={customProduct.unit}
                onChange={(e) => setCustomProduct(prev => ({ ...prev, unit: e.target.value }))}
                placeholder="Unit (piece, kg, etc.)"
                className="bg-slate-50 dark:bg-slate-800"
              />
              <div className="flex space-x-3">
                <Button 
                  onClick={handleSaveCustomProduct}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                >
                  Add to Cart
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setShowCustomProduct(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Custom Amount Modal */}
      {showCustomAmount && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-6 z-[60]">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-white">Custom Amount</h3>
            <div className="space-y-4">
              <Input
                type="number"
                placeholder="Enter amount (¢)"
                value={customAmountInput}
                className="bg-slate-50 dark:bg-slate-800 text-2xl py-4"
                onChange={(e) => setCustomAmountInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const amount = parseFloat(customAmountInput) || 0;
                    handleCustomAmountSubmit(amount);
                  }
                }}
                autoFocus
              />
              <div className="flex space-x-3">
                <Button 
                  onClick={() => {
                    const amount = parseFloat(customAmountInput) || 0;
                    handleCustomAmountSubmit(amount);
                  }}
                  disabled={!customAmountInput || parseFloat(customAmountInput) <= 0}
                  className="flex-1 bg-amber-600 hover:bg-amber-700 disabled:opacity-50"
                >
                  Set Custom Amount
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setShowCustomAmount(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MoMo Phone Collection Flow */}
      {showMoMoFlow && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-6 z-[60]">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-white">📱 MoMo Payment</h3>
            <div className="space-y-4">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Customer phone number is required for Mobile Money payment
              </p>
              
              {/* Phone Input with Intelligence */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Customer Phone Number
                </label>
                <div className="relative">
                  <Input
                  type="tel"
                  placeholder="e.g., 0244123456"
                  value={customerData.customerPhone}
                  onChange={(e) => {
                    const phone = e.target.value;
                    setCustomerData(prev => ({ ...prev, customerPhone: phone }));
                    
                    // Reset verification state when phone changes
                    if (phone.length < 10) {
                      setMomoVerification(prev => ({ ...prev, verified: false, provider: null, accountHolder: null, error: null }));
                    }
                    // Note: Auto-verification happens via customer lookup for new customers
                  }}
                  className="bg-white dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600 focus:border-blue-500 dark:focus:border-blue-400 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                  autoFocus
                  data-testid="momo-phone-input"
                  />
                  {customerLookup.isLookingUp && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-500 border-t-transparent"></div>
                    </div>
                  )}
                </div>
              </div>

              {/* Customer Recognition for MoMo */}
              {customerLookup.foundCustomer && !customerLookup.customerAccepted && (
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span className="text-sm font-medium text-blue-700 dark:text-blue-300">Recognized Customer</span>
                  </div>
                  <div className="text-sm text-blue-600 dark:text-blue-400 mb-1">
                    {customerLookup.foundCustomer.displayName}
                  </div>
                  <div className="text-xs text-blue-500 dark:text-blue-400 mb-3">
                    Payment history: {customerLookup.foundCustomer.paymentHistory?.onTimePaymentRate || 85}% on-time
                  </div>
                  <div className="flex space-x-2">
                    <Button 
                      onClick={() => {
                        setCustomerData(prev => ({ ...prev, customerName: customerLookup.foundCustomer.displayName }));
                        setCustomerLookup(prev => ({ ...prev, customerAccepted: true }));
                      }}
                      size="sm"
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                      data-testid="confirm-momo-customer"
                    >
                      ✅ Correct Customer
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        setCustomerData(prev => ({ ...prev, customerPhone: '', customerName: '' }));
                        setCustomerLookup(prev => ({ ...prev, foundCustomer: null, customerAccepted: false, isNewCustomer: false }));
                      }}
                      size="sm"
                      className="flex-1"
                      data-testid="reject-momo-customer"
                    >
                      ❌ Different Number
                    </Button>
                  </div>
                </div>
              )}

              {/* Confirmed Customer for MoMo */}
              {customerLookup.foundCustomer && customerLookup.customerAccepted && (
                <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-700 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                    <span className="text-sm font-medium text-emerald-700 dark:text-emerald-300">Confirmed Customer</span>
                  </div>
                  <div className="text-sm text-emerald-600 dark:text-emerald-400">
                    {customerLookup.foundCustomer.displayName} - {customerData.customerPhone}
                  </div>
                </div>
              )}

              {/* Smart MoMo Account Verification Display (NEW FEATURE - Like Lemfi) */}
              {momoVerification.isVerifying && (
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-xl p-4">
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-3 w-3 border-2 border-blue-500 border-t-transparent"></div>
                    <span className="text-sm text-blue-700 dark:text-blue-300">Verifying MoMo account...</span>
                  </div>
                </div>
              )}

              {momoVerification.verified && (
                <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-700 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                    <span className="text-sm font-medium text-emerald-700 dark:text-emerald-300">✅ {momoVerification.provider} MoMo Account Verified</span>
                  </div>
                  {momoVerification.accountHolder && (
                    <div className="text-sm text-emerald-600 dark:text-emerald-400">
                      Account Holder: {momoVerification.accountHolder}
                    </div>
                  )}
                  <div className="text-xs text-emerald-500 dark:text-emerald-400 mt-1">
                    Ready to receive payments
                  </div>
                </div>
              )}


              <div className="flex space-x-3">
                {/* Show payment button when phone number is valid */}
                {customerData.customerPhone.length >= 10 && (
                  <Button 
                    onClick={() => {
                      if (customerData.customerPhone.length >= 10) {
                        // Defense in depth: Double-check verification requirements
                        if (customerLookup.isLookingUp) {
                          toast({
                            title: "Recognizing customer",
                            description: "Please wait while we verify customer details",
                            variant: "default"
                          });
                          return;
                        }
                        
                        
                        setShowMoMoFlow(false);
                        recordSale.mutate({ 
                          customerName: customerData.customerName || 'MoMo Customer', 
                          customerPhone: customerData.customerPhone 
                        });
                      } else {
                        toast({
                          title: "Invalid Phone",
                          description: "Please enter a valid 10-digit phone number",
                          variant: "destructive"
                        });
                      }
                    }}
                    disabled={customerData.customerPhone.length < 10}
                    className="flex-1 bg-amber-600 hover:bg-amber-700"
                    data-testid="process-momo-payment"
                  >
                    Send Payment Request
                  </Button>
                )}
                
                
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setShowMoMoFlow(false);
                    // Reset customer lookup state when canceling
                    setCustomerLookup(prev => ({ ...prev, customerAccepted: false }));
                  }}
                  className="flex-1 border-2 border-gray-400 dark:border-gray-500 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 font-medium"
                  data-testid="cancel-momo-flow"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Credit Flow - Simple & Fast */}
      {showCreditFlow && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-6 z-[60]">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">📝 Credit Sale</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
              Customer phone number and payment terms
            </p>
            <div className="space-y-4">
              {/* Customer Phone */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Customer Phone Number
                </label>
                <Input
                  type="tel"
                  placeholder="e.g., 0244123456"
                  value={customerData.customerPhone}
                  onChange={(e) => {
                    const phone = e.target.value;
                    setCustomerData(prev => ({ ...prev, customerPhone: phone }));
                    
                    // Auto-trigger customer lookup for speed when phone number is complete
                    if (phone.length >= 10) {
                      handleCustomerLookup(phone);
                    }
                  }}
                  className="bg-white dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600 focus:border-blue-500 dark:focus:border-blue-400 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                  autoFocus
                  data-testid="credit-phone-input"
                />
              </div>

              {/* Customer Name */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Customer Name
                </label>
                <Input
                  type="text"
                  placeholder="Enter customer's full name"
                  value={customerData.customerName}
                  onChange={(e) => setCustomerData(prev => ({ ...prev, customerName: e.target.value }))}
                  className="bg-white dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600 focus:border-blue-500 dark:focus:border-blue-400 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                  data-testid="credit-name-input"
                />
              </div>

              {/* Credit Terms - Smart Default */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Payment Due In:</label>
                <select 
                  value={selectedDueDate}
                  onChange={(e) => setSelectedDueDate(e.target.value)}
                  className="w-full p-3 border-2 border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:border-blue-500 dark:focus:border-blue-400 focus:outline-none"
                >
                  <option value="7d">7 Days (Most common)</option>
                  <option value="14d">14 Days</option>
                  <option value="30d">30 Days</option>
                </select>
              </div>

              <div className="flex space-x-3">
                <Button 
                  onClick={() => {
                    if (customerData.customerPhone.length >= 10 && customerData.customerName.trim()) {
                      setShowCreditFlow(false);
                      recordSale.mutate({ 
                        customerName: customerData.customerName, 
                        customerPhone: customerData.customerPhone 
                      });
                    } else {
                      toast({
                        title: "Missing Information",
                        description: "Please enter both customer phone and name",
                        variant: "destructive"
                      });
                    }
                  }}
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                  data-testid="complete-credit-sale"
                >
                  Complete Credit Sale
                </Button>
                
                <Button 
                  variant="outline" 
                  onClick={() => setShowCreditFlow(false)}
                  className="flex-1 border-2 border-gray-400 dark:border-gray-500 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 font-medium"
                  data-testid="cancel-credit-flow"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}


      {/* Cash Receipt Choice Prompt */}
      {cashReceiptFlow.showPrompt && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-6 z-[60]">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-white">💰 Cash Payment</h3>
            <div className="space-y-4">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Would you like to send a receipt to the customer?
              </p>
              <div className="flex space-x-3">
                <Button 
                  onClick={() => handleReceiptChoice(true)}
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                  data-testid="cash-receipt-yes"
                >
                  📱 Send Receipt
                </Button>
                <Button 
                  onClick={() => handleReceiptChoice(false)}
                  variant="outline"
                  className="flex-1"
                  data-testid="cash-receipt-no"
                >
                  No Receipt
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cash Phone Input for Receipt */}
      {cashReceiptFlow.showPhoneField && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-6 z-[60]">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-white">📱 Receipt Details</h3>
            <div className="space-y-4">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Enter customer phone to send SMS receipt
              </p>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Customer Phone Number
                </label>
                <Input
                  type="tel"
                  placeholder="e.g., 0244123456"
                  value={customerData.customerPhone}
                  onChange={(e) => setCustomerData(prev => ({ ...prev, customerPhone: e.target.value }))}
                  className="bg-white dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600 focus:border-blue-500 dark:focus:border-blue-400 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                  autoFocus
                  data-testid="cash-receipt-phone"
                />
              </div>
              <div className="flex space-x-3">
                <Button 
                  onClick={handleCashSaleWithPhone}
                  disabled={customerData.customerPhone.length < 10}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                  data-testid="process-cash-with-receipt"
                >
                  Complete Sale
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setCashReceiptFlow({ showPrompt: true, needsReceipt: false, showPhoneField: false })}
                  className="flex-1"
                  data-testid="cash-receipt-back"
                >
                  Back
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Receipt Display Dialog - Mobile Optimized */}
      <Dialog open={!!showReceipt} onOpenChange={() => setShowReceipt(null)}>
        <DialogContent className="w-screen h-[100dvh] max-w-none rounded-none sm:max-w-md sm:h-auto sm:rounded-xl overflow-hidden flex flex-col">
          {/* Header - Fixed */}
          <DialogHeader className="text-center space-y-2 sm:space-y-4 p-4 sm:p-6 flex-none">
            <div className="mx-auto w-12 h-12 sm:w-16 sm:h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
              <CheckCircle className="w-6 h-6 sm:w-8 sm:h-8 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <DialogTitle className="text-lg sm:text-xl font-semibold">Payment Successful!</DialogTitle>
              <div className="text-xs sm:text-sm text-gray-500 mt-1">Transaction completed</div>
            </div>
          </DialogHeader>
          
          {/* Content - Scrollable */}
          {showReceipt && (
            <div className="flex-1 overflow-y-auto pb-28 sm:pb-6">
              <div className="space-y-3 sm:space-y-6 p-4 sm:p-6 pt-0">
                {/* Transaction Summary */}
                <div className="text-center py-3 sm:py-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                  <div className="text-2xl sm:text-3xl font-bold text-green-600 mb-1 sm:mb-2">
                    GH¢{showReceipt.subtotal.toFixed(2)}
                  </div>
                  <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                    Paid via {showReceipt.paymentMethod === 'mobile_money' ? 'Mobile Money' : 
                            showReceipt.paymentMethod === 'credit' ? 'Credit' : 'Cash'}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    Receipt #{showReceipt.id.slice(-8).toUpperCase()}
                  </div>
                </div>
                
                {/* Customer Details */}
                <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
                  <User className="w-4 h-4 text-blue-600 flex-none" />
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-sm truncate">{showReceipt.customerName}</div>
                    {showReceipt.customerPhone && (
                      <div className="text-xs text-gray-500 truncate">{showReceipt.customerPhone}</div>
                    )}
                  </div>
                </div>
                
                {/* Items List */}
                {showReceipt.items.length > 0 && (
                  <div className="space-y-2 sm:space-y-3">
                    <h4 className="font-medium text-xs sm:text-sm text-gray-700 dark:text-gray-300">Items purchased</h4>
                    <div className="space-y-1 sm:space-y-2">
                      {showReceipt.items.map((item: any, index: number) => (
                        <div key={index} className="flex justify-between items-center py-2 px-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                          <div className="flex-1 min-w-0 mr-2">
                            <div className="font-medium text-sm truncate">{item.name}</div>
                            <div className="text-xs text-gray-500">
                              {item.quantity} × GH¢{item.selectedPrice.toFixed(2)}
                            </div>
                          </div>
                          <div className="font-medium text-sm flex-none">GH¢{item.totalPrice.toFixed(2)}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Custom Amount */}
                {showReceipt.customAmount > 0 && (
                  <div className="py-2 px-3 bg-amber-50 dark:bg-amber-950 rounded-lg">
                    <div className="flex justify-between items-center">
                      <div className="font-medium text-sm">Custom Amount</div>
                      <div className="font-medium text-sm">GH¢{showReceipt.customAmount.toFixed(2)}</div>
                    </div>
                  </div>
                )}
                
                {/* Transaction Details */}
                <div className="space-y-1 sm:space-y-2 p-3 border-t">
                  <div className="flex justify-between text-xs sm:text-sm">
                    <span className="text-gray-600">Transaction Date</span>
                    <span>{new Date(showReceipt.timestamp).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between text-xs sm:text-sm">
                    <span className="text-gray-600">Time</span>
                    <span>{new Date(showReceipt.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <div className="flex justify-between font-bold text-base sm:text-lg pt-2 border-t">
                    <span>Total Paid</span>
                    <span className="text-green-600">GH¢{showReceipt.subtotal.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* Actions - Sticky Footer */}
          <div className="sticky bottom-0 bg-white dark:bg-slate-900 border-t p-4 flex gap-3 sm:relative sm:border-t-0 sm:bg-transparent" 
               style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}>
            <Button 
              variant="outline" 
              onClick={() => setShowReceipt(null)} 
              className="flex-1"
              data-testid="button-print-receipt"
            >
              <Receipt className="w-4 h-4 mr-2" />
              Print Receipt
            </Button>
            <Button 
              onClick={() => setShowReceipt(null)} 
              className="flex-1 bg-green-600 hover:bg-green-700"
              data-testid="button-close-receipt"
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}