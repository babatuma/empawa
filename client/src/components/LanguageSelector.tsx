import React from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { languageNames, type SupportedLanguage } from "@/lib/translations";
import { useToast } from "@/hooks/use-toast";

export function LanguageSelector() {
  const { toast } = useToast();

  // Get current user settings
  const { data: user, isLoading } = useQuery({
    queryKey: ["/api/auth/me"],
  });

  // Check if translations are enabled platform-wide
  const { data: translationsEnabled } = useQuery({
    queryKey: ['/api/config/translations_enabled'],
    select: (data: any) => data.value === 'true'
  });

  // Update language mutation
  const updateLanguage = useMutation({
    mutationFn: async ({ language }: { language: SupportedLanguage }) => {
      return apiRequest("/api/users/language", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      toast({
        title: "Language Updated",
        description: "Your language preference has been saved",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update language setting",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-2">
        <Label>Language</Label>
        <div className="h-10 bg-muted rounded animate-pulse"></div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Label htmlFor="language-select">Primary Language</Label>
      <Select
        value={user?.language || 'en'}
        onValueChange={(value: SupportedLanguage) => updateLanguage.mutate({ language: value })}
        disabled={updateLanguage.isPending}
      >
        <SelectTrigger id="language-select" data-testid="select-language">
          <SelectValue placeholder="Select language" />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(languageNames).map(([code, name]) => (
            <SelectItem key={code} value={code}>
              {name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      
      {translationsEnabled === false && (
        <p className="text-xs text-orange-600">
          ⚠️ Platform translations are currently disabled by administrators
        </p>
      )}
    </div>
  );
}