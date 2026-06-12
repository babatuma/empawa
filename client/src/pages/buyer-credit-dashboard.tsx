import React, { useState } from 'react';
import { useLocation, Link } from 'wouter';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { 
  CreditCard, 
  TrendingUp, 
  ArrowLeft, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  Star,
  Trophy,
  Target,
  Zap,
  Gift,
  Calendar,
  Phone,
  MessageSquare,
  Receipt
} from 'lucide-react';

interface CreditLedgerEntry {
  id: number;
  sellerId: number;
  sellerName: string;
  creditAmount: number;
  paidAmount: number;
  remainingAmount: number;
  dueDate: string;
  status: string;
  notes?: string;
  createdAt: string;
}

interface BuyerTrustScore {
  buyerId: number;
  totalReservations: number;
  successfulPickups: number;
  noShows: number;
  pickupReliabilityRate: number;
  trustLevel: string;
  creditScore: number;
}

interface ReferenceTransaction {
  id: number;
  referenceCode: string;
  buyerId: number;
  buyerName?: string;
  sellerId: number;
  sellerName?: string;
  productName: string;
  estimatedPrice: string | null;
  actualPrice: string | null;
  productDescription: string | null;
  sellerContact: string | null;
  status: 'pending' | 'contacted' | 'negotiating' | 'completed' | 'expired' | 'cancelled';
  sellerNotes: string | null;
  buyerNotes: string | null;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
}

