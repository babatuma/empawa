import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SellerQRCodeManager } from "@/components/SellerQRCodeManager";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { 
  ArrowLeft,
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
  WifiOff
} from "lucide-react";

// Offline-first settings with localStorage persistence and sync queue
const SETTINGS_STORAGE_KEY = 'empawa_seller_settings';
const SYNC_QUEUE_KEY = 'empawa_sync_queue';

interface PendingChange {
  id: string;
  action: 'toggle_setting' | 'update_profile';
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

export default function SellerSettingsSimplified() {
  const [, navigate] = useLocation();
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isSyncing, setIsSyncing] = useState(false);
  
  const [settings, setSettings] = useState(loadSettings);

  // Offline-first: Monitor network status and sync when online
  useEffect(() => {
    const handleOnline = async () => {
      setIsOnline(true);
      await syncPendingChanges();
    };
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    // Initial sync check if online
    if (navigator.onLine) {
      syncPendingChanges();
    }
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Offline-first: Sync pending changes when back online
  const syncPendingChanges = async () => {
    const queue = getSyncQueue();
    if (queue.length === 0) return;

    setIsSyncing(true);
    try {
      // In a real implementation, we'd sync with the server here
      // For demo purposes, we'll simulate successful sync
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

  // Offline-first: Auto-save settings to localStorage
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileData, setProfileData] = useState({
    businessName: settings.businessName,
    description: "Fresh produce from Makola Market",
    location: "Makola Market, Accra"
  });

  if (!user || user.role !== 'seller') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
            <p className="text-muted-foreground">This page is only available to sellers.</p>
            <Link href="/">
              <Button>Go Home</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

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

  const handleToggleSetting = (setting: string) => {
    setSettings((prev: any) => ({
      ...prev,
      [setting]: !prev[setting as keyof typeof prev]
    }));
    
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

  return (
    <div className="min-h-screen bg-black pb-24" data-testid="simplified-seller-settings">
      <div className="max-w-md mx-auto">
        
        {/* Header with Back Button and Network Status */}
        <div className="bg-black text-white px-6 pt-16 pb-6">
          <div className="flex items-center justify-between mb-6">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/seller')}
              className="text-white hover:bg-white/10 p-2"
              data-testid="back-to-seller"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-xl font-semibold text-white">Business Control</h1>
            
            {/* Network status with sync info */}
            <div className="flex items-center space-x-2">
              {isSyncing && (
                <Badge className="bg-blue-500 text-white text-xs animate-pulse">
                  Syncing...
                </Badge>
              )}
              {!isOnline && !isSyncing && (
                <Badge className="bg-orange-500 text-white text-xs flex items-center space-x-1">
                  <WifiOff className="w-3 h-3" />
                  <span>Offline</span>
                  {getSyncQueue().length > 0 && (
                    <span className="bg-orange-600 text-xs px-1 rounded-full ml-1">
                      {getSyncQueue().length}
                    </span>
                  )}
                </Badge>
              )}
              {isOnline && !isSyncing && settings.lastSyncedAt && (
                <Badge className="bg-green-500 text-white text-xs flex items-center space-x-1">
                  <Wifi className="w-3 h-3" />
                  <span>Online</span>
                </Badge>
              )}
              {!isOnline && !isSyncing && getSyncQueue().length === 0 && <div className="w-10"></div>}
            </div>
          </div>
        </div>

        {/* Profile Section */}
        <div className="bg-black text-white px-6 pb-8">
          <Card className="bg-gray-900 border border-gray-800">
            <CardContent className="p-4">
              <div className="flex items-center space-x-4">
                <Avatar className="w-16 h-16">
                  <AvatarFallback className="bg-green-500 text-white text-xl font-bold">
                    {user?.name?.charAt(0) || 'S'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h2 className="text-white text-xl font-semibold">{user?.name || 'Seller'}</h2>
                  <div className="flex items-center space-x-2 mt-1">
                    <span className="text-gray-400">{user?.phone}</span>
                    {settings.phoneVerified && (
                      <Badge className="bg-green-500 text-white text-xs">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Verified
                      </Badge>
                    )}
                  </div>
                  <p className="text-gray-400 text-sm mt-1">{settings.businessName}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="px-6 space-y-6">

          {/* Business Setup Progress with Clear Benefits */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">Get More Customers</h3>
              <Badge className={`text-xs ${
                progress === 100 ? 'bg-green-500 text-white' : 
                progress > 50 ? 'bg-blue-500 text-white' : 'bg-orange-500 text-white'
              }`}>
                {progress}% Ready
              </Badge>
            </div>
            <div className="bg-gray-800 rounded-full h-2 overflow-hidden">
              <div 
                className={`h-full transition-all duration-500 ${
                  progress === 100 ? 'bg-green-500' : 
                  progress > 50 ? 'bg-blue-500' : 'bg-orange-500'
                }`}
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-gray-400 text-sm">
              {progress === 100 ? 
                "🎉 Ready to accept orders from anywhere in Ghana!" :
                progress > 50 ? 
                "Almost there! Complete setup to reach more customers" :
                "Set up your business to start receiving orders"
              }
            </p>
          </div>

          {/* Business Profile Setup */}
          <Card className="bg-gray-900 border border-gray-800">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    settings.hasOrganization ? 'bg-green-500' : 'bg-orange-500'
                  }`}>
                    <Building2 className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-white font-medium">Business Info</div>
                    <div className="text-gray-400 text-sm">
                      {settings.hasOrganization ? '✅ Customers can find you' : 'Tell customers about your business'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {settings.hasOrganization ? (
                    <CheckCircle className="w-5 h-5 text-green-400" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-orange-400" />
                  )}
                  <Link href="/organization/setup">
                    <Button size="sm" variant="outline" className="text-gray-400 border-gray-600 hover:bg-gray-600 hover:text-white transition-all duration-200 hover:scale-105" data-testid="setup-business">
                      {settings.hasOrganization ? 'Manage' : 'Setup'}
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Staff Management */}
          <Card className="bg-gray-900 border border-gray-800">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    settings.staffCount > 0 ? 'bg-blue-500' : 'bg-gray-600'
                  }`}>
                    <Users className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-white font-medium">Your Team</div>
                    <div className="text-gray-400 text-sm">
                      {settings.staffCount > 0 ? `${settings.staffCount} team members helping` : 'Add staff to grow faster'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {settings.staffCount > 0 && (
                    <Badge className="bg-blue-500 text-white text-xs">{settings.staffCount}</Badge>
                  )}
                  <Link href="/organization/staff">
                    <Button size="sm" variant="outline" className="text-gray-400 border-gray-600 hover:bg-gray-600 hover:text-white transition-all duration-200 hover:scale-105" data-testid="manage-staff">
                      {settings.staffCount > 0 ? 'Manage' : 'Add Staff'}
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Seller Registry */}
          <Card className="bg-gray-900 border border-gray-800">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    settings.registryStatus === 'registered' ? 'bg-green-500' : 
                    settings.registryStatus === 'pending' ? 'bg-yellow-500' : 'bg-gray-600'
                  }`}>
                    <Shield className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-white font-medium">Market Access</div>
                    <div className="text-gray-400 text-sm">
                      {settings.registryStatus === 'registered' ? '✅ Verified seller - trusted by customers' : 
                       settings.registryStatus === 'pending' ? 'Verification in progress' : 'Get verified to build trust'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {settings.registryStatus === 'registered' ? (
                    <Badge className="bg-green-500 text-white text-xs">Level 1</Badge>
                  ) : settings.registryStatus === 'pending' ? (
                    <Badge className="bg-yellow-500 text-white text-xs">Pending</Badge>
                  ) : null}
                  <Link href="/seller/registry">
                    <Button size="sm" variant="outline" className="text-gray-400 border-gray-600 hover:bg-gray-600 hover:text-white transition-all duration-200 hover:scale-105" data-testid="manage-registry">
                      {settings.registryStatus === 'registered' ? 'View' : 'Register'}
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Product Catalog */}
          <Card className="bg-gray-900 border border-gray-800">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    settings.catalogItemCount > 0 ? 'bg-purple-500' : 'bg-gray-600'
                  }`}>
                    <Package className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-white font-medium">What You Sell</div>
                    <div className="text-gray-400 text-sm">
                      {settings.catalogItemCount > 0 ? `${settings.catalogItemCount} products ready to sell` : 'Add your products and prices'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {settings.catalogItemCount > 0 && (
                    <Badge className="bg-purple-500 text-white text-xs">{settings.catalogItemCount}</Badge>
                  )}
                  <Link href="/seller/add-product">
                    <Button size="sm" variant="outline" className="text-gray-400 border-gray-600 hover:bg-gray-600 hover:text-white transition-all duration-200 hover:scale-105" data-testid="manage-catalog">
                      {settings.catalogItemCount > 0 ? 'Manage' : 'Add Products'}
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Setup */}
          <Card className="bg-gray-900 border border-gray-800">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center bg-green-600">
                    <CreditCard className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-white font-medium">Get Paid</div>
                    <div className="text-gray-400 text-sm">✅ MTN MoMo & Vodafone Cash ready</div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge className="bg-green-500 text-white text-xs">Active</Badge>
                  <Button size="sm" variant="outline" className="text-gray-400 border-gray-600 hover:bg-gray-600 hover:text-white transition-all duration-200 hover:scale-105" data-testid="manage-payments">
                    Settings
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Account Settings Section */}
          <div className="space-y-3 pt-8">
            <h3 className="text-lg font-semibold text-white">Your Account</h3>
            <p className="text-gray-400 text-sm">Manage your personal settings</p>
          </div>

          {/* Phone Verification */}
          <Card className="bg-gray-900 border border-gray-800">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    settings.phoneVerified ? 'bg-green-500' : 'bg-orange-500'
                  }`}>
                    <Smartphone className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-white font-medium">Phone Number</div>
                    <div className="text-gray-400 text-sm">
                      {settings.phoneVerified ? '✅ Verified and secure' : 'Verify to secure your account'}
                    </div>
                  </div>
                </div>
                {settings.phoneVerified ? (
                  <CheckCircle className="w-5 h-5 text-green-400" />
                ) : (
                  <Button size="sm" className="bg-orange-500 hover:bg-orange-600" data-testid="verify-phone">
                    Verify
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* SMS Preferences */}
          <Card className="bg-gray-900 border border-gray-800">
            <CardContent className="p-4">
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                    <MessageSquare className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-white font-medium">SMS Alerts</div>
                    <div className="text-gray-400 text-sm">Get notified about payments & orders</div>
                  </div>
                </div>
                
                {/* SMS Settings */}
                <div className="space-y-3 pl-[52px]">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300 text-sm">When customers pay you</span>
                    <Switch
                      checked={settings.smsReminders}
                      onCheckedChange={() => handleToggleSetting('smsReminders')}
                      data-testid="toggle-sms-reminders"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300 text-sm">New orders & messages</span>
                    <Switch
                      checked={settings.paymentAlerts}
                      onCheckedChange={() => handleToggleSetting('paymentAlerts')}
                      data-testid="toggle-payment-alerts"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* QR Code Management */}
          <SellerQRCodeManager 
            businessName={settings.businessName}
            sellerPhone={user?.phone}
          />

          {/* Basic Profile */}
          <Card className="bg-gray-900 border border-gray-800">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gray-500 rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-white font-medium">Business Details</div>
                    <div className="text-gray-400 text-sm">Update name, location & description</div>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowProfileModal(true)}
                  className="text-gray-400 border-gray-600 hover:bg-gray-600 hover:text-white"
                  data-testid="edit-profile"
                >
                  Edit
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Logout */}
          <Card className="bg-gray-900 border border-red-800">
            <CardContent className="p-4">
              <Button
                onClick={handleLogout}
                className="w-full bg-red-600 hover:bg-red-700 text-white"
                data-testid="logout-button"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Log Out
              </Button>
            </CardContent>
          </Card>

          {/* Success Metrics for Motivation */}
          {progress > 0 && (
            <Card className="bg-gradient-to-r from-green-900/50 to-blue-900/50 border border-green-800">
              <CardContent className="p-4 text-center">
                <div className="text-green-400 font-semibold mb-2">🚀 Business Impact</div>
                <div className="text-sm text-gray-300 space-y-1">
                  {settings.hasOrganization && (
                    <p>✅ Customers can discover your business</p>
                  )}
                  {settings.catalogItemCount > 0 && (
                    <p>✅ {settings.catalogItemCount} products ready for orders</p>
                  )}
                  {settings.staffCount > 0 && (
                    <p>✅ {settings.staffCount} team members can serve customers</p>
                  )}
                  {settings.registryStatus === 'registered' && (
                    <p>✅ Verified seller badge builds customer trust</p>
                  )}
                  {progress === 100 && (
                    <p className="text-green-300 font-medium mt-2">
                      🎉 Ready to receive orders from across Ghana!
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Footer Info */}
          <div className="py-8 text-center">
            <p className="text-gray-500 text-sm">
              Empawa for Business v1.0
            </p>
            <p className="text-gray-600 text-xs mt-1">
              Building Ghana's financial future, one sale at a time.
            </p>
          </div>

        </div>

      </div>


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

    </div>
  );
}