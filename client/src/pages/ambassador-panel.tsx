import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  UserPlus,
  Store,
  Phone,
  MessageSquare,
  CheckCircle,
  TrendingUp,
  Bell,
  Copy,
  Users,
  DollarSign,
  Target,
  ArrowRight,
  Zap,
  BarChart3,
  QrCode
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { triggerConfetti } from "@/lib/confetti";

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  script: string;
  duration: string;
}

const ONBOARDING_SCRIPTS: Record<string, OnboardingStep[]> = {
  buyer: [
    {
      id: 'intro',
      title: 'Introduction (30 seconds)',
      description: 'Quick intro to Empawa benefits',
      script: `Hi! I'm here to help you save money on everything you buy. Empawa shows you fair prices across Ghana so you never overpay again. 

Key benefits:
• Get alerts when prices drop
• Compare sellers before buying  
• Track your savings monthly
• Build your financial profile

Ready to check your first price?`,
      duration: '30 sec'
    },
    {
      id: 'price_check',
      title: 'First Price Check',
      description: 'Guide them through price checking',
      script: `Let's check a price together:

1. Tap the search bar
2. Type what you want to buy (tomatoes, rice, oil)
3. Select your city
4. Hit "Check Price"

You'll see:
• Current fair price
• Price range (cheap to expensive)
• Which sellers have the best deals

Try it now - what do you want to buy?`,
      duration: '2 min'
    },
    {
      id: 'alert_setup',
      title: 'Set First Alert',
      description: 'Help them create price alert',
      script: `Now let's set up your first price alert:

1. After checking a price, tap "Set Alert"
2. Choose your target price
3. We'll SMS you when it drops

Example: Rice costs ₵8 now, set alert for ₵6
When any seller offers ₵6 rice, you get instant SMS.

Perfect for:
• Weekly shopping items
• Big purchases you're planning
• Seasonal price watching`,
      duration: '2 min'
    }
  ],
  market_vendor: [
    {
      id: 'intro',
      title: 'Market Vendor Welcome (30 seconds)',
      description: 'Explain simple digital ledger benefits',
      script: `Hi! Empawa helps market vendors like you track sales and payments digitally:

**Your Benefits:**
• Never forget who owes you money
• Send automatic payment reminders
• Build your financial reputation
• I'll manage your products for you

**Super Simple:**
- Just record cash/credit sales
- Check who owes you money
- Everything else, I handle

Ready to record your first sale?`,
      duration: '30 sec'
    },
    {
      id: 'first_sale',
      title: 'Record First Sale (Market Style)',
      description: 'Simple 2-step sale recording',
      script: `Perfect! Let's record a sale in 2 easy steps:

**Step 1: Payment Type**
- Cash: Customer paid now ✅
- Credit: Customer pays later 📝

**Step 2: Sale Details**
- Customer name (if credit)
- Amount: How much?
- What you sold

That's it! Super simple.
Your sales build your credit score automatically.

Try it with any recent sale now.`,
      duration: '2 min'
    },
    {
      id: 'product_setup',
      title: 'Product Setup (Ambassador-Managed)',
      description: 'Explain how ambassador handles products',
      script: `Great news - I'll handle all your product management!

**What I'll Do For You:**
• Add your products with photos
• Set competitive prices
• Update stock levels
• Handle online listings

**What You Do:**
• Focus on selling
• Tell me when stock changes
• Let me know about new products

**Your Products = Your Success**
The more products online, the more customers find you.

What are your top 5 products? I'll add them now.`,
      duration: '3 min'
    }
  ],
  shop_owner: [
    {
      id: 'intro',
      title: 'Shop Owner Welcome (45 seconds)',
      description: 'Explain full business management capabilities',
      script: `Welcome to Empawa Business! You get complete control over your digital shop:

**Full Business Features:**
• Product management & inventory
• Customer relationship tools
• Business analytics & reports
• Credit scoring for loans
• I'm your business advisor

**You Control Everything:**
- Add/edit products yourself
- Set your own prices
- Manage inventory levels
- Track business performance

Ready to build your digital business?`,
      duration: '45 sec'
    },
    {
      id: 'business_setup',
      title: 'Business Dashboard Tour',
      description: 'Show comprehensive business tools',
      script: `Let's explore your business dashboard:

**Daily Operations:**
• Record Sales - track every transaction
• Add Products - full catalog control
• Inventory - stock level monitoring
• Deliveries - order fulfillment

**Business Intelligence:**
• Sales analytics and trends
• Customer insights
• Credit score tracking
• Financial reports

**Growth Tools:**
• Online storefront
• Social commerce features
• Customer messaging
• Promotional campaigns

Which area would you like to start with?`,
      duration: '4 min'
    },
    {
      id: 'advanced_features',
      title: 'Advanced Business Features',
      description: 'Unlock growth accelerators',
      script: `As a shop owner, you have access to advanced features:

**Inventory Management:**
• Automatic low-stock alerts
• Supplier connections
• Bulk ordering discounts

**Customer Management:**
• Purchase history tracking
• VIP customer identification
• Targeted promotions

**Financial Growth:**
• Credit limit increases
• Business loan eligibility
• Revenue optimization tips

**Marketing Tools:**
• Social media integration
• Customer review system
• Referral programs

Ready to scale your business?`,
      duration: '5 min'
    }
  ],
  seller: [
    {
      id: 'intro',
      title: 'Seller Welcome (30 seconds)',
      description: 'Explain Empawa for business growth',
      script: `Welcome to Empawa! This platform helps you grow your business in 3 ways:

1. **Get More Customers**: Buyers find you when they search for your products
2. **Build Credit Score**: Track sales to qualify for business loans
3. **Get Paid Faster**: Send automatic payment reminders

Your success = our success. Let's start building!`,
      duration: '30 sec'
    },
    {
      id: 'first_sale',
      title: 'Record First Sale',
      description: 'Walk through the 4-step sale recording',
      script: `Let's record your first sale (builds your credit score):

**Step 1: Payment Type**
- Cash: Customer paid now
- Credit: Customer pays later

**Step 2: Customer Info**
- Name and phone number
- Used for receipts and reminders

**Step 3: Sale Details**
- Amount and what you sold
- Due date (if credit sale)

**Step 4: Confirmation**
- Review and save
- Auto-save 15% to Digital Safe

Try recording any recent sale now.`,
      duration: '3 min'
    },
    {
      id: 'channel_setup',
      title: 'Create Your Channel',
      description: 'Set up seller storefront',
      script: `Your Channel is your online storefront:

**Why Channels Help:**
• Buyers discover your products
• Show your business is professional  
• Share deals with followers
• Build customer relationships

**Quick Setup:**
1. Add a profile photo
2. Write a short business description
3. Post your first product with photo
4. Share your channel link

Channels with photos get 3x more followers!`,
      duration: '4 min'
    }
  ]
};

