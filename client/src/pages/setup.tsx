import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { isV2Enabled } from "@/lib/unified-v2-flags";
import { BusinessIdentityModal, PaymentsModal } from "./setup-business-modal";
import { SetupIntelligencePanel } from "@/components/setup-intelligence-panel";
import { 
  ArrowLeft,
  Building2,
  CreditCard,
  Package,
  TrendingUp,
  CheckCircle,
  ArrowRight,
  Wifi,
  WifiOff,
  Zap,
  Settings
} from "lucide-react";
import { 
  DarkCard, 
  BusinessReadinessHeader, 
  JourneyBreadcrumbs, 
  ContextualPromo,
  useCelebration
} from "@/components/unified";
import { useUnifiedProgress } from "@/contexts/UnifiedProgressContext";

// Ghana-specific smart defaults and capabilities
const GHANA_DEFAULTS = {
  currency: 'GHS',
  timezone: 'Africa/Accra',
  businessTypes: [
    { id: 'restaurant', name: 'Restaurant/Chop Bar', icon: '🍽️' },
    { id: 'retail', name: 'Retail Shop', icon: '🏪' },
    { id: 'market_vendor', name: 'Market Vendor', icon: '🛒' },
    { id: 'services', name: 'Services', icon: '🔧' }
  ],
  momoProviders: ['MTN Mobile Money', 'Vodafone Cash', 'AirtelTigo Money']
};

// Unified setup capabilities tracking
interface SetupCapability {
  id: string;
  title: string;
  description: string;
  icon: any;
  status: 'pending' | 'in_progress' | 'completed';
  progress: number;
  nextAction: string;
  onClick?: () => void;
  benefits: string[];
}

// Offline-first capability state management
const SETUP_STORAGE_KEY = 'empawa_setup_state';

