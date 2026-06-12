import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  User, 
  Wallet, 
  Bell, 
  Settings, 
  LogOut, 
  Phone,
  ChevronRight,
  Heart,
  MessageSquare
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";

export default function BuyerMoreSimple() {
  const { user, logout } = useAuth();
  const { toast } = useToast();


  const { data: stats } = useQuery({
    queryKey: ['/api/buyer-stats'],
    queryFn: () => Promise.resolve({
      totalSaved: 45.50,
      activeAlerts: 2,
      totalMessages: 8
    }),
  });

  const menuItems = [
    {
      icon: Heart,
      label: "My Alerts",
      href: "/me/alerts",
      description: `${stats?.activeAlerts || 0} active`,
      color: "text-red-500"
    },
    {
      icon: MessageSquare,
      label: "Messages",
      href: "/messages",
      description: `${stats?.totalMessages || 0} conversations`,
      color: "text-purple-500"
    },
    {
      icon: Wallet,
      label: "Money",
      href: "/money",
      description: `GH₵${stats?.totalSaved?.toFixed(2) || '0.00'} saved`,
      color: "text-green-500"
    },
    {
      icon: Bell,
      label: "Notifications",
      href: "/notifications",
      description: "Manage alerts",
      color: "text-blue-500"
    },
    {
      icon: Settings,
      label: "Settings",
      href: "/settings",
      description: "Account & privacy",
      color: "text-gray-500"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 pb-24">
      <div className="max-w-md mx-auto">
        
        {/* Profile Header - Clean like Cash App */}
        <div className="bg-white dark:bg-gray-900 p-6">
          <div className="flex items-center space-x-4">
            <Avatar className="w-16 h-16">
              <AvatarFallback className="text-lg font-semibold bg-green-100 text-green-700">
                {user?.name?.split(' ').map(n => n[0]).join('') || 'U'}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h2 className="text-xl font-bold">{user?.name || 'User'}</h2>
              <div className="flex items-center text-sm text-muted-foreground">
                <Phone className="w-4 h-4 mr-1" />
                {user?.phone || '+233 XXX XXX XXX'}
              </div>
            </div>
          </div>
          
          {/* Quick Stats */}
          <div className="grid grid-cols-2 gap-4 mt-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">GH₵{stats?.totalSaved?.toFixed(2) || '0.00'}</div>
              <div className="text-sm text-muted-foreground">Saved This Month</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{stats?.activeAlerts || 0}</div>
              <div className="text-sm text-muted-foreground">Active Alerts</div>
            </div>
          </div>
        </div>

        {/* Menu Items - Like Uber's settings menu */}
        <div className="p-4 space-y-3">
          {menuItems.map((item, index) => (
            <Link key={index} href={item.href}>
              <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center ${item.color}`}>
                        <item.icon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-medium">{item.label}</div>
                        <div className="text-sm text-muted-foreground">{item.description}</div>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Direct HTML Link Test */}
        <div className="p-4 pt-2">
          <a 
            href="/login"
            className="w-full border border-blue-200 text-blue-600 hover:bg-blue-50 rounded-md px-4 py-2 flex items-center justify-center gap-2 transition-colors cursor-pointer mb-4 block text-center text-decoration-none"
          >
            HTML Link Test (should work)
          </a>
        </div>

        {/* Simple Logout Link */}
        <div className="p-4 pt-0">
          <a
            href="/login?logout=true"
            className="w-full border border-red-200 text-red-600 hover:bg-red-50 rounded-md px-4 py-2 flex items-center justify-center gap-2 transition-colors cursor-pointer block text-center text-decoration-none"
            data-testid="link-logout"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </a>
        </div>

        {/* Version Info */}
        <div className="text-center text-xs text-muted-foreground p-4">
          Empawa v1.0 • Made in Ghana 🇬🇭
        </div>
      </div>
    </div>
  );
}