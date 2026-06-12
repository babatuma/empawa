import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  CreditCard, 
  UserPlus, 
  Shield, 
  TrendingUp, 
  Coins, 
  Clock,
  CheckCircle,
  AlertTriangle,
  Heart,
  Star,
  DollarSign,
  Calendar
} from 'lucide-react';

// EMPAWA UNIQUE: Credit Sales Message
export function CreditOfferMessage({ message }: { message: any }) {
  const creditData = message.creditOfferData || {};
  const {
    creditLimit = 50,
    termDays = 14,
    interestRate = 0,
    approvalStatus = 'pending',
    repaymentHistory = 85,
    creditScore = 72
  } = creditData;

  return (
    <Card className="max-w-sm bg-gradient-to-r from-green-50 to-blue-50 border-l-4 border-l-green-500" data-testid="message-credit-offer">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <CreditCard className="h-5 w-5 text-green-600" />
          <span className="font-semibold text-green-800">Credit Sales Offer</span>
          <Badge variant={approvalStatus === 'approved' ? 'default' : 'secondary'} data-testid="badge-approval-status">
            {approvalStatus === 'approved' ? 'Pre-Approved' : 'Under Review'}
          </Badge>
        </div>
        
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Credit Limit</span>
            <span className="font-bold text-green-600">GH₵{creditLimit}</span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Repayment Term</span>
            <span className="font-medium">{termDays} days</span>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Your Credit Score</span>
              <span className="font-bold text-blue-600">{creditScore}/100</span>
            </div>
            <Progress value={creditScore} className="h-2" />
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Repayment History</span>
              <span className="font-medium text-green-600">{repaymentHistory}%</span>
            </div>
            <Progress value={repaymentHistory} className="h-2 bg-green-100" />
          </div>
        </div>
        
        <div className="flex gap-2 mt-4">
          <Button size="sm" className="flex-1" data-testid="button-accept-credit">
            <CheckCircle className="h-4 w-4 mr-1" />
            Accept Terms
          </Button>
          <Button size="sm" variant="outline" className="flex-1" data-testid="button-learn-credit">
            Learn More
          </Button>
        </div>
        
        <div className="text-xs text-gray-500 mt-2 text-center">
          💡 Building your credit profile for future loans
        </div>
      </CardContent>
    </Card>
  );
}

