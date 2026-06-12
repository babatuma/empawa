import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  User, 
  Store,
  Bell, 
  Settings, 
  LogOut, 
  Phone,
  ChevronRight,
  CreditCard,
  BarChart3,
  Shield,
  DollarSign
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";

export default function SellerSettings() {
  const { user } = useAuth();
  
  const logout = () => {
    window.location.href = '/api/logout';
  };

  const { data: stats } = useQuery({
    queryKey: ['/api/seller-stats'],
    queryFn: () => Promise.resolve({
      totalRevenue: 1247.50,
      creditOwed: 340.75,
      trustScore: 78,
      totalCustomers: 45
    }),
  });

  const quickActions = [
    {
      icon: Store,
      label: "Back to Sales",
      href: "/seller",
      description: "Return to operations dashboard",
      color: "text-emerald-500"
    },
    {
      icon: DollarSign,
      label: "Who Owes Me", 
      href: "/seller/receivables",
      description: "Check money coming in",
      color: "text-blue-500"
    },
    {
      icon: Shield,
      label: "Trust Score",
      href: "/dynamic-credit-score",
      description: `${stats?.trustScore || 0}/100 - Building trust!`,
      color: "text-purple-500"
    }
  ];

  const businessTools = [
    {
      icon: BarChart3,
      label: "Business Analytics",
      href: "/financial-hub",
      description: "Track performance & insights",
      color: "text-green-500"
    },
    {
      icon: CreditCard,
      label: "Credit Management",
      href: "/credit-ledger",
      description: "Monitor lending & payments",
      color: "text-blue-500"
    },
    {
      icon: Settings,
      label: "Payment Reminders",
      href: "/payment-reminders",
      description: "Automated customer follow-ups",
      color: "text-orange-500"
    }
  ];

  const accountItems = [
    {
      icon: User,
      label: "Profile Info",
      action: () => {},
      description: "Update your personal details",
      color: "text-gray-500"
    },
    {
      icon: Phone,
      label: "Phone Number",
      action: () => {},
      description: user?.phone || "Not set",
      color: "text-gray-500"
    },
    {
      icon: Bell,
      label: "Notifications",
      href: "/notifications",
      description: "SMS reminders & alerts",
      color: "text-orange-500"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 pb-24">
      <div className="max-w-md mx-auto space-y-6">
        
        {/* Profile Header */}
        <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white border-0 rounded-none md:rounded-b-xl">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <Avatar className="w-16 h-16 border-2 border-white/20">
                <AvatarFallback className="bg-white/20 text-white text-lg font-bold">
                  {user?.name?.charAt(0) || 'S'}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h1 className="text-xl font-bold">{user?.name || 'Seller'}</h1>
                <div className="text-green-100">{user?.phone}</div>
                <div className="flex items-center space-x-2 mt-1">
                  <Shield className="w-4 h-4" />
                  <span className="text-sm text-green-100">Verified Seller</span>
                </div>
              </div>
            </div>
            
            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-white/20">
              <div>
                <div className="text-lg font-bold">GH₵{stats?.totalRevenue?.toFixed(2) || '0.00'}</div>
                <div className="text-xs text-green-100">Total Revenue</div>
              </div>
              <div>
                <div className="text-lg font-bold">{stats?.totalCustomers || 0}</div>
                <div className="text-xs text-green-100">Customers</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardContent className="p-4">
            <h2 className="font-medium mb-3 text-gray-700">Quick Actions</h2>
            <div className="space-y-2">
              {quickActions.map((item) => (
                <Link key={item.href} href={item.href}>
                  <div className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg cursor-pointer">
                    <div className="flex items-center space-x-3">
                      <item.icon className={`w-5 h-5 ${item.color}`} />
                      <div>
                        <div className="font-medium text-sm">{item.label}</div>
                        <div className="text-xs text-gray-500">{item.description}</div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Business Tools - NEW SECTION */}
        <Card>
          <CardContent className="p-4">
            <h2 className="font-medium mb-3 text-gray-700">Business Management</h2>
            <div className="space-y-2">
              {businessTools.map((item) => (
                <Link key={item.href} href={item.href}>
                  <div className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg cursor-pointer">
                    <div className="flex items-center space-x-3">
                      <item.icon className={`w-5 h-5 ${item.color}`} />
                      <div>
                        <div className="font-medium text-sm">{item.label}</div>
                        <div className="text-xs text-gray-500">{item.description}</div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Account Management */}
        <Card>
          <CardContent className="p-4">
            <h2 className="font-medium mb-3 text-gray-700">Account Settings</h2>
            <div className="space-y-2">
              {accountItems.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg cursor-pointer">
                  <div className="flex items-center space-x-3">
                    <item.icon className={`w-5 h-5 ${item.color}`} />
                    <div>
                      <div className="font-medium text-sm">{item.label}</div>
                      <div className="text-xs text-gray-500">{item.description}</div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Logout Button */}
        <Card className="border-red-200 dark:border-red-800">
          <CardContent className="p-4">
            <Button 
              variant="ghost" 
              className="w-full text-red-600 hover:text-red-700 hover:bg-red-50"
              onClick={logout}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}