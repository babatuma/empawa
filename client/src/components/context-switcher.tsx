import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, User, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Context {
  type: string;
  role: string;
  name: string;
  description: string;
  icon: string;
  permissions: string[];
  organizationId?: number;
  organizationName?: string;
}

interface ContextResponse {
  success: boolean;
  contexts: Context[];
  activeContext: {
    type: string;
    role: string;
    permissions: string[];
    organizationId?: number;
    organizationRole?: string;
  };
}

export function ContextSwitcher() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);

  // Fetch available contexts
  const { data: contextData, isLoading } = useQuery<ContextResponse>({
    queryKey: ['/api/auth/contexts'],
  });

  // Context switching mutation  
  const switchContextMutation = useMutation({
    mutationFn: async ({ contextType, organizationId }: { contextType: string; organizationId?: number }) => {
      const response = await apiRequest('/api/auth/switch-context', {
        method: 'POST',
        body: JSON.stringify({ contextType, organizationId }),
      });

      return response;
    },
    onSuccess: (data) => {
      // Refresh current user data to get updated permissions
      queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
      queryClient.invalidateQueries({ queryKey: ['/api/auth/contexts'] });
      
      // Invalidate permission-dependent queries
      queryClient.invalidateQueries({ queryKey: ['/api/ambassador'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin'] });
      queryClient.invalidateQueries({ queryKey: ['/api/seller'] });
      
      toast({
        title: "Context Switched",
        description: data?.message || "Successfully switched context",
      });
      
      setIsOpen(false);
      
      // No page reload needed - seamless switching!
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Switch Failed",
        description: error?.message || "Failed to switch context",
      });
    },
  });

  if (isLoading || !contextData) {
    return (
      <div className="flex items-center space-x-2 p-2">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span className="text-sm text-muted-foreground">Loading contexts...</span>
      </div>
    );
  }

  const { contexts, activeContext } = contextData;
  // SECURITY: Find active context by matching both type and organizationId for accurate display
  const activeContextInfo = contexts.find(ctx => 
    ctx.type === activeContext.type && 
    ctx.organizationId === activeContext.organizationId
  ) || contexts[0];

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="relative h-12 w-full justify-start space-x-2 px-3 text-left"
          data-testid="button-context-switcher"
        >
          <Avatar className="h-8 w-8">
            <AvatarFallback className="text-lg">
              {activeContextInfo?.icon || '👤'}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col flex-1 items-start">
            <span className="text-sm font-medium">
              {activeContextInfo?.name || 'Unknown Context'}
            </span>
            <span className="text-xs text-muted-foreground">
              {activeContextInfo?.description || activeContext.role}
            </span>
          </div>
          <ChevronDown className="h-4 w-4 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-80" align="start" data-testid="dropdown-context-switcher">
        <DropdownMenuLabel>Switch Context</DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        {contexts.map((context) => {
          // SECURITY: Match both type and organizationId for accurate active context detection
          const isActive = context.type === activeContext.type && 
            context.organizationId === activeContext.organizationId;
          
          return (
            <DropdownMenuItem
              key={`${context.type}-${context.organizationId || 'default'}`}
              onClick={() => {
                if (!isActive && !switchContextMutation.isPending) {
                  switchContextMutation.mutate({
                    contextType: context.type,
                    organizationId: context.organizationId
                  });
                }
              }}
              className={`flex items-center space-x-3 p-3 cursor-pointer ${isActive ? 'bg-accent' : ''}`}
              disabled={switchContextMutation.isPending}
              data-testid={`context-${context.type}`}
            >
              <div className="text-2xl">{context.icon}</div>
              <div className="flex flex-col flex-1 space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="font-medium">{context.name}</span>
                  {isActive && (
                    <Badge variant="default" className="text-xs">Active</Badge>
                  )}
                </div>
                <span className="text-sm text-muted-foreground">
                  {context.description}
                </span>
                <div className="flex flex-wrap gap-1">
                  {context.permissions.slice(0, 3).map((permission) => (
                    <Badge key={permission} variant="outline" className="text-xs">
                      {permission.replace('_', ' ')}
                    </Badge>
                  ))}
                  {context.permissions.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{context.permissions.length - 3} more
                    </Badge>
                  )}
                </div>
              </div>
              {switchContextMutation.isPending && context.type !== activeContext.type && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
            </DropdownMenuItem>
          );
        })}
        
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem disabled className="text-xs text-muted-foreground">
            <User className="h-3 w-3 mr-2" />
            {activeContext.permissions.length} permission{activeContext.permissions.length !== 1 ? 's' : ''} active
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}