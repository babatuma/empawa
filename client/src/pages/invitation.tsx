import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useMutation, useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, Gift, UserPlus, CheckCircle, Phone, User } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';

// Phase 4: Customer Invitation Landing Page - Viral Customer Onboarding
// Integrates with existing signup flow while providing invitation-specific experience

interface InvitationData {
  valid: boolean;
  invitation?: {
    invitationCode: string;
    inviteeName?: string;
    incentiveOffered?: string;
    incentiveAmount?: number;
    message?: string;
    expiresAt?: string;
    inviter?: {
      name: string;
      phone: string;
    };
  };
  error?: string;
}

// Signup form schema
const signupSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().min(10, 'Phone number must be at least 10 digits').regex(/^\+?[0-9\s-]+$/, 'Invalid phone number format'),
});

type SignupFormData = z.infer<typeof signupSchema>;

export default function InvitationPage() {
  const [location, navigate] = useLocation();
  const { toast } = useToast();
  
  // Extract invitation code from URL
  const queryParams = new URLSearchParams(location.split('?')[1] || '');
  const invitationCode = queryParams.get('code') || queryParams.get('invitation') || '';
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form setup
  const form = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: '',
      phone: '',
    },
  });

  // Validate invitation code
  const { data: invitationData, isLoading: validatingInvitation, error: invitationError } = useQuery({
    queryKey: ['invitation', invitationCode],
    queryFn: async (): Promise<InvitationData> => {
      if (!invitationCode) {
        throw new Error('No invitation code provided');
      }
      
      const response = await apiRequest('GET', `/invitations/validate/${invitationCode}`);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to validate invitation');
      }
      
      return response.json();
    },
    enabled: !!invitationCode,
    retry: false,
  });

  // Customer signup with invitation mutation
  const signupMutation = useMutation({
    mutationFn: async (data: SignupFormData) => {
      const response = await apiRequest('POST', `/invitations/${invitationCode}/signup`, {
        ...data,
        role: 'buyer',
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create account');
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Welcome to Empawa! 🎉",
        description: `Account created successfully! ${data.invitation?.incentiveOffered ? `Your ${data.invitation.incentiveOffered} is now active.` : ''}`,
      });
      
      // Redirect to login or home
      setTimeout(() => {
        navigate('/');
      }, 2000);
    },
    onError: (error: Error) => {
      toast({
        title: "Signup Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (data: SignupFormData) => {
    setIsSubmitting(true);
    try {
      await signupMutation.mutateAsync(data);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Prefill name if provided in invitation
  useEffect(() => {
    if (invitationData?.invitation?.inviteeName && !form.getValues('name')) {
      form.setValue('name', invitationData.invitation.inviteeName);
    }
  }, [invitationData, form]);

  // Handle missing invitation code
  if (!invitationCode) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <AlertCircle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
            <CardTitle>Invalid Invitation Link</CardTitle>
            <CardDescription>
              The invitation link appears to be incomplete or invalid.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={() => navigate('/')} 
              className="w-full"
              data-testid="button-home"
            >
              Go to Homepage
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Loading state
  if (validatingInvitation) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="animate-spin h-8 w-8 border-4 border-emerald-500 border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-muted-foreground">Validating your invitation...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Invalid invitation
  if (invitationError || !invitationData?.valid) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <CardTitle>Invitation Not Valid</CardTitle>
            <CardDescription>
              {invitationData?.error || invitationError?.message || 'This invitation is no longer valid or has expired.'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={() => navigate('/')} 
              className="w-full"
              data-testid="button-home"
            >
              Go to Homepage
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const invitation = invitationData.invitation!;

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-emerald-100 dark:bg-emerald-900 p-3 rounded-full">
              <Gift className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
            </div>
          </div>
          <CardTitle className="text-2xl">You're Invited to Empawa!</CardTitle>
          <CardDescription>
            {invitation.inviter ? (
              <>
                <strong>{invitation.inviter.name}</strong> has invited you to join Empawa's smart shopping platform
              </>
            ) : (
              "You've been invited to join Empawa's smart shopping platform"
            )}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Invitation Details */}
          <div className="bg-muted/50 p-4 rounded-lg space-y-3">
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-xs">
                Code: {invitation.invitationCode}
              </Badge>
              {invitation.expiresAt && (
                <Badge variant="outline" className="text-xs">
                  Expires: {new Date(invitation.expiresAt).toLocaleDateString()}
                </Badge>
              )}
            </div>
            
            {invitation.incentiveOffered && (
              <div className="flex items-center gap-2">
                <Gift className="h-4 w-4 text-emerald-600" />
                <span className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
                  Special Offer: {invitation.incentiveOffered}
                  {invitation.incentiveAmount && ` (GHS ${invitation.incentiveAmount})`}
                </span>
              </div>
            )}

            {invitation.message && (
              <div className="text-sm text-muted-foreground italic">
                "{invitation.message}"
              </div>
            )}
          </div>

          <Separator />

          {/* Signup Form */}
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <UserPlus className="h-5 w-5" />
              Create Your Account
            </h3>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input 
                            placeholder="Enter your full name" 
                            className="pl-10"
                            data-testid="input-name"
                            {...field} 
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input 
                            placeholder="+233 24 123 4567" 
                            className="pl-10"
                            data-testid="input-phone"
                            {...field} 
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={isSubmitting || signupMutation.isPending}
                  data-testid="button-signup"
                >
                  {isSubmitting || signupMutation.isPending ? (
                    <>
                      <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                      Creating Account...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Join Empawa
                    </>
                  )}
                </Button>
              </form>
            </Form>
          </div>

          {/* Success State */}
          {signupMutation.isSuccess && (
            <Alert className="border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950">
              <CheckCircle className="h-4 w-4 text-emerald-600" />
              <AlertDescription className="text-emerald-800 dark:text-emerald-200">
                Welcome to Empawa! You'll be redirected to the homepage shortly.
              </AlertDescription>
            </Alert>
          )}

          {/* Footer */}
          <div className="text-center text-sm text-muted-foreground">
            By joining, you agree to Empawa's terms and conditions
          </div>
        </CardContent>
      </Card>
    </div>
  );
}