// EMPAWA UNIQUE: Follower Request with Perks
export function FollowerRequestMessage({ message }: { message: any }) {
  const followerData = message.followerRequestData || {};
  const {
    sellerName = 'Afia Store',
    followerCount = 234,
    perks = ['5% follower discount', 'Early product access', 'Free delivery over GH₵20'],
    mutualConnections = ['Kwame', 'Ama'],
    credibilityScore = 87
  } = followerData;

  return (
    <Card className="max-w-sm bg-gradient-to-r from-purple-50 to-pink-50 border-l-4 border-l-purple-500" data-testid="message-follower-request">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <UserPlus className="h-5 w-5 text-purple-600" />
          <span className="font-semibold text-purple-800">Follow {sellerName}?</span>
        </div>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Followers</span>
            <div className="flex items-center gap-1">
              <Heart className="h-4 w-4 text-red-500" />
              <span className="font-medium">{followerCount.toLocaleString()}</span>
            </div>
          </div>
          
          <div className="space-y-2">
            <span className="text-sm font-medium text-gray-700">Follower Perks:</span>
            {perks.map((perk, index) => (
              <div key={index} className="flex items-center gap-2 text-sm">
                <Star className="h-3 w-3 text-yellow-500" />
                <span>{perk}</span>
              </div>
            ))}
          </div>
          
          {mutualConnections.length > 0 && (
            <div className="bg-white/50 rounded p-2">
              <span className="text-xs text-gray-600">
                👥 {mutualConnections.slice(0, 2).join(', ')} 
                {mutualConnections.length > 2 && ` and ${mutualConnections.length - 2} others`} follow this seller
              </span>
            </div>
          )}
          
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Trust Score</span>
            <div className="flex items-center gap-1">
              <Shield className="h-4 w-4 text-green-600" />
              <span className="font-bold text-green-600">{credibilityScore}%</span>
            </div>
          </div>
        </div>
        
        <div className="flex gap-2 mt-4">
          <Button size="sm" className="flex-1 bg-purple-600 hover:bg-purple-700" data-testid="button-follow-seller">
            <Heart className="h-4 w-4 mr-1" />
            Follow & Get Perks
          </Button>
          <Button size="sm" variant="outline" data-testid="button-maybe-later">
            Maybe Later
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// EMPAWA UNIQUE: Credit-Enabled Order with Financial Features
export function EmpawaCreditOrderMessage({ message }: { message: any }) {
  const orderData = message.orderData || {};
  const {
    orderId = '#EMP001',
    items = [
      { name: 'Premium Rice (5kg)', price: 45, quantity: 1 },
      { name: 'Cooking Oil (1L)', price: 18, quantity: 2 }
    ],
    subtotal = 81,
    followerDiscount = 4.05, // 5% follower discount
    total = 76.95,
    isCreditSale = true,
    creditTermDays = 14,
    dueDate = '2025-09-10',
    empawaCoinReward = 15,
    autoSavingsAmount = 3.85, // 5% auto-save
    creditScoreImpact = +5
  } = orderData;

  return (
    <Card className="max-w-md bg-gradient-to-r from-emerald-50 to-cyan-50 border-l-4 border-l-emerald-500" data-testid="message-empawa-order">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-emerald-600" />
            <span className="font-semibold text-emerald-800">Empawa Order</span>
          </div>
          <Badge className="bg-emerald-100 text-emerald-800" data-testid="badge-order-id">{orderId}</Badge>
        </div>
        
        <div className="space-y-3">
          {/* Order Items */}
          <div className="space-y-2">
            {items.map((item: any, index: number) => (
              <div key={index} className="flex justify-between items-center text-sm">
                <span>{item.name} × {item.quantity}</span>
                <span>GH₵{item.price * item.quantity}</span>
              </div>
            ))}
          </div>
          
          <hr />
          
          {/* Financial Breakdown */}
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>GH₵{subtotal}</span>
            </div>
            
            <div className="flex justify-between text-purple-600">
              <span>💝 Follower Discount (5%)</span>
              <span>-GH₵{followerDiscount}</span>
            </div>
            
            <div className="flex justify-between font-bold text-lg">
              <span>Total</span>
              <span>GH₵{total}</span>
            </div>
          </div>
          
          {/* EMPAWA UNIQUE FEATURES */}
          {isCreditSale && (
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-3 space-y-2">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-blue-600" />
                <span className="font-medium text-blue-800">Credit Sale - {creditTermDays} Days</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span>Due Date:</span>
                <div className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  <span className="font-medium">{dueDate}</span>
                </div>
              </div>
            </div>
          )}
          
          {/* Financial Operating System Features */}
          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg p-3 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-1">
                <Coins className="h-4 w-4 text-yellow-600" />
                <span>Empawa Coins Reward</span>
              </div>
              <span className="font-bold text-yellow-600">+{empawaCoinReward}</span>
            </div>
            
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-1">
                <TrendingUp className="h-4 w-4 text-green-600" />
                <span>Credit Score Impact</span>
              </div>
              <span className="font-bold text-green-600">+{creditScoreImpact}</span>
            </div>
            
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-1">
                <DollarSign className="h-4 w-4 text-blue-600" />
                <span>Auto-Savings (5%)</span>
              </div>
              <span className="font-bold text-blue-600">GH₵{autoSavingsAmount}</span>
            </div>
          </div>
        </div>
        
        <div className="flex gap-2 mt-4">
          <Button size="sm" className="flex-1 bg-emerald-600 hover:bg-emerald-700" data-testid="button-confirm-order">
            <CheckCircle className="h-4 w-4 mr-1" />
            Confirm Order
          </Button>
          <Button size="sm" variant="outline" data-testid="button-modify-order">
            Modify
          </Button>
        </div>
        
        <div className="text-xs text-center text-gray-500 mt-2 space-y-1">
          <div>🏦 Building your credit profile for future loans</div>
          <div>💰 Growing your savings with every purchase</div>
          <div>🎯 Earning rewards for financial growth</div>
        </div>
      </CardContent>
    </Card>
  );
}

// EMPAWA UNIQUE: Trust Verification Message  
export function TrustVerificationMessage({ message }: { message: any }) {
  const trustData = message.trustVerificationData || {};
  const {
    verificationType = 'ghana_card',
    verificationStatus = 'verified',
    trustScore = 92,
    verificationPerks = ['Higher credit limits', 'Priority support', 'Verified badge'],
    nextLevelRequirements = ['Complete 5 more successful orders', 'Maintain 95%+ payment rate']
  } = trustData;

  return (
    <Card className="max-w-sm bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-l-blue-500" data-testid="message-trust-verification">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <Shield className="h-5 w-5 text-blue-600" />
          <span className="font-semibold text-blue-800">Trust Verification</span>
          <Badge className="bg-green-100 text-green-800" data-testid="badge-verification-status">
            ✓ Verified
          </Badge>
        </div>
        
        <div className="space-y-3">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600 mb-1">{trustScore}/100</div>
            <div className="text-sm text-gray-600">Trust Score</div>
            <Progress value={trustScore} className="h-3 mt-2" />
          </div>
          
          <div className="space-y-2">
            <span className="text-sm font-medium text-gray-700">Verified Benefits:</span>
            {verificationPerks.map((perk, index) => (
              <div key={index} className="flex items-center gap-2 text-sm">
                <CheckCircle className="h-3 w-3 text-green-500" />
                <span>{perk}</span>
              </div>
            ))}
          </div>
          
          <div className="bg-white/50 rounded p-3">
            <span className="text-sm font-medium text-gray-700">Next Level (Premium):</span>
            <div className="space-y-1 mt-2">
              {nextLevelRequirements.map((req, index) => (
                <div key={index} className="flex items-center gap-2 text-xs text-gray-600">
                  <AlertTriangle className="h-3 w-3 text-amber-500" />
                  <span>{req}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="flex gap-2 mt-4">
          <Button size="sm" className="flex-1 bg-blue-600 hover:bg-blue-700" data-testid="button-view-trust-profile">
            View Full Profile
          </Button>
        </div>
        
        <div className="text-xs text-gray-500 mt-2 text-center">
          🛡️ Your trust builds your financial future
        </div>
      </CardContent>
    </Card>
  );
}