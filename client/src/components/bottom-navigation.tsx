import { useLocation, Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { useFeatureFlag } from "@/lib/feature-flags";
import { createAuthUrl } from "@/lib/auth-helpers";

import { 
  Search, 
  TrendingUp, 
  ShoppingBag, 
  MessageSquare, 
  Store,
  DollarSign,
  CreditCard,
  Home,
  History,
  Settings,
  Users,
  Coins,
  Clock,
  Zap,
  BarChart3,
  AlertTriangle,
  UserPlus,
  MapPin
} from "lucide-react";

export function BottomNavigation() {
  const [location] = useLocation();
  const { user } = useAuth();
  
  // Feature flags for simplified UI
  const simplifiedSellerUI = useFeatureFlag('FF_SIMPLIFIED_SELLER_UI');
  const debtTracking = useFeatureFlag('FF_DEBT_TRACKING');
  
  // FIXED: Always call all hooks in the same order, use enabled prop to control execution
  // Get unread message count for badges
  const { data: conversations = [] } = useQuery({
    queryKey: ['/api/conversations'],
    enabled: !!user
  });
  
  // Check for active reference codes for badge - ONLY for buyer users
  const { data: referenceCodes = [] } = useQuery({
    queryKey: ['/api/reference-transactions/buyer'],
    enabled: !!user && user.role === 'buyer'
  });
  
  // Get user coin balance for context awareness
  const { data: userProfile } = useQuery({
    queryKey: ['/api/user/profile'],
    enabled: !!user && user.role === 'buyer'
  });
  
  // Robust seller ID extraction with validation (no unsafe fallbacks)
  const extractSellerId = (): string | null => {
    // Priority order: route params > URL parsing > localStorage > null
    if (location.includes('/seller/')) {
      const match = location.match(/\/seller\/([^\/\?]+)/);
      const id = match?.[1];
      return id && !isNaN(Number(id)) ? id : null;
    }
    if (location.includes('/order/')) {
      const match = location.match(/\/order\/([^\/\?]+)/);
      const id = match?.[1];
      return id && !isNaN(Number(id)) ? id : null;
    }
    return null;
  };

  const sellerId = extractSellerId();
  const isOrderContext = location.includes('/order') || location.includes('/seller/');
  
  // Get queue status for context indicator (only when we have a valid seller ID)
  const { data: queueStatus } = useQuery<{
    position: number;
    estimatedWaitTime: number;
    currentQueueLength: number;
    averageServiceTime: number;
  }>({
    queryKey: ['/api/queue/status', sellerId],
    enabled: !!(sellerId && isOrderContext),
    refetchInterval: 10000 // Update every 10 seconds
  });

  // FIXED: Move ambassador hooks to top level - always call, control with enabled
  const hasAmbassadorAccess = !!(user?.permissions?.includes('ambassador_access'));
  
  // Get ambassador-specific alerts and task counts for badge notifications
  const { data: ambassadorAlerts = [] } = useQuery({
    queryKey: ['/api/ambassador/alerts'],
    enabled: Boolean(user && hasAmbassadorAccess),
    retry: false,
    refetchOnWindowFocus: false
  });
  
  const { data: ambassadorTasks = [] } = useQuery({
    queryKey: ['/api/ambassador/tasks'],
    enabled: Boolean(user && hasAmbassadorAccess),
    retry: false,
    refetchOnWindowFocus: false
  });
  
  const unreadCount = Array.isArray(conversations) ? conversations.reduce((sum: number, conv: any) => sum + (conv.unreadCount || 0), 0) : 0;
  const activeCodesCount = Array.isArray(referenceCodes) ? referenceCodes.filter((code: any) => 
    ['pending', 'contacted', 'negotiating'].includes(code.status) && 
    new Date(code.expiresAt) > new Date()
  ).length : 0;

  // Calculate coin balance for context (with proper type safety)
  const coinBalance = userProfile && typeof userProfile === 'object' && 'totalCoinsEarned' in userProfile 
    ? parseInt((userProfile as any).totalCoinsEarned || '0') - parseInt((userProfile as any).totalCoinsSpent || '0') 
    : 0;
  
  // Navigation for logged-out users
  if (!user) {
    const navItems = [
      {
        icon: Search,
        label: "PRICES",
        href: "/",
        active: location === "/",
        testId: "nav-prices",
        color: "text-blue-600"
      },
      {
        icon: Store,
        label: "SELLERS", 
        href: "/seller-directory",
        active: location.includes("/seller-directory"),
        testId: "nav-sellers",
        color: "text-green-600"
      },
      {
        icon: MessageSquare,
        label: "HELP",
        href: "/support",
        active: location.includes("/support"),
        testId: "nav-help", 
        color: "text-purple-600"
      },
      {
        icon: TrendingUp,
        label: "LOGIN",
        href: createAuthUrl('login'),
        active: location === "/login" || location === "/signup",
        testId: "nav-login",
        color: "text-orange-600"
      }
    ];

    return (
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
        <div className="flex justify-around items-center h-16 px-2">
          {navItems.map((item) => {
            const IconComponent = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center flex-1 py-2 px-1 relative ${
                  item.active 
                    ? 'text-blue-600' 
                    : 'text-gray-600 hover:text-blue-500'
                }`}
                data-testid={item.testId}
              >
                <div className="relative">
                  <IconComponent className="w-5 h-5 mb-1" />
                </div>
                <span className="text-xs font-medium">{item.label}</span>
                {item.active && (
                  <div className="absolute bottom-0 w-6 h-0.5 bg-blue-600 rounded-full"></div>
                )}
              </Link>
            );
          })}
        </div>
      </div>
    );
  }

  // Check if user is seller to show different navigation
  if (user?.role === 'seller') {
    // SIMPLIFIED SELLER Navigation (Strategic dual-tool approach: speed + intelligence)
    if (simplifiedSellerUI) {
      const navItems = [
        {
          icon: Zap,
          label: "QUICK SALES",
          href: "/seller-record-sale-enhanced",
          active: location === "/seller-record-sale-enhanced" || location.includes("/seller-record-sale"),
          testId: "nav-quick-sales",
          color: "text-emerald-600"
        },
        {
          icon: BarChart3,
          label: "REPORTS",
          href: "/sales",
          active: location === "/sales" || location.includes("/sales/history") || location.includes("/seller/history") || location === "/seller/receivables" || location.includes("/receivables"),
          testId: "nav-reports",
          color: "text-blue-600"
        },
        {
          icon: Users,
          label: "CUSTOMERS",
          href: "/customers",
          active: location === "/customers" || location.includes("/customer-detail"),
          testId: "nav-customers",
          color: "text-purple-600"
        },
        {
          icon: Settings,
          label: "SETTINGS",
          href: "/seller/settings",
          active: location === "/seller/settings" || location.includes("/settings"),
          testId: "nav-settings",
          color: "text-gray-600"
        }
      ];

      return (
        <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 z-50">
          {/* Context Bar for Anonymous Users */}
          {location.includes('/order') && queueStatus && (
            <div className="bg-blue-50 dark:bg-blue-900/20 px-4 py-2 border-b border-blue-200 dark:border-blue-800">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
                  <Clock className="w-4 h-4" />
                  <span>Queue Position: {queueStatus.position || 0}</span>
                </div>
                <div className="text-blue-600 dark:text-blue-400 font-medium">
                  ~{queueStatus.estimatedWaitTime || 0}min wait
                </div>
              </div>
            </div>
          )}
          <div className="flex justify-around items-center h-16 px-2">
            {navItems.map((item) => {
              const IconComponent = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex flex-col items-center justify-center flex-1 py-2 px-1 relative transition-all duration-200 ${
                    item.active 
                      ? 'text-blue-600 dark:text-blue-400' 
                      : 'text-gray-600 dark:text-gray-400 hover:text-blue-500 dark:hover:text-blue-300'
                  }`}
                  data-testid={item.testId}
                >
                  <div className="relative">
                    <IconComponent className="w-5 h-5 mb-1" />
                  </div>
                  <span className="text-xs font-medium">{item.label}</span>
                  {item.active && (
                    <div className="absolute bottom-0 w-6 h-0.5 bg-blue-600 rounded-full"></div>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      );
    }

    // LEGACY SELLER Navigation (Complex - for backwards compatibility)
    const navItems = [
      {
        icon: DollarSign,
        label: "SALES",
        href: "/seller",
        active: location === "/seller" || location.includes("/seller/market-dashboard") || location.includes("/seller/shop-dashboard") || location === "/seller/record-sale" || location.includes("/seller-record-sale"),
        testId: "nav-sales",
        color: "text-green-600"
      },
      {
        icon: CreditCard,
        label: "OWNED", 
        href: "/seller/receivables",
        active: location === "/seller/receivables" || location.includes("/receivables"),
        testId: "nav-owned",
        color: "text-orange-600"
      },
      {
        icon: Store,
        label: "SHOP",
        href: "/seller/shop",
        active: location === "/seller/shop" || location.includes("/seller-shop"),
        testId: "nav-shop",
        color: "text-blue-600"
      },
      {
        icon: MessageSquare,
        label: "CHAT",
        href: "/fatima",
        active: location === "/fatima",
        testId: "nav-chat",
        color: "text-purple-600",
        badge: unreadCount > 0 ? unreadCount : null
      },
      {
        icon: TrendingUp,
        label: "REGISTRY",
        href: "/seller/registry",
        active: location === "/seller/registry",
        testId: "nav-registry",
        color: "text-indigo-600"
      }
    ];

    return (
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
        <div className="flex justify-around items-center h-16 px-2">
          {navItems.map((item) => {
            const IconComponent = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center flex-1 py-2 px-1 relative ${
                  item.active 
                    ? 'text-blue-600' 
                    : 'text-gray-600 hover:text-blue-500'
                }`}
                data-testid={item.testId}
              >
                <div className="relative">
                  <IconComponent className="w-5 h-5 mb-1" />
                  {item.badge && (
                    <Badge className="absolute -top-2 -right-2 bg-red-500 text-white text-xs min-w-[16px] h-4 rounded-full flex items-center justify-center p-0">
                      {item.badge}
                    </Badge>
                  )}
                </div>
                <span className="text-xs font-medium">{item.label}</span>
                {item.active && (
                  <div className="absolute bottom-0 w-6 h-0.5 bg-blue-600 rounded-full"></div>
                )}
              </Link>
            );
          })}
        </div>
      </div>
    );
  }

  const criticalAlerts = Array.isArray(ambassadorAlerts) 
    ? ambassadorAlerts.filter((alert: any) => 
        alert.severity === 'critical' && !alert.isResolved
      ).length
    : 0;
    
  const urgentTasks = Array.isArray(ambassadorTasks)
    ? ambassadorTasks.filter((task: any) => 
        task.priority === 'critical' && task.status === 'pending'
      ).length
    : 0;

  // Check if user is admin to show admin navigation
  if (user?.role === 'admin' || user?.permissions?.includes('superadmin_access')) {
    const navItems = [
      {
        icon: BarChart3,
        label: "DASHBOARD",
        href: "/admin",
        active: location === "/admin" || location.includes("/admin"),
        testId: "nav-admin-dashboard",
        color: "text-blue-600"
      },
      {
        icon: Users,
        label: "USERS",
        href: "/admin/users",
        active: location.includes("/admin/users"),
        testId: "nav-admin-users",
        color: "text-green-600"
      },
      {
        icon: Store,
        label: "SELLERS",
        href: "/admin/sellers",
        active: location.includes("/admin/sellers"),
        testId: "nav-admin-sellers",
        color: "text-purple-600"
      },
      {
        icon: AlertTriangle,
        label: "REPORTS",
        href: "/admin/reports",
        active: location.includes("/admin/reports"),
        testId: "nav-admin-reports",
        color: "text-orange-600"
      },
      {
        icon: Settings,
        label: "SETTINGS",
        href: "/admin/settings",
        active: location.includes("/admin/settings"),
        testId: "nav-admin-settings",
        color: "text-gray-600"
      }
    ];

    return (
      <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 z-50">
        <div className="flex justify-around items-center h-16 px-2">
          {navItems.map((item) => {
            const IconComponent = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center flex-1 py-2 px-1 relative transition-all duration-200 ${
                  item.active 
                    ? 'text-blue-600 dark:text-blue-400' 
                    : 'text-gray-600 dark:text-gray-400 hover:text-blue-500 dark:hover:text-blue-300'
                }`}
                data-testid={item.testId}
              >
                <div className="relative">
                  <IconComponent className="w-5 h-5 mb-1" />
                </div>
                <span className="text-xs font-medium">{item.label}</span>
                {item.active && (
                  <div className="absolute bottom-0 w-6 h-0.5 bg-blue-600 dark:bg-blue-400 rounded-full"></div>
                )}
              </Link>
            );
          })}
        </div>
      </div>
    );
  }

  // Check if user has ambassador access to show ambassador navigation
  if (hasAmbassadorAccess) {

    const navItems = [
      {
        icon: Home,
        label: "MY DAY",
        href: "/ambassador-dashboard",
        active: location === "/ambassador-dashboard" || location.includes("/ambassador-dashboard"),
        testId: "nav-my-day",
        color: "text-blue-600",
        badge: urgentTasks > 0 ? urgentTasks : null
      },
      {
        icon: AlertTriangle,
        label: "ALERTS",
        href: "/ambassador/alerts",
        active: location.includes("/ambassador/alerts"),
        testId: "nav-alerts",
        color: "text-red-600",
        badge: criticalAlerts > 0 ? criticalAlerts : null,
        badgeType: "critical" as const
      },
      {
        icon: UserPlus,
        label: "LEADS",
        href: "/ambassador/leads",
        active: location.includes("/ambassador/leads") || location.includes("/ambassador-shop-recruitment"),
        testId: "nav-leads",
        color: "text-green-600"
      },
      {
        icon: MessageSquare,
        label: "CHAT",
        href: "/ambassador-chat",
        active: location === "/ambassador-chat" || location === "/fatima" || location.includes("/ambassador/chat"),
        testId: "nav-chat",
        color: "text-purple-600",
        badge: unreadCount > 0 ? unreadCount : null
      },
      {
        icon: MapPin,
        label: "VISITS",
        href: "/ambassador/visits",
        active: location.includes("/ambassador/visits"),
        testId: "nav-visits",
        color: "text-orange-600"
      }
    ];

    return (
      <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 z-50">
        <div className="flex justify-around items-center h-16 px-2">
          {navItems.map((item) => {
            const IconComponent = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center flex-1 py-2 px-1 relative transition-all duration-200 ${
                  item.active 
                    ? 'text-blue-600 dark:text-blue-400' 
                    : 'text-gray-600 dark:text-gray-400 hover:text-blue-500 dark:hover:text-blue-300'
                }`}
                data-testid={item.testId}
              >
                <div className="relative">
                  <IconComponent className="w-5 h-5 mb-1" />
                  {item.badge && (
                    <Badge className={`absolute -top-2 -right-2 text-white text-xs min-w-[16px] h-4 rounded-full flex items-center justify-center p-0 ${
                      item.badgeType === 'critical' 
                        ? 'bg-red-500 animate-pulse shadow-lg' 
                        : 'bg-blue-500'
                    }`}>
                      {item.badge}
                    </Badge>
                  )}
                </div>
                <span className="text-xs font-medium">{item.label}</span>
                {item.active && (
                  <div className="absolute bottom-0 w-6 h-0.5 bg-blue-600 dark:bg-blue-400 rounded-full"></div>
                )}
              </Link>
            );
          })}
        </div>
      </div>
    );
  }

  // Generate psychological triggers for each tab (BUYER NAVIGATION)
  const generatePsychTriggers = () => {
    const now = Date.now();
    return {
      home: Math.floor(Math.random() * 5) + 2, // 2-6 pending checks
      markets: Math.floor(Math.random() * 3) + 1, // 1-3 hot deals
      lists: null, // No artificial urgency
      chat: unreadCount > 0 ? unreadCount : (Math.random() < 0.3 ? 1 : null), // 30% chance of "new tip"
      track: Math.random() < 0.4 ? '!' : null // 40% chance of reward ready
    };
  };
  
  const triggers = generatePsychTriggers();
  
  // 5-TAB NAVIGATION for BUYER users with Profile access  
  const navItems = [
    {
      icon: Search,
      label: "HOME",
      href: "/",
      active: location === "/",
      testId: "nav-home",
      color: "text-blue-600",
      badge: triggers.home,
      badgeType: "urgent" as const
    },
    {
      icon: Store,
      label: "MARKETS",
      href: "/timing",
      active: location === "/timing",
      testId: "nav-markets",
      color: "text-green-600",
      badge: triggers.markets,
      badgeType: "deals" as const
    },
    {
      icon: ShoppingBag,
      label: "MY STUFF",
      href: "/my-activities",
      active: location === "/my-activities" || location === "/reference-codes" || location === "/pre-shopping",
      testId: "nav-my-stuff",
      color: "text-purple-600",
      badge: activeCodesCount > 0 ? activeCodesCount : null,
      badgeType: "urgent" as const
    },
    {
      icon: MessageSquare,
      label: "CHAT",
      href: "/fatima",
      active: location === "/fatima",
      testId: "nav-chat",
      color: "text-orange-600",
      badge: triggers.chat || unreadCount || (Math.random() < 0.2 ? 'NEW' : null),
      badgeType: "social" as const
    },
    {
      icon: Settings,
      label: "ME",
      href: "/me",
      active: location === "/me",
      testId: "nav-me",
      color: "text-gray-600",
      badge: null,
      badgeType: "urgent" as const
    }
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
      <div className="flex justify-around items-center h-16 px-2">
        {navItems.map((item) => {
          const IconComponent = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center flex-1 py-2 px-1 relative ${
                item.active 
                  ? 'text-blue-600' 
                  : 'text-gray-600 hover:text-blue-500'
              }`}
              data-testid={item.testId}
            >
              <div className="relative">
                <IconComponent className="w-5 h-5 mb-1" />
                {item.badge && (
                  <Badge className={`absolute -top-2 -right-2 text-white text-xs min-w-[16px] h-4 rounded-full flex items-center justify-center p-0 animate-pulse ${
                    item.badgeType === 'urgent' ? 'bg-red-500 animate-bounce' :
                    item.badgeType === 'deals' ? 'bg-green-500' :
                    item.badgeType === 'social' ? 'bg-blue-500' :
                    'bg-red-500'
                  }`}>
                    {item.badge}
                  </Badge>
                )}
              </div>
              <span className="text-xs font-medium">{item.label}</span>
              {item.active && (
                <div className="absolute bottom-0 w-6 h-0.5 bg-blue-600 rounded-full"></div>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}