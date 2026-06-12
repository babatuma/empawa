import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { validateGhanaPhoneNumber, formatGhanaPhoneNumber } from "@/lib/auth-utils";
import { PhoneVerification } from "@/components/PhoneVerification";
import { ShoppingBag, Phone, Shield, ArrowRight } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

const loginSchema = z.object({
  phoneNumber: z.string()
    .min(1, "Phone number is required")
    .refine(validateGhanaPhoneNumber, "Please enter a valid Ghana phone number"),
  password: z.string().optional(),
});

type LoginForm = z.infer<typeof loginSchema>;

// Unified admin detection function - Single source of truth for admin access
const isAdmin = (user?: any): boolean => Boolean(
  user && (
    user.role === 'admin' || 
    user.permissions?.includes('superadmin_access')
  )
);

// Role-based redirect logic - Single source of truth for authenticated redirects
export function getRedirectPath(user: any): string {
  if (!user) return '/login';
  
  // Admin users with admin permissions go to admin dashboard
  if (isAdmin(user)) {
    return '/admin';
  }
  
  // Ambassadors go to ambassador dashboard
  if (user.role === 'ambassador') {
    return '/ambassador-dashboard';
  }
  
  // Sellers go to seller dashboard
  if (user.role === 'seller') {
    return '/seller';
  }
  
  // Buyers go to instant buyer home clean
  if (user.role === 'buyer') {
    return '/instant-buyer-home-clean';
  }
  
  // Default fallback for undefined roles
  return '/instant-buyer-home-clean';
}

export default function Login() {
  const [step, setStep] = useState<'phone' | 'verify'>('phone');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [, setLocation] = useLocation();
  const { login, loginWithOtp } = useAuth();
  const { toast } = useToast();

  const form = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      phoneNumber: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginForm) => {
    try {
      const formattedPhone = formatGhanaPhoneNumber(data.phoneNumber);
      setPhoneNumber(formattedPhone);
      
      // If password provided, try direct login (for admin users)
      if (data.password && data.password.trim()) {
        try {
          await login(formattedPhone, data.password);
          const response = await apiRequest('/api/auth/me');
          const userData = await response.json();
          handleVerificationSuccess(userData.user);
          return;
        } catch (loginError) {
          console.log('Password login failed, falling back to OTP');
        }
      }
      
      // Send OTP to phone number
      await apiRequest('/api/auth/send-otp', {
        method: 'POST',
        body: {
          phone: formattedPhone,
          action: 'login',
        }
      });
      
      toast({
        title: "📱 Verification Code Sent",
        description: `We've sent a code to ${formattedPhone}`,
      });
      
      setStep('verify');
    } catch (error) {
      toast({
        title: "Unable to Send Code",
        description: error instanceof Error ? error.message : "Please check your phone number and try again",
        variant: "destructive",
      });
    }
  };
  
  const handleVerificationSuccess = async (user?: any) => {
    try {
      // Clear logout flags to enable authenticated access
      localStorage.removeItem('userLoggedOut');
      sessionStorage.removeItem('userLoggedOut');
      
      toast({
        title: "Welcome!",
        description: "Successfully signed into your Empawa account",
      });
      
      // Use getRedirectPath as single source of truth for all redirects
      const redirectPath = getRedirectPath(user);
      console.log('🎯 USER REDIRECT: Sending user to:', redirectPath);
      setLocation(redirectPath);
    } catch (error) {
      toast({
        title: "Sign In Failed",
        description: error instanceof Error ? error.message : "Authentication failed",
        variant: "destructive",
      });
    }
  };
  
  const handleBackToPhone = () => {
    setStep('phone');
    setPhoneNumber('');
  };

  // Show verification step if phone number entered
  if (step === 'verify') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4" data-testid="verification-page">
        <div className="w-full max-w-md">
          {/* Clean Logo Header */}
          <div className="text-center mb-8" data-testid="verification-header">
            <div className="w-20 h-20 bg-gradient-to-r from-green-500 to-blue-500 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-xl" data-testid="logo-verification">
              <ShoppingBag className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent" data-testid="app-title-verification">
              Empawa
            </h1>
            <p className="text-muted-foreground text-sm mt-1" data-testid="app-subtitle-verification">
              Ghana's Social Commerce Platform
            </p>
          </div>

          <PhoneVerification
            phoneNumber={phoneNumber}
            onVerified={handleVerificationSuccess}
            onCancel={handleBackToPhone}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4" data-testid="login-page">
      <div className="w-full max-w-md">
        
        {/* Clean Logo Header */}
        <div className="text-center mb-8" data-testid="login-header">
          <div className="w-20 h-20 bg-gradient-to-r from-green-500 to-blue-500 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-xl" data-testid="logo">
            <ShoppingBag className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent" data-testid="app-title">
            Empawa
          </h1>
          <p className="text-muted-foreground text-base leading-relaxed max-w-sm mx-auto mt-2" data-testid="app-subtitle">
            Ghana's leading social commerce platform connecting buyers, sellers, and communities for seamless trade and financial growth.
          </p>
        </div>

        <Card className="border-2 border-gray-200 shadow-xl" data-testid="login-card">
          <CardHeader className="text-center pb-6">
            <CardTitle className="text-2xl font-bold text-foreground flex items-center justify-center space-x-2" data-testid="login-title">
              <Phone className="w-6 h-6 text-green-600" />
              <span>Welcome Back</span>
            </CardTitle>
            <CardDescription className="text-base" data-testid="login-description">
              Enter your phone number to receive a verification code
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" data-testid="login-form">
                <FormField
                  control={form.control}
                  name="phoneNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-semibold" data-testid="phone-label">
                        Phone Number
                      </FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Phone className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                          <Input
                            {...field}
                            type="tel"
                            placeholder="+233 24 123 4567"
                            className="h-12 pl-10 text-lg border-2 focus:border-green-400"
                            data-testid="phone-input"
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Show password field for admin phone numbers */}
                {form.watch('phoneNumber')?.includes('501234567') && (
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold text-blue-600" data-testid="password-label">
                          Admin Password
                        </FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Shield className="absolute left-3 top-3 h-5 w-5 text-blue-500" />
                            <Input
                              {...field}
                              type="password"
                              placeholder="Enter admin password"
                              className="h-12 pl-10 text-lg border-2 focus:border-blue-400 bg-blue-50"
                              data-testid="password-input"
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
                
                <Button 
                  type="submit" 
                  className="w-full h-12 bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white font-semibold text-lg shadow-lg"
                  disabled={false}
                  data-testid="login-button"
                >
                  <div className="flex items-center justify-center space-x-2">
                    <span>
                      {form.watch('password') ? 'Login with Password' : 'Send Verification Code'}
                    </span>
                    <Phone className="w-5 h-5" />
                  </div>
                </Button>
              </form>
            </Form>

            {/* Clean Sign Up Link */}
            <div className="mt-6 text-center" data-testid="signup-section">
              <p className="text-sm text-muted-foreground">
                New to Empawa?{' '}
                <Link 
                  href="/signup" 
                  className="font-semibold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent hover:from-green-700 hover:to-blue-700 transition-all"
                  data-testid="signup-link"
                >
                  Create an account
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Simplified Footer */}
        <div className="text-center mt-8">
          <p className="text-xs text-muted-foreground">
            By signing in, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </div>
    </div>
  );
}