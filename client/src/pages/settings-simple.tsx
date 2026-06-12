import { useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, User, Bell, Shield, Moon, Sun, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/hooks/use-auth";

export default function SettingsSimple() {
  const { user } = useAuth();
  const [pushNotifications, setPushNotifications] = useState(true);
  const [priceAlerts, setPriceAlerts] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const logout = () => {
    window.location.href = '/api/logout';
  };

  const settingsGroups = [
    {
      title: "Account",
      items: [
        {
          icon: User,
          label: "Profile Information",
          description: user?.phone || "+233 XXX XXX XXX",
          action: "view",
          href: "#"
        }
      ]
    },
    {
      title: "Notifications",
      items: [
        {
          icon: Bell,
          label: "Push Notifications",
          description: "Get notified of price drops",
          action: "toggle",
          checked: pushNotifications,
          onChange: setPushNotifications
        },
        {
          icon: Bell,
          label: "Price Alerts",
          description: "SMS alerts for your saved products",
          action: "toggle",
          checked: priceAlerts,
          onChange: setPriceAlerts
        }
      ]
    },
    {
      title: "Appearance",
      items: [
        {
          icon: darkMode ? Moon : Sun,
          label: "Dark Mode",
          description: "Switch to dark theme",
          action: "toggle",
          checked: darkMode,
          onChange: setDarkMode
        }
      ]
    },
    {
      title: "Security & Privacy",
      items: [
        {
          icon: Shield,
          label: "Privacy Policy",
          description: "How we protect your data",
          action: "view",
          href: "#"
        },
        {
          icon: Shield,
          label: "Terms of Service",
          description: "User agreement and terms",
          action: "view",
          href: "#"
        }
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 pb-24">
      <div className="max-w-md mx-auto">
        
        {/* Header */}
        <div className="bg-white dark:bg-gray-900 border-b p-4">
          <div className="flex items-center space-x-3">
            <Link href="/me">
              <Button variant="ghost" size="sm" className="p-2">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold">Settings</h1>
              <p className="text-sm text-muted-foreground">Account & privacy</p>
            </div>
          </div>
        </div>

        {/* Settings Groups */}
        <div className="p-4 space-y-6">
          {settingsGroups.map((group, groupIndex) => (
            <div key={groupIndex}>
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                {group.title}
              </h2>
              <Card>
                <CardContent className="p-0">
                  {group.items.map((item, itemIndex) => (
                    <div
                      key={itemIndex}
                      className={`flex items-center justify-between p-4 ${
                        itemIndex < group.items.length - 1 ? 'border-b' : ''
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="flex-shrink-0">
                          <item.icon className="w-5 h-5 text-muted-foreground" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-sm">{item.label}</h3>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {item.description}
                          </p>
                        </div>
                      </div>
                      
                      {item.action === "toggle" && (
                        <Switch
                          checked={item.checked}
                          onCheckedChange={item.onChange}
                          className="ml-4"
                        />
                      )}
                      
                      {item.action === "view" && (
                        <Button variant="ghost" size="sm" className="text-xs">
                          View
                        </Button>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          ))}

          {/* Logout Section */}
          <Card className="border-red-200">
            <CardContent className="p-4">
              <Button 
                variant="ghost" 
                className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
                onClick={logout}
              >
                <LogOut className="w-5 h-5 mr-3" />
                Log Out
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}