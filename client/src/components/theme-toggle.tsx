import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Monitor, Moon, Sun, Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type AppearanceMode = 'auto' | 'light' | 'dark';

export function ThemeToggle() {
  const [appearanceMode, setAppearanceMode] = useState<AppearanceMode>('auto');
  const [isDark, setIsDark] = useState(false);
  const [visibilityBoost, setVisibilityBoost] = useState(false);
  const [boostExpiry, setBoostExpiry] = useState<number | null>(null);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const { toast } = useToast();

  // Smart theme detection respecting system preferences
  const getSmartTheme = (): 'light' | 'dark' => {
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (systemPrefersDark) {
      return 'dark';
    }
    
    // Fallback to time-based for better outdoor visibility
    const hour = new Date().getHours();
    return (hour >= 6 && hour < 19) ? 'light' : 'dark';
  };

  // Apply appearance and boost with subtle transitions
  const applyTheme = (mode: AppearanceMode, actualTheme: 'light' | 'dark', hasBoost: boolean) => {
    const root = document.documentElement;
    
    // Smooth transitions for premium feel
    root.style.transition = 'all 150ms cubic-bezier(0.4, 0, 0.2, 1)';
    
    // Remove theme classes
    root.classList.remove('dark', 'contrast-boost');
    
    // Apply base theme
    if (actualTheme === 'dark') {
      root.classList.add('dark');
    }
    
    // Apply ephemeral boost layered on top
    if (hasBoost) {
      root.classList.add('contrast-boost');
    }
  };

  // Check and update boost expiry
  const updateBoostStatus = () => {
    const storedExpiry = sessionStorage.getItem('visibility-boost-expiry');
    if (storedExpiry) {
      const expiryTime = parseInt(storedExpiry);
      const now = Date.now();
      
      if (now < expiryTime) {
        setBoostExpiry(expiryTime);
        setVisibilityBoost(true);
        return true;
      } else {
        // Expired
        sessionStorage.removeItem('visibility-boost-expiry');
        setBoostExpiry(null);
        setVisibilityBoost(false);
        return false;
      }
    }
    return false;
  };

  useEffect(() => {
    // Initialize appearance preference (respects system by default)
    const savedAppearance = localStorage.getItem('appearance-mode') as AppearanceMode || 'auto';
    setAppearanceMode(savedAppearance);
    
    // Check for active boost
    const hasActiveBoost = updateBoostStatus();
    
    const updateTheme = () => {
      let actualTheme: 'light' | 'dark';
      
      switch (savedAppearance) {
        case 'auto':
          actualTheme = getSmartTheme();
          break;
        case 'light':
        case 'dark':
          actualTheme = savedAppearance;
          break;
        default:
          actualTheme = getSmartTheme();
      }
      
      setIsDark(actualTheme === 'dark');
      applyTheme(savedAppearance, actualTheme, hasActiveBoost || visibilityBoost);
    };

    updateTheme();

    // Update theme every minute for auto mode and boost countdown
    const interval = setInterval(() => {
      updateTheme();
      updateBoostStatus();
    }, 60000);

    return () => clearInterval(interval);
  }, [appearanceMode, visibilityBoost]);

  const handleAppearanceChange = (mode: AppearanceMode) => {
    setAppearanceMode(mode);
    localStorage.setItem('appearance-mode', mode);
    setIsPopoverOpen(false);
    
    // Apply immediately
    const actualTheme = mode === 'auto' ? getSmartTheme() : mode;
    setIsDark(actualTheme === 'dark');
    applyTheme(mode, actualTheme, visibilityBoost);
  };

  const handleVisibilityBoostToggle = (enabled: boolean) => {
    if (enabled) {
      // Enable boost for 15 minutes
      const expiryTime = Date.now() + (15 * 60 * 1000);
      sessionStorage.setItem('visibility-boost-expiry', expiryTime.toString());
      setBoostExpiry(expiryTime);
      setVisibilityBoost(true);
      
      toast({
        title: "Daylight visibility boost enabled",
        description: "Enhanced contrast for outdoor viewing (15 min)",
        duration: 3000,
      });
    } else {
      // Disable boost
      sessionStorage.removeItem('visibility-boost-expiry');
      setBoostExpiry(null);
      setVisibilityBoost(false);
    }
    
    const actualTheme = appearanceMode === 'auto' ? getSmartTheme() : appearanceMode;
    applyTheme(appearanceMode, actualTheme, enabled);
  };

  const quickToggle = () => {
    if (appearanceMode === 'auto') {
      const current = getSmartTheme();
      handleAppearanceChange(current === 'light' ? 'dark' : 'light');
    } else {
      handleAppearanceChange(appearanceMode === 'light' ? 'dark' : 'light');
    }
  };

  const getMainIcon = () => {
    if (visibilityBoost) {
      return <Eye className="h-4 w-4" />;
    }
    
    switch (appearanceMode) {
      case 'auto':
        return <Monitor className="h-4 w-4" />;
      case 'light':
        return <Sun className="h-4 w-4" />;
      case 'dark':
        return <Moon className="h-4 w-4" />;
    }
  };

  const getRemainingTime = () => {
    if (!boostExpiry) return null;
    const remaining = Math.max(0, Math.ceil((boostExpiry - Date.now()) / 60000));
    return remaining;
  };

  return (
    <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          onClick={(e) => {
            // Short press opens popover, but implement quick toggle for now
            if (e.detail === 1) {
              setTimeout(() => {
                if (e.detail === 1) {
                  quickToggle();
                }
              }, 200);
            }
          }}
          onContextMenu={(e) => {
            e.preventDefault();
            setIsPopoverOpen(true);
          }}
          className="fixed top-4 right-4 z-50 rounded-full bg-background/80 backdrop-blur-sm border shadow-sm hover:shadow-md transition-all duration-150 hover:bg-background/90"
          title="Appearance settings"
          data-testid="theme-toggle"
        >
          {getMainIcon()}
          <span className="sr-only">Appearance settings</span>
        </Button>
      </PopoverTrigger>
      
      <PopoverContent className="w-80 mr-4 mt-2" align="end">
        <div className="space-y-6">
          <div>
            <h4 className="font-medium text-sm mb-3">Appearance</h4>
            <div className="grid grid-cols-3 gap-2">
              {[
                { mode: 'auto' as const, label: 'Auto', icon: Monitor },
                { mode: 'light' as const, label: 'Light', icon: Sun },
                { mode: 'dark' as const, label: 'Dark', icon: Moon },
              ].map(({ mode, label, icon: Icon }) => (
                <Button
                  key={mode}
                  variant={appearanceMode === mode ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleAppearanceChange(mode)}
                  className="flex flex-col h-14 gap-1"
                >
                  <Icon className="h-4 w-4" />
                  <span className="text-xs">{label}</span>
                </Button>
              ))}
            </div>
          </div>
          
          <div className="pt-4 border-t">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="visibility-boost" className="text-sm font-medium">
                  Daylight visibility boost
                </Label>
                <p className="text-xs text-muted-foreground">
                  Enhanced contrast for outdoor viewing
                </p>
              </div>
              <Switch
                id="visibility-boost"
                checked={visibilityBoost}
                onCheckedChange={handleVisibilityBoostToggle}
              />
            </div>
            
            {visibilityBoost && boostExpiry && (
              <div className="mt-2">
                <Badge variant="secondary" className="text-xs">
                  <Eye className="h-3 w-3 mr-1" />
                  {getRemainingTime()}min remaining
                </Badge>
              </div>
            )}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
