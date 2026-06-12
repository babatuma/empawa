import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { isV2Enabled } from "@/lib/unified-v2-flags";
import { Building2, Users, MapPin, ArrowLeft, Loader2, Wifi, WifiOff } from "lucide-react";
import { Link, useLocation } from "wouter";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { validateGhanaPhone } from '@shared/utils';
import { useUnifiedProgress } from "@/contexts/UnifiedProgressContext";
import { 
  DarkCard, 
  BusinessReadinessHeader, 
  JourneyBreadcrumbs, 
  ContextualPromo 
} from "@/components/unified";

// Ghana-specific business types for proper context
const GHANA_BUSINESS_TYPES = [
  { value: "restaurant", label: "Restaurant / Chop Bar" },
  { value: "shop", label: "Shop / Kiosk" },
  { value: "market_stall", label: "Market Stall" },
  { value: "pharmacy", label: "Pharmacy / Chemical Store" },
  { value: "supermarket", label: "Supermarket / Mini Mart" },
  { value: "bakery", label: "Bakery" },
  { value: "fashion", label: "Fashion / Clothing Store" },
  { value: "electronics", label: "Electronics / Mobile Phone Shop" },
  { value: "beauty", label: "Beauty / Cosmetics Shop" },
  { value: "other", label: "Other Business" }
];

const organizationSchema = z.object({
  name: z.string().min(2, "Business name must be at least 2 characters"),
  type: z.string().min(1, "Please select your business type"),
  location: z.string().min(1, "Please enter your business location"),
  description: z.string().optional(),
  deviceName: z.string().min(1, "Please enter a name for this device")
});

type OrganizationForm = z.infer<typeof organizationSchema>;

// ============================================================================
// V2 UNIFIED COMPONENTS - PREMIUM SELLER EXPERIENCE
// ============================================================================

