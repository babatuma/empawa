import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { 
  TrendingUp, 
  Shield, 
  CreditCard, 
  Phone, 
  Building2, 
  Package, 
  Users,
  CheckCircle,
  Clock,
  Star
} from "lucide-react";

interface BankabilityFactor {
  id: string;
  name: string;
  impact: 'high' | 'medium' | 'low';
  status: 'completed' | 'pending' | 'in_progress';
  points: number;
  maxPoints: number;
  description: string;
  icon: React.ReactNode;
}

interface BankabilityMeterProps {
  creditScore: number; // 0-100
  factors: BankabilityFactor[];
  testId?: string;
}

export function BankabilityMeter({ creditScore, factors, testId }: BankabilityMeterProps) {
  const totalPossiblePoints = factors.reduce((sum, factor) => sum + factor.maxPoints, 0);
  const currentPoints = factors.reduce((sum, factor) => sum + factor.points, 0);
  
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-yellow-400';
    if (score >= 40) return 'text-orange-400';
    return 'text-red-400';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return 'from-green-500/20 to-green-600/10';
    if (score >= 60) return 'from-yellow-500/20 to-yellow-600/10';
    if (score >= 40) return 'from-orange-500/20 to-orange-600/10';
    return 'from-red-500/20 to-red-600/10';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return { label: 'Excellent', emoji: '🌟' };
    if (score >= 60) return { label: 'Good', emoji: '👍' };
    if (score >= 40) return { label: 'Fair', emoji: '📈' };
    return { label: 'Building', emoji: '🚀' };
  };

  const scoreLabel = getScoreLabel(creditScore);

  return (
    <Card className={`p-6 bg-gradient-to-br ${getScoreBgColor(creditScore)} border border-gray-700`} data-testid={testId}>
      <div className="space-y-6">
        
        {/* Header with Score */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">💰 Bankability Meter</h3>
              <p className="text-sm text-gray-400">How trusted are you for loans?</p>
            </div>
          </div>
          <div className="text-center">
            <div className={`text-3xl font-bold ${getScoreColor(creditScore)}`}>
              {creditScore}
            </div>
            <div className="text-xs text-gray-400">out of 100</div>
          </div>
        </div>

        {/* Score Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-300">Credit Readiness</span>
            <Badge className={`${getScoreColor(creditScore).replace('text-', 'bg-').replace('-400', '-500/20')} ${getScoreColor(creditScore)} border border-current/30`}>
              {scoreLabel.emoji} {scoreLabel.label}
            </Badge>
          </div>
          <Progress 
            value={creditScore} 
            className="h-3 bg-gray-700"
            data-testid="bankability-progress"
          />
          <div className="text-xs text-gray-400">
            💡 Banks & MFIs use this to evaluate your loan eligibility
          </div>
        </div>

        {/* Key Factors Grid */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-gray-300">🏪 What Builds Your Score:</h4>
          <div className="grid grid-cols-1 gap-3">
            {factors.map((factor) => (
              <div
                key={factor.id}
                className="flex items-center gap-3 p-3 rounded-lg bg-gray-800/50 border border-gray-700/50"
                data-testid={`factor-${factor.id}`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                  factor.status === 'completed' 
                    ? 'bg-green-500/20 text-green-400' 
                    : factor.status === 'in_progress'
                    ? 'bg-yellow-500/20 text-yellow-400'
                    : 'bg-gray-500/20 text-gray-400'
                }`}>
                  {factor.status === 'completed' ? (
                    <CheckCircle className="w-4 h-4" />
                  ) : factor.status === 'in_progress' ? (
                    <Clock className="w-4 h-4" />
                  ) : (
                    factor.icon
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-white">{factor.name}</span>
                    <Badge className={`text-xs px-1.5 py-0.5 ${
                      factor.impact === 'high' 
                        ? 'bg-red-500/20 text-red-400 border border-red-500/30' 
                        : factor.impact === 'medium'
                        ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                        : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                    }`}>
                      {factor.impact === 'high' ? '🔥 High' : factor.impact === 'medium' ? '📈 Medium' : '💡 Low'} Impact
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-400">{factor.description}</p>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-gray-300">
                    {factor.points}/{factor.maxPoints}
                  </div>
                  <div className="text-xs text-gray-500">points</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Ghana Context Footer */}
        <div className="text-center p-3 bg-gray-800/30 rounded-lg border border-gray-700/30">
          <div className="text-xs text-gray-400">
            🇬🇭 <strong className="text-gray-300">Ghana Financial Inclusion:</strong> Build trust with local banks, MFIs, and credit unions
          </div>
        </div>

      </div>
    </Card>
  );
}

// Helper function to generate sample factors based on settings
export function generateBankabilityFactors(settings: any): BankabilityFactor[] {
  return [
    {
      id: 'phone_verification',
      name: 'Phone Verified',
      impact: 'high',
      status: settings.phoneVerified ? 'completed' : 'pending',
      points: settings.phoneVerified ? 20 : 0,
      maxPoints: 20,
      description: 'Verified Ghana phone number builds trust',
      icon: <Phone className="w-4 h-4" />
    },
    {
      id: 'payment_setup',
      name: 'MTN MoMo Setup',
      impact: 'high',
      status: 'completed', // Ghana Mobile Money ready
      points: 25,
      maxPoints: 25,
      description: 'Mobile money linked for payments',
      icon: <CreditCard className="w-4 h-4" />
    },
    {
      id: 'business_profile',
      name: 'Business Profile',
      impact: 'medium',
      status: settings.hasOrganization ? 'completed' : 'pending',
      points: settings.hasOrganization ? 15 : 0,
      maxPoints: 15,
      description: 'Complete business information',
      icon: <Building2 className="w-4 h-4" />
    },
    {
      id: 'product_catalog',
      name: 'Products Listed',
      impact: 'medium',
      status: settings.catalogItemCount > 0 ? 'completed' : 'pending',
      points: settings.catalogItemCount > 0 ? 12 : 0,
      maxPoints: 12,
      description: 'Product catalog shows business activity',
      icon: <Package className="w-4 h-4" />
    },
    {
      id: 'customer_activity',
      name: 'Customer Orders',
      impact: 'high',
      status: settings.qrCodeActive ? 'in_progress' : 'pending',
      points: settings.qrCodeActive ? 8 : 0,
      maxPoints: 18,
      description: 'Regular customer transactions',
      icon: <Star className="w-4 h-4" />
    }
  ];
}