import { useState } from 'react';
import { useLocation } from 'wouter';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Shield, Building2, AlertCircle, Eye, EyeOff, Key } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters')
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function EnterpriseLogin() {
  const [, navigate] = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [selectedDemo, setSelectedDemo] = useState<string | null>(null);

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: ''
    }
  });

  const loginMutation = useMutation({
    mutationFn: async (credentials: LoginFormData) => {
      const response = await fetch('/enterprise/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Login failed');
      }

      const result = await response.json();
      return result.data;
    },
    onSuccess: (data) => {
      // Store auth token
      localStorage.setItem('enterprise_token', data.accessToken);
      localStorage.setItem('enterprise_user', JSON.stringify(data.user));
      
      // Navigate to dashboard
      navigate('/enterprise/dashboard');
    },
    onError: (error) => {
      console.error('Login failed:', error);
    }
  });

  const onSubmit = (data: LoginFormData) => {
    loginMutation.mutate(data);
  };

  const demoAccounts = [
    {
      id: 'bog',
      name: 'Bank of Ghana',
      email: 'kwame.asante@bog.gov.gh',
      password: 'SecurePass123!',
      role: 'Government Analyst',
      type: 'Central Bank',
      icon: '🏛️',
      color: 'bg-blue-500'
    },
    {
      id: 'gcb',
      name: 'GCB Bank Limited',
      email: 'kofi.mensah@gcbbank.com.gh',
      password: 'BankAnalyst789!',
      role: 'Bank Analyst',
      type: 'Commercial Bank',
      icon: '🏦',
      color: 'bg-green-500'
    },
    {
      id: 'unilever',
      name: 'Unilever Ghana',
      email: 'akosua.darkwa@unilever.com',
      password: 'CorpAnalyst101!',
      role: 'Corporate Analyst',
      type: 'Multinational Corp',
      icon: '🧴',
      color: 'bg-purple-500'
    }
  ];

  const fillDemoCredentials = (account: typeof demoAccounts[0]) => {
    form.setValue('email', account.email);
    form.setValue('password', account.password);
    setSelectedDemo(account.id);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl grid lg:grid-cols-2 gap-8 items-center">
        
        {/* Left Side - Branding & Info */}
        <div className="hidden lg:block space-y-8">
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-green-600 to-green-700 flex items-center justify-center">
                <span className="text-white font-bold text-xl">E</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Empawa Enterprise
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                  Intelligence Platform
                </p>
              </div>
            </div>
            
            <div className="space-y-4">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
                Ghana's Market Intelligence Hub
              </h2>
              <p className="text-lg text-gray-600 dark:text-gray-300">
                Access real-time market data, economic indicators, and behavioral insights 
                trusted by leading institutions across Ghana.
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="grid gap-4">
              <div className="flex items-center space-x-3 p-4 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                <Shield className="w-6 h-6 text-green-600" />
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">Enterprise Security</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">SOC 2 compliant with end-to-end encryption</div>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 p-4 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                <Building2 className="w-6 h-6 text-blue-600" />
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">Institutional Grade</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Trusted by banks, government, and corporations</div>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 p-4 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                <Key className="w-6 h-6 text-purple-600" />
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">API Access</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">RESTful APIs with rate limiting and monitoring</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Login Form */}
        <div className="w-full max-w-md mx-auto lg:mx-0">
          <Card>
            <CardHeader className="space-y-1">
              <CardTitle className="text-2xl font-bold">Sign in</CardTitle>
              <CardDescription>
                Access your enterprise dashboard with your institutional credentials
              </CardDescription>
            </CardHeader>
            
            <CardContent className="space-y-6">
              {/* Demo Accounts Section */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">Demo Accounts</Label>
                  <Badge variant="outline" className="text-xs">
                    Quick Access
                  </Badge>
                </div>
                
                <div className="grid gap-2">
                  {demoAccounts.map((account) => (
                    <button
                      key={account.id}
                      type="button"
                      onClick={() => fillDemoCredentials(account)}
                      className={`p-3 text-left rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${
                        selectedDemo === account.id ? 'ring-2 ring-green-500 bg-green-50 dark:bg-green-900/20' : ''
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <span className="text-lg">{account.icon}</span>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-gray-900 dark:text-white text-sm">
                            {account.name}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {account.role} • {account.type}
                          </div>
                        </div>
                        <Badge className={`${account.color} text-white text-xs`}>
                          Demo
                        </Badge>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <Separator />

              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email Address</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            type="email"
                            placeholder="analyst@institution.com"
                            data-testid="input-email"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Password</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Input
                              {...field}
                              type={showPassword ? 'text' : 'password'}
                              placeholder="Enter your password"
                              data-testid="input-password"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                            >
                              {showPassword ? (
                                <EyeOff className="w-4 h-4" />
                              ) : (
                                <Eye className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {loginMutation.isError && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        {(loginMutation.error as any)?.message || 'Invalid credentials. Please try again.'}
                      </AlertDescription>
                    </Alert>
                  )}

                  <Button 
                    type="submit" 
                    className="w-full" 
                    disabled={loginMutation.isPending}
                    data-testid="button-submit"
                  >
                    {loginMutation.isPending ? 'Signing in...' : 'Sign In'}
                  </Button>
                </form>
              </Form>

              <div className="text-center space-y-2">
                <button
                  type="button"
                  onClick={() => navigate('/enterprise/forgot-password')}
                  className="text-sm text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300"
                >
                  Forgot your password?
                </button>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Need access? Contact your system administrator or{' '}
                  <button
                    onClick={() => navigate('/enterprise/contact')}
                    className="text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300"
                  >
                    request enterprise access
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Security Notice */}
          <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <div className="flex items-start space-x-2">
              <Shield className="w-5 h-5 text-blue-600 mt-0.5" />
              <div>
                <div className="font-medium text-blue-900 dark:text-blue-100 text-sm">
                  Secure Enterprise Access
                </div>
                <div className="text-xs text-blue-700 dark:text-blue-200 mt-1">
                  All login attempts are monitored and logged for security. 
                  Your session is encrypted and complies with enterprise security policies.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}