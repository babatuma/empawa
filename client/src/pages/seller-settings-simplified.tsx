import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SellerQRCodeManager } from "@/components/SellerQRCodeManager";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
// import { useCelebration } from "@/hooks/use-celebration"; // TODO: Add celebration hook
import { isV2Enabled } from "@/lib/unified-v2-flags";
import { useUnifiedProgress } from "@/contexts/UnifiedProgressContext";
import { 
  DarkCard, 
  BusinessReadinessHeader, 
  JourneyBreadcrumbs, 
  ContextualPromo,
  BankabilityMeter,
  generateBankabilityFactors,
  NextBestAction,
  handleNextBestActionClick,
  ReAuthModal,
  SyncCenter
} from "@/components/unified";
import { analytics } from "@/lib/analytics";
import { 
  ArrowLeft,
  ArrowRight,
  User, 
  Phone,
  MessageSquare,
  LogOut,
  CheckCircle,
  Smartphone,
  Users,
  Package,
  CreditCard,
  Shield,
  Building2,
  AlertCircle,
  Wifi,
  WifiOff,
  ChevronRight,
  Share2,
  Database,
  Menu,
  X
} from "lucide-react";

// Offline-first settings with localStorage persistence and sync queue
const SETTINGS_STORAGE_KEY = 'empawa_seller_settings';
const SYNC_QUEUE_KEY = 'empawa_sync_queue';

interface PendingChange {
  id: string;
  action: 'toggle_setting' | 'update_profile' | 'update_payment_method';
  payload: any;
  timestamp: string;
}

const getDefaultSettings = () => ({
  phoneVerified: true,
  smsReminders: true,
  paymentAlerts: true,
  qrCodeActive: true,
  businessName: "Afia's Food Store",
  businessType: "restaurant",
  hasOrganization: false,
  registryStatus: "not_registered",
  staffCount: 0,
  catalogItemCount: 12,
  setupProgress: 0, // 0-100 percentage
  lastSyncedAt: null
});

const loadSettings = () => {
  try {
    const stored = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return { ...getDefaultSettings(), ...parsed };
    }
  } catch (error) {
    console.warn('Failed to load settings from storage:', error);
  }
  return getDefaultSettings();
};

const saveSettings = (settings: any) => {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify({
      ...settings,
      lastUpdated: new Date().toISOString()
    }));
  } catch (error) {
    console.warn('Failed to save settings to storage:', error);
  }
};

// Sync queue for offline-first operations
const addToSyncQueue = (change: Omit<PendingChange, 'id' | 'timestamp'>) => {
  try {
    const queue = getSyncQueue();
    const pendingChange: PendingChange = {
      ...change,
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString()
    };
    queue.push(pendingChange);
    localStorage.setItem(SYNC_QUEUE_KEY, JSON.stringify(queue));
  } catch (error) {
    console.warn('Failed to add to sync queue:', error);
  }
};