const loadSetupState = () => {
  try {
    const stored = localStorage.getItem(SETUP_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.warn('Failed to load setup state:', error);
  }
  return getDefaultSetupState();
};

const saveSetupState = (state: any) => {
  try {
    localStorage.setItem(SETUP_STORAGE_KEY, JSON.stringify({
      ...state,
      lastUpdated: new Date().toISOString()
    }));
  } catch (error) {
    console.warn('Failed to save setup state:', error);
  }
};

const getDefaultSetupState = () => ({
  businessName: "Afia's Food Store",
  businessType: "restaurant",
  completedSteps: [],
  capabilities: {
    identify: { completed: false, progress: 0 },
    payments: { completed: false, progress: 0 },
    catalog: { completed: false, progress: 12 }, // Already has some products
    growth: { completed: false, progress: 0 }
  },
  lastSyncedAt: null
});

// ============================================================================
// SETUP PAGE COMPONENT
// ============================================================================

export default function SetupHome() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [setupState, setSetupState] = useState(loadSetupState);
  const [activeModal, setActiveModal] = useState<string | null>(null);
  
  // V2 Enhanced Features
  const isV2 = isV2Enabled();
  const { updateProgress, businessProgress, progressFlow } = useUnifiedProgress();
  const { celebrate } = useCelebration();
  
  // Handle intelligent recommendations
  const handleRecommendationClick = (recommendationId: string) => {
    switch (recommendationId) {
      case 'smart-products':
        navigate('/inventory?quickAdd=true&from=seller-setup&businessType=' + setupState.businessType);
        break;
      case 'payment-optimization':
        setActiveModal('payments');
        break;
      case 'pricing-intel':
        navigate('/inventory?tab=pricing&from=seller-setup');
        break;
      default:
        toast({
          title: "💡 Smart Recommendation",
          description: "This suggestion has been noted for your business growth.",
        });
    }
  };

  // Network monitoring for offline-first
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

  // Auto-save setup state
  useEffect(() => {
    saveSetupState(setupState);
  }, [setupState]);

  // Define the 4 capability tracks
  const capabilities: SetupCapability[] = [
    {
      id: 'identify',
      title: 'Business Identity',
      description: 'Tell customers who you are',
      icon: Building2,
      status: setupState.capabilities.identify.completed ? 'completed' : 'pending',
      progress: setupState.capabilities.identify.progress,
      nextAction: setupState.capabilities.identify.completed ? 'Manage details' : 'Add business info',
      onClick: () => setActiveModal('identify'),
      benefits: ['Customers can find you', 'Build trust and credibility', 'Professional appearance']
    },
    {
      id: 'payments',
      title: 'Get Paid',
      description: 'Accept money from customers',
      icon: CreditCard,
      status: setupState.capabilities.payments.completed ? 'completed' : 'pending',
      progress: setupState.capabilities.payments.progress,
      nextAction: setupState.capabilities.payments.completed ? 'Payment settings' : 'Connect Mobile Money',
      onClick: () => setActiveModal('payments'),
      benefits: ['Instant payments via MoMo', 'Automatic receipts', 'Track all earnings']
    },
    {
      id: 'catalog',
      title: 'What You Sell',
      description: 'Show your products & prices',
      icon: Package,
      status: setupState.capabilities.catalog.completed ? 'completed' : setupState.capabilities.catalog.progress > 0 ? 'in_progress' : 'pending',
      progress: setupState.capabilities.catalog.progress,
      nextAction: setupState.capabilities.catalog.completed ? 'Manage catalog' : setupState.capabilities.catalog.progress > 0 ? 'Add more products' : 'Add first product',
      onClick: () => navigate('/inventory?from=seller-setup'),
      benefits: ['Customers see your offerings', 'Easy ordering process', 'Price transparency']
    },
    {
      id: 'growth',
      title: 'Grow Your Business',
      description: 'Team, insights & expansion',
      icon: TrendingUp,
      status: setupState.capabilities.growth.completed ? 'completed' : 'pending',
      progress: setupState.capabilities.growth.progress,
      nextAction: setupState.capabilities.growth.completed ? 'View insights' : 'Add team member',
      onClick: () => navigate('/seller/settings?tab=team&from=seller-setup'),
      benefits: ['Scale with staff', 'Understand customers', 'Increase sales']
    }
  ];

  // Calculate overall progress
  const overallProgress = Math.round(
    capabilities.reduce((sum, cap) => sum + cap.progress, 0) / capabilities.length
  );

  const completedCount = capabilities.filter(cap => cap.status === 'completed').length;
  const isFullySetup = completedCount === capabilities.length;

  // Calculate business progress with V2 integration
  const businessProgressPercent = isV2 
    ? Math.round(progressFlow?.stageProgress?.setup || overallProgress)
    : overallProgress;

  return (
    <div 
      className={`min-h-screen pb-24 ${
        isV2 ? 'bg-gray-50 dark:bg-gray-900' : 'bg-black'
      }`} 
      data-testid={isV2 ? "v2-setup-home" : "setup-home"}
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
        
        {/* Header */}
        <div className={isV2 ? "" : "bg-black text-white px-6 pt-16 pb-6"}>
          <div className={`flex items-center justify-between ${isV2 ? "mb-4" : "mb-6"}`}>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/seller')}
              className={isV2 
                ? "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 p-2" 
                : "text-white hover:bg-white/10 p-2"
              }
              data-testid="back-to-seller"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className={`text-xl font-semibold ${
              isV2 ? "text-gray-900 dark:text-white" : "text-white"
            }`} data-testid="page-title">Business Setup</h1>
            
            {/* Legacy Network status (non-V2) */}
            {!isV2 && (
              <div className="flex items-center space-x-2">
                {isOnline ? (
                  <Badge className="bg-green-500 text-white text-xs flex items-center space-x-1" data-testid="status-online">
                    <Wifi className="w-3 h-3" />
                    <span>Online</span>
                  </Badge>
                ) : (
                  <Badge className="bg-orange-500 text-white text-xs flex items-center space-x-1" data-testid="status-offline">
                    <WifiOff className="w-3 h-3" />
                    <span>Offline</span>
                  </Badge>
                )}
              </div>
            )}
            
            {/* V2 Empty space for symmetry */}
            {isV2 && <div className="w-10"></div>}
          </div>
        </div>

        <div className={isV2 ? "" : "px-6 space-y-6"}>

          {/* Business Progress Section - V2 Enhanced */}
          {isV2 ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Business Setup Progress</span>
                  <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                    {businessProgressPercent}% Ready
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-blue-500 to-green-500 transition-all duration-500"
                      style={{ width: `${businessProgressPercent}%` }}
                      data-testid="v2-progress-bar"
                    />
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400" data-testid="v2-progress-description">
                    {isFullySetup ? 
                      "🎉 Your business is ready to accept orders from anywhere in Ghana!" :
                      businessProgressPercent > 50 ? 
                      "Almost there! Complete setup to reach more customers" :
                      "Set up your business to start receiving orders"
                    }
                  </p>
                  
                  {/* Quick Setup CTA - V2 Style */}
                  {!isFullySetup && (
                    <Link href="/seller/setup/quick">
                      <Button className="w-full bg-gradient-to-r from-blue-500 to-green-500 hover:from-blue-600 hover:to-green-600 text-white flex items-center justify-center space-x-2" data-testid="v2-quick-setup">
                        <Zap className="w-4 h-4" />
                        <span>Quick Setup (3 minutes)</span>
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </Link>
                  )}
                </div>
              </CardContent>
            </Card>
          ) : (
            // Legacy Progress Section
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">Business Setup</h3>
                <Badge className={`text-xs ${
                  overallProgress === 100 ? 'bg-green-500 text-white' : 
                  overallProgress > 50 ? 'bg-blue-500 text-white' : 'bg-orange-500 text-white'
                }`} data-testid="overall-progress-badge">
                  {overallProgress}% Ready
                </Badge>
              </div>
              <div className="bg-gray-800 rounded-full h-2 overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 ${
                    overallProgress === 100 ? 'bg-green-500' : 
                    overallProgress > 50 ? 'bg-blue-500' : 'bg-orange-500'
                  }`}
                  style={{ width: `${overallProgress}%` }}
                  data-testid="overall-progress-bar"
                />
              </div>
              <p className="text-gray-400 text-sm" data-testid="progress-description">
                {isFullySetup ? 
                  "🎉 Ready to accept orders from anywhere in Ghana!" :
                  overallProgress > 50 ? 
                  "Almost there! Complete setup to reach more customers" :
                  "Set up your business to start receiving orders"
                }
              </p>
              
              {/* Quick Setup CTA */}
              {!isFullySetup && (
                <Link href="/seller/setup/quick">
                  <Button className="w-full bg-green-500 hover:bg-green-600 text-white flex items-center justify-center space-x-2 transition-all duration-200 hover:scale-105" data-testid="start-quick-setup">
                    <Zap className="w-4 h-4" />
                    <span>Quick Setup (3 minutes)</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              )}
            </div>
          )}

          {/* Capability Tracks */}
          <div className={isV2 ? "" : "space-y-4"}>
            {!isV2 && (
              <h3 className="text-lg font-semibold text-white" data-testid="setup-section-title">Setup Your Business</h3>
            )}
            
            {isV2 ? (
              // V2 Premium Unified Experience
              <div className="space-y-6">
                {/* Journey Breadcrumbs */}
                <JourneyBreadcrumbs
                  currentStage="setup"
                  testId="setup-breadcrumbs"
                />

                {/* Business Readiness Header */}
                <BusinessReadinessHeader
                  data={{
                    overallProgress: businessProgressPercent,
                    stages: {
                      identity: { completed: setupState.capabilities.identify.completed, progress: setupState.capabilities.identify.progress },
                      payments: { completed: setupState.capabilities.payments.completed, progress: setupState.capabilities.payments.progress },
                      catalog: { completed: setupState.capabilities.catalog.completed, progress: setupState.capabilities.catalog.progress },
                      organization: { completed: setupState.capabilities.growth.completed, progress: setupState.capabilities.growth.progress }
                    }
                  }}
                  testId="setup-readiness-header"
                />

                {/* Premium DarkCard Capabilities */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {capabilities.map((capability) => {
                    const Icon = capability.icon;
                    const handleCapabilityClick = async () => {
                      if (capability.onClick) {
                        capability.onClick();
                        
                        // Celebrate completion with our new system
                        if (capability.status === 'completed') {
                          celebrate(
                            `${capability.title} Complete!`,
                            `Great work! You've successfully set up ${capability.title.toLowerCase()}.`,
                            { label: 'Continue Setup', href: '/seller/settings' }
                          );
                        }
                        
                        // Update progress through unified context
                        await updateProgress({
                          [`has${capability.id.charAt(0).toUpperCase() + capability.id.slice(1)}`]: capability.status === 'completed'
                        });
                      }
                    };

                    return (
                      <DarkCard
                        key={capability.id}
                        title={capability.title}
                        description={capability.description}
                        icon={<Icon className="w-5 h-5 text-white" />}
                        status={capability.status}
                        action={{
                          label: capability.nextAction,
                          onClick: handleCapabilityClick
                        }}
                        onClick={handleCapabilityClick}
                        testId={`premium-capability-${capability.id}`}
                      >
                        {capability.progress > 0 && capability.status !== 'completed' && (
                          <div className="mt-3">
                            <Progress value={capability.progress} className="h-2" />
                            <div className="text-xs text-gray-300 mt-1">
                              {capability.progress}% complete
                            </div>
                          </div>
                        )}
                        {capability.benefits && (
                          <div className="mt-3">
                            <div className="text-xs text-gray-400 mb-1">Benefits:</div>
                            <ul className="text-xs text-gray-300 space-y-1">
                              {capability.benefits.slice(0, 2).map((benefit, index) => (
                                <li key={index} className="flex items-center gap-1">
                                  <CheckCircle className="w-3 h-3 text-green-400" />
                                  {benefit}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </DarkCard>
                    );
                  })}
                </div>

                {/* Contextual Promotion to Settings */}
                <ContextualPromo
                  type="setup_to_settings"
                  testId="setup-promo-settings"
                />
              </div>
            ) : (
              // Legacy Capability Cards
              capabilities.map((capability) => {
                const Icon = capability.icon;
                return (
                  <Card key={capability.id} className="bg-gray-900 border border-gray-800 hover:bg-gray-800/50 transition-colors cursor-pointer" onClick={capability.onClick} data-testid={`capability-card-${capability.id}`}>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                              capability.status === 'completed' ? 'bg-green-500' : 
                              capability.status === 'in_progress' ? 'bg-blue-500' : 'bg-gray-600'
                            }`} data-testid={`capability-icon-${capability.id}`}>
                              <Icon className="w-5 h-5 text-white" />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center space-x-2">
                                <div className="text-white font-medium" data-testid={`capability-title-${capability.id}`}>{capability.title}</div>
                                {capability.status === 'completed' && (
                                  <CheckCircle className="w-4 h-4 text-green-400" data-testid={`capability-completed-${capability.id}`} />
                                )}
                                {capability.status === 'in_progress' && (
                                  <Badge className="bg-blue-500 text-white text-xs" data-testid={`capability-in-progress-${capability.id}`}>In Progress</Badge>
                                )}
                              </div>
                              <div className="text-gray-400 text-sm" data-testid={`capability-description-${capability.id}`}>{capability.description}</div>
                              {capability.progress > 0 && capability.status !== 'completed' && (
                                <div className="mt-2">
                                  <Progress value={capability.progress} className="h-2" data-testid={`capability-progress-${capability.id}`} />
                                  <div className="text-xs text-gray-500 mt-1" data-testid={`capability-progress-text-${capability.id}`}>{capability.progress}% complete</div>
                                </div>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="text-gray-400 border-gray-600 hover:bg-gray-600 hover:text-white transition-all duration-200 hover:scale-105"
                              data-testid={`setup-${capability.id}`}
                            >
                              {capability.nextAction}
                            </Button>
                            <ArrowRight className="w-4 h-4 text-gray-500" />
                          </div>
                        </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>

          {/* Phase 2: Intelligence Panel */}
          {isV2 ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Zap className="w-5 h-5 text-yellow-500" />
                  <span>Smart Insights</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <SetupIntelligencePanel 
                  setupState={setupState} 
                  onRecommendationClick={handleRecommendationClick}
                />
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white flex items-center space-x-2" data-testid="intelligence-section-title">
                <Zap className="w-5 h-5 text-yellow-400" />
                <span>Smart Insights</span>
              </h3>
              <SetupIntelligencePanel 
                setupState={setupState} 
                onRecommendationClick={handleRecommendationClick}
              />
            </div>
          )}

          {/* Success Metrics for Motivation */}
          {overallProgress > 0 && (
            <Card className={isV2 ? "" : "bg-gray-900 border border-gray-800"} data-testid={isV2 ? "v2-business-impact-card" : "business-impact-card"}>
              <CardContent className="p-4">
                <div className={`font-semibold mb-3 ${
                  isV2 ? "text-green-600 dark:text-green-400" : "text-green-400"
                }`} data-testid="business-impact-title">🚀 Business Impact</div>
                <div className={`text-sm space-y-1 ${
                  isV2 ? "text-gray-700 dark:text-gray-300" : "text-gray-300"
                }`} data-testid="business-impact-benefits">
                  {capabilities
                    .filter(cap => cap.status === 'completed')
                    .map(cap => (
                      <div key={cap.id} data-testid={`benefits-${cap.id}`}>
                        {cap.benefits.map((benefit, index) => (
                          <p key={index} className={isV2 ? "text-gray-700 dark:text-gray-300" : "text-gray-300"} data-testid={`benefit-${cap.id}-${index}`}>✅ {benefit}</p>
                        ))}
                      </div>
                    ))
                  }
                  {overallProgress === 100 && (
                    <p className={`font-medium mt-2 ${
                      isV2 ? "text-green-600 dark:text-green-400" : "text-green-300"
                    }`}>
                      🎉 Ready to receive orders from across Ghana!
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Advanced Settings */}
          <Card className={isV2 ? "" : "bg-gray-900 border border-gray-800"}>
            <CardContent className="p-4">
              <Link href="/seller/settings?v2=1">
                <Button 
                  variant="ghost" 
                  className={`w-full transition-all duration-200 ${
                    isV2 
                      ? "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800" 
                      : "text-gray-400 hover:text-white hover:bg-gray-800"
                  }`} 
                  data-testid={isV2 ? "v2-advanced-settings" : "advanced-settings"}
                >
                  <Settings className="w-4 h-4 mr-2" />
                  {isV2 ? "Once complete, manage everything from Settings" : "Advanced Settings"}
                </Button>
              </Link>
            </CardContent>
          </Card>

        </div>
      </div>
      
      {/* Business Identity Modal */}
      <BusinessIdentityModal
        isOpen={activeModal === 'identify'}
        onClose={() => setActiveModal(null)}
        onSave={(data: any) => {
          setSetupState((prev: any) => ({
            ...prev,
            businessName: data.name,
            businessType: data.type,
            location: data.location,
            region: data.region,
            description: data.description,
            capabilities: {
              ...prev.capabilities,
              identify: { completed: true, progress: 100 }
            }
          }));
          toast({
            title: "✅ Business Identity Updated",
            description: "Your business information has been saved.",
          });
        }}
        initialData={{
          name: setupState.businessName,
          type: setupState.businessType,
          location: setupState.location,
          region: setupState.region,
          description: setupState.description
        }}
      />
      
      {/* Payments Modal */}
      <PaymentsModal
        isOpen={activeModal === 'payments'}
        onClose={() => setActiveModal(null)}
        onSave={(data: any) => {
          setSetupState((prev: any) => ({
            ...prev,
            phoneNumber: data.phoneNumber,
            momoProvider: data.momoProvider,
            capabilities: {
              ...prev.capabilities,
              payments: { completed: true, progress: 100 }
            }
          }));
          toast({
            title: "✅ Mobile Money Connected",
            description: "You can now accept payments from customers.",
          });
        }}
        initialData={{
          phoneNumber: setupState.phoneNumber,
          momoProvider: setupState.momoProvider
        }}
      />
    </div>
  );
}