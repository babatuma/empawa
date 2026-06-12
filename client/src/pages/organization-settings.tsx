import React, { useEffect } from "react";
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
import { 
  Settings, 
  Building2, 
  MapPin, 
  Users, 
  Monitor, 
  ArrowLeft, 
  Loader2,
  Shield,
  Activity
} from "lucide-react";
import { Link } from "wouter";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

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

const organizationUpdateSchema = z.object({
  name: z.string().min(2, "Business name must be at least 2 characters"),
  type: z.string().min(1, "Please select your business type"),
  location: z.string().min(1, "Please enter your business location"),
  description: z.string().optional()
});

type OrganizationUpdateForm = z.infer<typeof organizationUpdateSchema>;

export default function OrganizationSettings() {
  const { toast } = useToast();
  const { user } = useAuth();

  // Get organization details
  const { data: organization, isLoading } = useQuery({
    queryKey: [`/api/organizations/${user?.organizationId}`],
    enabled: !!user?.organizationId
  });

  // Get device sessions
  const { data: deviceSessions, isLoading: loadingSessions } = useQuery({
    queryKey: [`/api/organizations/${user?.organizationId}/devices`],
    enabled: !!user?.organizationId && (user?.organizationRole === 'owner' || user?.organizationRole === 'manager')
  });

  const form = useForm<OrganizationUpdateForm>({
    resolver: zodResolver(organizationUpdateSchema),
    defaultValues: {
      name: "",
      type: "",
      location: "",
      description: ""
    }
  });

  // Update form when organization data loads
  useEffect(() => {
    if (organization) {
      form.reset({
        name: organization.name || "",
        type: organization.type || "",
        location: organization.location || "",
        description: organization.description || ""
      });
    }
  }, [organization, form]);

  // Update organization mutation
  const updateOrgMutation = useMutation({
    mutationFn: async (data: OrganizationUpdateForm) => {
      if (!user?.organizationId) throw new Error("No organization found");
      
      const response = await apiRequest(`/api/organizations/${user.organizationId}`, {
        method: "PATCH",
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || "Failed to update organization");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/organizations/${user?.organizationId}`] });
      
      toast({
        title: "Organization Updated Successfully! ✅",
        description: "Your business information has been updated.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Update Organization",
        description: error.message || "Please try again",
        variant: "destructive"
      });
    }
  });

  const onSubmit = (data: OrganizationUpdateForm) => {
    updateOrgMutation.mutate(data);
  };

  // Check if user can modify settings (owner or manager)
  const canModifySettings = user?.organizationRole === 'owner' || user?.organizationRole === 'manager';

  if (!user?.organizationId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-red-600">No Organization Found</CardTitle>
            <CardDescription>
              You need to create or join an organization first.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full" data-testid="button-create-organization-link">
              <Link href="/organization/setup">Create Organization</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <Settings className="h-8 w-8 text-purple-600" />
              Organization Settings
            </h1>
            <p className="text-gray-600 mt-2">
              Manage your organization details and device access for Ghana operations
            </p>
          </div>
          <Button variant="outline" asChild data-testid="button-back-to-settings-main">
            <Link href="/settings">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Settings
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Settings */}
          <div className="lg:col-span-2 space-y-6">
            {/* Organization Details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-purple-600" />
                  Business Information
                </CardTitle>
                <CardDescription>
                  Update your organization details for Ghana market operations
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="flex items-center space-x-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Loading organization details...</span>
                  </div>
                ) : (
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
                                disabled={!canModifySettings}
                                data-testid="input-org-name"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="type"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Business Type *</FormLabel>
                            <Select 
                              onValueChange={field.onChange} 
                              defaultValue={field.value}
                              disabled={!canModifySettings}
                            >
                              <FormControl>
                                <SelectTrigger data-testid="select-org-type">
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
                                disabled={!canModifySettings}
                                data-testid="input-org-location"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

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
                                disabled={!canModifySettings}
                                data-testid="input-org-description"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {canModifySettings && (
                        <Button 
                          type="submit" 
                          disabled={updateOrgMutation.isPending}
                          className="bg-purple-600 hover:bg-purple-700"
                          data-testid="button-update-organization"
                        >
                          {updateOrgMutation.isPending ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              Updating...
                            </>
                          ) : (
                            <>
                              <Settings className="h-4 w-4 mr-2" />
                              Update Organization
                            </>
                          )}
                        </Button>
                      )}
                    </form>
                  </Form>
                )}
              </CardContent>
            </Card>

            {/* Device Management */}
            {(user?.organizationRole === 'owner' || user?.organizationRole === 'manager') && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Monitor className="h-5 w-5 text-purple-600" />
                    Active Devices
                  </CardTitle>
                  <CardDescription>
                    Devices currently registered for your organization's multi-user operations
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {loadingSessions ? (
                    <div className="flex items-center space-x-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Loading device sessions...</span>
                    </div>
                  ) : !deviceSessions || deviceSessions.length === 0 ? (
                    <div className="text-center py-6">
                      <Monitor className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-600">No active device sessions</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {deviceSessions.map((session: any) => (
                        <div key={session.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center space-x-3">
                            <div className="p-2 rounded-full bg-purple-100">
                              <Monitor className="h-4 w-4 text-purple-600" />
                            </div>
                            <div>
                              <h4 className="font-medium text-gray-900">{session.deviceName}</h4>
                              <p className="text-sm text-gray-600">Device ID: {session.deviceId}</p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge variant="secondary" className="text-xs">
                              <Activity className="h-3 w-3 mr-1" />
                              Active
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar Info */}
          <div className="space-y-6">
            {/* Organization Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-purple-600" />
                  Your Role
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Role:</span>
                    <Badge className="bg-purple-100 text-purple-800">
                      {user?.organizationRole || 'Member'}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Organization:</span>
                    <span className="text-sm font-medium">{organization?.name || 'Loading...'}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-purple-600" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button asChild variant="outline" className="w-full justify-start" size="sm">
                  <Link href="/organization/staff">
                    <Users className="h-4 w-4 mr-2" />
                    Manage Staff
                  </Link>
                </Button>
                
                <Button asChild variant="outline" className="w-full justify-start" size="sm">
                  <Link href="/sales">
                    <Activity className="h-4 w-4 mr-2" />
                    View Sales
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* Ghana Context Info */}
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="w-12 h-8 mx-auto mb-3 bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 rounded"></div>
                  <h4 className="font-medium text-gray-900 mb-2">Ghana Market Optimized</h4>
                  <p className="text-sm text-gray-600">
                    Multi-user coordination designed for Ghana's vibrant business environment with offline-first reliability.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {!canModifySettings && (
          <Card className="mt-8">
            <CardContent className="pt-6">
              <div className="text-center">
                <Shield className="h-8 w-8 text-yellow-600 mx-auto mb-2" />
                <p className="text-sm text-gray-600">
                  You don't have permission to modify organization settings. Contact your organization owner or manager.
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}