import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { 
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Building2,
  CreditCard,
  Package,
  Users,
  Wifi,
  WifiOff
} from "lucide-react";

// Ghana-specific smart defaults
const GHANA_BUSINESS_TYPES = [
  { value: 'restaurant', label: 'Restaurant/Chop Bar', icon: '🍽️', template: 'food' },
  { value: 'retail', label: 'Retail Shop', icon: '🏪', template: 'retail' },
  { value: 'market_vendor', label: 'Market Vendor', icon: '🛒', template: 'market' },
  { value: 'services', label: 'Services', icon: '🔧', template: 'services' }
];

const GHANA_REGIONS = [
  'Greater Accra', 'Ashanti', 'Western', 'Central', 'Eastern', 
  'Northern', 'Volta', 'Upper East', 'Upper West', 'Brong-Ahafo'
];

const MOMO_PROVIDERS = [
  { value: 'mtn', label: 'MTN Mobile Money', icon: '📱' },
  { value: 'vodafone', label: 'Vodafone Cash', icon: '📱' },
  { value: 'airteltigo', label: 'AirtelTigo Money', icon: '📱' }
];

const PRODUCT_TEMPLATES = {
  food: [
    { name: 'Jollof Rice', price: 15, unit: 'plate' },
    { name: 'Fried Rice', price: 18, unit: 'plate' },
    { name: 'Banku & Tilapia', price: 25, unit: 'plate' },
    { name: 'Kelewele', price: 5, unit: 'pack' }
  ],
  retail: [
    { name: 'Soft Drinks', price: 3, unit: 'bottle' },
    { name: 'Bread', price: 4, unit: 'loaf' },
    { name: 'Detergent', price: 12, unit: 'pack' },
    { name: 'Rice', price: 8, unit: 'kg' }
  ],
  market: [
    { name: 'Tomatoes', price: 6, unit: 'kg' },
    { name: 'Onions', price: 8, unit: 'kg' },
    { name: 'Plantain', price: 2, unit: 'piece' },
    { name: 'Yam', price: 15, unit: 'tuber' }
  ],
  services: [
    { name: 'Hair Cut', price: 10, unit: 'service' },
    { name: 'Phone Repair', price: 30, unit: 'service' },
    { name: 'Tailoring', price: 50, unit: 'service' },
    { name: 'Cleaning', price: 25, unit: 'service' }
  ]
};

interface QuickSetupData {
  // Step 1: Business Basics
  businessName: string;
  businessType: string;
  location: string;
  region: string;
  
  // Step 2: Payments
  phoneNumber: string;
  momoProvider: string;
  
  // Step 3: Catalog
  selectedProducts: any[];
  
  // Step 4: Sales Channels
  enableQR: boolean;
  enableSMS: boolean;
  
  // Step 5: Team (optional)
  addTeamMember: boolean;
  teamMemberName: string;
  teamMemberPhone: string;
}

const SETUP_STEPS = [
  { id: 1, title: 'Business Basics', icon: Building2 },
  { id: 2, title: 'Get Paid', icon: CreditCard },
  { id: 3, title: 'Your Products', icon: Package },
  { id: 4, title: 'Sales Channels', icon: CheckCircle },
  { id: 5, title: 'Team Setup', icon: Users }
];

