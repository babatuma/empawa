import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { useIsMobile } from "@/hooks/use-mobile";
import { useQuery } from "@tanstack/react-query";
import { triggerConfetti, checkFirstTimeAction } from "@/lib/confetti";
import { useToast } from "@/hooks/use-toast";
import { 
  ShoppingBag, 
  User, 
  Search, 
  Plus, 
  MessageCircle, 
  Home,
  Menu,
  LogOut,
  Zap,
  Smartphone,
  Trophy,
  Gavel,
  Star,
  TrendingUp,
  Heart,
  Users,
  CreditCard,
  Bell,
  DollarSign,
  Wallet,
  Store
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useFeatureFlag } from "@/lib/feature-flags";
import { ContextSwitcher } from "@/components/context-switcher";

export function Navigation() {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  const isMobile = useIsMobile();
  const { toast } = useToast();
  const isNotificationCenterEnabled = useFeatureFlag('FF_NOTIF_CENTER');

  // Fetch unread notifications count
  const { data: unreadCountData } = useQuery<{ count: number }>({
    queryKey: ['/api/notifications/unread-count'],
    enabled: !!user && isNotificationCenterEnabled,
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const unreadCount = unreadCountData?.count || 0;

  // Handle first-time navigation with celebration
  const handleNavClick = (item: { label: string; href: string }) => {
    if (user && checkFirstTimeAction(`nav_${item.label.toLowerCase()}`, user.id)) {
      triggerConfetti('success');
      toast({
        title: "Welcome! 🎉",
        description: `First time visiting ${item.label}! Enjoy exploring.`,
        duration: 3000,
      });
    }
  };

  // Role-based navigation - Show relevant features for each user type
  const getNavItems = () => {
    if (user?.role === 'seller') {
      return [
        { label: "My Shop", href: "/seller", icon: Home },
        { label: "Add Product", href: "/seller/add-product", icon: Plus },
        { label: "Who Owes Me", href: "/seller/receivables", icon: CreditCard },
        { label: "Messages", href: "/messages", icon: MessageCircle },
        { label: "Money", href: "/money", icon: Wallet },
      ];
    }
    
    // Ghana-optimized buyer navigation - prioritize most-used features for data efficiency
    return [
      { label: "Prices", href: "/price-check-hub", icon: Search }, // #1 most used - price checking
      { label: "Home", href: "/", icon: Home },
      { label: "Sellers", href: "/seller-directory", icon: Store }, // Registry sellers directory
      { label: "Messages", href: "/messages", icon: MessageCircle },
      { label: "MoMo", href: "/mobile-money", icon: Smartphone }, // Ghana-specific: Mobile money priority
    ];
  };
  
  const navItems = getNavItems();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const DesktopNav = () => (
    <nav className="bg-background/95 backdrop-blur-sm shadow-sm border-b border-border sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center space-x-2" data-testid="logo-link">
            <div className="w-8 h-8 bg-gradient-to-r from-ghana-green to-ghana-gold rounded-lg flex items-center justify-center">
              <ShoppingBag className="text-white text-sm" />
            </div>
            <span className="text-xl font-bold text-ghana-green">EmpowerApp</span>
          </Link>
          
          <div className="hidden md:flex items-center space-x-6">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`transition-colors ${
                  item.label === 'Add Product' 
                    ? 'bg-purple-500 text-white px-3 py-2 rounded-lg hover:bg-purple-600' 
                    : 'text-foreground hover:text-ghana-green'
                }`}
                data-testid={`nav-${item.label.toLowerCase().replace(' ', '-')}`}
              >
                {item.label}
              </Link>
            ))}
            
            {user ? (
              <div className="flex items-center space-x-4">
                {/* Context Switcher - Banking-style multi-user experience */}
                <div className="hidden md:block">
                  <ContextSwitcher />
                </div>
                
                {isNotificationCenterEnabled && (
                  <Link href="/notifications" data-testid="notifications-link">
                    <Button variant="ghost" size="sm" className="relative">
                      <Bell className="w-4 h-4" />
                      {unreadCount > 0 && (
                        <Badge 
                          variant="destructive" 
                          className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs"
                        >
                          {unreadCount > 9 ? '9+' : unreadCount}
                        </Badge>
                      )}
                    </Button>
                  </Link>
                )}
                <Link
                  href={user.role === 'seller' ? "/seller" : "/me"}
                  data-testid="dashboard-link"
                >
                  <Button variant="ghost" size="sm">
                    <User className="w-4 h-4 mr-2" />
                    Dashboard
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  data-testid="logout-button"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link href="/login" data-testid="login-link">
                  <Button variant="ghost" size="sm">Login</Button>
                </Link>
                <Link href="/signup" data-testid="signup-link">
                  <Button className="bg-ghana-green hover:bg-ghana-green/90" size="sm">
                    <User className="w-4 h-4 mr-2" />
                    Sign Up
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu */}
          <div className="md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm" data-testid="mobile-menu-trigger">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent>
                <div className="flex flex-col space-y-4 mt-4">
                  {navItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="flex items-center space-x-2 text-foreground hover:text-ghana-green transition-colors p-2"
                      data-testid={`mobile-nav-${item.label.toLowerCase()}`}
                    >
                      <item.icon className="w-5 h-5" />
                      <span>{item.label}</span>
                    </Link>
                  ))}
                  
                  {user ? (
                    <>
                      {/* Context Switcher for mobile */}
                      <div className="px-2 py-2">
                        <span className="text-xs font-medium text-muted-foreground mb-2 block">Switch Context</span>
                        <ContextSwitcher />
                      </div>
                      
                      <Link
                        href={user.role === 'seller' ? "/seller" : "/me"}
                        className="flex items-center space-x-2 text-foreground hover:text-ghana-green transition-colors p-2"
                        data-testid="mobile-dashboard-link"
                      >
                        <User className="w-5 h-5" />
                        <span>Dashboard</span>
                      </Link>
                      <Button
                        variant="ghost"
                        className="justify-start p-2"
                        onClick={handleLogout}
                        data-testid="mobile-logout-button"
                      >
                        <LogOut className="w-5 h-5 mr-2" />
                        Logout
                      </Button>
                    </>
                  ) : (
                    <>
                      <Link href="/login" data-testid="mobile-login-link">
                        <Button variant="ghost" className="w-full justify-start">
                          Login
                        </Button>
                      </Link>
                      <Link href="/signup" data-testid="mobile-signup-link">
                        <Button className="w-full bg-ghana-green hover:bg-ghana-green/90">
                          Sign Up
                        </Button>
                      </Link>
                    </>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );

  const MobileBottomNav = () => (
    <div className="fixed bottom-0 left-0 right-0 bg-background border-t border-border z-40 md:hidden" style={{height: '80px', boxShadow: '0 -4px 6px -1px rgba(0, 0, 0, 0.1)'}}>
      <div className="grid grid-cols-5 py-2">
        <Link
          href="/"
          className={`flex flex-col items-center py-2 ${
            location === "/" ? "text-ghana-green" : "text-muted-foreground"
          } hover:text-ghana-green transition-colors`}
          data-testid="mobile-bottom-prices"
        >
          <DollarSign className="w-5 h-5 mb-1" />
          <span className="text-xs font-medium">Prices</span>
        </Link>
        
        <Link
          href="/stands"
          className={`flex flex-col items-center py-2 ${
            location === "/stands" || location.startsWith("/stands/") ? "text-ghana-green" : "text-muted-foreground"
          } hover:text-ghana-green transition-colors`}
          data-testid="mobile-bottom-stands"
        >
          <ShoppingBag className="w-5 h-5 mb-1" />
          <span className="text-xs font-medium">Stands</span>
        </Link>
        
        <Link
          href="/messages"
          className={`flex flex-col items-center py-2 relative ${
            location === "/messages" ? "text-ghana-green" : "text-muted-foreground"
          } hover:text-ghana-green transition-colors`}
          data-testid="mobile-bottom-chat"
          onClick={() => handleNavClick({ label: 'Messages', href: '/messages' })}
        >
          <div className="relative">
            <MessageCircle className="w-5 h-5 mb-1" />
            {unreadCount > 0 && (
              <Badge variant="destructive" className="absolute -top-2 -right-2 h-4 w-4 p-0 flex items-center justify-center text-xs">
                {unreadCount > 9 ? '9+' : unreadCount}
              </Badge>
            )}
          </div>
          <span className="text-xs font-medium">Chat</span>
        </Link>
        
        <Link
          href="/money"
          className={`flex flex-col items-center py-2 ${
            location === "/money" || location === "/digital-safe" ? "text-ghana-green" : "text-muted-foreground"
          } hover:text-ghana-green transition-colors`}
          data-testid="mobile-bottom-money"
        >
          <Wallet className="w-5 h-5 mb-1" />
          <span className="text-xs font-medium">Money</span>
        </Link>
        
        <Link
          href={user ? "/me" : "/login"}
          className={`flex flex-col items-center py-2 ${
            location === "/me" || location.includes("/seller") ? "text-ghana-green" : "text-muted-foreground"
          } hover:text-ghana-green transition-colors`}
          data-testid="mobile-bottom-me"
        >
          <User className="w-5 h-5 mb-1" />
          <span className="text-xs font-medium">Me</span>
        </Link>
      </div>
    </div>
  );

  return (
    <>
      <DesktopNav />
      {isMobile && <MobileBottomNav />}
    </>
  );
}
