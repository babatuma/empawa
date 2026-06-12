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
import { 
  Users, 
  UserPlus, 
  Crown, 
  Settings, 
  CreditCard, 
  ChefHat, 
  Trash2, 
  ArrowLeft, 
  Loader2,
  Phone,
  Shield
} from "lucide-react";
import { Link } from "wouter";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { validateGhanaPhone } from '@shared/utils';

const addStaffSchema = z.object({
  phone: z.string().refine(validateGhanaPhone, "Please enter a valid Ghana phone number (e.g., 0244123456 or +233244123456)"),
  name: z.string().min(2, "Name must be at least 2 characters"),
  role: z.enum(["manager", "cashier", "kitchen_staff"], {
    errorMap: () => ({ message: "Please select a valid role" })
  })
});

type AddStaffForm = z.infer<typeof addStaffSchema>;

// Ghana-aware role definitions with local context
const GHANA_ROLES = {
  owner: {
    label: "Owner",
    icon: Crown,
    color: "bg-yellow-100 text-yellow-800 border-yellow-300",
    description: "Full business control - can manage everything"
  },
  manager: {
    label: "Manager", 
    icon: Settings,
    color: "bg-blue-100 text-blue-800 border-blue-300",
    description: "Can manage staff, view all sales, and access reports"
  },
  cashier: {
    label: "Cashier",
    icon: CreditCard,
    color: "bg-green-100 text-green-800 border-green-300", 
    description: "Can process sales and view own transactions"
  },
  kitchen_staff: {
    label: "Kitchen Staff",
    icon: ChefHat,
    color: "bg-purple-100 text-purple-800 border-purple-300",
    description: "Can view and update order status"
  }
};