export default function AmbassadorPanel() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedScript, setSelectedScript] = useState<string>('');
  const [onboardingPhone, setOnboardingPhone] = useState('');
  const [onboardingType, setOnboardingType] = useState<'buyer' | 'market_vendor' | 'shop_owner'>('buyer');

  if (!isFeatureEnabled('FF_AMBASSADOR_MODE')) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-semibold mb-2">Feature Not Available</h2>
            <p className="text-muted-foreground">Ambassador mode is currently disabled.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!user || (user.role !== 'admin' && user.role !== 'ops')) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-semibold mb-2">Access Restricted</h2>
            <p className="text-muted-foreground">Ambassador panel is only available to authorized staff.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const onboardBuyerMutation = useMutation({
    mutationFn: async (phone: string) => {
      return apiRequest('/api/ambassador/onboard-buyer', 'POST', { phone });
    },
    onSuccess: () => {
      toast({
        title: "Buyer Onboarded!",
        description: "OTP sent. Guide them through first price check.",
      });
      triggerConfetti();
      setOnboardingPhone('');
      queryClient.invalidateQueries({ queryKey: ['/api/ops/kpis'] });
    }
  });

  const onboardSellerMutation = useMutation({
    mutationFn: async (phone: string) => {
      return apiRequest('/api/ambassador/onboard-seller', 'POST', { phone });
    },
    onSuccess: () => {
      toast({
        title: "Seller Onboarded!",
        description: "Account created. Guide them through first sale recording.",
      });
      triggerConfetti();
      setOnboardingPhone('');
      queryClient.invalidateQueries({ queryKey: ['/api/ops/kpis'] });
    }
  });

  const copyScript = (script: string) => {
    navigator.clipboard.writeText(script);
    toast({
      title: "Script Copied",
      description: "Pasted to clipboard for easy reference.",
    });
  };

  const handleQuickOnboard = (type: 'buyer' | 'seller') => {
    if (!onboardingPhone.trim()) {
      toast({
        title: "Phone Required",
        description: "Please enter customer's phone number",
        variant: "destructive"
      });
      return;
    }

    if (type === 'buyer') {
      onboardBuyerMutation.mutate(onboardingPhone);
    } else {
      onboardSellerMutation.mutate(onboardingPhone);
    }
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Ambassador Panel</h1>
            <p className="text-muted-foreground">
              Quick onboarding tools and field scripts
            </p>
          </div>
          <Badge variant="secondary">
            {user?.name || 'Ambassador'}
          </Badge>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Buyer Onboarding */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-600" />
                Quick Buyer Onboarding
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="buyer-phone">Customer Phone</Label>
                <Input
                  id="buyer-phone"
                  type="tel"
                  placeholder="+233 24 123 4567"
                  value={onboardingType === 'buyer' ? onboardingPhone : ''}
                  onChange={(e) => {
                    setOnboardingPhone(e.target.value);
                    setOnboardingType('buyer');
                  }}
                  data-testid="buyer-phone-input"
                />
              </div>
              <Button
                onClick={() => handleQuickOnboard('buyer')}
                disabled={onboardBuyerMutation.isPending}
                className="w-full"
                data-testid="onboard-buyer-button"
              >
                {onboardBuyerMutation.isPending ? (
                  "Sending OTP..."
                ) : (
                  <>
                    <UserPlus className="w-4 h-4 mr-2" />
                    Onboard Buyer
                  </>
                )}
              </Button>
              <p className="text-xs text-muted-foreground">
                Sends OTP → Creates account → Prompts first price alert
              </p>
            </CardContent>
          </Card>

          {/* Seller Onboarding with Type Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Store className="w-5 h-5 text-green-600" />
                Quick Seller Onboarding
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="seller-phone">Seller Phone</Label>
                <Input
                  id="seller-phone"
                  type="tel"
                  placeholder="+233 24 123 4567"
                  value={onboardingType === 'market_vendor' || onboardingType === 'shop_owner' ? onboardingPhone : ''}
                  onChange={(e) => {
                    setOnboardingPhone(e.target.value);
                  }}
                  data-testid="seller-phone-input"
                />
              </div>
              
              <div>
                <Label>Seller Type</Label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <Button
                    variant={onboardingType === 'market_vendor' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setOnboardingType('market_vendor')}
                    className="text-xs"
                  >
                    🛒 Market Vendor
                  </Button>
                  <Button
                    variant={onboardingType === 'shop_owner' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setOnboardingType('shop_owner')}
                    className="text-xs"
                  >
                    🏪 Shop Owner
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {onboardingType === 'market_vendor' ? 
                    'Simple experience - you manage products' : 
                    'Full control - they manage everything'
                  }
                </p>
              </div>

              <Button
                onClick={() => handleQuickOnboard('seller')}
                disabled={onboardSellerMutation.isPending}
                className="w-full"
                data-testid="onboard-seller-button"
              >
                {onboardSellerMutation.isPending ? (
                  "Creating Account..."
                ) : (
                  <>
                    <Store className="w-4 h-4 mr-2" />
                    Onboard {onboardingType === 'market_vendor' ? 'Market Vendor' : 'Shop Owner'}
                  </>
                )}
              </Button>
              <p className="text-xs text-muted-foreground">
                {onboardingType === 'market_vendor' ? 
                  'Creates account → You add products → Guide first sale' :
                  'Creates account → They setup business → Guide dashboard tour'
                }
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Field Scripts */}
        <Card>
          <CardHeader>
            <CardTitle>Field Scripts & Training</CardTitle>
            <p className="text-sm text-muted-foreground">
              Copy-paste scripts for consistent onboarding conversations
            </p>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="buyer">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="buyer">Buyer Scripts</TabsTrigger>
                <TabsTrigger value="seller">Seller Scripts</TabsTrigger>
              </TabsList>

              <TabsContent value="buyer" className="space-y-4">
                {ONBOARDING_SCRIPTS.buyer.map((step) => (
                  <Card key={step.id}>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="text-lg">{step.title}</CardTitle>
                          <p className="text-sm text-muted-foreground">{step.description}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{step.duration}</Badge>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => copyScript(step.script)}
                            data-testid={`copy-script-${step.id}`}
                          >
                            <Copy className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <pre className="whitespace-pre-wrap text-sm text-muted-foreground font-mono bg-muted p-4 rounded-lg">
                        {step.script}
                      </pre>
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>

              <TabsContent value="seller" className="space-y-4">
                {ONBOARDING_SCRIPTS.seller.map((step) => (
                  <Card key={step.id}>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="text-lg">{step.title}</CardTitle>
                          <p className="text-sm text-muted-foreground">{step.description}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{step.duration}</Badge>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => copyScript(step.script)}
                            data-testid={`copy-script-${step.id}`}
                          >
                            <Copy className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <pre className="whitespace-pre-wrap text-sm text-muted-foreground font-mono bg-muted p-4 rounded-lg">
                        {step.script}
                      </pre>
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Reference Code Management */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <QrCode className="w-5 h-5 text-blue-600" />
              Reference Code Oversight
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-3 gap-4">
              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">89</div>
                <div className="text-sm text-blue-600">Active Codes Today</div>
              </div>
              <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                <div className="text-2xl font-bold text-green-600">67%</div>
                <div className="text-sm text-green-600">Success Rate</div>
              </div>
              <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg">
                <div className="text-2xl font-bold text-orange-600">GH₵432</div>
                <div className="text-sm text-orange-600">Avg Deal Value</div>
              </div>
            </div>
            
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="flex-1">
                <BarChart3 className="w-4 h-4 mr-2" />
                View Analytics
              </Button>
              <Button variant="outline" size="sm" className="flex-1">
                <Users className="w-4 h-4 mr-2" />
                Seller Performance
              </Button>
            </div>
            
            <div className="text-sm text-muted-foreground">
              <p><strong>Ambassador Role:</strong> Monitor reference code adoption, help sellers optimize their codes, and identify high-performing patterns for training other sellers.</p>
            </div>
          </CardContent>
        </Card>

        {/* Tips & Best Practices */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-yellow-600" />
              Ambassador Tips
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-semibold mb-2">Buyer Conversion Tips:</h4>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  <li>• Start with something they buy weekly (rice, oil)</li>
                  <li>• Show immediate savings on current prices</li>
                  <li>• Set first alert for 10-20% below current price</li>
                  <li>• Emphasize "never overpay again"</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Seller Conversion Tips:</h4>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  <li>• Focus on "more customers" benefit first</li>
                  <li>• Record a recent sale to show how easy it is</li>
                  <li>• Explain how credit tracking helps get loans</li>
                  <li>• Take a photo for their first Channel post</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Reference Code Coaching:</h4>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  <li>• Help sellers create compelling product descriptions</li>
                  <li>• Teach competitive pricing strategies</li>
                  <li>• Show how to respond quickly to buyer interest</li>
                  <li>• Guide sellers through AI analytics insights</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}