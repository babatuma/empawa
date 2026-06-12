import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { 
  TrendingUp, 
  CreditCard, 
  Phone, 
  Building2, 
  Package, 
  QrCode,
  MessageSquare,
  ArrowRight,
  Star,
  Target
} from "lucide-react";

interface ActionRecommendation {
  id: string;
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  urgency: 'critical' | 'high' | 'medium' | 'low';
  action: () => void;
  icon: React.ReactNode;
  pointsGain: number;
  ghanianContext: string;
  estimatedTime: string;
}

interface NextBestActionProps {
  userSettings: any;
  onActionClick: (actionId: string) => void;
  testId?: string;
}

export function NextBestAction({ userSettings, onActionClick, testId }: NextBestActionProps) {
  
  // Smart algorithm to determine next best action
  const getNextBestAction = (settings: any): ActionRecommendation => {
    
    // Priority 1: Phone verification (highest trust factor)
    if (!settings.phoneVerified) {
      return {
        id: 'verify_phone',
        title: 'Verify Your Phone Number',
        description: 'Banks & MFIs need to trust you. Phone verification is the first step.',
        impact: 'high',
        urgency: 'critical',
        action: () => onActionClick('verify_phone'),
        icon: <Phone className="w-5 h-5" />,
        pointsGain: 20,
        ghanianContext: '🇬🇭 Required by Bank of Ghana for financial services',
        estimatedTime: '2 minutes'
      };
    }
    
    // Priority 2: Business profile (credibility)
    if (!settings.hasOrganization) {
      return {
        id: 'setup_business',
        title: 'Complete Business Profile',
        description: 'Show customers and banks you\'re a serious business owner.',
        impact: 'high',
        urgency: 'high',
        action: () => onActionClick('setup_business'),
        icon: <Building2 className="w-5 h-5" />,
        pointsGain: 15,
        ghanianContext: '🏪 Like having a proper shop at Makola Market',
        estimatedTime: '5 minutes'
      };
    }
    
    // Priority 3: Product catalog (business activity)
    if (settings.catalogItemCount === 0) {
      return {
        id: 'add_products',
        title: 'Add Your Products',
        description: 'List what you sell so customers can find and order from you.',
        impact: 'medium',
        urgency: 'high',
        action: () => onActionClick('add_products'),
        icon: <Package className="w-5 h-5" />,
        pointsGain: 12,
        ghanianContext: '📦 Start with gari, rice, or your best-selling items',
        estimatedTime: '10 minutes'
      };
    }
    
    // Priority 4: QR Code activation (customer access)
    if (!settings.qrCodeActive) {
      return {
        id: 'activate_qr',
        title: 'Activate QR Code for Orders',
        description: 'Let customers scan to order from you - no more missed sales!',
        impact: 'medium',
        urgency: 'medium',
        action: () => onActionClick('activate_qr'),
        icon: <QrCode className="w-5 h-5" />,
        pointsGain: 8,
        ghanianContext: '📱 Perfect for customers who don\'t have your WhatsApp',
        estimatedTime: '3 minutes'
      };
    }
    
    // Priority 5: SMS notifications
    if (!settings.smsReminders || !settings.paymentAlerts) {
      return {
        id: 'setup_alerts',
        title: 'Turn on Order Alerts',
        description: 'Get notified instantly when customers buy from you.',
        impact: 'low',
        urgency: 'medium',
        action: () => onActionClick('setup_alerts'),
        icon: <MessageSquare className="w-5 h-5" />,
        pointsGain: 5,
        ghanianContext: '📲 Never miss a sale, even when busy at the market',
        estimatedTime: '1 minute'
      };
    }
    
    // All done - suggest optimization
    return {
      id: 'optimize_business',
      title: 'Grow Your Business',
      description: 'You\'re all set! Time to focus on getting more customers.',
      impact: 'high',
      urgency: 'low',
      action: () => onActionClick('optimize_business'),
      icon: <TrendingUp className="w-5 h-5" />,
      pointsGain: 10,
      ghanianContext: '🌟 Share your QR code everywhere to grow your customer base',
      estimatedTime: 'Ongoing'
    };
  };

  const nextAction = getNextBestAction(userSettings);
  
  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'critical': return 'from-red-500/20 to-red-600/10 border-red-500/30';
      case 'high': return 'from-orange-500/20 to-orange-600/10 border-orange-500/30';
      case 'medium': return 'from-yellow-500/20 to-yellow-600/10 border-yellow-500/30';
      default: return 'from-blue-500/20 to-blue-600/10 border-blue-500/30';
    }
  };

  const getUrgencyIcon = (urgency: string) => {
    switch (urgency) {
      case 'critical': return '🚨';
      case 'high': return '⚡';
      case 'medium': return '📈';
      default: return '💡';
    }
  };

  return (
    <Card 
      className={`p-6 bg-gradient-to-br ${getUrgencyColor(nextAction.urgency)} border-2`}
      data-testid={testId}
    >
      <div className="space-y-4">
        
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
            <Target className="w-6 h-6 text-purple-400" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-white">🎯 Next Best Action</h3>
              <Badge className={`text-xs px-2 py-1 ${
                nextAction.urgency === 'critical' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                nextAction.urgency === 'high' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' :
                nextAction.urgency === 'medium' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' :
                'bg-blue-500/20 text-blue-400 border border-blue-500/30'
              }`}>
                {getUrgencyIcon(nextAction.urgency)} {nextAction.urgency === 'critical' ? 'Critical' : nextAction.urgency === 'high' ? 'High Priority' : nextAction.urgency === 'medium' ? 'Recommended' : 'Optional'}
              </Badge>
            </div>
            <p className="text-sm text-gray-400">Most impactful action for your business right now</p>
          </div>
        </div>

        {/* Action Card */}
        <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700/50">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-gray-700/50 flex items-center justify-center text-white">
              {nextAction.icon}
            </div>
            <div className="flex-1 space-y-3">
              <div>
                <h4 className="font-semibold text-white mb-1">{nextAction.title}</h4>
                <p className="text-sm text-gray-300 mb-2">{nextAction.description}</p>
                <p className="text-xs text-yellow-300">{nextAction.ghanianContext}</p>
              </div>
              
              {/* Impact Details */}
              <div className="flex items-center gap-4 text-xs">
                <div className="flex items-center gap-1">
                  <Star className="w-3 h-3 text-yellow-400" />
                  <span className="text-gray-400">+{nextAction.pointsGain} credit points</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-gray-400">⏱️ {nextAction.estimatedTime}</span>
                </div>
              </div>
              
              {/* Action Button */}
              <Button 
                onClick={nextAction.action}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-medium"
                data-testid={`action-${nextAction.id}`}
              >
                {nextAction.title}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>

      </div>
    </Card>
  );
}

// Helper function to handle action routing
export function handleNextBestActionClick(actionId: string, navigate: (path: string) => void, setters: any) {
  switch (actionId) {
    case 'verify_phone':
      // Would trigger phone verification flow
      setters?.setShowVerificationModal?.(true);
      break;
    case 'setup_business':
      navigate('/organization/setup');
      break;
    case 'add_products':
      navigate('/seller/add-product');
      break;
    case 'activate_qr':
      setters?.handleToggleSetting?.('qrCodeActive');
      break;
    case 'setup_alerts':
      setters?.handleToggleSetting?.('smsReminders');
      setters?.handleToggleSetting?.('paymentAlerts');
      break;
    case 'optimize_business':
      navigate('/seller');
      break;
    default:
      console.log('🎯 Next Best Action:', actionId);
  }
}