import React from 'react';
import { Link } from 'wouter';
import { 
  MessageSquare, 
  Calendar, 
  Bell, 
  Settings, 
  HelpCircle, 
  User, 
  CreditCard,
  Shield,
  Heart,
  Users,
  BarChart3,
  ChevronRight,
  Phone,
  Mail,
  LogOut
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/contexts/AuthContext';
import { useQuery } from '@tanstack/react-query';

export default function BuyerMoreUnified() {
  const { user, logout } = useAuth();
  
  // Get unread counts for badges
  const { data: conversations = [] } = useQuery({
    queryKey: ['/api/conversations'],
    enabled: !!user
  });
  
  const unreadCount = Array.isArray(conversations) ? conversations.reduce((sum: number, conv: any) => sum + (conv.unreadCount || 0), 0) : 0;

  const menuSections = [
    {
      title: "Communication",
      items: [
        {
          icon: MessageSquare,
          label: "Messages",
          description: "Chat with sellers and get help",
          href: "/messages",
          badge: unreadCount > 0 ? unreadCount : undefined,
          color: "text-blue-600"
        },
        {
          icon: Calendar,
          label: "Reservations",
          description: "Your reserved items and deliveries",
          href: "/reservations",
          color: "text-green-600"
        }
      ]
    },
    {
      title: "Account & Preferences",
      items: [
        {
          icon: Bell,
          label: "Price Alerts",
          description: "Manage your price notifications",
          href: "/alerts",
          color: "text-orange-600"
        },
        {
          icon: CreditCard,
          label: "Payment Methods",
          description: "Mobile money and payment options",
          href: "/money",
          color: "text-purple-600"
        },
        {
          icon: Settings,
          label: "Settings",
          description: "Account preferences and privacy",
          href: "/settings-simple",
          color: "text-gray-600"
        }
      ]
    },
    {
      title: "Advanced Features",
      items: [
        {
          icon: BarChart3,
          label: "Credit Insights",
          description: "Your financial profile and score",
          href: "/credit-insights",
          color: "text-indigo-600",
          badge: "Pro"
        },
        {
          icon: Users,
          label: "Community",
          description: "Connect with other smart buyers",
          href: "/community-milestones",
          color: "text-pink-600"
        },
        {
          icon: Heart,
          label: "Favorites",
          description: "Your saved sellers and products",
          href: "/favorites",
          color: "text-red-600"
        }
      ]
    },
    {
      title: "Support & Help",
      items: [
        {
          icon: HelpCircle,
          label: "Help Center",
          description: "FAQs and tutorials",
          href: "/support",
          color: "text-emerald-600"
        },
        {
          icon: Phone,
          label: "Contact Support",
          description: "Get help from our team",
          href: "/contact",
          color: "text-yellow-600"
        },
        {
          icon: Shield,
          label: "Safety & Trust",
          description: "Report issues and safety tips",
          href: "/safety",
          color: "text-blue-800"
        }
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20">
      <div className="max-w-2xl mx-auto p-4 space-y-6">
        
        {/* User Profile Header */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-blue-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                {user?.name?.charAt(0) || user?.phone?.slice(-2) || '👤'}
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  {user?.name || 'Smart Buyer'}
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {user?.phone || 'Your Empawa account'}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <Badge className="bg-green-100 text-green-800 text-xs">Active Saver</Badge>
                  <Badge className="bg-blue-100 text-blue-800 text-xs">Verified</Badge>
                </div>
              </div>
              <Link href="/profile">
                <Button variant="outline" size="sm">
                  Edit
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Menu Sections */}
        {menuSections.map((section, sectionIndex) => (
          <Card key={sectionIndex}>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">{section.title}</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-1">
                {section.items.map((item, itemIndex) => (
                  <Link key={itemIndex} href={item.href}>
                    <div className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer group">
                      <div className={`w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center ${item.color}`}>
                        <item.icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium text-gray-900 dark:text-white">
                            {item.label}
                          </h3>
                          {item.badge && (
                            <Badge 
                              variant="secondary" 
                              className={`text-xs ${
                                typeof item.badge === 'number' 
                                  ? 'bg-red-100 text-red-800' 
                                  : 'bg-blue-100 text-blue-800'
                              }`}
                            >
                              {item.badge}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {item.description}
                        </p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300" />
                    </div>
                  </Link>
                ))}
              </div>
              {sectionIndex < menuSections.length - 1 && (
                <Separator className="mt-4" />
              )}
            </CardContent>
          </Card>
        ))}

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <Link href="/price-check">
                <Button variant="outline" className="w-full h-auto p-4 flex flex-col gap-2">
                  <BarChart3 className="w-6 h-6 text-blue-600" />
                  <span className="text-sm">Check Prices</span>
                </Button>
              </Link>
              <Link href="/create-alert">
                <Button variant="outline" className="w-full h-auto p-4 flex flex-col gap-2">
                  <Bell className="w-6 h-6 text-orange-600" />
                  <span className="text-sm">Set Alert</span>
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* App Info & Logout */}
        <Card>
          <CardContent className="p-6">
            <div className="text-center space-y-4">
              <div className="text-sm text-gray-600 dark:text-gray-400">
                🇬🇭 <strong>Empawa</strong> • Smart buying for smart Ghanaians
              </div>
              <div className="text-xs text-gray-500">
                Version 2.0 • Made with ❤️ in Ghana
              </div>
              <Separator />
              <Button 
                variant="outline" 
                className="w-full text-red-600 hover:text-red-700 hover:bg-red-50"
                onClick={async () => {
                  try {
                    await logout();
                  } catch (error) {
                    console.error('Logout failed:', error);
                  }
                }}
                data-testid="button-sign-out"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}