export default function OrganizationStaff() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [addStaffOpen, setAddStaffOpen] = useState(false);

  // Get organization members
  const { data: members, isLoading } = useQuery({
    queryKey: [`/api/organizations/${user?.organizationId}/members`],
    enabled: !!user?.organizationId
  });

  const form = useForm<AddStaffForm>({
    resolver: zodResolver(addStaffSchema),
    defaultValues: {
      phone: "",
      name: "",
      role: "cashier"
    }
  });

  // Add staff mutation
  const addStaffMutation = useMutation({
    mutationFn: async (data: AddStaffForm) => {
      if (!user?.organizationId) throw new Error("No organization found");
      
      const response = await apiRequest(`/api/organizations/${user.organizationId}/members`, {
        method: "POST",
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || "Failed to add staff member");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/organizations/${user?.organizationId}/members`] });
      setAddStaffOpen(false);
      form.reset();
      
      toast({
        title: "Staff Member Added Successfully! 👥",
        description: "They can now access the organization with their assigned role.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Add Staff Member",
        description: error.message || "Please check the details and try again",
        variant: "destructive"
      });
    }
  });

  // Remove staff mutation
  const removeStaffMutation = useMutation({
    mutationFn: async (memberId: number) => {
      if (!user?.organizationId) throw new Error("No organization found");
      
      const response = await apiRequest(`/api/organizations/${user.organizationId}/members/${memberId}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || "Failed to remove staff member");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/organizations/${user?.organizationId}/members`] });
      
      toast({
        title: "Staff Member Removed",
        description: "They no longer have access to the organization.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Remove Staff Member",
        description: error.message || "Please try again",
        variant: "destructive"
      });
    }
  });

  const onSubmit = (data: AddStaffForm) => {
    addStaffMutation.mutate(data);
  };

  // Check if user can manage staff (owner or manager)
  const canManageStaff = user?.organizationRole === 'owner' || user?.organizationRole === 'manager';

  if (!user?.organizationId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-red-600">No Organization Found</CardTitle>
            <CardDescription>
              You need to create or join an organization first.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full" data-testid="button-create-organization-setup">
              <Link href="/organization/setup">Create Organization</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <Users className="h-8 w-8 text-blue-600" />
              Team Management
            </h1>
            <p className="text-gray-600 mt-2">
              Manage your staff and their roles for coordinated Ghana market operations
            </p>
          </div>
          <Button variant="outline" asChild data-testid="button-back-to-settings-staff">
            <Link href="/settings">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Settings
            </Link>
          </Button>
        </div>

        {/* Role Permissions Guide */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-blue-600" />
              Ghana Business Roles & Permissions
            </CardTitle>
            <CardDescription>
              Understanding roles for effective team coordination in Ghana's business environment
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(GHANA_ROLES).map(([roleKey, role]) => {
                const IconComponent = role.icon;
                return (
                  <div key={roleKey} className={`p-4 rounded-lg border ${role.color}`}>
                    <div className="flex items-center gap-2 mb-2">
                      <IconComponent className="h-4 w-4" />
                      <span className="font-medium">{role.label}</span>
                    </div>
                    <p className="text-sm">{role.description}</p>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Team Members */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Team Members
                </CardTitle>
                <CardDescription>
                  Current staff members and their roles
                </CardDescription>
              </div>
              {canManageStaff && (
                <Dialog open={addStaffOpen} onOpenChange={setAddStaffOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-blue-600 hover:bg-blue-700" data-testid="button-add-staff">
                      <UserPlus className="h-4 w-4 mr-2" />
                      Add Staff
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>Add New Staff Member</DialogTitle>
                      <DialogDescription>
                        Add a team member with appropriate role for your Ghana business operations
                      </DialogDescription>
                    </DialogHeader>
                    <Form {...form}>
                      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                          control={form.control}
                          name="phone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Phone Number *</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="0244123456 or +233244123456" 
                                  {...field}
                                  data-testid="input-staff-phone"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Full Name *</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="Staff member's name" 
                                  {...field}
                                  data-testid="input-staff-name"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="role"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Role *</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-staff-role">
                                    <SelectValue placeholder="Select role" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="manager">
                                    <div className="flex items-center gap-2">
                                      <Settings className="h-4 w-4" />
                                      Manager - Can manage staff & view all sales
                                    </div>
                                  </SelectItem>
                                  <SelectItem value="cashier">
                                    <div className="flex items-center gap-2">
                                      <CreditCard className="h-4 w-4" />
                                      Cashier - Can process sales
                                    </div>
                                  </SelectItem>
                                  <SelectItem value="kitchen_staff">
                                    <div className="flex items-center gap-2">
                                      <ChefHat className="h-4 w-4" />
                                      Kitchen Staff - Can update order status
                                    </div>
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <div className="flex justify-end gap-2 pt-4">
                          <Button 
                            type="button" 
                            variant="outline" 
                            onClick={() => setAddStaffOpen(false)}
                          >
                            Cancel
                          </Button>
                          <Button 
                            type="submit" 
                            disabled={addStaffMutation.isPending}
                            data-testid="button-submit-add-staff"
                          >
                            {addStaffMutation.isPending ? (
                              <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Adding...
                              </>
                            ) : (
                              <>
                                <UserPlus className="h-4 w-4 mr-2" />
                                Add Staff
                              </>
                            )}
                          </Button>
                        </div>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center space-x-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Loading team members...</span>
              </div>
            ) : !members || members.length === 0 ? (
              <div className="text-center py-8">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Team Members Yet</h3>
                <p className="text-gray-600 mb-4">Start building your team by adding staff members</p>
                {canManageStaff && (
                  <Button onClick={() => setAddStaffOpen(true)} data-testid="button-add-first-staff">
                    <UserPlus className="h-4 w-4 mr-2" />
                    Add First Staff Member
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {members.map((member: any) => {
                  const role = GHANA_ROLES[member.role as keyof typeof GHANA_ROLES];
                  const IconComponent = role?.icon || Users;
                  const isCurrentUser = member.userId === user.id;
                  
                  return (
                    <div key={member.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className={`p-2 rounded-full ${role?.color || 'bg-gray-100'}`}>
                          <IconComponent className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium text-gray-900">{member.user?.name || member.name}</h4>
                            {isCurrentUser && (
                              <Badge variant="secondary" className="text-xs">You</Badge>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {member.user?.phone || member.phone}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-3">
                        <Badge className={role?.color || 'bg-gray-100 text-gray-800'}>
                          {role?.label || member.role}
                        </Badge>
                        
                        {canManageStaff && !isCurrentUser && member.role !== 'owner' && (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button 
                                variant="destructive" 
                                size="sm"
                                data-testid={`button-remove-staff-${member.id}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Remove Staff Member</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to remove {member.user?.name || member.name} from the organization? 
                                  They will lose access to all organization features immediately.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => removeStaffMutation.mutate(member.id)}
                                  className="bg-red-600 hover:bg-red-700"
                                >
                                  Remove Staff Member
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {!canManageStaff && (
          <Card className="mt-6">
            <CardContent className="pt-6">
              <div className="text-center">
                <Shield className="h-8 w-8 text-yellow-600 mx-auto mb-2" />
                <p className="text-sm text-gray-600">
                  You don't have permission to manage staff. Contact your organization owner or manager for assistance.
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}