const getSyncQueue = (): PendingChange[] => {
  try {
    const stored = localStorage.getItem(SYNC_QUEUE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.warn('Failed to load sync queue:', error);
    return [];
  }
};

const clearSyncQueue = () => {
  try {
    localStorage.removeItem(SYNC_QUEUE_KEY);
  } catch (error) {
    console.warn('Failed to clear sync queue:', error);
  }
};


// ============================================================================
// NAVIGATION COMPONENTS - Mobile and Desktop
// ============================================================================

interface NavigationProps {
  setShowPaymentModal: (show: boolean) => void;
  setShowProfileModal: (show: boolean) => void;
  navigate: (path: string) => void;
  trackUserAction: (action: string, section: string, details?: any) => void;
  requireReAuth: (action: string, description: string, level: 'medium' | 'high' | 'critical', callback: () => void) => void;
  setShowPasswordModal: (show: boolean) => void;
}

interface MobileNavigationProps extends NavigationProps {
  onNavigate: (action: () => void) => void;
}

const MobileNavigationContent = ({ 
  onNavigate, 
  setShowPaymentModal, 
  setShowProfileModal, 
  navigate, 
  trackUserAction, 
  requireReAuth, 
  setShowPasswordModal 
}: MobileNavigationProps) => (
  <div className="space-y-1">
    {/* Get Paid Section */}
    <div className="border-b border-gray-100 dark:border-gray-700 pb-3 mb-3">
      <div className="px-3 py-2 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
        💰 Get Paid
      </div>
      <div className="space-y-1">
        <button
          onClick={() => onNavigate(() => setShowPaymentModal(true))}
          className="w-full flex items-center px-3 py-3 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
          data-testid="mobile-mtn-momo"
        >
          <Smartphone className="h-5 w-5 text-yellow-600 mr-3" />
          MTN Mobile Money
        </button>
        <button
          onClick={() => onNavigate(() => setShowPaymentModal(true))}
          className="w-full flex items-center px-3 py-3 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
          data-testid="mobile-vodafone"
        >
          <Smartphone className="h-5 w-5 text-red-600 mr-3" />
          Vodafone Cash
        </button>
        <button
          onClick={() => onNavigate(() => trackUserAction('view_section', 'qr_payments', { source: 'mobile_menu' }))}
          className="w-full flex items-center px-3 py-3 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
          data-testid="mobile-qr-payments"
        >
          <CreditCard className="h-5 w-5 text-blue-600 mr-3" />
          QR Payments
        </button>
      </div>
    </div>
    
    {/* Products Section */}
    <div className="border-b border-gray-100 dark:border-gray-700 pb-3 mb-3">
      <div className="px-3 py-2 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
        📦 Products
      </div>
      <div className="space-y-1">
        <button
          onClick={() => onNavigate(() => navigate('/seller/products/add'))}
          className="w-full flex items-center px-3 py-3 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
          data-testid="mobile-add-products"
        >
          <Package className="h-5 w-5 text-emerald-600 mr-3" />
          Add Products
        </button>
        <button
          onClick={() => onNavigate(() => navigate('/seller/products'))}
          className="w-full flex items-center px-3 py-3 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
          data-testid="mobile-inventory"
        >
          <Database className="h-5 w-5 text-purple-600 mr-3" />
          Manage Inventory
        </button>
        <button
          onClick={() => onNavigate(() => trackUserAction('view_section', 'whatsapp_share', { source: 'mobile_menu' }))}
          className="w-full flex items-center px-3 py-3 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
          data-testid="mobile-whatsapp"
        >
          <Share2 className="h-5 w-5 text-green-600 mr-3" />
          WhatsApp Catalog
        </button>
      </div>
    </div>
    
    {/* Grow Business Section */}
    <div className="border-b border-gray-100 dark:border-gray-700 pb-3 mb-3">
      <div className="px-3 py-2 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
        📈 Grow Business
      </div>
      <div className="space-y-1">
        <button
          onClick={() => onNavigate(() => trackUserAction('bankability_action', 'credit_building', { source: 'mobile_menu' }))}
          className="w-full flex items-center px-3 py-3 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
          data-testid="mobile-credit-score"
        >
          <Shield className="h-5 w-5 text-blue-600 mr-3" />
          Build Credit Score
        </button>
        <button
          onClick={() => onNavigate(() => navigate('/organization/team'))}
          className="w-full flex items-center px-3 py-3 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
          data-testid="mobile-team"
        >
          <Users className="h-5 w-5 text-indigo-600 mr-3" />
          Manage Team
        </button>
      </div>
    </div>
    
    {/* Account Section */}
    <div>
      <div className="px-3 py-2 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
        ⚙️ Account
      </div>
      <div className="space-y-1">
        <button
          onClick={() => onNavigate(() => setShowProfileModal(true))}
          className="w-full flex items-center px-3 py-3 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
          data-testid="mobile-profile"
        >
          <Building2 className="h-5 w-5 text-blue-600 mr-3" />
          Your Profile
        </button>
        <button
          onClick={() => onNavigate(() => requireReAuth('account security', 'Access password and security settings', 'medium', () => setShowPasswordModal(true)))}
          className="w-full flex items-center px-3 py-3 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
          data-testid="mobile-security"
        >
          <Shield className="h-5 w-5 text-orange-600 mr-3" />
          Security
        </button>
        <button
          onClick={() => onNavigate(() => trackUserAction('view_section', 'help_center', { source: 'mobile_menu' }))}
          className="w-full flex items-center px-3 py-3 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
          data-testid="mobile-help"
        >
          <AlertCircle className="h-5 w-5 text-purple-600 mr-3" />
          Help Center
        </button>
      </div>
    </div>
  </div>
);

const DesktopNavigationContent = ({ 
  setShowPaymentModal, 
  setShowProfileModal, 
  navigate, 
  trackUserAction, 
  requireReAuth, 
  setShowPasswordModal 
}: NavigationProps) => (
  <div className="space-y-1">
    {/* Get Paid Section */}
    <div className="border-b border-gray-100 dark:border-gray-700 pb-2 mb-2">
      <div className="px-3 py-2 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
        💰 Get Paid
      </div>
      <div className="space-y-1">
        <button
          onClick={() => setShowPaymentModal(true)}
          className="w-full flex items-center px-3 py-2 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
          data-testid="sidebar-mtn-momo"
        >
          <Smartphone className="h-4 w-4 text-yellow-600 mr-3" />
          MTN Mobile Money
        </button>
        <button
          onClick={() => setShowPaymentModal(true)}
          className="w-full flex items-center px-3 py-2 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
          data-testid="sidebar-vodafone"
        >
          <Smartphone className="h-4 w-4 text-red-600 mr-3" />
          Vodafone Cash
        </button>
        <button
          onClick={() => trackUserAction('view_section', 'qr_payments', { source: 'paypal_sidebar' })}
          className="w-full flex items-center px-3 py-2 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
          data-testid="sidebar-qr-payments"
        >
          <CreditCard className="h-4 w-4 text-blue-600 mr-3" />
          QR Payments
        </button>
      </div>
    </div>
    
    {/* Products Section */}
    <div className="border-b border-gray-100 dark:border-gray-700 pb-2 mb-2">
      <div className="px-3 py-2 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
        📦 Products
      </div>
      <div className="space-y-1">
        <button
          onClick={() => navigate('/seller/products/add')}
          className="w-full flex items-center px-3 py-2 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
          data-testid="sidebar-add-products"
        >
          <Package className="h-4 w-4 text-emerald-600 mr-3" />
          Add Products
        </button>
        <button
          onClick={() => navigate('/seller/products')}
          className="w-full flex items-center px-3 py-2 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
          data-testid="sidebar-inventory"
        >
          <Database className="h-4 w-4 text-purple-600 mr-3" />
          Manage Inventory
        </button>
        <button
          onClick={() => trackUserAction('view_section', 'whatsapp_share', { source: 'paypal_sidebar' })}
          className="w-full flex items-center px-3 py-2 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
          data-testid="sidebar-whatsapp"
        >
          <Share2 className="h-4 w-4 text-green-600 mr-3" />
          WhatsApp Catalog
        </button>
      </div>
    </div>
    
    {/* Grow Business Section */}
    <div className="border-b border-gray-100 dark:border-gray-700 pb-2 mb-2">
      <div className="px-3 py-2 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
        📈 Grow Business
      </div>
      <div className="space-y-1">
        <button
          onClick={() => trackUserAction('bankability_action', 'credit_building', { source: 'paypal_sidebar' })}
          className="w-full flex items-center px-3 py-2 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
          data-testid="sidebar-credit-score"
        >
          <Shield className="h-4 w-4 text-blue-600 mr-3" />
          Build Credit Score
        </button>
        <button
          onClick={() => navigate('/organization/team')}
          className="w-full flex items-center px-3 py-2 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
          data-testid="sidebar-team"
        >
          <Users className="h-4 w-4 text-indigo-600 mr-3" />
          Manage Team
        </button>
        <button
          onClick={() => navigate('/seller-registry')}
          className="w-full flex items-center px-3 py-2 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
          data-testid="sidebar-verification"
        >
          <CheckCircle className="h-4 w-4 text-green-600 mr-3" />
          Get Verified
        </button>
      </div>
    </div>
    
    {/* Account Section */}
    <div>
      <div className="px-3 py-2 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
        ⚙️ Account
      </div>
      <div className="space-y-1">
        <button
          onClick={() => setShowProfileModal(true)}
          className="w-full flex items-center px-3 py-2 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
          data-testid="sidebar-profile"
        >
          <Building2 className="h-4 w-4 text-blue-600 mr-3" />
          Your Profile
        </button>
        <button
          onClick={() => requireReAuth('account security', 'Access password and security settings', 'medium', () => setShowPasswordModal(true))}
          className="w-full flex items-center px-3 py-2 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
          data-testid="sidebar-security"
        >
          <Shield className="h-4 w-4 text-orange-600 mr-3" />
          Security
        </button>
        <button
          onClick={() => trackUserAction('view_section', 'help_center', { source: 'paypal_sidebar' })}
          className="w-full flex items-center px-3 py-2 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
          data-testid="sidebar-help"
        >
          <AlertCircle className="h-4 w-4 text-purple-600 mr-3" />
          Help Center
        </button>
      </div>
    </div>
  </div>
);

// ============================================================================
// V2 ENHANCED SELLER SETTINGS WITH OFFLINE-FIRST & BUSINESS PROGRESS
// ============================================================================
function SellerSettingsV2() {
  const [, navigate] = useLocation();
  const { user, logout } = useAuth();
  const { toast } = useToast();
  // const { celebrate } = useCelebration(); // TODO: Add celebration moments
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isBusinessProgressLoading, setIsBusinessProgressLoading] = useState(true);
  const { updateProgress, businessProgress, progressFlow } = useUnifiedProgress();

  const [settings, setSettings] = useState(loadSettings);
  const [showWelcomePanel, setShowWelcomePanel] = useState(true);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [activeTab, setActiveTab] = useState('payments');
  
  // Account Management Modal States
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [showDeletionModal, setShowDeletionModal] = useState(false);
  const [showSyncCenter, setShowSyncCenter] = useState(false);

  // Re-authentication modal state for sensitive actions
  const [reAuthModal, setReAuthModal] = useState<{
    isOpen: boolean;
    action: string;
    description: string;
    warningLevel: 'medium' | 'high' | 'critical';
    onSuccess: () => void;
  }>({
    isOpen: false,
    action: '',
    description: '',
    warningLevel: 'medium',
    onSuccess: () => {}
  });

  // Helper function to trigger re-authentication for sensitive actions
  const requireReAuth = (action: string, description: string, warningLevel: 'medium' | 'high' | 'critical', callback: () => void) => {
    setReAuthModal({
      isOpen: true,
      action,
      description,
      warningLevel,
      onSuccess: callback
    });
  };

  const [profileData, setProfileData] = useState({
    businessName: settings.businessName,
    description: "Fresh produce from Makola Market",
    location: "Makola Market, Accra"
  });
  const [paymentData, setPaymentData] = useState({
    provider: 'mtn',
    accountName: '',
    phoneE164: ''
  });

  // Calculate business progress with fallbacks
  const businessProgressPercent = Math.round(
    progressFlow?.stageProgress?.setup || settings.setupProgress || 0
  );

  // Enhanced analytics tracking with real event logging
  const trackUserAction = (action: string, section: string, details?: any) => {
    // Map seller actions to proper analytics event types
    const eventMapping: Record<string, string> = {
      'edit_profile': 'seller_profile_edited',
      'update_payment': 'payment_settings_updated', 
      'change_password': 'password_changed',
      'export_data': 'data_exported',
      'delete_account': 'account_deletion_requested',
      'view_section': 'settings_section_viewed',
      'bankability_action': 'bankability_improvement_action',
      'next_best_action': 'next_best_action_clicked'
    };

    // Send to analytics with enhanced payload
    const eventType = eventMapping[action] || 'seller_settings_action';
    analytics.logEvent(eventType as any, {
      action,
      section,
      user_role: user?.role || 'unknown',
      page: 'seller_settings_v2',
      ...details
    });
  };

  // ============================================================================
  // NETWORK STATUS MONITORING & OFFLINE-FIRST SYNC - ALL HOOKS DECLARED FIRST
  // ============================================================================

  useEffect(() => {
    const handleOnline = async () => {
      setIsOnline(true);
      trackUserAction('network_restored', 'system');
      await syncPendingChanges();
    };
    const handleOffline = () => {
      setIsOnline(false);
      trackUserAction('network_lost', 'system');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial sync check if online
    if (navigator.onLine) {
      syncPendingChanges();
    }

    // Set business progress as loaded after initial render
    setTimeout(() => {
      setIsBusinessProgressLoading(false);
    }, 1000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Auto-save settings to localStorage
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  // Sync pending changes when back online
  const syncPendingChanges = async () => {
    const queue = getSyncQueue();
    if (queue.length === 0) return;

    setIsSyncing(true);
    try {
      // Simulate sync with server
      await new Promise(resolve => setTimeout(resolve, 1000));

      clearSyncQueue();
      const updatedSettings = { ...settings, lastSyncedAt: new Date().toISOString() };
      setSettings(updatedSettings);
      saveSettings(updatedSettings);

      toast({
        title: "✅ Synced successfully",
        description: `${queue.length} changes synced with server`,
        duration: 2000,
      });
    } catch (error) {
      console.warn('Sync failed:', error);
      toast({
        title: "⚠️ Sync failed",
        description: "Will retry when connection improves",
        variant: "destructive",
        duration: 3000,
      });
    } finally {
      setIsSyncing(false);
    }
  };

  // Calculate setup progress for better clarity
  const calculateProgress = () => {
    let completed = 0;
    const total = 4;

    if (settings.hasOrganization) completed++;
    if (settings.staffCount > 0) completed++;
    if (settings.registryStatus === 'registered') completed++;
    if (settings.catalogItemCount > 0) completed++;

    return Math.round((completed / total) * 100);
  };

  const progress = calculateProgress();

  // Handle setting toggles with offline-first approach
  const handleToggleSetting = (setting: string) => {
    const newSettings = {
      ...settings,
      [setting]: !settings[setting as keyof typeof settings]
    };

    setSettings(newSettings);

    // Update unified progress system with defensive context usage
    if (updateProgress) {
      updateProgress({
        businessName: newSettings.businessName,
        businessType: newSettings.businessType,
        phoneVerified: newSettings.phoneVerified,
        hasPayments: newSettings.paymentAlerts,
        catalogItemCount: newSettings.catalogItemCount,
        hasOrganization: newSettings.hasOrganization,
        registryStatus: newSettings.registryStatus
      });
    }

    // Add to sync queue if offline
    if (!isOnline) {
      addToSyncQueue({
        action: 'toggle_setting',
        payload: { setting, value: !settings[setting as keyof typeof settings] }
      });
    }

    // Enhanced feedback with real sync awareness
    const pendingCount = getSyncQueue().length;
    toast({
      title: isOnline ? "Setting updated ✅" : "Saved offline 📱",
      description: isOnline ? 
        "Changes synced immediately" : 
        pendingCount > 1 ? 
          `${pendingCount} changes queued for sync` : 
          "Will sync when back online",
      duration: isOnline ? 2000 : 3000,
    });
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
      toast({
        title: "Logged out successfully",
        description: "See you soon!",
      });
    } catch (error) {
      toast({
        title: "Logout failed",
        description: "Please try again.",
        variant: "destructive"
      });
    }
  };

  // ============================================================================
  // MAIN UI - ALWAYS VISIBLE, NEVER NULL
  // ============================================================================

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20" data-testid="v2-seller-settings">
      <div className="max-w-2xl mx-auto p-4 space-y-6">

        {/* Clean Mobile-First Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => navigate('/seller/dashboard')} 
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              data-testid="back-button"
            >
              <ArrowLeft className="h-5 w-5 text-gray-600 dark:text-gray-300" />
            </button>
            <div>
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">Settings</h1>
              {isOnline ? (
                <div className="flex items-center gap-1 text-xs text-green-600 dark:text-green-400">
                  <Wifi className="h-3 w-3" />
                  <span>{isSyncing ? 'Syncing...' : 'Online'}</span>
                </div>
              ) : (
                <div className="flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
                  <WifiOff className="h-3 w-3" />
                  <span>Offline</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Compact Business Progress Chip */}
        <div className="mb-4">
          <button
            onClick={() => trackUserAction('business_progress', 'view_details', { source: 'settings_chip' })}
            className="flex items-center gap-2 px-3 py-2 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-full text-sm hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
            data-testid="business-progress-chip"
          >
            <span>Business setup {businessProgressPercent}%</span>
            <span>•</span>
            <span>Finish {4 - (businessProgress?.completedAt?.length || 0)} steps</span>
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>

        {/* 🎯 3-TAB LAYOUT FOR MOBILE-FIRST USABILITY */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          {/* Tab Navigation */}
          <div className="border-b border-gray-200 dark:border-gray-700">
            <nav className="flex">
              <button
                onClick={() => setActiveTab('payments')}
                className={`flex-1 px-4 py-3 text-sm font-medium text-center border-b-2 transition-colors ${
                  activeTab === 'payments'
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-transparent text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                }`}
                data-testid="tab-payments"
              >
                💰 Payments
              </button>
              <button
                onClick={() => setActiveTab('products')}
                className={`flex-1 px-4 py-3 text-sm font-medium text-center border-b-2 transition-colors ${
                  activeTab === 'products'
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-transparent text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                }`}
                data-testid="tab-products"
              >
                📦 Products
              </button>
              <button
                onClick={() => setActiveTab('account')}
                className={`flex-1 px-4 py-3 text-sm font-medium text-center border-b-2 transition-colors ${
                  activeTab === 'account'
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-transparent text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                }`}
                data-testid="tab-account"
              >
                ⚙️ Account
              </button>
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-4 lg:p-6">
            
            {/* PAYMENTS TAB */}
            {activeTab === 'payments' && (
              <div className="space-y-4">
                {/* Quick Actions Header */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                  <button
                    onClick={() => setShowPaymentModal(true)}
                    className="p-4 bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/30 rounded-lg border border-green-200 dark:border-green-800 transition-colors text-left"
                    data-testid="quick-get-paid"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <CreditCard className="h-6 w-6 text-green-600" />
                      <h3 className="font-medium text-gray-900 dark:text-white">Get Paid</h3>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-300">MTN MoMo & Vodafone Cash</p>
                  </button>
                  
                  <button
                    onClick={() => trackUserAction('view_section', 'whatsapp_share', { source: 'quick_actions' })}
                    className="p-4 bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/30 rounded-lg border border-green-200 dark:border-green-800 transition-colors text-left"
                    data-testid="quick-whatsapp"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <Share2 className="h-6 w-6 text-green-600" />
                      <h3 className="font-medium text-gray-900 dark:text-white">Share on WhatsApp</h3>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-300">Send catalog to customers</p>
                  </button>
                </div>

                {/* Payment Methods */}
                <div className="space-y-3">
                  <h4 className="font-medium text-gray-900 dark:text-white">Payment Methods</h4>
                  <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Smartphone className="h-5 w-5 text-yellow-600" />
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">MTN Mobile Money</div>
                          <div className="text-sm text-gray-600 dark:text-gray-300">Ready to accept payments</div>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => setShowPaymentModal(true)}>
                        Edit
                      </Button>
                    </div>
                  </div>
                  <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Smartphone className="h-5 w-5 text-red-600" />
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">Vodafone Cash</div>
                          <div className="text-sm text-gray-600 dark:text-gray-300">Ready to accept payments</div>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => setShowPaymentModal(true)}>
                        Edit
                      </Button>
                    </div>
                  </div>
                </div>

                {/* QR Code for Orders - Critical for Ghana Sellers */}
                <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <Package className="h-5 w-5 text-purple-600" />
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">QR Code for Orders</div>
                        <div className="text-sm text-gray-600 dark:text-gray-300">Let customers scan to order from you</div>
                      </div>
                    </div>
                    <Switch
                      checked={settings.qrCodeActive}
                      onCheckedChange={() => handleToggleSetting('qrCodeActive')}
                      data-testid="toggle-qr-code"
                    />
                  </div>
                  
                  {settings.qrCodeActive && (
                    <div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-700">
                      <SellerQRCodeManager />
                    </div>
                  )}
                </div>

                {/* SMS Notifications - Essential for Order Alerts */}
                <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <MessageSquare className="h-5 w-5 text-green-600" />
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white">SMS Notifications</div>
                      <div className="text-sm text-gray-600 dark:text-gray-300">Get notified about payments and orders</div>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-700 dark:text-gray-300">Payment notifications</span>
                      <Switch
                        checked={settings.paymentAlerts}
                        onCheckedChange={() => handleToggleSetting('paymentAlerts')}
                        data-testid="toggle-payment-alerts"
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-700 dark:text-gray-300">Order notifications</span>
                      <Switch
                        checked={settings.smsReminders}
                        onCheckedChange={() => handleToggleSetting('smsReminders')}
                        data-testid="toggle-sms-reminders"
                      />
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                      💡 Example: "You got ₵50 from Akosua for rice - MTN MoMo"
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* PRODUCTS TAB */}
            {activeTab === 'products' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                  <button
                    onClick={() => navigate('/seller/products/add')}
                    className="p-4 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg border border-blue-200 dark:border-blue-800 transition-colors text-left"
                    data-testid="quick-add-products"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <Package className="h-6 w-6 text-blue-600" />
                      <h3 className="font-medium text-gray-900 dark:text-white">Add Products</h3>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-300">Build your catalog</p>
                  </button>
                  
                  <button
                    onClick={() => navigate('/seller/products')}
                    className="p-4 bg-purple-50 dark:bg-purple-900/20 hover:bg-purple-100 dark:hover:bg-purple-900/30 rounded-lg border border-purple-200 dark:border-purple-800 transition-colors text-left"
                    data-testid="quick-manage-inventory"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <Database className="h-6 w-6 text-purple-600" />
                      <h3 className="font-medium text-gray-900 dark:text-white">Manage Inventory</h3>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-300">Track your stock</p>
                  </button>
                </div>
                
                <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-gray-900 dark:text-white">Product Catalog</h4>
                    <span className="text-sm text-gray-600 dark:text-gray-300">{settings.catalogItemCount} items</span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                    Share your products with customers through WhatsApp and QR codes.
                  </p>
                  <Button variant="outline" onClick={() => trackUserAction('view_section', 'whatsapp_share', { source: 'products_tab' })}>
                    Share Catalog
                  </Button>
                </div>
              </div>
            )}

            {/* ACCOUNT TAB */}
            {activeTab === 'account' && (
              <div className="space-y-4">
                {/* User Profile Summary */}
                <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/50 rounded-full flex items-center justify-center">
                      <User className="h-5 w-5 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 dark:text-white">{user?.name || 'Smart Seller'}</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-300">{user?.phone || 'Your business'}</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => setShowProfileModal(true)}>
                      Edit
                    </Button>
                  </div>
                  {settings.phoneVerified && (
                    <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
                      <CheckCircle className="h-4 w-4" />
                      <span>Phone verified</span>
                    </div>
                  )}
                </div>

                {/* Security */}
                <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Shield className="h-5 w-5 text-orange-600" />
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">Security</div>
                        <div className="text-sm text-gray-600 dark:text-gray-300">Password and account security</div>
                      </div>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => requireReAuth('account security', 'Access password and security settings', 'medium', () => setShowPasswordModal(true))}
                    >
                      Manage
                    </Button>
                  </div>
                </div>

                {/* Business Verification - Build Trust */}
                <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <Building2 className="h-5 w-5 text-blue-600" />
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white">Business Verification</div>
                      <div className="text-sm text-gray-600 dark:text-gray-300">Build customer trust with verification</div>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <span className="text-sm text-gray-700 dark:text-gray-300">Phone verified</span>
                      </div>
                      <Badge className="bg-green-100 text-green-800 text-xs">Verified</Badge>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-700 dark:text-gray-300">Business registration</span>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => navigate('/organization/setup')}>
                        {settings.hasOrganization ? 'View' : 'Register'}
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Team & Customer Management */}
                <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <Users className="h-5 w-5 text-purple-600" />
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white">Team & Customers</div>
                      <div className="text-sm text-gray-600 dark:text-gray-300">Manage your business relationships</div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Button 
                      variant="outline" 
                      className="justify-start"
                      onClick={() => navigate('/seller/customers')}
                    >
                      <Users className="h-4 w-4 mr-2" />
                      Customer List
                    </Button>
                    <Button 
                      variant="outline" 
                      className="justify-start"
                      onClick={() => navigate('/seller/team')}
                    >
                      <Users className="h-4 w-4 mr-2" />
                      Manage Team
                    </Button>
                  </div>
                </div>

                {/* Business Analytics */}
                <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Database className="h-5 w-5 text-green-600" />
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">Business Insights</div>
                        <div className="text-sm text-gray-600 dark:text-gray-300">Track your sales and growth</div>
                      </div>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => navigate('/seller/analytics')}
                    >
                      View Stats
                    </Button>
                  </div>
                </div>

                {/* Data Sync */}
                <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {isOnline ? <Wifi className="h-5 w-5 text-green-600" /> : <WifiOff className="h-5 w-5 text-orange-600" />}
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">Data Sync</div>
                        <div className="text-sm text-gray-600 dark:text-gray-300">
                          {isOnline ? 'Online - data synced' : 'Offline - pending sync'}
                        </div>
                      </div>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => setShowSyncCenter(true)}
                    >
                      View
                    </Button>
                  </div>
                </div>
              </div>
            )}
            
          </div>
        </div>

        {/* ============================================================================ */}
        {/* ESSENTIAL MODALS ONLY */}
        {/* ============================================================================ */}

        {/* Profile Edit Modal */}
    <Dialog open={showProfileModal} onOpenChange={setShowProfileModal}>
      <DialogContent className="bg-gray-900 border-gray-800 text-white max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-white">Edit Business Profile</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div>
            <Label htmlFor="business-name" className="text-white">Business Name</Label>
            <Input
              id="business-name"
              value={profileData.businessName}
              onChange={(e) => setProfileData(prev => ({ ...prev, businessName: e.target.value }))}
              className="bg-gray-800 border-gray-700 text-white mt-1"
              placeholder="Enter your business name"
            />
          </div>
          <div>
            <Label htmlFor="description" className="text-white">Description</Label>
            <Input
              id="description"
              value={profileData.description}
              onChange={(e) => setProfileData(prev => ({ ...prev, description: e.target.value }))}
              className="bg-gray-800 border-gray-700 text-white mt-1"
              placeholder="What do you sell?"
            />
          </div>
          <div>
            <Label htmlFor="location" className="text-white">Location</Label>
            <Input
              id="location"
              value={profileData.location}
              onChange={(e) => setProfileData(prev => ({ ...prev, location: e.target.value }))}
              className="bg-gray-800 border-gray-700 text-white mt-1"
              placeholder="Where is your business located?"
            />
          </div>
          <div className="flex space-x-2 pt-4">
            <Button 
              onClick={() => setShowProfileModal(false)}
              variant="outline"
              className="flex-1 border-gray-600 text-gray-400 hover:bg-gray-800"
              data-testid="cancel-profile"
            >
              Cancel
            </Button>
            <Button 
              onClick={() => {
                setSettings((prev: any) => ({ ...prev, businessName: profileData.businessName }));
                
                // Add to sync queue if offline
                if (!isOnline) {
                  addToSyncQueue({
                    action: 'update_profile',
                    payload: { 
                      businessName: profileData.businessName,
                      description: profileData.description,
                      location: profileData.location 
                    }
                  });
                }
                
                setShowProfileModal(false);
                toast({
                  title: isOnline ? "Profile Updated! ✅" : "Profile saved offline 📱",
                  description: isOnline ? "Changes synced immediately" : "Will sync when back online",
                });
              }}
              className="flex-1 bg-green-500 hover:bg-green-600"
              data-testid="save-profile"
            >
              Save
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>

    {/* Payment Methods Modal */}
    <Dialog open={showPaymentModal} onOpenChange={setShowPaymentModal}>
      <DialogContent className="bg-gray-900 border-gray-800 text-white max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-white">Payment Setup</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="text-sm text-gray-300">
            Set up MTN Mobile Money and Vodafone Cash to receive payments from customers instantly.
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 bg-gray-800 rounded-lg">
              <Smartphone className="h-5 w-5 text-yellow-600" />
              <div>
                <div className="font-medium">MTN Mobile Money</div>
                <div className="text-xs text-gray-400">Ready to accept payments</div>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-3 bg-gray-800 rounded-lg">
              <Smartphone className="h-5 w-5 text-red-600" />
              <div>
                <div className="font-medium">Vodafone Cash</div>
                <div className="text-xs text-gray-400">Ready to accept payments</div>
              </div>
            </div>
          </div>
          
          <div className="flex space-x-2 pt-4">
            <Button 
              onClick={() => setShowPaymentModal(false)}
              variant="outline"
              className="flex-1 border-gray-600 text-gray-400 hover:bg-gray-800"
            >
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>

    {/* Password/Security Modal */}
    <Dialog open={showPasswordModal} onOpenChange={setShowPasswordModal}>
      <DialogContent className="bg-gray-900 border-gray-800 text-white max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-white">Account Security</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="text-sm text-gray-300">
            Manage your account password and security settings.
          </div>
          
          <div className="space-y-3">
            <Button
              variant="outline"
              className="w-full justify-start border-gray-600 text-gray-300 hover:bg-gray-800"
            >
              <Shield className="h-4 w-4 mr-2" />
              Change Password
            </Button>
            
            <Button
              variant="outline"
              className="w-full justify-start border-gray-600 text-gray-300 hover:bg-gray-800"
            >
              <Phone className="h-4 w-4 mr-2" />
              Update Phone Number
            </Button>
          </div>
          
          <div className="flex space-x-2 pt-4">
            <Button 
              onClick={() => setShowPasswordModal(false)}
              variant="outline"
              className="flex-1 border-gray-600 text-gray-400 hover:bg-gray-800"
            >
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>

    {/* Re-authentication Modal */}
    <ReAuthModal
      isOpen={reAuthModal.isOpen}
      onClose={() => setReAuthModal(prev => ({ ...prev, isOpen: false }))}
      onSuccess={reAuthModal.onSuccess}
      action={reAuthModal.action}
      description={reAuthModal.description}
      warningLevel={reAuthModal.warningLevel}
      testId="reauth-modal"
    />

        {/* Sync Center Modal */}
        <SyncCenter
          isOpen={showSyncCenter}
          onClose={() => setShowSyncCenter(false)}
          testId="sync-center"
        />

      </div>
    </div>

  );
}

export default SellerSettingsV2;
