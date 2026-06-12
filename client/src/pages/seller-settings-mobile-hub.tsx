import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { analytics } from "@/lib/analytics";
import { SyncCenter, BankabilityMeter, generateBankabilityFactors } from "@/components/unified";
import {
  ArrowLeft,
  Search,
  CreditCard,
  Share2,
  Shield,
  Settings,
  ChevronRight,
  Database,
  Smartphone,
  Users,
  Package,
  Wifi,
  WifiOff,
  AlertCircle,
  CheckCircle,
  Building2
} from "lucide-react";

// Ghana mobile-optimized seller settings hub
export default function SellerSettingsMobileHub() {
  const [searchQuery, setSearchQuery] = useState("");
  const [showSyncCenter, setShowSyncCenter] = useState(false);
  const [showPaymentSheet, setShowPaymentSheet] = useState(false);
  const [showProfileSheet, setShowProfileSheet] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [lowDataMode, setLowDataMode] = useState(() => 
    localStorage.getItem('empawa_low_data_mode') === 'true'
  );
  const { user, logout } = useAuth();
  const { toast } = useToast();

  // Track online/offline status for Ghana connectivity
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Ghana data bundle optimization
  useEffect(() => {
    const detectDataBundle = () => {
      // Check connection type for Ghana mobile carriers (MTN, Vodafone, AirtelTigo)
      if ('connection' in navigator) {
        const connection = (navigator as any).connection;
        const slowConnections = ['slow-2g', '2g', '3g'];
        
        if (connection && slowConnections.includes(connection.effectiveType)) {
          setLowDataMode(true);
          localStorage.setItem('empawa_low_data_mode', 'true');
          toast({
            title: "📱 Low Data Mode Activated",
            description: "Optimizing for your Ghana mobile connection",
            duration: 3000
          });
        }
      }
    };

    detectDataBundle();
    
    // Monitor data usage and connection quality
    const connectionMonitor = setInterval(detectDataBundle, 30000); // Check every 30s
    
    return () => clearInterval(connectionMonitor);
  }, []);

  // PayPal-inspired grouped sections for Ghana sellers
  const menuSections = [
    {
      id: "get_paid",
      title: "💰 Get Paid",
      description: "Accept payments from customers",
      items: [
        {
          id: "mtn-momo",
          title: "MTN Mobile Money",
          description: "Setup MTN MoMo payments",
          icon: Smartphone,
          action: () => setShowPaymentSheet(true),
          testId: "action-mtn-momo"
        },
        {
          id: "vodafone-cash",
          title: "Vodafone Cash",
          description: "Accept Vodafone payments",
          icon: Smartphone,
          action: () => setShowPaymentSheet(true),
          testId: "action-vodafone"
        },
        {
          id: "qr-payments",
          title: "QR Code Payments",
          description: "Let customers scan & pay",
          icon: CreditCard,
          action: () => analytics.logEvent('stand_viewed', { source: 'paypal_section', section: 'qr_payments' }),
          testId: "action-qr-payments"
        },
        {
          id: "send-invoice",
          title: "Send Invoice",
          description: "Request payment via WhatsApp",
          icon: Share2,
          action: () => analytics.logEvent('stand_viewed', { source: 'paypal_section', section: 'invoice' }),
          testId: "action-invoice"
        }
      ]
    },
    {
      id: "sell_products", 
      title: "📦 Sell Products",
      description: "Manage your product catalog",
      items: [
        {
          id: "add-products",
          title: "Add Products",
          description: "Add new items to sell",
          icon: Package,
          action: () => window.location.href = '/seller/products/add',
          testId: "action-add-products"
        },
        {
          id: "manage-inventory",
          title: "Manage Inventory", 
          description: "Update stock & prices",
          icon: Database,
          action: () => window.location.href = '/seller/products',
          testId: "action-inventory"
        },
        {
          id: "share-catalog",
          title: "Share on WhatsApp",
          description: "Send catalog to customers",
          icon: Share2,
          action: () => analytics.logEvent('stand_viewed', { source: 'paypal_section', section: 'whatsapp_share' }),
          testId: "action-whatsapp-share"
        }
      ]
    },
    {
      id: "grow_business",
      title: "📈 Grow Business", 
      description: "Build credit & expand reach",
      items: [
        {
          id: "market-insights",
          title: "Market Insights",
          description: "See price trends & competition",
          icon: AlertCircle,
          action: () => window.location.href = '/seller/insights',
          testId: "action-market-insights"
        },
        {
          id: "build-credit",
          title: "Build Credit Score",
          description: "Improve your bankability",
          icon: Shield,
          action: () => setShowProfileSheet(true),
          testId: "action-credit-building"
        },
        {
          id: "manage-team",
          title: "Manage Team",
          description: "Add staff & set roles",
          icon: Users,
          action: () => window.location.href = '/organization/team',
          testId: "action-manage-team"
        },
        {
          id: "business-registry",
          title: "Business Registry",
          description: "Get verified status",
          icon: CheckCircle,
          action: () => window.location.href = '/seller-registry',
          testId: "action-registry"
        }
      ]
    },
    {
      id: "account_support",
      title: "⚙️ Account & Support",
      description: "Settings, security & help", 
      items: [
        {
          id: "your-profile", 
          title: "Your Profile",
          description: "Update business details",
          icon: Building2,
          action: () => setShowProfileSheet(true),
          testId: "action-profile"
        },
        {
          id: "account-security",
          title: "Account Security", 
          description: "Password & backup",
          icon: Settings,
          action: () => analytics.logEvent('stand_viewed', { source: 'paypal_section', section: 'security' }),
          testId: "action-security"
        },
        {
          id: "help-center",
          title: "Help Center",
          description: "Get support & learn",
          icon: AlertCircle,
          action: () => analytics.logEvent('stand_viewed', { source: 'paypal_section', section: 'help' }),
          testId: "action-help"
        }
      ]
    }
  ];

  // Settings sections as compact cards
  const settingsSections = [
    {
      id: "payment",
      title: "💰 Get Your Money",
      description: "MTN MoMo, Vodafone Cash setup",
      status: "active",
      inlineToggle: { label: "Auto-collect payments", enabled: true },
      action: () => setShowPaymentSheet(true),
      testId: "section-payment"
    },
    {
      id: "sharing",
      title: "📱 Share Your Business", 
      description: "QR codes, social media, WhatsApp",
      status: "needs_setup",
      inlineToggle: { label: "QR code active", enabled: false },
      action: () => analytics.logEvent('stand_viewed', { source: 'hub_card', section: 'sharing' }),
      testId: "section-sharing"
    },
    {
      id: "trust",
      title: "🛡️ Build Customer Trust",
      description: "Ghana Card, reviews, verification",
      status: "partial",
      inlineToggle: { label: "Show verification badge", enabled: true },
      action: () => setShowProfileSheet(true),
      testId: "section-trust"
    },
    {
      id: "products",
      title: "📦 Product Catalog", 
      description: "Add products, manage inventory",
      status: "needs_setup",
      inlineToggle: { label: "Show products publicly", enabled: true },
      action: () => window.location.href = '/seller/products',
      testId: "section-products"
    },
    {
      id: "team",
      title: "👥 Manage Team",
      description: "Staff roles, permissions, training",
      status: "partial",
      inlineToggle: { label: "Staff can add products", enabled: false },
      action: () => window.location.href = '/organization/team',
      testId: "section-team"
    },
    {
      id: "registry",
      title: "🏛️ Business Registry",
      description: "Legal status, compliance, verification",
      status: "pending",
      inlineToggle: { label: "Show verified badge", enabled: false },
      action: () => window.location.href = '/seller-registry',
      testId: "section-registry"
    },
    {
      id: "account",
      title: "⚙️ Account & Security",
      description: "Password, backup, privacy",
      status: "secure",
      inlineToggle: null, // No inline toggle for security
      action: () => analytics.logEvent('stand_viewed', { source: 'hub_card', section: 'account' }),
      testId: "section-account"
    }
  ];

  // Filter sections based on search
  const filteredSections = settingsSections.filter(section =>
    section.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    section.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const trackUserAction = (action: string, section: string, metadata?: any) => {
    analytics.logEvent('stand_viewed', {
      action,
      section,
      user_role: user?.role,
      page: 'seller_settings_mobile_hub',
      ...metadata
    });
  };

  // Generate bankability factors for meter
  const bankabilityFactors = generateBankabilityFactors({
    hasVerifiedPhone: true,
    hasGhanaCard: false,
    hasActiveMoMo: true,
    catalogItemCount: 12,
    salesVolume: 850,
    reviewCount: 3,
    hasBusinessRegistration: false
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': case 'secure': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'needs_setup': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'partial': return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-green-50/20 dark:from-gray-900 dark:via-blue-900/20 dark:to-green-900/10">
      {/* Header - Compact & Mobile-First */}
      <div className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <Link 
              href="/seller/dashboard"
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              data-testid="back-button"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-lg font-semibold text-gray-900 dark:text-white">Settings</h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {user?.phone} • {isOnline ? 'Online' : 'Offline'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Low Data Mode Indicator */}
            {lowDataMode && (
              <Badge 
                className="bg-amber-500/20 text-amber-400 border-amber-500/30 text-xs"
                data-testid="low-data-mode-badge"
              >
                📱 Data Saver
              </Badge>
            )}
            
            {/* Sync Status Pill - Always visible */}
            <Button
              onClick={() => {
                setShowSyncCenter(true);
                trackUserAction('view_section', 'sync_center', { trigger: 'header_pill' });
              }}
              variant="outline"
              size="sm"
              className="border-blue-600 text-blue-400 hover:bg-blue-900 focus-ring transition-premium flex items-center gap-2"
              data-testid="sync-pill"
              aria-label="Data sync status and queue management"
            >
              {isOnline ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
              <span className="text-xs">Sync</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content - Hub Layout (≤1.5 screen heights) */}
      <div className="px-4 py-4 space-y-6 pb-nav">
        
        {/* Search Bar - Jump to any setting */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search settings..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 focus-ring transition-premium"
            data-testid="settings-search"
          />
        </div>

        {/* Bankability Meter - Compact chip format */}
        <div className="bg-white/50 dark:bg-gray-800/50 rounded-xl p-3 border border-gray-200/50 dark:border-gray-700/50">
          <BankabilityMeter
            creditScore={75}
            factors={bankabilityFactors}
            testId="bankability-meter-chip"
          />
        </div>

        {/* PayPal-style Grouped Menu Sections */}
        <div className="space-y-6">
          {menuSections.map((section) => (
            <div key={section.id} className="bg-white/50 dark:bg-gray-800/50 rounded-xl border border-gray-200/50 dark:border-gray-700/50 overflow-hidden">
              {/* Section Header */}
              <div className="px-4 py-3 border-b border-gray-200/50 dark:border-gray-700/50">
                <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
                  {section.title}
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-300 mt-1">
                  {section.description}
                </p>
              </div>
              
              {/* Section Items */}
              <div className="divide-y divide-gray-200/50 dark:divide-gray-700/50">
                {section.items.map((item, index) => {
                  const IconComponent = item.icon;
                  return (
                    <div
                      key={item.id}
                      className="flex items-center p-4 hover:bg-gray-50/50 dark:hover:bg-gray-700/50 cursor-pointer transition-colors"
                      onClick={item.action}
                      data-testid={item.testId}
                    >
                      <div className="flex-shrink-0 w-10 h-10 bg-blue-500/10 dark:bg-blue-400/10 rounded-lg flex items-center justify-center mr-3">
                        <IconComponent className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 dark:text-white text-sm">
                          {item.title}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-300 mt-1">
                          {item.description}
                        </p>
                      </div>
                      <ChevronRight className="h-4 w-4 text-gray-400 flex-shrink-0" />
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Ghana Mobile Data Optimization Toggle */}
        <Card className="bg-green-500/10 border-green-500/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-green-500/20 flex items-center justify-center">
                  <Smartphone className="w-4 h-4 text-green-400" />
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                    🇬🇭 Low Data Mode
                  </h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Save data on MTN, Vodafone, AirtelTigo
                  </p>
                </div>
              </div>
              <Switch
                checked={lowDataMode}
                onCheckedChange={(checked) => {
                  setLowDataMode(checked);
                  localStorage.setItem('empawa_low_data_mode', checked.toString());
                  trackUserAction('toggle_setting', 'low_data_mode', { enabled: checked });
                  
                  toast({
                    title: checked ? "📱 Low Data Mode ON" : "📱 Low Data Mode OFF",
                    description: checked 
                      ? "Reducing images and animations for Ghana mobile" 
                      : "Full experience restored",
                    duration: 2000
                  });
                }}
                className="focus-ring"
                data-testid="low-data-mode-toggle"
              />
            </div>
          </CardContent>
        </Card>

        {/* Settings Sections - Compact Cards */}
        <div className="space-y-3">
          <h2 className="text-sm font-medium text-gray-700 dark:text-gray-300 px-1">All Settings</h2>
          
          {filteredSections.map((section) => (
            <Card 
              key={section.id}
              className="hover-lift cursor-pointer transition-premium"
              onClick={section.action}
              data-testid={section.testId}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {section.title}
                      </h3>
                      <Badge 
                        className={`text-xs ${getStatusColor(section.status)}`}
                        aria-label={`Status: ${section.status}`}
                      >
                        {section.status === 'active' && 'Ready'}
                        {section.status === 'secure' && 'Secure'}
                        {section.status === 'needs_setup' && 'Setup Required'}
                        {section.status === 'partial' && 'In Progress'}
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      {section.description}
                    </p>
                    
                    {/* Inline Toggle for quick settings */}
                    {section.inlineToggle && (
                      <div className="flex items-center gap-2 mt-2">
                        <Switch 
                          checked={section.inlineToggle.enabled}
                          onCheckedChange={(checked) => {
                            trackUserAction('toggle_setting', section.id, { 
                              setting: section.inlineToggle.label, 
                              enabled: checked 
                            });
                          }}
                          className="focus-ring"
                          data-testid={`toggle-${section.id}`}
                        />
                        <span className="text-xs text-gray-600 dark:text-gray-400">
                          {section.inlineToggle.label}
                        </span>
                      </div>
                    )}
                  </div>
                  <ChevronRight className="h-4 w-4 text-gray-400 flex-shrink-0" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Recently Used - Contextual shortcuts */}
        <div className="space-y-2">
          <h2 className="text-sm font-medium text-gray-700 dark:text-gray-300 px-1">Recent</h2>
          <Card className="cursor-pointer hover-lift transition-premium" data-testid="recent-payment-setup">
            <CardContent className="p-3">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-lg bg-green-500/20 flex items-center justify-center">
                  <CreditCard className="w-3 h-3 text-green-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                    MTN MoMo Setup
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Last updated 2 hours ago
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 text-gray-400" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Bottom Sheet Modals - Ghana mobile-first */}
      
      {/* Payment Setup Sheet */}
      <Dialog open={showPaymentSheet} onOpenChange={setShowPaymentSheet}>
        <DialogContent className="max-w-sm mx-auto bottom-0 translate-y-0 rounded-t-xl rounded-b-none border-t border-x-0 border-b-0">
          <DialogHeader>
            <DialogTitle className="text-left">💰 Payment Setup</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pb-4">
            <div className="flex items-center gap-3 p-3 bg-green-500/10 rounded-lg">
              <Smartphone className="h-5 w-5 text-green-500" />
              <div>
                <p className="text-sm font-medium">MTN Mobile Money</p>
                <p className="text-xs text-gray-500">*170# • Ready to receive payments</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-red-500/10 rounded-lg">
              <AlertCircle className="h-5 w-5 text-red-500" />
              <div>
                <p className="text-sm font-medium">Vodafone Cash</p>
                <p className="text-xs text-gray-500">Setup required • *110#</p>
              </div>
            </div>
            <Button 
              className="w-full focus-ring transition-premium"
              data-testid="setup-payment-method"
            >
              Add Payment Method
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Profile Setup Sheet */}
      <Dialog open={showProfileSheet} onOpenChange={setShowProfileSheet}>
        <DialogContent className="max-w-sm mx-auto bottom-0 translate-y-0 rounded-t-xl rounded-b-none border-t border-x-0 border-b-0">
          <DialogHeader>
            <DialogTitle className="text-left">🛡️ Build Trust</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pb-4">
            <div className="flex items-center gap-3 p-3 bg-amber-500/10 rounded-lg">
              <Shield className="h-5 w-5 text-amber-500" />
              <div>
                <p className="text-sm font-medium">Ghana Card Verification</p>
                <p className="text-xs text-gray-500">Boost customer confidence</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-blue-500/10 rounded-lg">
              <Users className="h-5 w-5 text-blue-500" />
              <div>
                <p className="text-sm font-medium">Customer Reviews</p>
                <p className="text-xs text-gray-500">3 reviews • 4.7 stars</p>
              </div>
            </div>
            <Button 
              className="w-full focus-ring transition-premium"
              data-testid="verify-business"
            >
              Start Verification
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Sync Center Modal */}
      <SyncCenter 
        isOpen={showSyncCenter}
        onClose={() => setShowSyncCenter(false)}
        testId="sync-center-modal"
      />
    </div>
  );
}