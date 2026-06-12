import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Settings } from "lucide-react";
import { 
  getAllFeatureFlags, 
  setFeatureFlag, 
  clearFeatureFlagOverrides,
  type FeatureFlags 
} from "@/lib/feature-flags";

export function FeatureFlagDebug() {
  const [isOpen, setIsOpen] = useState(false);
  const [flags, setFlags] = useState<FeatureFlags>(getAllFeatureFlags());

  const handleToggle = (flag: keyof FeatureFlags, enabled: boolean) => {
    setFeatureFlag(flag, enabled);
    setFlags(getAllFeatureFlags());
    // Force page reload to apply feature flag changes
    setTimeout(() => window.location.reload(), 100);
  };

  const handleClearAll = () => {
    clearFeatureFlagOverrides();
    setFlags(getAllFeatureFlags());
    // Force page reload to reset to defaults
    setTimeout(() => window.location.reload(), 100);
  };

  if (!isOpen) {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(true)}
        className="fixed bottom-20 right-4 z-50 bg-background/80 backdrop-blur-sm border shadow-lg"
        data-testid="feature-flag-toggle"
      >
        <Settings className="w-4 h-4" />
      </Button>
    );
  }

  return (
    <Card className="fixed bottom-20 right-4 w-80 z-50 shadow-xl">
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-sm">
          <span>Feature Flags</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsOpen(false)}
            className="h-6 w-6 p-0"
          >
            ✕
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {Object.entries(flags).map(([key, enabled]) => (
          <div key={key} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <code className="text-xs">{key}</code>
              <Badge variant={enabled ? "default" : "secondary"} className="text-xs">
                {enabled ? "ON" : "OFF"}
              </Badge>
            </div>
            <Switch
              checked={enabled}
              onCheckedChange={(checked) => handleToggle(key as keyof FeatureFlags, checked)}
              data-testid={`flag-${key}`}
            />
          </div>
        ))}
        
        <div className="pt-3 border-t">
          <Button
            variant="outline"
            size="sm"
            onClick={handleClearAll}
            className="w-full text-xs"
          >
            Reset All to Defaults
          </Button>
        </div>
        
        <div className="text-xs text-gray-500">
          Changes require page refresh to take effect
        </div>
      </CardContent>
    </Card>
  );
}