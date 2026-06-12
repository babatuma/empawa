import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Banknote,
  Building,
  CheckCircle,
  Clock,
  AlertCircle,
  FileText,
  Shield,
  Zap,
  TrendingUp,
  DollarSign,
  Calendar,
  Phone,
  User,
  CreditCard,
  Award,
  ExternalLink
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface LoanOffer {
  id: string;
  bankName: string;
  bankLogo?: string;
  loanType: string;
  amount: number;
  interestRate: number;
  term: number;
  monthlyPayment: number;
  processingTime: string;
  requirements: string[];
  status: 'available' | 'pending' | 'approved' | 'declined';
  creditScoreRequired: number;
  collateralRequired: boolean;
  fees: {
    processing: number;
    insurance: number;
    total: number;
  };
}

interface LoanApplication {
  id: string;
  bankName: string;
  amount: number;
  status: 'pending' | 'approved' | 'declined' | 'disbursed';
  appliedAt: string;
  updatedAt: string;
  interestRate: number;
  term: number;
  monthlyPayment: number;
  nextStep?: string;
}

export default function LoanGateway() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [selectedAmount, setSelectedAmount] = useState(5000);
  const [selectedTerm, setSelectedTerm] = useState(12);
  const [selectedLoanType, setSelectedLoanType] = useState('working_capital');

  // Mock loan offers from partner banks/MFIs (Priority 2: Loan Gateway)
  const mockLoanOffers: LoanOffer[] = [
    {
      id: 'gcb-1',
      bankName: 'GCB Bank',
      loanType: 'Business Loan',
      amount: 15000,
      interestRate: 18.5,
      term: 24,
      monthlyPayment: 756,
      processingTime: '5-7 business days',
      requirements: ['Ghana Card', 'Business Registration', 'Bank statements', 'Credit score 70+'],
      status: 'available',
      creditScoreRequired: 70,
      collateralRequired: false,
      fees: { processing: 150, insurance: 75, total: 225 }
    },
    {
      id: 'abii-1',
      bankName: 'Abii National Savings & Loans',
      loanType: 'SME Loan',
      amount: 10000,
      interestRate: 22.0,
      term: 18,
      monthlyPayment: 625,
      processingTime: '3-5 business days',
      requirements: ['Ghana Card', 'Income proof', 'Credit score 65+'],
      status: 'available',
      creditScoreRequired: 65,
      collateralRequired: false,
      fees: { processing: 100, insurance: 50, total: 150 }
    },
    {
      id: 'omni-1',
      bankName: 'OmniBank Ghana',
      loanType: 'Micro Business Loan',
      amount: 5000,
      interestRate: 24.5,
      term: 12,
      monthlyPayment: 471,
      processingTime: '1-2 business days',
      requirements: ['Phone verification', 'Empawa credit score 60+'],
      status: 'available',
      creditScoreRequired: 60,
      collateralRequired: false,
      fees: { processing: 50, insurance: 25, total: 75 }
    }
  ];

  // Mock loan applications
  const mockApplications: LoanApplication[] = [
    {
      id: 'app-1',
      bankName: 'GCB Bank',
      amount: 12000,
      status: 'pending',
      appliedAt: '2024-08-20T10:30:00Z',
      updatedAt: '2024-08-22T14:15:00Z',
      interestRate: 18.5,
      term: 24,
      monthlyPayment: 605,
      nextStep: 'Awaiting document verification'
    }
  ];

  // Fetch user's credit score for loan matching
  const { data: creditData } = useQuery({
    queryKey: ['/api/credit/dynamic-score'],
    enabled: !!user && user.role === 'seller'
  });

  // Fetch available loan offers
  const { data: loanOffers = mockLoanOffers, isLoading: offersLoading } = useQuery<LoanOffer[]>({
    queryKey: ['/api/loans/offers', selectedAmount, selectedTerm, selectedLoanType],
    enabled: !!user && user.role === 'seller'
  });

  // Fetch loan applications
  const { data: applications = mockApplications, isLoading: applicationsLoading } = useQuery<LoanApplication[]>({
    queryKey: ['/api/loans/applications'],
    enabled: !!user && user.role === 'seller'
  });

  // Apply for loan mutation
  const applyForLoanMutation = useMutation({
    mutationFn: async (offer: LoanOffer) => {
      return apiRequest('/api/loans/apply', 'POST', {
        offerId: offer.id,
        amount: selectedAmount,
        term: selectedTerm,
        loanType: selectedLoanType
      });
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/loans/applications'] });
      toast({
        description: `✅ Application submitted to ${variables.bankName}!`,
        duration: 5000
      });
    },
    onError: () => {
      toast({
        description: "❌ Failed to submit loan application. Please try again.",
        variant: "destructive",
        duration: 3000
      });
    }
  });

  if (!user || user.role !== 'seller') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <Banknote className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Seller Only</h2>
          <p className="text-gray-600 dark:text-gray-400">Loan gateway is only available for sellers</p>
        </div>
      </div>
    );
  }

  const currentScore = creditData?.currentScore || 50;
  const isLoanReady = currentScore >= 60;

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'approved': case 'disbursed': return 'text-green-600 bg-green-100 dark:bg-green-900';
      case 'pending': return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900';
      case 'declined': return 'text-red-600 bg-red-100 dark:bg-red-900';
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-900';
    }
  };

  const formatCurrency = (amount: number) => `GHS ${amount.toLocaleString()}`;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 pb-nav" data-testid="loan-gateway-page">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center space-x-3 mb-2">
            <Banknote className="w-6 h-6 text-ghana-green" />
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Loan Gateway
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-400">
            Access loans from partner banks and MFIs based on your Empawa credit profile
          </p>
        </div>

        {/* Loan Readiness Status */}
        <Card className={`mb-6 border-l-4 ${isLoanReady ? 'border-l-green-500 bg-green-50 dark:bg-green-900/20' : 'border-l-yellow-500 bg-yellow-50 dark:bg-yellow-900/20'}`}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                {isLoanReady ? (
                  <CheckCircle className="w-6 h-6 text-green-600" />
                ) : (
                  <Clock className="w-6 h-6 text-yellow-600" />
                )}
                <div>
                  <h3 className="font-semibold">
                    {isLoanReady ? 'Loan Ready!' : 'Build Your Credit Score'}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {isLoanReady 
                      ? `Your credit score of ${currentScore} qualifies you for business loans`
                      : `Reach a credit score of 60+ to unlock loan offers. Current: ${currentScore}`
                    }
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold">{currentScore}/100</div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Credit Score</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="offers" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="offers">Available Loans</TabsTrigger>
            <TabsTrigger value="applications">My Applications</TabsTrigger>
            <TabsTrigger value="calculator">Loan Calculator</TabsTrigger>
          </TabsList>

          {/* Available Loans Tab */}
          <TabsContent value="offers" className="space-y-4">
            {/* Loan Filters */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Find the Right Loan</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Loan Amount</Label>
                    <Select value={selectedAmount.toString()} onValueChange={(value) => setSelectedAmount(parseInt(value))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="2000">GHS 2,000</SelectItem>
                        <SelectItem value="5000">GHS 5,000</SelectItem>
                        <SelectItem value="10000">GHS 10,000</SelectItem>
                        <SelectItem value="15000">GHS 15,000</SelectItem>
                        <SelectItem value="20000">GHS 20,000</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Loan Term</Label>
                    <Select value={selectedTerm.toString()} onValueChange={(value) => setSelectedTerm(parseInt(value))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="6">6 months</SelectItem>
                        <SelectItem value="12">12 months</SelectItem>
                        <SelectItem value="18">18 months</SelectItem>
                        <SelectItem value="24">24 months</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Loan Purpose</Label>
                    <Select value={selectedLoanType} onValueChange={setSelectedLoanType}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="working_capital">Working Capital</SelectItem>
                        <SelectItem value="inventory">Inventory Purchase</SelectItem>
                        <SelectItem value="equipment">Equipment</SelectItem>
                        <SelectItem value="business_expansion">Business Expansion</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Loan Offers */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {loanOffers.map((offer) => (
                <Card key={offer.id} className={`border-2 transition-all hover:shadow-lg ${
                  currentScore >= offer.creditScoreRequired 
                    ? 'border-green-200 dark:border-green-800' 
                    : 'border-gray-200 dark:border-gray-700 opacity-75'
                }`}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Building className="w-6 h-6 text-ghana-green" />
                        <div>
                          <CardTitle className="text-lg">{offer.bankName}</CardTitle>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{offer.loanType}</p>
                        </div>
                      </div>
                      {currentScore >= offer.creditScoreRequired ? (
                        <Badge className="bg-green-100 text-green-800">Qualified</Badge>
                      ) : (
                        <Badge variant="outline">Score {offer.creditScoreRequired}+ required</Badge>
                      )}
                    </div>
                  </CardHeader>
                  
                  <CardContent className="space-y-4">
                    {/* Loan Terms */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded">
                        <DollarSign className="w-5 h-5 text-blue-600 mx-auto mb-1" />
                        <div className="font-bold text-lg">{formatCurrency(offer.amount)}</div>
                        <p className="text-xs text-gray-600 dark:text-gray-400">Maximum Amount</p>
                      </div>
                      <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded">
                        <TrendingUp className="w-5 h-5 text-green-600 mx-auto mb-1" />
                        <div className="font-bold text-lg">{offer.interestRate}%</div>
                        <p className="text-xs text-gray-600 dark:text-gray-400">Interest Rate (annual)</p>
                      </div>
                    </div>

                    {/* Monthly Payment */}
                    <div className="text-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded">
                      <Calendar className="w-5 h-5 text-purple-600 mx-auto mb-1" />
                      <div className="font-bold text-xl">{formatCurrency(offer.monthlyPayment)}</div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Monthly payment for {offer.term} months
                      </p>
                    </div>

                    {/* Processing Time */}
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Processing Time:</span>
                      <span className="font-medium">{offer.processingTime}</span>
                    </div>
                    
                    {/* Fees */}
                    <div className="text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Total Fees:</span>
                        <span className="font-medium">{formatCurrency(offer.fees.total)}</span>
                      </div>
                    </div>

                    {/* Requirements */}
                    <div>
                      <h5 className="font-medium mb-2 text-sm">Requirements:</h5>
                      <div className="flex flex-wrap gap-1">
                        {offer.requirements.map((req, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {req}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Apply Button */}
                    <Button 
                      className="w-full"
                      disabled={currentScore < offer.creditScoreRequired || applyForLoanMutation.isPending}
                      onClick={() => applyForLoanMutation.mutate(offer)}
                      data-testid={`apply-loan-${offer.id}`}
                    >
                      {applyForLoanMutation.isPending ? (
                        <>
                          <div className="animate-spin w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full"></div>
                          Applying...
                        </>
                      ) : currentScore < offer.creditScoreRequired ? (
                        <>
                          <Shield className="w-4 h-4 mr-2" />
                          Build Credit Score
                        </>
                      ) : (
                        <>
                          <FileText className="w-4 h-4 mr-2" />
                          Apply Now
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            {!isLoanReady && (
              <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
                <CardContent className="p-6 text-center">
                  <Zap className="w-12 h-12 text-blue-600 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-2">
                    Boost Your Credit Score
                  </h3>
                  <p className="text-blue-800 dark:text-blue-200 mb-4">
                    Keep recording sales and payments to improve your credit score and unlock better loan offers.
                  </p>
                  <Button variant="outline" className="border-blue-300 text-blue-800">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    View Credit Score Tips
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* My Applications Tab */}
          <TabsContent value="applications" className="space-y-4">
            {applications.length > 0 ? (
              <div className="space-y-4">
                {applications.map((app) => (
                  <Card key={app.id}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <Building className="w-5 h-5 text-ghana-green" />
                          <div>
                            <h4 className="font-semibold">{app.bankName}</h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              Applied {new Date(app.appliedAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <Badge className={getStatusColor(app.status) + ' capitalize'}>
                          {app.status}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                        <div>
                          <span className="text-sm text-gray-600 dark:text-gray-400">Amount:</span>
                          <div className="font-bold">{formatCurrency(app.amount)}</div>
                        </div>
                        <div>
                          <span className="text-sm text-gray-600 dark:text-gray-400">Rate:</span>
                          <div className="font-bold">{app.interestRate}% annual</div>
                        </div>
                        <div>
                          <span className="text-sm text-gray-600 dark:text-gray-400">Term:</span>
                          <div className="font-bold">{app.term} months</div>
                        </div>
                      </div>
                      
                      {app.nextStep && (
                        <div className="mt-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded border-l-4 border-l-yellow-500">
                          <p className="text-sm font-medium">Next Step: {app.nextStep}</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Applications Yet</h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    Browse available loan offers and submit your first application.
                  </p>
                  <Button variant="outline">
                    View Available Loans
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Loan Calculator Tab */}
          <TabsContent value="calculator" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Loan Calculator</CardTitle>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Calculate monthly payments and total cost
                </p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-4">
                    <div>
                      <Label>Loan Amount</Label>
                      <Input 
                        type="number" 
                        value={selectedAmount} 
                        onChange={(e) => setSelectedAmount(parseInt(e.target.value) || 0)}
                        placeholder="Enter amount"
                      />
                    </div>
                    
                    <div>
                      <Label>Interest Rate (%)</Label>
                      <Input 
                        type="number" 
                        defaultValue={20}
                        placeholder="Enter rate"
                      />
                    </div>
                    
                    <div>
                      <Label>Term (months)</Label>
                      <Input 
                        type="number" 
                        value={selectedTerm} 
                        onChange={(e) => setSelectedTerm(parseInt(e.target.value) || 0)}
                        placeholder="Enter term"
                      />
                    </div>
                  </div>
                  
                  <div className="md:col-span-2">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-4 bg-ghana-green/10 rounded-lg">
                        <DollarSign className="w-6 h-6 text-ghana-green mx-auto mb-2" />
                        <div className="text-2xl font-bold">GHS 567</div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Monthly Payment</p>
                      </div>
                      
                      <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                        <TrendingUp className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                        <div className="text-2xl font-bold">GHS 6,804</div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Total Repayment</p>
                      </div>
                      
                      <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                        <CreditCard className="w-6 h-6 text-purple-600 mx-auto mb-2" />
                        <div className="text-2xl font-bold">GHS 1,804</div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Total Interest</p>
                      </div>
                      
                      <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                        <Award className="w-6 h-6 text-yellow-600 mx-auto mb-2" />
                        <div className="text-2xl font-bold">36.1%</div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Total Cost</p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Partner Information */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Shield className="w-5 h-5 text-ghana-green" />
              <span>Trusted Partners</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Empawa partners with licensed banks and microfinance institutions to provide secure, 
              regulated lending services based on your transaction history and credit profile.
            </p>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">Bank of Ghana Licensed</Badge>
              <Badge variant="outline">Secure Data Sharing</Badge>
              <Badge variant="outline">Competitive Rates</Badge>
              <Badge variant="outline">Fast Processing</Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}