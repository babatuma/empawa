import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { getRedirectPath } from "@/pages/login";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Phone, User, Shield, MapPin } from "lucide-react";
import { validateGhanaPhoneNumber, formatGhanaPhoneNumber } from "@/lib/auth-utils";

export default function Auth() {
  const [, setLocation] = useLocation();
  const [phoneNumber, setPhoneNumber] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<'buyer' | 'seller'>('buyer');
  const [step, setStep] = useState<'phone' | 'verify' | 'profile'>('phone');
  const [phoneError, setPhoneError] = useState("");
  
  const { login, signup, loginWithOtp, isLoginLoading, isSignupLoading } = useAuth();
  
  // Get return intent from URL params or localStorage
  const urlParams = new URLSearchParams(window.location.search);
  const returnTo = urlParams.get('returnTo') || localStorage.getItem('returnIntent') || '/';  
  const modalState = localStorage.getItem('modalState');
  
  useEffect(() => {
    // Clear modal state on mount to prevent stale data
    const timer = setTimeout(() => {
      if (modalState) {
        localStorage.removeItem('modalState');
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [modalState]);

  const handlePhoneSubmit = async (e: React.FormEvent, type: 'login' | 'signup') => {
    e.preventDefault();
    setPhoneError("");

    if (!validateGhanaPhoneNumber(phoneNumber)) {
      setPhoneError("Please enter a valid Ghana phone number (e.g., 0501234567 or +233501234567)");
      return;
    }

    const formattedPhone = formatGhanaPhoneNumber(phoneNumber);

    try {
      if (type === 'login') {
        await login({ phone: formattedPhone });
        
        // Get fresh user data to ensure proper redirection
        try {
          const response = await fetch('/api/auth/me', {
            credentials: 'include'
          });
          
          // Clear return intent and redirect with preserved state
          localStorage.removeItem('returnIntent');
          
          if (response.ok) {
            const userData = await response.json();
            if (userData.success && userData.user) {
              // Use role-based redirection with verified user data
              const redirectPath = getRedirectPath(userData.user);
              setLocation(redirectPath);
              // Re-trigger any preserved modal state
              if (modalState) {
                const event = new CustomEvent('restoreModalState', { detail: JSON.parse(modalState) });
                window.dispatchEvent(event);
              }
              return;
            }
          }
          
          // Fallback to generic redirect if user data unavailable
          setLocation(returnTo);
        } catch (profileError) {
          console.error('Failed to fetch user profile after login:', profileError);
          // Fallback to generic redirect on profile fetch failure
          localStorage.removeItem('returnIntent');
          setLocation(returnTo);
        }
      } else {
        // For signup, move to verification step
        setStep('verify');
        // TODO: Send SMS verification code
      }
    } catch (error) {
      setPhoneError(error instanceof Error ? error.message : 'Authentication failed');
    }
  };

  const handleVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (verificationCode.length !== 6) {
      return;
    }

    // TODO: Verify SMS code
    setStep('profile');
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      return;
    }

    try {
      const formattedPhone = formatGhanaPhoneNumber(phoneNumber);
      await signup({
        phone: formattedPhone,
        name: name.trim(),
        role
      });
      // For signup, use the selected role to determine redirect
      const signupUser = { role: role }; // Use the role selected during signup
      
      // Clear return intent and redirect with preserved state
      localStorage.removeItem('returnIntent');
      
      // Use role-based redirection for new signups
      const redirectPath = getRedirectPath(signupUser);
      setLocation(redirectPath);
      // Re-trigger any preserved modal state
      if (modalState) {
        const event = new CustomEvent('restoreModalState', { detail: JSON.parse(modalState) });
        window.dispatchEvent(event);
      }
    } catch (error) {
      console.error('Signup failed:', error);
    }
  };

  if (step === 'verify') {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-blue-100 dark:bg-blue-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-blue-600 dark:text-blue-300" />
            </div>
            <CardTitle className="text-xl">Verify Your Phone</CardTitle>
            <CardDescription>
              We sent a 6-digit code to {formatGhanaPhoneNumber(phoneNumber)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleVerification} className="space-y-4">
              <div>
                <Label htmlFor="verification-code">Verification Code</Label>
                <Input
                  id="verification-code"
                  type="text"
                  placeholder="Enter 6-digit code"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="text-center text-xl tracking-widest"
                  maxLength={6}
                  data-testid="input-verification-code"
                />
              </div>
              <Button 
                type="submit" 
                className="w-full"
                disabled={verificationCode.length !== 6}
                data-testid="button-verify-code"
              >
                Verify Phone Number
              </Button>
              <Button 
                type="button" 
                variant="ghost" 
                className="w-full"
                onClick={() => setStep('phone')}
                data-testid="button-back-to-phone"
              >
                Back to Phone Entry
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (step === 'profile') {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <User className="w-8 h-8 text-green-600 dark:text-green-300" />
            </div>
            <CardTitle className="text-xl">Complete Your Profile</CardTitle>
            <CardDescription>
              Tell us a bit about yourself to get started
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSignup} className="space-y-4">
              <div>
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  data-testid="input-full-name"
                />
              </div>
              
              <div>
                <Label>I want to:</Label>
                <div className="grid grid-cols-2 gap-3 mt-2">
                  <button
                    type="button"
                    onClick={() => setRole('buyer')}
                    className={`p-3 text-left border rounded-lg transition-colors ${
                      role === 'buyer' 
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                    }`}
                    data-testid="button-role-buyer"
                  >
                    <div className="font-semibold">Buy Products</div>
                    <div className="text-sm text-gray-500">Shop from local sellers</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('seller')}
                    className={`p-3 text-left border rounded-lg transition-colors ${
                      role === 'seller' 
                        ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20' 
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                    }`}
                    data-testid="button-role-seller"
                  >
                    <div className="font-semibold flex items-center gap-1">
                      Sell Products
                      <span className="text-xs bg-purple-100 text-purple-800 px-2 py-0.5 rounded-full">🤝 Ambassador</span>
                    </div>
                    <div className="text-sm text-gray-500">Get a digital partner to grow your business</div>
                  </button>
                </div>
              </div>
              
              {/* Ambassador Assignment Preview for Sellers */}
              {role === 'seller' && (
                <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg border border-purple-200">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center">
                      <span className="text-white font-bold text-sm">J</span>
                    </div>
                    <div>
                      <div className="font-semibold text-purple-800 dark:text-purple-300">Jennifer - East Legon Ambassador</div>
                      <div className="text-sm text-purple-600 dark:text-purple-400">Will help you get started & grow your business</div>
                    </div>
                  </div>
                  <div className="text-xs text-purple-700 dark:text-purple-300">
                    ✓ Product photography & listing  ✓ Digital marketing  ✓ Customer support
                  </div>
                </div>
              )}
              
              <Button 
                type="submit" 
                className={`w-full ${
                  role === 'seller' 
                    ? 'bg-purple-500 hover:bg-purple-600' 
                    : 'bg-blue-500 hover:bg-blue-600'
                }`}
                disabled={!name.trim() || isSignupLoading}
                data-testid="button-complete-signup"
              >
                {isSignupLoading 
                  ? 'Creating Account...' 
                  : role === 'seller' 
                    ? '🤝 Connect with Jennifer & Start Selling' 
                    : 'Get Started'
                }
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Demo login function - uses dedicated demo-login endpoint
  const handleDemoLogin = async (phone: string) => {
    try {
      console.log('🔧 Demo login for:', phone);
      
      // Determine role from phone number for demo users
      const roleMap: { [key: string]: 'buyer' | 'seller' } = {
        '+233244654321': 'buyer',  // Kwame Asante
        '+233244123456': 'seller', // Ama Serwaa
        '+233501234567': 'buyer',  // Test Buyer
        '+233509876543': 'seller'  // Test Seller
      };
      
      const role = roleMap[phone] || 'buyer';
      
      // Call demo-login endpoint directly
      const response = await fetch('/api/auth/demo-login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ demo: true, role }),
        credentials: 'include'
      });
      
      const data = await response.json();
      
      if (response.ok && data.user && data.token) {
        // Store token in localStorage for API requests
        localStorage.setItem('auth-token', data.token);
        
        // Use the loginWithOtp method to set auth context without going through regular login
        loginWithOtp(data.user, data.token, data.refreshToken);
        
        console.log('✅ Demo login successful:', { userId: data.user.id, role: data.user.role });
        
        // Clear return intent and redirect with preserved state
        localStorage.removeItem('returnIntent');
        
        // Use role-based redirection for demo login
        const redirectPath = getRedirectPath(data.user);
        setLocation(redirectPath);
        // Re-trigger any preserved modal state
        if (modalState) {
          const event = new CustomEvent('restoreModalState', { detail: JSON.parse(modalState) });
          window.dispatchEvent(event);
        }
      } else {
        throw new Error(data.message || 'Demo login failed');
      }
    } catch (error) {
      console.error('❌ Demo login failed:', error);
      setPhoneError(error instanceof Error ? error.message : 'Demo login failed');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="text-4xl mb-4">🏪</div>
          <CardTitle className="text-2xl">Welcome to Empawa</CardTitle>
          <CardDescription>
            Ghana's social marketplace. Connect, buy, sell, and build your credit score.
          </CardDescription>
          
          {/* Quick Demo Access */}
          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg mt-4">
            <p className="text-sm text-blue-800 dark:text-blue-200 mb-3 font-medium">
              🚀 Quick Demo Access
            </p>
            <div className="flex gap-2 justify-center">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => {
                  setPhoneNumber("0501234567");
                  setName("Demo Buyer");
                  setRole("buyer");
                  handleSignup(new Event('submit') as any);
                }}
                className="text-xs"
                data-testid="button-demo-buyer"
              >
                Try as Buyer
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => {
                  setPhoneNumber("0507654321");
                  setName("Demo Seller");
                  setRole("seller");
                  handleSignup(new Event('submit') as any);
                }}
                className="text-xs"
                data-testid="button-demo-seller"
              >
                Try as Seller
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="login" className="space-y-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Login</TabsTrigger>
              <TabsTrigger value="signup">Sign Up</TabsTrigger>
            </TabsList>
            
            <TabsContent value="login">
              <form onSubmit={(e) => handlePhoneSubmit(e, 'login')} className="space-y-4">
                <div>
                  <Label htmlFor="login-phone">Phone Number</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="login-phone"
                      type="tel"
                      placeholder="0501234567 or +233501234567"
                      value={phoneNumber}
                      onChange={(e) => {
                        setPhoneNumber(e.target.value);
                        setPhoneError("");
                      }}
                      className="pl-10"
                      data-testid="input-login-phone"
                    />
                  </div>
                  {phoneError && (
                    <div className="text-sm text-red-600 mt-1" data-testid="error-phone">
                      {phoneError}
                    </div>
                  )}
                </div>
                
                <Button 
                  type="submit" 
                  className="w-full"
                  disabled={isLoginLoading}
                  data-testid="button-login"
                >
                  {isLoginLoading ? 'Logging in...' : 'Login with Phone'}
                </Button>
              </form>
            </TabsContent>
            
            <TabsContent value="signup">
              <form onSubmit={(e) => handlePhoneSubmit(e, 'signup')} className="space-y-4">
                <div>
                  <Label htmlFor="signup-phone">Phone Number</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="signup-phone"
                      type="tel"
                      placeholder="0501234567 or +233501234567"
                      value={phoneNumber}
                      onChange={(e) => {
                        setPhoneNumber(e.target.value);
                        setPhoneError("");
                      }}
                      className="pl-10"
                      data-testid="input-signup-phone"
                    />
                  </div>
                  {phoneError && (
                    <div className="text-sm text-red-600 mt-1" data-testid="error-phone">
                      {phoneError}
                    </div>
                  )}
                  <div className="text-sm text-gray-500 mt-1">
                    We'll send you a verification code via SMS
                  </div>
                </div>
                
                <Button 
                  type="submit" 
                  className="w-full"
                  disabled={isSignupLoading}
                  data-testid="button-signup"
                >
                  {isSignupLoading ? 'Sending Code...' : 'Sign Up with Phone'}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
          
          {/* Demo Login Section */}
          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <div className="text-center mb-4">
              <p className="text-sm text-gray-500 dark:text-gray-400">Quick Demo Login</p>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <Button
                onClick={() => handleDemoLogin('+233244654321')}
                variant="outline"
                size="sm"
                className="text-xs h-12"
                data-testid="demo-login-buyer"
              >
                👤 Login as Buyer<br />
                <span className="text-xs opacity-60">Kwame Asante</span>
              </Button>
              <Button
                onClick={() => handleDemoLogin('+233244123456')}
                variant="outline"
                size="sm"
                className="text-xs h-12"
                data-testid="demo-login-seller"
              >
                🏪 Login as Seller<br />
                <span className="text-xs opacity-60">Ama Serwaa</span>
              </Button>
              <Button
                onClick={() => handleDemoLogin('+233501234567')}
                variant="outline"
                size="sm"
                className="text-xs h-12"
                data-testid="demo-login-test-buyer"
              >
                🔧 Test Buyer<br />
                <span className="text-xs opacity-60">For Testing</span>
              </Button>
              <Button
                onClick={() => handleDemoLogin('+233509876543')}
                variant="outline"
                size="sm"
                className="text-xs h-12"
                data-testid="demo-login-test-seller"
              >
                🔧 Test Seller<br />
                <span className="text-xs opacity-60">For Testing</span>
              </Button>
            </div>
            <p className="text-xs text-gray-400 mb-4 text-center">
              Click any button above to login instantly without entering phone numbers
            </p>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-center space-x-4 text-sm text-gray-500">
              <div className="flex items-center">
                <MapPin className="w-4 h-4 mr-1" />
                <span>Ghana Only</span>
              </div>
              <div className="flex items-center">
                <Shield className="w-4 h-4 mr-1" />
                <span>Secure & Private</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}