export default function QuickSetup() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [setupData, setSetupData] = useState<QuickSetupData>({
    businessName: "Afia's Food Store",
    businessType: 'restaurant',
    location: '',
    region: 'Greater Accra',
    phoneNumber: '',
    momoProvider: 'mtn',
    selectedProducts: [],
    enableQR: true,
    enableSMS: true,
    addTeamMember: false,
    teamMemberName: '',
    teamMemberPhone: ''
  });

  // Network monitoring
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Smart defaults based on business type
  useEffect(() => {
    if (setupData.businessType) {
      const template = GHANA_BUSINESS_TYPES.find(t => t.value === setupData.businessType)?.template || 'retail';
      const suggestedProducts = PRODUCT_TEMPLATES[template as keyof typeof PRODUCT_TEMPLATES] || [];
      setSetupData(prev => ({ 
        ...prev, 
        selectedProducts: suggestedProducts.slice(0, 3) // Pre-select first 3
      }));
    }
  }, [setupData.businessType]);

  const progress = (currentStep / SETUP_STEPS.length) * 100;

  const handleNext = () => {
    if (currentStep < SETUP_STEPS.length) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = async () => {
    setIsSubmitting(true);
    
    try {
      // Simulate setup completion (offline-first)
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Save to localStorage for offline-first
      localStorage.setItem('empawa_quick_setup_completed', JSON.stringify({
        ...setupData,
        completedAt: new Date().toISOString()
      }));
      
      toast({
        title: "🎉 Setup Complete!",
        description: "Your business is ready to accept orders.",
        duration: 3000,
      });
      
      // Navigate to setup home to see completed state
      navigate('/seller/setup');
      
    } catch (error) {
      toast({
        title: "Setup saved offline",
        description: "Will sync when back online",
        variant: "default",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1: // Business Basics
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="business-name" className="text-white">Business Name</Label>
              <Input
                id="business-name"
                value={setupData.businessName}
                onChange={(e) => setSetupData(prev => ({ ...prev, businessName: e.target.value }))}
                className="bg-gray-800 border-gray-700 text-white mt-1"
                placeholder="Enter your business name"
                data-testid="input-business-name"
              />
            </div>
            
            <div>
              <Label htmlFor="business-type" className="text-white">Business Type</Label>
              <Select value={setupData.businessType} onValueChange={(value) => setSetupData(prev => ({ ...prev, businessType: value }))}>
                <SelectTrigger className="bg-gray-800 border-gray-700 text-white mt-1" data-testid="select-business-type">
                  <SelectValue placeholder="Choose your business type" />
                </SelectTrigger>
                <SelectContent>
                  {GHANA_BUSINESS_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      <div className="flex items-center space-x-2">
                        <span>{type.icon}</span>
                        <span>{type.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="location" className="text-white">Location</Label>
              <Input
                id="location"
                value={setupData.location}
                onChange={(e) => setSetupData(prev => ({ ...prev, location: e.target.value }))}
                className="bg-gray-800 border-gray-700 text-white mt-1"
                placeholder="e.g., Makola Market, Accra"
                data-testid="input-location"
              />
            </div>
            
            <div>
              <Label htmlFor="region" className="text-white">Region</Label>
              <Select value={setupData.region} onValueChange={(value) => setSetupData(prev => ({ ...prev, region: value }))}>
                <SelectTrigger className="bg-gray-800 border-gray-700 text-white mt-1" data-testid="select-region">
                  <SelectValue placeholder="Select region" />
                </SelectTrigger>
                <SelectContent>
                  {GHANA_REGIONS.map((region) => (
                    <SelectItem key={region} value={region}>{region}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        );
        
      case 2: // Payments
        return (
          <div className="space-y-4">
            <div className="text-center mb-4">
              <h3 className="text-lg font-semibold text-white">💰 Get Paid Instantly</h3>
              <p className="text-gray-400 text-sm">Connect your Mobile Money to receive payments</p>
            </div>
            
            <div>
              <Label htmlFor="phone-number" className="text-white">Mobile Money Number</Label>
              <Input
                id="phone-number"
                value={setupData.phoneNumber}
                onChange={(e) => setSetupData(prev => ({ ...prev, phoneNumber: e.target.value }))}
                className="bg-gray-800 border-gray-700 text-white mt-1"
                placeholder="+233 24 123 4567"
                data-testid="input-phone-number"
              />
            </div>
            
            <div>
              <Label htmlFor="momo-provider" className="text-white">Mobile Money Provider</Label>
              <Select value={setupData.momoProvider} onValueChange={(value) => setSetupData(prev => ({ ...prev, momoProvider: value }))}>
                <SelectTrigger className="bg-gray-800 border-gray-700 text-white mt-1" data-testid="select-momo-provider">
                  <SelectValue placeholder="Choose your provider" />
                </SelectTrigger>
                <SelectContent>
                  {MOMO_PROVIDERS.map((provider) => (
                    <SelectItem key={provider.value} value={provider.value}>
                      <div className="flex items-center space-x-2">
                        <span>{provider.icon}</span>
                        <span>{provider.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="bg-green-900/30 border border-green-700 rounded-lg p-3">
              <p className="text-green-300 text-sm">
                ✅ Customers will be able to pay you directly via Mobile Money
              </p>
            </div>
          </div>
        );
        
      case 3: // Catalog
        const template = GHANA_BUSINESS_TYPES.find(t => t.value === setupData.businessType)?.template || 'retail';
        const suggestedProducts = PRODUCT_TEMPLATES[template as keyof typeof PRODUCT_TEMPLATES] || [];
        
        return (
          <div className="space-y-4">
            <div className="text-center mb-4">
              <h3 className="text-lg font-semibold text-white">📦 What You Sell</h3>
              <p className="text-gray-400 text-sm">We've suggested some products for your business type</p>
            </div>
            
            <div className="space-y-2">
              {suggestedProducts.map((product, index) => (
                <div key={index} className="flex items-center space-x-3 p-3 bg-gray-800 rounded-lg">
                  <input
                    type="checkbox"
                    checked={setupData.selectedProducts.some(p => p.name === product.name)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSetupData(prev => ({ 
                          ...prev, 
                          selectedProducts: [...prev.selectedProducts, product]
                        }));
                      } else {
                        setSetupData(prev => ({ 
                          ...prev, 
                          selectedProducts: prev.selectedProducts.filter(p => p.name !== product.name)
                        }));
                      }
                    }}
                    className="rounded"
                    data-testid={`product-checkbox-${index}`}
                  />
                  <div className="flex-1">
                    <div className="text-white font-medium">{product.name}</div>
                    <div className="text-gray-400 text-sm">GHS {product.price} per {product.unit}</div>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="bg-blue-900/30 border border-blue-700 rounded-lg p-3">
              <p className="text-blue-300 text-sm">
                💡 You can add more products and adjust prices later
              </p>
            </div>
          </div>
        );
        
      case 4: // Sales Channels
        return (
          <div className="space-y-4">
            <div className="text-center mb-4">
              <h3 className="text-lg font-semibold text-white">🚀 How Customers Find You</h3>
              <p className="text-gray-400 text-sm">Choose how customers can order from you</p>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
                <div>
                  <div className="text-white font-medium">QR Code Orders</div>
                  <div className="text-gray-400 text-sm">Customers scan to order instantly</div>
                </div>
                <input
                  type="checkbox"
                  checked={setupData.enableQR}
                  onChange={(e) => setSetupData(prev => ({ ...prev, enableQR: e.target.checked }))}
                  className="rounded"
                  data-testid="enable-qr-checkbox"
                />
              </div>
              
              <div className="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
                <div>
                  <div className="text-white font-medium">SMS Notifications</div>
                  <div className="text-gray-400 text-sm">Get notified when customers order</div>
                </div>
                <input
                  type="checkbox"
                  checked={setupData.enableSMS}
                  onChange={(e) => setSetupData(prev => ({ ...prev, enableSMS: e.target.checked }))}
                  className="rounded"
                  data-testid="enable-sms-checkbox"
                />
              </div>
            </div>
            
            <div className="bg-purple-900/30 border border-purple-700 rounded-lg p-3">
              <p className="text-purple-300 text-sm">
                🎯 Both channels help you reach more customers and increase sales
              </p>
            </div>
          </div>
        );
        
      case 5: // Team Setup
        return (
          <div className="space-y-4">
            <div className="text-center mb-4">
              <h3 className="text-lg font-semibold text-white">👥 Team Setup (Optional)</h3>
              <p className="text-gray-400 text-sm">Add team members to help manage your business</p>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
              <div>
                <div className="text-white font-medium">Add Team Member</div>
                <div className="text-gray-400 text-sm">They can help take orders and manage inventory</div>
              </div>
              <input
                type="checkbox"
                checked={setupData.addTeamMember}
                onChange={(e) => setSetupData(prev => ({ ...prev, addTeamMember: e.target.checked }))}
                className="rounded"
                data-testid="add-team-member-checkbox"
              />
            </div>
            
            {setupData.addTeamMember && (
              <div className="space-y-3">
                <div>
                  <Label htmlFor="team-member-name" className="text-white">Team Member Name</Label>
                  <Input
                    id="team-member-name"
                    value={setupData.teamMemberName}
                    onChange={(e) => setSetupData(prev => ({ ...prev, teamMemberName: e.target.value }))}
                    className="bg-gray-800 border-gray-700 text-white mt-1"
                    placeholder="Enter name"
                    data-testid="input-team-member-name"
                  />
                </div>
                
                <div>
                  <Label htmlFor="team-member-phone" className="text-white">Phone Number</Label>
                  <Input
                    id="team-member-phone"
                    value={setupData.teamMemberPhone}
                    onChange={(e) => setSetupData(prev => ({ ...prev, teamMemberPhone: e.target.value }))}
                    className="bg-gray-800 border-gray-700 text-white mt-1"
                    placeholder="+233 24 123 4567"
                    data-testid="input-team-member-phone"
                  />
                </div>
              </div>
            )}
            
            <div className="bg-green-900/30 border border-green-700 rounded-lg p-3">
              <p className="text-green-300 text-sm">
                🎉 You're all set! Your business will be ready to accept orders.
              </p>
            </div>
          </div>
        );
        
      default:
        return null;
    }
  };

  const currentStepData = SETUP_STEPS[currentStep - 1];
  const Icon = currentStepData.icon;

  return (
    <div className="min-h-screen bg-black pb-24" data-testid="quick-setup">
      <div className="max-w-md mx-auto">
        
        {/* Header */}
        <div className="bg-black text-white px-6 pt-16 pb-6">
          <div className="flex items-center justify-between mb-6">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/seller/setup')}
              className="text-white hover:bg-white/10 p-2"
              data-testid="back-to-setup"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-lg font-semibold text-white">Quick Setup</h1>
            
            {/* Network status */}
            <div className="flex items-center space-x-2">
              {isOnline ? (
                <Badge className="bg-green-500 text-white text-xs flex items-center space-x-1">
                  <Wifi className="w-3 h-3" />
                  <span>Online</span>
                </Badge>
              ) : (
                <Badge className="bg-orange-500 text-white text-xs flex items-center space-x-1">
                  <WifiOff className="w-3 h-3" />
                  <span>Offline</span>
                </Badge>
              )}
            </div>
          </div>
          
          {/* Progress */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-300">Step {currentStep} of {SETUP_STEPS.length}</span>
              <span className="text-gray-300">{Math.round(progress)}% Complete</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        </div>

        <div className="px-6">
          
          {/* Current Step Card */}
          <Card className="bg-gray-900 border border-gray-800 mb-6">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center space-x-3 text-white">
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <span>{currentStepData.title}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {renderStep()}
            </CardContent>
          </Card>
          
          {/* Navigation */}
          <div className="flex space-x-3">
            {currentStep > 1 && (
              <Button 
                variant="outline" 
                onClick={handlePrevious}
                className="flex-1 border-gray-600 text-gray-400 hover:bg-gray-800 hover:text-white"
                data-testid="button-previous"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Previous
              </Button>
            )}
            
            <Button 
              onClick={handleNext}
              disabled={isSubmitting}
              className={`flex-1 bg-green-500 hover:bg-green-600 text-white ${currentStep === 1 ? 'w-full' : ''}`}
              data-testid="button-next"
            >
              {isSubmitting ? (
                'Setting up...'
              ) : currentStep === SETUP_STEPS.length ? (
                'Complete Setup 🎉'
              ) : (
                <>
                  Next
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </div>
          
        </div>
      </div>
    </div>
  );
}

