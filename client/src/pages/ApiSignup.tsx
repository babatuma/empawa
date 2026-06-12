import { useState } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useMutation } from '@tanstack/react-query';
import { 
  BarChart3, 
  Building2, 
  Mail, 
  Phone, 
  Globe,
  ArrowLeft,
  CheckCircle,
  Zap,
  Shield
} from 'lucide-react';

export default function ApiSignup() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    company: '',
    jobTitle: '',
    phone: '',
    country: 'Ghana',
    useCase: '',
    subscriptionTier: 'professional',
    agreeToTerms: false,
    allowMarketing: false
  });

  const { toast } = useToast();

  const signupMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const response = await apiRequest('/api/auth/signup-enterprise', 'POST', data);
      return await response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Registration Successful! 🎉",
        description: "Check your email for account verification and API key details.",
        duration: 8000,
      });
      
      // Redirect to API management console
      window.location.href = '/api-management';
    },
    onError: (error: any) => {
      toast({
        title: "Registration Failed",
        description: error.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.agreeToTerms) {
      toast({
        title: "Terms Required",
        description: "Please agree to the terms and conditions to continue.",
        variant: "destructive",
      });
      return;
    }

    signupMutation.mutate(formData);
  };

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const useCaseOptions = [
    { value: 'supply-chain', label: 'Supply Chain Optimization' },
    { value: 'market-research', label: 'Market Research & Analysis' },
    { value: 'risk-assessment', label: 'Financial Risk Assessment' },
    { value: 'price-monitoring', label: 'Price Monitoring & Alerts' },
    { value: 'procurement', label: 'Procurement Strategy' },
    { value: 'investment-analysis', label: 'Investment Analysis' },
    { value: 'academic-research', label: 'Academic Research' },
    { value: 'other', label: 'Other' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 p-4" data-testid="api-signup-page">
      {/* Navigation */}
      <nav className="max-w-7xl mx-auto mb-8">
        <div className="flex items-center justify-between py-4">
          <Link href="/landing" className="flex items-center space-x-2 text-slate-300 hover:text-white transition-colors" data-testid="link-back-to-landing">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Landing</span>
          </Link>
          <div className="flex items-center space-x-2">
            <BarChart3 className="w-6 h-6 text-blue-400" />
            <span className="font-bold text-white">Ghana Price Intelligence</span>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Side - Benefits */}
          <div className="space-y-8">
            <div>
              <h1 className="text-4xl font-bold text-white mb-4" data-testid="signup-title">
                Join Ghana's Leading
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
                  Price Intelligence Network
                </span>
              </h1>
              <p className="text-xl text-slate-300" data-testid="signup-description">
                Get instant access to real-time pricing data from 21 markets across Ghana
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="p-2 bg-blue-600/20 rounded-lg">
                  <CheckCircle className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-2">Instant API Access</h3>
                  <p className="text-slate-300">Get your API key immediately after registration and start querying real-time data</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-2 bg-green-600/20 rounded-lg">
                  <Zap className="w-6 h-6 text-green-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-2">Enterprise Performance</h3>
                  <p className="text-slate-300">Sub-200ms response times with 99.8% uptime SLA guarantee</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-2 bg-purple-600/20 rounded-lg">
                  <Shield className="w-6 h-6 text-purple-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-2">Quality Assured Data</h3>
                  <p className="text-slate-300">4.2/5.0 average quality score with field validation and collector transparency</p>
                </div>
              </div>
            </div>

            {/* Pricing Summary */}
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Selected Plan: Professional</CardTitle>
                <CardDescription className="text-slate-300">Perfect for growing businesses and market analysts</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-3xl font-bold text-white">$150</span>
                  <span className="text-slate-400">/month</span>
                </div>
                <ul className="space-y-2 text-sm text-slate-300">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    100,000 API requests/day
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    Historical data access
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    Email support
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    JSON data format
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Right Side - Registration Form */}
          <Card className="bg-slate-800/50 border-slate-700 backdrop-blur-sm" data-testid="signup-form-card">
            <CardHeader>
              <CardTitle className="text-white text-2xl">Create Your Account</CardTitle>
              <CardDescription className="text-slate-300">
                Start your 7-day free trial • No credit card required
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Personal Information */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="firstName" className="text-slate-300">First Name</Label>
                    <Input
                      id="firstName"
                      value={formData.firstName}
                      onChange={(e) => handleInputChange('firstName', e.target.value)}
                      className="bg-slate-700 border-slate-600 text-white"
                      required
                      data-testid="input-first-name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="lastName" className="text-slate-300">Last Name</Label>
                    <Input
                      id="lastName"
                      value={formData.lastName}
                      onChange={(e) => handleInputChange('lastName', e.target.value)}
                      className="bg-slate-700 border-slate-600 text-white"
                      required
                      data-testid="input-last-name"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="email" className="text-slate-300">Business Email</Label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className="bg-slate-700 border-slate-600 text-white pl-10"
                      placeholder="john@company.com"
                      required
                      data-testid="input-email"
                    />
                  </div>
                </div>

                {/* Company Information */}
                <div>
                  <Label htmlFor="company" className="text-slate-300">Company Name</Label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                    <Input
                      id="company"
                      value={formData.company}
                      onChange={(e) => handleInputChange('company', e.target.value)}
                      className="bg-slate-700 border-slate-600 text-white pl-10"
                      placeholder="Your Company Ltd."
                      required
                      data-testid="input-company"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="jobTitle" className="text-slate-300">Job Title</Label>
                  <Input
                    id="jobTitle"
                    value={formData.jobTitle}
                    onChange={(e) => handleInputChange('jobTitle', e.target.value)}
                    className="bg-slate-700 border-slate-600 text-white"
                    placeholder="e.g. Supply Chain Director"
                    required
                    data-testid="input-job-title"
                  />
                </div>

                <div>
                  <Label htmlFor="phone" className="text-slate-300">Phone Number</Label>
                  <div className="relative">
                    <Phone className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      className="bg-slate-700 border-slate-600 text-white pl-10"
                      placeholder="+233 XX XXX XXXX"
                      data-testid="input-phone"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="useCase" className="text-slate-300">Primary Use Case</Label>
                  <Select value={formData.useCase} onValueChange={(value) => handleInputChange('useCase', value)}>
                    <SelectTrigger className="bg-slate-700 border-slate-600 text-white" data-testid="select-use-case">
                      <SelectValue placeholder="Select your primary use case" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-700 border-slate-600">
                      {useCaseOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value} className="text-white">
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Terms and Conditions */}
                <div className="space-y-4">
                  <div className="flex items-start space-x-2">
                    <Checkbox
                      id="terms"
                      checked={formData.agreeToTerms}
                      onCheckedChange={(checked) => handleInputChange('agreeToTerms', !!checked)}
                      className="mt-1"
                      data-testid="checkbox-terms"
                    />
                    <label htmlFor="terms" className="text-sm text-slate-300 leading-relaxed">
                      I agree to the{' '}
                      <Link href="/terms" className="text-blue-400 hover:underline">Terms of Service</Link>
                      {' '}and{' '}
                      <Link href="/privacy" className="text-blue-400 hover:underline">Privacy Policy</Link>
                    </label>
                  </div>

                  <div className="flex items-start space-x-2">
                    <Checkbox
                      id="marketing"
                      checked={formData.allowMarketing}
                      onCheckedChange={(checked) => handleInputChange('allowMarketing', !!checked)}
                      className="mt-1"
                      data-testid="checkbox-marketing"
                    />
                    <label htmlFor="marketing" className="text-sm text-slate-300 leading-relaxed">
                      I'd like to receive updates about new features and market insights
                    </label>
                  </div>
                </div>

                <Button 
                  type="submit" 
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3"
                  disabled={signupMutation.isPending}
                  data-testid="button-create-account"
                >
                  {signupMutation.isPending ? 'Creating Account...' : 'Create Account & Start Trial'}
                </Button>

                <p className="text-center text-sm text-slate-400">
                  Already have an account?{' '}
                  <Link href="/api-management" className="text-blue-400 hover:underline" data-testid="link-sign-in">
                    Sign in
                  </Link>
                </p>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}