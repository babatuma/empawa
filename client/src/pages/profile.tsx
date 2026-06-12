import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { 
  ArrowLeft, 
  User, 
  Phone, 
  Mail, 
  MapPin, 
  Star, 
  Shield, 
  Settings, 
  LogOut, 
  Edit, 
  CreditCard,
  Wallet,
  TrendingUp,
  Building2,
  Bell,
  Lock,
  HelpCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";

// Format currency helper
const formatCurrency = (amount: number) => `GH₵${amount.toFixed(2)}`;

interface UserProfile {
  id: number;
  name: string;
  phone: string;
  email?: string;
  location?: string;
  role: 'buyer' | 'seller';
  avatar?: string;
  isVerified: boolean;
  creditScore?: number;
  joinDate: string;
  stats?: {
    totalSales?: number;
    totalPurchases?: number;
    averageRating?: number;
    reviewCount?: number;
  };
  preferences: {
    notifications: boolean;
    smsAlerts: boolean;
    emailAlerts: boolean;
    priceAlerts: boolean;
  };
}

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: profile, isLoading } = useQuery<UserProfile>({
    queryKey: ['/api/profile'],
    queryFn: () => Promise.resolve({
      id: user?.id || 1,
      name: user?.name || 'Akosua Mensah',
      phone: user?.phone || '+233244123456',
      email: 'akosua@gmail.com',
      location: 'Accra, Ghana',
      role: user?.role || 'seller',
      avatar: '/api/placeholder/120/120',
      isVerified: true,
      creditScore: user?.role === 'seller' ? 72 : undefined,
      joinDate: '2024-01-15',
      stats: user?.role === 'seller' ? {
        totalSales: 2450.00,
        totalPurchases: 0,
        averageRating: 4.8,
        reviewCount: 127
      } : {
        totalSales: 0,
        totalPurchases: 850.30,
        averageRating: 0,
        reviewCount: 0
      },
      preferences: {
        notifications: true,
        smsAlerts: true,
        emailAlerts: false,
        priceAlerts: true
      }
    })
  });

  const updatePreferencesMutation = useMutation({
    mutationFn: async (preferences: UserProfile['preferences']) => {
      return apiRequest('/api/profile/preferences', 'PATCH', { preferences });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/profile'] });
      toast({
        title: "✅ Settings Updated",
        description: "Your preferences have been saved.",
      });
    },
  });

  const handlePreferenceChange = (key: string, value: boolean) => {
    if (!profile) return;
    
    const newPreferences = {
      ...profile.preferences,
      [key]: value
    };
    
    updatePreferencesMutation.mutate(newPreferences);
  };

  const handleLogout = () => {
    if (confirm('Are you sure you want to log out?')) {
      logout();
      window.location.href = '/';
    }
  };

  if (isLoading || !profile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 pb-20">
        <div className="max-w-md mx-auto p-4">
          <div className="h-32 bg-gray-200 rounded-xl animate-pulse mb-4"></div>
          <div className="space-y-3">
            <div className="h-16 bg-gray-200 rounded-xl animate-pulse"></div>
            <div className="h-16 bg-gray-200 rounded-xl animate-pulse"></div>
            <div className="h-16 bg-gray-200 rounded-xl animate-pulse"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 pb-20">
      <div className="max-w-md mx-auto p-4 space-y-6">
        
        {/* Profile Header - Like CashApp's Account Overview */}
        <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <Link href="/seller">
                <Button variant="ghost" size="sm" className="text-white hover:bg-white/20">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <h1 className="text-xl font-bold">Account</h1>
              <Button variant="ghost" size="sm" className="text-white hover:bg-white/20">
                <Settings className="w-5 h-5" />
              </Button>
            </div>
            
            <div className="flex items-center space-x-4 mb-6">
              <div className="relative">
                <Avatar className="w-20 h-20 border-4 border-white/30">
                  <AvatarImage src={profile.avatar} alt={profile.name} />
                  <AvatarFallback className="bg-white/20 text-white text-2xl">
                    {profile.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                {profile.isVerified && (
                  <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                    <Shield className="w-4 h-4 text-white" />
                  </div>
                )}
              </div>
              
              <div className="flex-1">
                <h2 className="text-2xl font-bold">{profile.name}</h2>
                <div className="flex items-center space-x-2 text-green-100">
                  <Badge variant="secondary" className="bg-white/20 text-white">
                    {profile.role === 'seller' ? 'Seller' : 'Buyer'}
                  </Badge>
                  {profile.isVerified && (
                    <Badge variant="secondary" className="bg-blue-500/80 text-white">
                      Verified
                    </Badge>
                  )}
                </div>
                <div className="flex items-center space-x-1 mt-2 text-sm text-green-100">
                  <Phone className="w-4 h-4" />
                  <span>{profile.phone}</span>
                </div>
              </div>
            </div>

            {/* Key Stats - Like CashApp's Balance Display */}
            {profile.role === 'seller' ? (
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold">{formatCurrency(profile.stats?.totalSales || 0)}</div>
                  <div className="text-sm text-green-100">Total Sales</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">{profile.creditScore || 0}</div>
                  <div className="text-sm text-green-100">Credit Score</div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold">{formatCurrency(profile.stats?.totalPurchases || 0)}</div>
                  <div className="text-sm text-green-100">Total Purchases</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">15</div>
                  <div className="text-sm text-green-100">Price Checks</div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {profile.role === 'seller' ? (
              <>
                <Link href="/seller/record-sale">
                  <Button variant="outline" className="w-full h-14 justify-start border-2 hover:border-green-400">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                        <CreditCard className="w-5 h-5 text-green-600" />
                      </div>
                      <div className="text-left">
                        <p className="font-semibold">Record Sale</p>
                        <p className="text-sm text-muted-foreground">Add new transaction</p>
                      </div>
                    </div>
                  </Button>
                </Link>
                <Link href="/money-hub">
                  <Button variant="outline" className="w-full h-14 justify-start border-2 hover:border-blue-400">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                        <Wallet className="w-5 h-5 text-blue-600" />
                      </div>
                      <div className="text-left">
                        <p className="font-semibold">Money Hub</p>
                        <p className="text-sm text-muted-foreground">View financial overview</p>
                      </div>
                    </div>
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Link href="/price-check-hub">
                  <Button variant="outline" className="w-full h-14 justify-start border-2 hover:border-green-400">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                        <TrendingUp className="w-5 h-5 text-green-600" />
                      </div>
                      <div className="text-left">
                        <p className="font-semibold">Check Prices</p>
                        <p className="text-sm text-muted-foreground">Find best deals</p>
                      </div>
                    </div>
                  </Button>
                </Link>
                <Link href="/seller-discovery">
                  <Button variant="outline" className="w-full h-14 justify-start border-2 hover:border-blue-400">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                        <Building2 className="w-5 h-5 text-blue-600" />
                      </div>
                      <div className="text-left">
                        <p className="font-semibold">Find Sellers</p>
                        <p className="text-sm text-muted-foreground">Discover nearby vendors</p>
                      </div>
                    </div>
                  </Button>
                </Link>
              </>
            )}
          </CardContent>
        </Card>

        {/* Account Settings */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Account Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Bell className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">Push Notifications</p>
                  <p className="text-sm text-muted-foreground">Get notified about activity</p>
                </div>
              </div>
              <Switch
                checked={profile.preferences.notifications}
                onCheckedChange={(checked) => handlePreferenceChange('notifications', checked)}
                disabled={updatePreferencesMutation.isPending}
              />
            </div>
            
            <Separator />
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Phone className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">SMS Alerts</p>
                  <p className="text-sm text-muted-foreground">Payment reminders via SMS</p>
                </div>
              </div>
              <Switch
                checked={profile.preferences.smsAlerts}
                onCheckedChange={(checked) => handlePreferenceChange('smsAlerts', checked)}
                disabled={updatePreferencesMutation.isPending}
              />
            </div>
            
            <Separator />
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <TrendingUp className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">Price Alerts</p>
                  <p className="text-sm text-muted-foreground">Get notified about price changes</p>
                </div>
              </div>
              <Switch
                checked={profile.preferences.priceAlerts}
                onCheckedChange={(checked) => handlePreferenceChange('priceAlerts', checked)}
                disabled={updatePreferencesMutation.isPending}
              />
            </div>
          </CardContent>
        </Card>

        {/* Account Management */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Account</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button variant="outline" className="w-full justify-start" disabled>
              <Edit className="w-4 h-4 mr-3" />
              Edit Profile
            </Button>
            
            <Button variant="outline" className="w-full justify-start" disabled>
              <Lock className="w-4 h-4 mr-3" />
              Security Settings
            </Button>
            
            <Button variant="outline" className="w-full justify-start" disabled>
              <HelpCircle className="w-4 h-4 mr-3" />
              Help & Support
            </Button>
            
            <Separator />
            
            <Button 
              variant="outline" 
              className="w-full justify-start text-red-600 hover:text-red-700 hover:border-red-300"
              onClick={handleLogout}
              data-testid="logout-button"
            >
              <LogOut className="w-4 h-4 mr-3" />
              Log Out
            </Button>
          </CardContent>
        </Card>

        {/* Account Info */}
        <Card className="bg-gray-50 dark:bg-gray-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>Member since</span>
              <span>{new Date(profile.joinDate).toLocaleDateString()}</span>
            </div>
            <div className="flex items-center justify-between text-sm text-muted-foreground mt-2">
              <span>Account ID</span>
              <span>#{profile.id.toString().padStart(6, '0')}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}