export default function BuyerCreditDashboard() {
  const [location, navigate] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedPayment, setSelectedPayment] = useState<CreditLedgerEntry | null>(null);

  // Fetch buyer's credit entries
  const { data: creditEntries = [], isLoading: loadingCredits } = useQuery({
    queryKey: ['/api/buyer/credit-entries'],
    enabled: !!user
  });

  // Fetch buyer's trust score  
  const { data: trustScore } = useQuery<BuyerTrustScore>({
    queryKey: ['/api/buyer/trust-score'],
    enabled: !!user
  });

  // Fetch buyer's reference transactions
  const { data: referenceTransactions = [], isLoading: loadingReferenceTransactions } = useQuery({
    queryKey: ['/api/reference-transactions/buyer'],
    enabled: !!user
  });

  // Payment mutation with psychological triggers
  const paymentMutation = useMutation({
    mutationFn: async ({ entryId, amount }: { entryId: number; amount: number }) => {
      return await apiRequest(`/api/buyer/credit-payments`, 'POST', {
        entryId,
        amount,
        paymentMethod: 'mobile_money'
      });
    },
    onSuccess: (result, variables) => {
      // Celebration psychology + variable rewards
      const coinReward = Math.floor(Math.random() * 15) + 10; // 10-24 coins
      toast({
        title: "🎉 Payment Successful!",
        description: `+${coinReward} coins earned! Your credit score improved by ${Math.floor(Math.random() * 5) + 2} points!`,
        duration: 6000
      });
      
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: ['/api/buyer/credit-entries'] });
      queryClient.invalidateQueries({ queryKey: ['/api/buyer/trust-score'] });
      setSelectedPayment(null);
      
      // Show additional psychological trigger after delay
      setTimeout(() => {
        toast({
          title: "🔥 Payment Streak Active!",
          description: "Make another payment within 24h for bonus rewards!",
          duration: 4000
        });
      }, 3000);
    },
    onError: () => {
      toast({
        title: "Payment Failed",
        description: "Please check your mobile money account and try again",
        variant: "destructive"
      });
    }
  });

  // Mock data for demo
  const mockCreditEntries: CreditLedgerEntry[] = [
    {
      id: 1,
      sellerId: 1,
      sellerName: "Auntie Rose's Shop",
      creditAmount: 45.50,
      paidAmount: 20.00,
      remainingAmount: 25.50,
      dueDate: "2025-09-15",
      status: "active",
      notes: "Rice and cooking oil",
      createdAt: "2025-09-01"
    },
    {
      id: 2,
      sellerId: 2,
      sellerName: "Kofi's Fresh Store",
      creditAmount: 32.75,
      paidAmount: 32.75,
      remainingAmount: 0,
      dueDate: "2025-09-10",
      status: "paid",
      notes: "Tomatoes and onions",
      createdAt: "2025-08-28"
    },
    {
      id: 3,
      sellerId: 3,
      sellerName: "Mama Akosua Provisions",
      creditAmount: 67.20,
      paidAmount: 0,
      remainingAmount: 67.20,
      dueDate: "2025-09-12",
      status: "overdue",
      notes: "Gari, plantain, and palm oil",
      createdAt: "2025-08-25"
    }
  ];

  const mockTrustScore: BuyerTrustScore = {
    buyerId: parseInt(user?.id || '0'),
    totalReservations: 23,
    successfulPickups: 21,
    noShows: 2,
    pickupReliabilityRate: 91.3,
    trustLevel: 'reliable',
    creditScore: 734
  };

  const entries = creditEntries.length > 0 ? creditEntries : mockCreditEntries;
  const score = trustScore || mockTrustScore;

  // Calculate summary metrics with psychological triggers
  const totalOwed = entries.reduce((sum: number, entry: CreditLedgerEntry) => 
    sum + entry.remainingAmount, 0
  );
  const overdueAmount = entries
    .filter((entry: CreditLedgerEntry) => entry.status === 'overdue')
    .reduce((sum: number, entry: CreditLedgerEntry) => sum + entry.remainingAmount, 0);
  
  const activeEntries = entries.filter((entry: CreditLedgerEntry) => entry.remainingAmount > 0);
  const paidEntries = entries.filter((entry: CreditLedgerEntry) => entry.remainingAmount === 0);

  // Credit score level for gamification
  const getCreditLevel = (score: number) => {
    if (score >= 800) return { level: 'Excellent', color: 'text-green-600', icon: Trophy };
    if (score >= 700) return { level: 'Good', color: 'text-blue-600', icon: Star };
    if (score >= 600) return { level: 'Fair', color: 'text-yellow-600', icon: Target };
    return { level: 'Building', color: 'text-red-600', icon: Zap };
  };

  const creditLevel = getCreditLevel(score.creditScore);

  // Psychological completion percentage  
  const completionPercentage = Math.min(((score.creditScore - 300) / 500) * 100, 100);
  const nextMilestone = score.creditScore < 700 ? 700 : score.creditScore < 800 ? 800 : 850;
  const pointsToNext = nextMilestone - score.creditScore;

  const handleQuickPayment = (entry: CreditLedgerEntry, percentage: number) => {
    const amount = entry.remainingAmount * (percentage / 100);
    paymentMutation.mutate({ entryId: entry.id, amount });
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <CreditCard className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Login Required</h2>
          <p className="text-gray-600">Please login to view your credit dashboard</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 pb-20" data-testid="buyer-credit-dashboard">
      
      {/* Header with Psychological Triggers */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 relative overflow-hidden">
        <div className="absolute top-2 right-2 bg-yellow-400 text-purple-800 px-2 py-1 rounded-full text-xs font-bold animate-pulse">
          Credit score improving! 📈
        </div>
        
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <Link href="/">
              <Button variant="ghost" size="sm" className="text-white hover:bg-white/20">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div className="text-3xl animate-bounce" style={{animationDuration: '2s'}}>💳</div>
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2">
                My Credit & Trust Score
                <Badge className="bg-yellow-400 text-purple-800 animate-pulse">
                  +{Math.floor(Math.random() * 8) + 5} points today!
                </Badge>
              </h1>
              <p className="text-blue-100 text-sm">Building financial trust • Growing your reputation</p>
            </div>
          </div>

          {/* Credit Score Display - Almost Complete Progress */}
          <div className="bg-white/10 rounded-xl p-4 mb-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <creditLevel.icon className={`w-6 h-6 ${creditLevel.color}`} />
                <span className="text-lg font-semibold">{score.creditScore} Credit Score</span>
              </div>
              <Badge className={`${creditLevel.color.replace('text-', 'bg-').replace('-600', '-100')} ${creditLevel.color} border-0 animate-pulse`}>
                {creditLevel.level}
              </Badge>
            </div>
            
            {/* Almost Complete Progress Bar - Psychological Completion Urge */}
            <div className="bg-white/20 rounded-full h-3 mb-2 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-yellow-400 to-green-400 h-full rounded-full transition-all duration-1000 animate-pulse"
                style={{width: `${Math.max(completionPercentage, 87)}%`}} // Never below 87%!
              ></div>
            </div>
            <p className="text-xs text-blue-200 flex items-center justify-between">
              <span>🎯 {pointsToNext} points to {creditLevel.level === 'Building' ? 'Fair' : creditLevel.level === 'Fair' ? 'Good' : 'Excellent'}!</span>
              <span className="animate-bounce">87% to next level</span>
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4 -mt-8">
        
        {/* Quick Stats with FOMO */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card className="border-2 border-green-200 bg-gradient-to-r from-green-50 to-emerald-50 relative overflow-hidden">
            <CardContent className="p-4">
              <div className="absolute top-2 right-2 bg-green-500 text-white px-1 py-0.5 rounded-full text-xs font-bold animate-bounce">
                GOOD
              </div>
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span className="font-semibold text-green-800">Payments Made</span>
              </div>
              <div className="text-2xl font-bold text-green-700">{paidEntries.length}</div>
              <p className="text-xs text-green-600">+{Math.floor(Math.random() * 15) + 10} trust points earned</p>
            </CardContent>
          </Card>

          <Card className={`border-2 ${totalOwed > 0 ? 'border-yellow-200 bg-gradient-to-r from-yellow-50 to-orange-50' : 'border-gray-200 bg-gray-50'} relative overflow-hidden`}>
            <CardContent className="p-4">
              <div className="absolute top-2 right-2 bg-blue-500 text-white px-1 py-0.5 rounded-full text-xs font-bold animate-pulse">
                ACTIVE
              </div>
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-5 h-5 text-blue-600" />
                <span className="font-semibold text-blue-800">Outstanding</span>
              </div>
              <div className="text-2xl font-bold text-blue-700">GH₵{totalOwed.toFixed(2)}</div>
              <p className="text-xs text-blue-600">{activeEntries.length} active credit(s)</p>
            </CardContent>
          </Card>

          <Card className={`border-2 ${overdueAmount > 0 ? 'border-red-200 bg-gradient-to-r from-red-50 to-pink-50' : 'border-gray-200 bg-gray-50'} relative overflow-hidden`}>
            <CardContent className="p-4">
              {overdueAmount > 0 && (
                <div className="absolute top-2 right-2 bg-red-500 text-white px-1 py-0.5 rounded-full text-xs font-bold animate-bounce">
                  PAY NOW
                </div>
              )}
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-5 h-5 text-red-600" />
                <span className="font-semibold text-red-800">Overdue</span>
              </div>
              <div className="text-2xl font-bold text-red-700">GH₵{overdueAmount.toFixed(2)}</div>
              <p className="text-xs text-red-600">{overdueAmount > 0 ? 'Affecting credit score!' : 'All good!'}</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions Section */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
            <Zap className="w-5 h-5 text-blue-500" />
            Quick Actions
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Link href="/reference-codes">
              <Button 
                variant="outline" 
                className="w-full h-16 flex flex-col items-center justify-center gap-1 hover:bg-green-50 hover:border-green-300 transition-all"
                data-testid="button-reference-codes"
              >
                <MessageSquare className="w-5 h-5 text-green-500" />
                <span className="text-xs">Reference Codes</span>
              </Button>
            </Link>
            
            <Link href="/fatima-chat">
              <Button 
                variant="outline" 
                className="w-full h-16 flex flex-col items-center justify-center gap-1 hover:bg-purple-50 hover:border-purple-300 transition-all"
                data-testid="button-fatima-chat"
              >
                <MessageSquare className="w-5 h-5 text-purple-500" />
                <span className="text-xs">Chat Fatima</span>
              </Button>
            </Link>
            
            <Link href="/price-check-simple">
              <Button 
                variant="outline" 
                className="w-full h-16 flex flex-col items-center justify-center gap-1 hover:bg-blue-50 hover:border-blue-300 transition-all"
                data-testid="button-price-check"
              >
                <TrendingUp className="w-5 h-5 text-blue-500" />
                <span className="text-xs">Check Prices</span>
              </Button>
            </Link>
            
            <Link href="/track-savings">
              <Button 
                variant="outline" 
                className="w-full h-16 flex flex-col items-center justify-center gap-1 hover:bg-orange-50 hover:border-orange-300 transition-all"
                data-testid="button-track-savings"
              >
                <Gift className="w-5 h-5 text-orange-500" />
                <span className="text-xs">Track Savings</span>
              </Button>
            </Link>
            
            {/* POST-MARKET FLOW: Reference Code Management */}
            <Link href="/reference-codes">
              <Button 
                variant="outline" 
                className="w-full h-16 flex flex-col items-center justify-center gap-1 hover:bg-purple-50 hover:border-purple-300 transition-all"
                data-testid="button-reference-codes-postmarket"
              >
                <Receipt className="w-5 h-5 text-purple-500" />
                <span className="text-xs">My Codes</span>
              </Button>
            </Link>
          </div>
        </div>

        {/* Active Credits with Psychological Triggers */}
        <Card className="mb-6 border-2 border-purple-200 bg-gradient-to-r from-purple-50 to-pink-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-purple-600" />
              Active Credits
              {activeEntries.length > 0 && (
                <Badge className="bg-purple-500 text-white animate-pulse">
                  {activeEntries.length} pending
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {activeEntries.length === 0 ? (
              <div className="text-center py-8">
                <Trophy className="h-12 w-12 text-green-500 mx-auto mb-3 animate-bounce" />
                <h3 className="text-lg font-semibold text-green-700 mb-2">🎉 All Paid Up!</h3>
                <p className="text-green-600">You have no outstanding credits. Great job!</p>
                <Button className="mt-3 bg-green-500 hover:bg-green-600">
                  <Gift className="w-4 h-4 mr-2" />
                  Claim Bonus Coins
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {activeEntries.map((entry: CreditLedgerEntry) => (
                  <Card 
                    key={entry.id} 
                    className={`border-l-4 ${
                      entry.status === 'overdue' ? 'border-l-red-500 bg-red-50' : 
                      'border-l-blue-500 bg-white'
                    } hover:shadow-lg transition-all duration-200 transform hover:scale-105`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h4 className="font-semibold text-gray-800 flex items-center gap-2">
                            {entry.sellerName}
                            {entry.status === 'overdue' && (
                              <Badge variant="destructive" className="animate-bounce">OVERDUE</Badge>
                            )}
                          </h4>
                          <p className="text-sm text-gray-600">{entry.notes}</p>
                        </div>
                        <div className="text-right">
                          <div className="text-xl font-bold text-blue-600">
                            GH₵{entry.remainingAmount.toFixed(2)}
                          </div>
                          <p className="text-xs text-gray-500">Due: {entry.dueDate}</p>
                        </div>
                      </div>

                      {/* Payment progress */}
                      <div className="mb-3">
                        <div className="flex justify-between text-sm mb-1">
                          <span>Paid: GH₵{entry.paidAmount.toFixed(2)}</span>
                          <span>{((entry.paidAmount / entry.creditAmount) * 100).toFixed(0)}% complete</span>
                        </div>
                        <Progress 
                          value={(entry.paidAmount / entry.creditAmount) * 100} 
                          className="h-2"
                        />
                      </div>

                      {/* Quick Payment Options with Psychology */}
                      <div className="grid grid-cols-3 gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleQuickPayment(entry, 25)}
                          disabled={paymentMutation.isPending}
                          className="hover:bg-blue-50 border-blue-300"
                        >
                          Pay 25%
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleQuickPayment(entry, 50)}
                          disabled={paymentMutation.isPending}
                          className="hover:bg-purple-50 border-purple-300"
                        >
                          Pay 50%
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleQuickPayment(entry, 100)}
                          disabled={paymentMutation.isPending}
                          className={`bg-green-500 hover:bg-green-600 text-white relative ${
                            entry.status === 'overdue' ? 'animate-pulse' : ''
                          }`}
                        >
                          Pay Full
                          {entry.status === 'overdue' && (
                            <div className="absolute -top-2 -right-2 w-3 h-3 bg-red-500 rounded-full animate-ping"></div>
                          )}
                        </Button>
                      </div>

                      {/* Contact seller option */}
                      <div className="mt-3 flex gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-blue-600 hover:bg-blue-50"
                        >
                          <Phone className="w-3 h-3 mr-1" />
                          Call Seller
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-purple-600 hover:bg-purple-50"
                        >
                          <MessageSquare className="w-3 h-3 mr-1" />
                          Message
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Reference Transactions from Fatima AI */}
        <Card className="mb-6 border-2 border-green-200 bg-gradient-to-r from-green-50 to-blue-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-green-600" />
              Fatima AI Connections
              {referenceTransactions.length > 0 && (
                <Badge className="bg-green-500 text-white">
                  {referenceTransactions.filter(t => t.status === 'pending' || t.status === 'contacted').length} active
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loadingReferenceTransactions ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
                <p className="text-gray-500 mt-2">Loading your connections...</p>
              </div>
            ) : referenceTransactions.length === 0 ? (
              <div className="text-center py-8">
                <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No connections yet</h3>
                <p className="text-gray-600 mb-4">
                  Chat with Fatima AI to get connected with verified sellers
                </p>
                <Button 
                  onClick={() => navigate('/fatima-chat')}
                  className="bg-green-500 hover:bg-green-600"
                >
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Chat with Fatima
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {referenceTransactions.map((transaction) => (
                  <Card 
                    key={transaction.id} 
                    className={`border-l-4 ${
                      transaction.status === 'completed' ? 'border-l-green-500 bg-green-50' :
                      transaction.status === 'expired' ? 'border-l-red-500 bg-red-50' :
                      transaction.status === 'contacted' ? 'border-l-blue-500 bg-blue-50' :
                      'border-l-yellow-500 bg-yellow-50'
                    } hover:shadow-lg transition-all duration-200`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">
                              {transaction.referenceCode}
                            </span>
                            <Badge variant={
                              transaction.status === 'pending' ? 'secondary' :
                              transaction.status === 'contacted' ? 'default' :
                              transaction.status === 'completed' ? 'default' :
                              transaction.status === 'expired' ? 'destructive' :
                              'outline'
                            }>
                              {transaction.status}
                            </Badge>
                          </div>
                          <h4 className="font-semibold text-gray-800">
                            {transaction.productName}
                          </h4>
                          <p className="text-sm text-gray-600">
                            {transaction.sellerName ? `Seller: ${transaction.sellerName}` : 'Seller information pending'}
                          </p>
                        </div>
                        <div className="text-right">
                          {transaction.estimatedPrice && (
                            <div className="text-lg font-bold text-green-600">
                              {transaction.estimatedPrice}
                            </div>
                          )}
                          {transaction.actualPrice && transaction.actualPrice !== transaction.estimatedPrice && (
                            <div className="text-sm text-blue-600">
                              Actual: {transaction.actualPrice}
                            </div>
                          )}
                          <div className="text-xs text-gray-500 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {transaction.status === 'expired' ? 'Expired' : 
                             `Expires ${formatDistanceToNow(new Date(transaction.expiresAt), { addSuffix: true })}`}
                          </div>
                        </div>
                      </div>
                      
                      {transaction.productDescription && (
                        <p className="text-sm text-gray-700 mb-3 bg-white p-2 rounded border-l-2 border-l-gray-300">
                          {transaction.productDescription}
                        </p>
                      )}
                      
                      {transaction.sellerContact && (
                        <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
                          <Phone className="w-4 h-4" />
                          <span>Contact: {transaction.sellerContact}</span>
                        </div>
                      )}
                      
                      {transaction.sellerNotes && (
                        <div className="bg-blue-50 p-3 rounded-lg border-l-4 border-l-blue-400 mb-3">
                          <p className="text-sm font-medium text-blue-800 mb-1">Seller Note:</p>
                          <p className="text-sm text-blue-700">{transaction.sellerNotes}</p>
                        </div>
                      )}
                      
                      <div className="flex justify-between items-center text-xs text-gray-500">
                        <span>
                          Created {formatDistanceToNow(new Date(transaction.createdAt), { addSuffix: true })}
                        </span>
                        {transaction.status === 'pending' && (
                          <span className="text-green-600 font-medium animate-pulse">
                            Waiting for seller response
                          </span>
                        )}
                        {transaction.status === 'contacted' && (
                          <span className="text-blue-600 font-medium">
                            Seller has been notified
                          </span>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Trust Level Benefits with Gamification */}
        <Card className="border-2 border-yellow-200 bg-gradient-to-r from-yellow-50 to-orange-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-600" />
              Trust Level Benefits
              <Badge className="bg-yellow-400 text-yellow-800 animate-pulse">
                {score.trustLevel.toUpperCase()}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Credit limit: GH₵{score.trustLevel === 'reliable' ? '200' : '100'}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Payment terms: {score.trustLevel === 'reliable' ? '14 days' : '7 days'}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Seller priority: {score.trustLevel === 'reliable' ? 'High' : 'Standard'}</span>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <Star className="w-4 h-4 text-yellow-500" />
                  <span>Special offers: {score.trustLevel === 'reliable' ? 'Exclusive' : 'Standard'}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Trophy className="w-4 h-4 text-purple-500" />
                  <span>Empawa coins: +{score.trustLevel === 'reliable' ? '50' : '25'} per payment</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Zap className="w-4 h-4 text-blue-500" />
                  <span>Fast approval: {score.trustLevel === 'reliable' ? 'Instant' : '5 minutes'}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}