export default function OrganizationSetup() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  
  // V2 Enhanced Features
  const isV2 = isV2Enabled();
  const { updateProgress, businessProgress, progressFlow } = useUnifiedProgress();
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // Reactive network status monitoring
  React.useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Check if user already has an organization
  const { data: existingOrg, isLoading: checkingOrg } = useQuery({
    queryKey: ["/api/auth/me"],
    select: (data: any) => data?.user?.organizationId ? true : false
  });

  const form = useForm<OrganizationForm>({
    resolver: zodResolver(organizationSchema),
    defaultValues: {
      name: "",
      type: "",
      location: "",
      description: "",
      deviceName: getBrowserDeviceName()
    }
  });

  // Create organization mutation with device registration
  const createOrgMutation = useMutation({
    mutationFn: async (data: OrganizationForm) => {
      // Step 1: Create organization
      const orgResponse = await apiRequest("/api/organizations", "POST", {
        name: data.name,
        type: data.type,
        location: data.location,
        description: data.description
      });

      const organization = await orgResponse.json();

      // Step 2: Register device for the new organization
      try {
        await apiRequest(`/api/organizations/${organization.id}/devices`, "POST", {
          deviceId: crypto.randomUUID(),
          deviceName: data.deviceName,
          userId: user?.id
        });
      } catch (error) {
        console.warn("Device registration error:", error);
        // Don't fail the entire flow if device registration fails
      }

      return organization;
    },
    onSuccess: (organization) => {
      // Invalidate auth cache to refresh user data
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      
      // V2 Enhanced Success Flow with Celebration
      if (isV2) {
        // Update progress system
        updateProgress({
          hasOrganization: true
        });

        // Celebration Toast with Journey Context
        toast({
          title: "🎉 Organization Ready!",
          description: `${organization.name} is live! Next: Add your team members and start tracking sales together.`,
          duration: 5000,
        });

        // Celebration delay before transition to staff management
        setTimeout(() => {
          toast({
            title: "🚀 Ready for Next Step",
            description: "Let's add your first team member to get started!",
            duration: 3000,
          });
          setLocation("/organization/staff?from=setup&celebration=true");
        }, 2000);
      } else {
        // Legacy Success Flow
        toast({
          title: "🎉 Organization Created Successfully!",
          description: `${organization.name} is ready for your team to use. You're now the organization owner.`,
        });
        setLocation("/organization/staff");
      }
    },
    onError: (error: any) => {
      console.error("Organization creation error:", error);
      toast({
        title: "Failed to Create Organization",
        description: error.message || "Please try again",
        variant: "destructive"
      });
    }
  });

  const onSubmit = (data: OrganizationForm) => {
    createOrgMutation.mutate(data);
  };

  // Redirect if already has organization
  if (checkingOrg) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${
        isV2 ? 'bg-gray-50 dark:bg-gray-900' : 'bg-gradient-to-br from-green-50 to-blue-50'
      }`}>
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Loading...</span>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (existingOrg) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${
        isV2 ? 'bg-gray-50 dark:bg-gray-900' : 'bg-gradient-to-br from-green-50 to-blue-50'
      }`}>
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className={isV2 ? "text-green-600 dark:text-green-400" : "text-green-600"}>Organization Already Exists</CardTitle>
            <CardDescription>
              You already belong to an organization. You can manage it from your settings.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Button asChild variant="outline" className="flex-1" data-testid="button-go-to-settings">
                <Link href={isV2 ? "/seller/settings?v2=1" : "/settings"}>Go to Settings</Link>
              </Button>
              <Button asChild className="flex-1" data-testid="button-manage-staff">
                <Link href="/organization/staff">Manage Staff</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div 
      className={`min-h-screen pb-24 ${
        isV2 ? 'bg-gray-50 dark:bg-gray-900' : 'bg-black'
      }`} 
      data-testid={isV2 ? "v2-organization-setup" : "organization-setup"}
    >
      <div className={isV2 ? "max-w-2xl mx-auto p-4 space-y-6" : "max-w-md mx-auto"}>
        
        {/* V2 Network Status Pill */}
        {isV2 && (
          <div className="flex justify-center">
            <Badge 
              className={`${
                isOnline 
                  ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                  : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
              } transition-all duration-300`}
            >
              {isOnline ? (
                <>
                  <Wifi className="w-3 h-3 mr-1" />
                  Online
                </>
              ) : (
                <>
                  <WifiOff className="w-3 h-3 mr-1" />
                  Offline
                </>
              )}
            </Badge>
          </div>
        )}

        {/* Journey Breadcrumbs - Premium V2 Experience */}
        {isV2 && (
          <JourneyBreadcrumbs
            currentStage="organization"
            testId="organization-breadcrumbs"
          />
        )}
        
        {/* Header */}
        <div className={isV2 ? "" : "bg-black text-white px-6 pt-16 pb-6"}>
          <div className={`flex items-center justify-between ${isV2 ? "mb-4" : "mb-6"}`}>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation(isV2 ? '/seller/settings?v2=1' : '/seller/settings')}
              className={isV2 
                ? "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 p-2" 
                : "text-white hover:bg-white/10 p-2"
              }
              data-testid="back-to-settings"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className={`text-xl font-semibold ${
              isV2 ? "text-gray-900 dark:text-white" : "text-white"
            }`}>Organization Setup</h1>
            <div className="w-10"></div>
          </div>
          
          {/* Business Readiness Header - Unified Progress Tracking */}
          {isV2 ? (
            <BusinessReadinessHeader
              data={{
                overallProgress: businessProgress?.hasOrganization ? 100 : 85,
                stages: {
                  identity: { completed: true, progress: 100 }, // From previous setup
                  payments: { completed: true, progress: 100 }, // Ghana Mobile Money ready
                  catalog: { completed: false, progress: 0 }, // Will add products later
                  organization: { completed: false, progress: progressFlow?.stageProgress?.organization || 85 }
                }
              }}
              testId="organization-readiness-header"
            />
          ) : (
            // Legacy Header Content
            <div className="text-center">
              <div className="flex items-center justify-center mb-3">
                <div className="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center">
                  <Building2 className="h-6 w-6 text-white" />
                </div>
              </div>
              <p className="text-gray-300 text-sm">
                Create your organization to manage staff and coordinate sales across multiple devices
              </p>
            </div>
          )}
        </div>


        <div className={isV2 ? "space-y-6" : "px-6 space-y-6"}>
          {isV2 ? (
            // V2 Premium DarkCard Form Layout
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                
                {/* Business Information - Premium DarkCard */}
                <DarkCard
                  title="Business Information"
                  description="Tell us about your business for Ghana market optimization"
                  icon={<Building2 className="w-5 h-5 text-white" />}
                  status="pending"
                  testId="premium-business-info-form"
                >
                  <div className="space-y-4">
                    {/* Business Name */}
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Business Name *</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="e.g., Mama Ama's Chop Bar" 
                              {...field} 
                              data-testid="input-organization-name"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Business Type */}
                    <FormField
                      control={form.control}
                      name="type"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Business Type *</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-business-type">
                                <SelectValue placeholder="Select your business type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {GHANA_BUSINESS_TYPES.map((type) => (
                                <SelectItem key={type.value} value={type.value}>
                                  {type.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Location */}
                    <FormField
                      control={form.control}
                      name="location"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Business Location *</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="e.g., Kaneshie Market, Accra" 
                              {...field}
                              data-testid="input-organization-location"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Description */}
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description (Optional)</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Brief description of your business" 
                              {...field}
                              data-testid="input-organization-description"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </DarkCard>

                {/* Device Setup - Premium DarkCard */}
                <DarkCard
                  title="Device Setup"
                  description="Name this device for sales tracking across your team"
                  icon={<MapPin className="w-5 h-5 text-white" />}
                  status="pending"
                  testId="premium-device-setup-form"
                >
                  <div className="space-y-4">
                    {/* Device Name */}
                    <FormField
                      control={form.control}
                      name="deviceName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Device Name *</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Name for this device/register" 
                              {...field}
                              data-testid="input-device-name"
                            />
                          </FormControl>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            This helps identify which device/register is being used for sales tracking
                          </p>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </DarkCard>

                {/* Ghana Benefits - Premium DarkCard */}
                <DarkCard
                  title="Multi-User Benefits"
                  description="Perfect for Ghana's vibrant market environment"
                  icon={<Users className="w-5 h-5 text-white" />}
                  status="completed"
                  testId="premium-ghana-benefits"
                >
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Multiple staff can work simultaneously with proper role-based access and offline-first design for reliable connectivity across Ghana's markets.
                  </p>
                  <div className="mt-3 space-y-2">
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                      <span>✅ Offline-first for unreliable connectivity</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                      <span>👥 Multi-device coordination</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                      <span>📊 Real-time business insights</span>
                    </div>
                  </div>
                </DarkCard>

                {/* Create Organization - Premium DarkCard */}
                <DarkCard
                  title="Ready to Create Organization"
                  description="Start coordinating your team across Ghana's markets"
                  icon={<Building2 className="w-5 h-5 text-white" />}
                  status="pending"
                  testId="premium-create-organization"
                >
                  <div className="space-y-4">
                    <div className="text-sm text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/20 p-3 rounded-lg">
                      <strong>Next: Staff Management</strong><br />
                      After creating your organization, you'll be able to add team members, assign roles, and track performance across all devices.
                    </div>
                    
                    <Button 
                      type="submit" 
                      disabled={createOrgMutation.isPending}
                      data-testid="button-create-organization"
                      className="w-full bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white shadow-lg hover:shadow-xl transition-all duration-200"
                    >
                      {createOrgMutation.isPending ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Setting up organization...
                        </>
                      ) : (
                        <>
                          <Building2 className="h-4 w-4 mr-2" />
                          Create Organization & Continue
                        </>
                      )}
                    </Button>
                  </div>
                </DarkCard>

              </form>
            </Form>
          ) : (
            // Legacy Form Layout
            <Card className="bg-gray-900 border border-gray-800">
              <CardContent className="p-6">
                <p className="text-gray-400">Legacy form content...</p>
              </CardContent>
            </Card>
          )}
        </div>
        
        {/* Contextual Promotion to Staff Management */}
        {isV2 && (
          <ContextualPromo
            type="organization_to_analytics"
            testId="organization-promo-staff"
          />
        )}

        {/* Footer Info */}
        <div className={`py-8 text-center ${isV2 ? 'mt-4' : ''}`}>
          <p className={`text-sm ${isV2 ? 'text-gray-500 dark:text-gray-400' : 'text-gray-500'}`}>
            {isV2 ? 'Empawa for Business • V2 Enhanced Experience' : 'Empawa for Business v1.0'}
          </p>
          <p className={`text-xs mt-1 ${isV2 ? 'text-gray-400 dark:text-gray-500' : 'text-gray-600'}`}>
            Building Ghana's financial future, one sale at a time.
          </p>
        </div>
        
      </div>
    </div>
  );
}

// Helper function to generate a default device name based on browser/OS
function getBrowserDeviceName(): string {
  const userAgent = navigator.userAgent;
  
  if (userAgent.includes('Mobile')) {
    if (userAgent.includes('Android')) return 'Android Mobile';
    if (userAgent.includes('iPhone')) return 'iPhone';
    return 'Mobile Device';
  }
  
  if (userAgent.includes('Tablet') || userAgent.includes('iPad')) {
    return 'Tablet Device';
  }
  
  // Desktop
  if (userAgent.includes('Mac')) return 'Mac Desktop';
  if (userAgent.includes('Windows')) return 'Windows Desktop';
  
  return 'Desktop Computer';
}