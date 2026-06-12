import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { ArrowLeft, Languages, Globe, MessageSquare, LoaderIcon, BookOpen, HelpCircle } from "lucide-react";
import { Link } from "wouter";

// Admin Platform Configuration Component
function AdminPlatformConfig() {
  const { data: user } = useQuery({ queryKey: ["/api/auth/me"] });
  
  // Only show for admin users
  if (user?.role !== 'admin') {
    return null;
  }

  const { data: translationsConfig, isLoading } = useQuery({
    queryKey: ['/api/config/translations_enabled'],
    select: (data: any) => data.value === 'true'
  });

  const toggleTranslationsMutation = useMutation({
    mutationFn: async (enabled: boolean) => {
      return apiRequest('/api/config/translations_enabled', {
        method: 'POST',
        body: JSON.stringify({
          value: enabled.toString(),
          description: 'Enable multi-language translations across the platform'
        }),
        headers: {
          'Content-Type': 'application/json'
        }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/config/translations_enabled'] });
    }
  });

  if (isLoading) {
    return (
      <Card className="border-orange-200">
        <CardHeader>
          <CardTitle className="text-orange-600 flex items-center gap-2">
            🔧 Admin Platform Settings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-2">
            <LoaderIcon className="h-4 w-4 animate-spin" />
            <span className="text-sm text-muted-foreground">Loading configuration...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-orange-200">
      <CardHeader>
        <CardTitle className="text-orange-600 flex items-center gap-2">
          🔧 Admin Platform Settings
        </CardTitle>
        <CardDescription>
          Platform-wide configuration controls (admin only)
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label className="text-sm font-medium">
              Multi-Language Translations
            </Label>
            <p className="text-sm text-muted-foreground">
              Enable automatic translations to Twi, Ga, Dagbani, and Hausa platform-wide
            </p>
          </div>
          <Switch
            checked={translationsConfig || false}
            onCheckedChange={(checked) => {
              toggleTranslationsMutation.mutate(checked);
            }}
            disabled={toggleTranslationsMutation.isPending}
            data-testid="switch-translations-admin"
          />
        </div>
        
        {translationsConfig === false && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            <p className="text-sm text-yellow-800">
              📝 Translations are currently disabled platform-wide. Individual user translation settings will be ignored until this is enabled.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function Settings() {
  const { toast } = useToast();

  // Get current user settings
  const { data: user, isLoading } = useQuery({
    queryKey: ["/api/auth/me"],
  });

  // Check if translations are enabled platform-wide
  const { data: platformTranslationsEnabled } = useQuery({
    queryKey: ['/api/config/translations_enabled'],
    select: (data: any) => data.value === 'true'
  });

  // Toggle translation mutation
  const toggleTranslation = useMutation({
    mutationFn: async (enabled: boolean) => {
      const response = await apiRequest("/api/users/translation-toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled }),
      });
      return response;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      toast({
        title: data.translationEnabled ? "Translation Enabled" : "Translation Disabled",
        description: data.message,
      });
    },
    onError: (error: any) => {
      const errorData = error.response?.data || {};
      toast({
        title: "Error",
        description: errorData.platformDisabled ? 
          "Translations are disabled platform-wide. Contact admin to enable." :
          "Failed to update translation setting",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-4">
        <div className="max-w-md mx-auto space-y-6">
          <div className="animate-pulse">
            <div className="h-8 bg-muted rounded mb-4"></div>
            <div className="h-32 bg-muted rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 p-4 border-b bg-card">
          <Link href="/seller-dashboard">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-lg font-semibold">Settings</h1>
        </div>

        <div className="p-4 space-y-6">
          {/* Admin Platform Configuration */}
          <AdminPlatformConfig />
          
          {/* Language & Translation Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Languages className="h-5 w-5 text-green-600" />
                Language & Translation
              </CardTitle>
              <CardDescription>
                Configure how messages appear in your preferred language
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Language Selector */}
              <LanguageSelector />

              {/* Translation Toggle */}
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="translation-toggle" className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4" />
                    Auto-translate messages
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Automatically translate messages between local languages
                  </p>
                </div>
                <Switch
                  id="translation-toggle"
                  checked={user?.translationEnabled ?? true}
                  onCheckedChange={(checked) => toggleTranslation.mutate(checked)}
                  disabled={toggleTranslation.isPending || platformTranslationsEnabled === false}
                  data-testid="switch-translation"
                />
              </div>

              {/* Language Support Info */}
              <div className="p-3 bg-green-50 dark:bg-green-900/10 rounded-lg border border-green-200 dark:border-green-800">
                <h4 className="text-sm font-medium text-green-800 dark:text-green-200 mb-2">
                  Supported Languages
                </h4>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    English
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    Twi
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
                    Dagbani
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    Hausa
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    Ga
                  </div>
                </div>
                <p className="text-xs text-green-700 dark:text-green-300 mt-2">
                  {user?.translationEnabled ? 
                    "Messages will be translated to help you communicate better" : 
                    "Translation disabled - messages appear in original language"
                  }
                </p>
              </div>

              {/* Translation Status */}
              {platformTranslationsEnabled === false && (
                <div className="p-3 bg-red-50 dark:bg-red-900/10 rounded-lg border border-red-200 dark:border-red-800">
                  <p className="text-sm text-red-800 dark:text-red-200">
                    🚫 Translations are disabled platform-wide by administrators. Contact support for more information.
                  </p>
                </div>
              )}
              
              {platformTranslationsEnabled !== false && user?.translationEnabled === false && (
                <div className="p-3 bg-orange-50 dark:bg-orange-900/10 rounded-lg border border-orange-200 dark:border-orange-800">
                  <p className="text-sm text-orange-800 dark:text-orange-200">
                    Translation is currently disabled. You may miss messages in other languages.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Training & Support */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-blue-600" />
                Training & Support
              </CardTitle>
              <CardDescription>
                Learn how to use Empawa and get help when you need it
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link href="/tutorials">
                <Button variant="outline" className="w-full justify-start gap-2" data-testid="button-tutorials">
                  <BookOpen className="h-4 w-4" />
                  Video Tutorials
                  <span className="text-xs text-muted-foreground ml-auto">Learn basics</span>
                </Button>
              </Link>
              <Link href="/support">
                <Button variant="outline" className="w-full justify-start gap-2" data-testid="button-support">
                  <HelpCircle className="h-4 w-4" />
                  Get Support
                  <span className="text-xs text-muted-foreground ml-auto">Get help</span>
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}