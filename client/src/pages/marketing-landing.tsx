import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Smartphone, 
  Shield, 
  Users, 
  CreditCard, 
  Star, 
  Zap, 
  TrendingUp, 
  MessageCircle, 
  CheckCircle,
  ArrowRight,
  Play,
  Download,
  Globe,
  AlertCircle,
  Clock,
  DollarSign,
  Heart,
  Eye,
  Target,
  Truck,
  Gift
} from "lucide-react";

export default function MarketingLanding() {
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [waitlistSubmitted, setWaitlistSubmitted] = useState(false);

  const handleWaitlistSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In production, this would call an API
    setWaitlistSubmitted(true);
  };

  const painPoints = [
    {
      problem: "Can't trust online sellers",
      solution: "Verified sellers with ratings & buyer protection",
      icon: <Shield className="w-5 h-5 text-green-600" />
    },
    {
      problem: "No mobile money support",
      solution: "Pay instantly with MTN MoMo & Vodafone Cash",
      icon: <CreditCard className="w-5 h-5 text-blue-600" />
    },
    {
      problem: "Hard to find good prices",
      solution: "Compare prices across Ghana in real-time",
      icon: <TrendingUp className="w-5 h-5 text-purple-600" />
    }
  ];

  const socialProof = [
    { metric: "Built for Ghana", description: "Designed specifically for our market" },
    { metric: "Mobile Money Ready", description: "MTN MoMo & Vodafone Cash integrated" },
    { metric: "Social Shopping", description: "Like TikTok but for buying & selling" },
    { metric: "Buyer Protection", description: "Your money is safe with our guarantee" }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b bg-white/95 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-ghana-green to-ghana-gold rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">E</span>
            </div>
            <span className="text-2xl font-bold text-gray-900">Empawa</span>
            <Badge className="bg-ghana-green/10 text-ghana-green border-ghana-green/20 text-xs">
              🇬🇭 Early Access
            </Badge>
          </div>
          
          <div className="flex items-center space-x-4">
            <Link href="/price-check-hub">
              <Button variant="ghost" size="sm">Check Prices</Button>
            </Link>
            <Link href="/login">
              <Button size="sm" className="bg-ghana-green hover:bg-ghana-green/90">
                Join Waitlist
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section - Problem-Focused */}
      <section className="relative bg-gradient-to-br from-blue-50 via-white to-green-50 py-20 overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            {/* Problem Hook */}
            <div className="mb-8">
              <Badge className="bg-red-100 text-red-800 border-red-200 mb-4 text-sm px-4 py-2">
                <AlertCircle className="w-4 h-4 mr-2" />
                Ghana's e-commerce is broken
              </Badge>
              <h1 className="text-4xl md:text-6xl font-bold text-gray-900 leading-tight mb-6">
                Stop getting scammed.
                <br />
                <span className="bg-gradient-to-r from-ghana-green to-ghana-gold bg-clip-text text-transparent">
                  Start shopping safely.
                </span>
              </h1>
              <p className="text-xl text-gray-600 leading-relaxed max-w-3xl mx-auto mb-8">
                Tired of fake products, payment scams, and no protection when shopping online? 
                Empawa is Ghana's first <strong>social marketplace</strong> with mobile money payments, 
                verified sellers, and guaranteed buyer protection.
              </p>
            </div>

            {/* Social Proof Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
              {socialProof.map((item, index) => (
                <div key={index} className="text-center">
                  <div className="text-lg font-bold text-ghana-green">{item.metric}</div>
                  <div className="text-sm text-gray-600">{item.description}</div>
                </div>
              ))}
            </div>

            {/* Demo Access */}
            <div className="mb-8">
              <Button size="lg" className="bg-ghana-green hover:bg-ghana-green/90 text-white px-8 py-4" asChild>
                <Link href="/mvp">
                  <Play className="w-5 h-5 mr-2" />
                  Try Live Demo
                </Link>
              </Button>
              <p className="text-sm text-gray-500 mt-2">
                Experience the MVP features now
              </p>
            </div>

            {/* Primary CTA */}
            <div className="bg-white rounded-2xl shadow-xl p-8 max-w-2xl mx-auto border">
              <div className="mb-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  Join the early access waitlist
                </h3>
                <p className="text-gray-600">
                  Be among the first 1,000 Ghanaians to experience safe social shopping
                </p>
              </div>
              
              {!waitlistSubmitted ? (
                <form onSubmit={handleWaitlistSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      type="tel"
                      placeholder="Your Ghana phone number"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="text-lg py-6"
                      required
                    />
                    <Input
                      type="email"
                      placeholder="Your email address"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="text-lg py-6"
                      required
                    />
                  </div>
                  <Button 
                    type="submit" 
                    size="lg" 
                    className="w-full bg-ghana-green hover:bg-ghana-green/90 text-white py-6 text-lg"
                  >
                    <Gift className="w-5 h-5 mr-2" />
                    Get Early Access + ₵50 Shopping Credit
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                  <p className="text-sm text-gray-500 text-center">
                    Free to join • No spam • First 1,000 users get ₵50 credit
                  </p>
                </form>
              ) : (
                <div className="text-center py-8">
                  <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">You're in!</h3>
                  <p className="text-gray-600">
                    We'll notify you when Empawa launches. Your ₵50 shopping credit is reserved.
                  </p>
                </div>
              )}
            </div>

            {/* Trust Indicators */}
            <div className="mt-8 flex items-center justify-center space-x-8 text-sm text-gray-600">
              <div className="flex items-center">
                <Shield className="w-4 h-4 text-green-600 mr-2" />
                Bank-level security
              </div>
              <div className="flex items-center">
                <Clock className="w-4 h-4 text-blue-600 mr-2" />
                Launch: Q1 2025
              </div>
              <div className="flex items-center">
                <Users className="w-4 h-4 text-purple-600 mr-2" />
                Ghana-first design
              </div>
            </div>
          </div>
        </div>
        
        {/* Background Elements */}
        <div className="absolute top-20 right-10 w-64 h-64 bg-ghana-gold/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 left-10 w-64 h-64 bg-ghana-green/10 rounded-full blur-3xl"></div>
      </section>

      {/* Problem/Solution Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Shopping in Ghana shouldn't be this hard
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Every problem you face when shopping online has a solution in Empawa
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {painPoints.map((item, index) => (
              <Card key={index} className="border-2 border-gray-100 hover:border-ghana-green/30 transition-all">
                <CardContent className="p-6">
                  <div className="text-center mb-4">
                    <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <AlertCircle className="w-6 h-6 text-red-600" />
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2">❌ {item.problem}</h3>
                  </div>
                  <div className="text-center">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      {item.icon}
                    </div>
                    <h3 className="font-semibold text-gray-900">✅ {item.solution}</h3>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How Empawa is Different */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge className="bg-purple-100 text-purple-800 mb-4">The Empawa Difference</Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Finally, shopping built for Ghanaians
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              While other platforms copy Western models, we solve uniquely Ghanaian problems
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
            <div className="space-y-8">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-ghana-green/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <CreditCard className="w-6 h-6 text-ghana-green" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Mobile Money First, Not Last
                  </h3>
                  <p className="text-gray-600">
                    Pay instantly with MTN Mobile Money and Vodafone Cash. No need for bank cards or complicated payment setups.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-ghana-green/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Users className="w-6 h-6 text-ghana-green" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Social Shopping Like TikTok
                  </h3>
                  <p className="text-gray-600">
                    Follow your favorite sellers, discover through stories, see what friends are buying. Shopping becomes social and fun.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-ghana-green/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Shield className="w-6 h-6 text-ghana-green" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Real Buyer Protection
                  </h3>
                  <p className="text-gray-600">
                    Money-back guarantee, dispute resolution, and verified seller ratings. Your purchases are protected, not just promised.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-ghana-green/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <TrendingUp className="w-6 h-6 text-ghana-green" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Price Transparency Always
                  </h3>
                  <p className="text-gray-600">
                    Compare prices across Ghana in real-time. Never overpay again with our crowd-sourced price intelligence.
                  </p>
                </div>
              </div>
            </div>
            
            {/* Phone mockup */}
            <div className="relative">
              <div className="relative mx-auto w-80 h-[600px] bg-gray-900 rounded-[3rem] p-2 shadow-2xl">
                <div className="w-full h-full bg-white rounded-[2.5rem] overflow-hidden">
                  <div className="bg-gradient-to-br from-ghana-green to-ghana-gold h-16 flex items-center justify-center">
                    <span className="text-white font-bold">Empawa</span>
                  </div>
                  <div className="p-4 space-y-3">
                    {/* Mock social feed */}
                    <div className="bg-blue-50 rounded-lg p-3">
                      <div className="flex items-center space-x-2 mb-2">
                        <div className="w-6 h-6 bg-blue-200 rounded-full"></div>
                        <span className="text-xs font-medium">Ama's Fashion</span>
                        <Badge className="text-xs bg-green-100 text-green-800">Verified</Badge>
                      </div>
                      <div className="bg-gray-200 h-20 rounded mb-2"></div>
                      <div className="text-xs text-gray-600">African print dress - ₵85</div>
                    </div>
                    
                    <div className="bg-purple-50 rounded-lg p-3">
                      <div className="flex items-center space-x-2 mb-2">
                        <div className="w-6 h-6 bg-purple-200 rounded-full"></div>
                        <span className="text-xs font-medium">Kwame Electronics</span>
                        <Badge className="text-xs bg-green-100 text-green-800">Verified</Badge>
                      </div>
                      <div className="bg-gray-200 h-20 rounded mb-2"></div>
                      <div className="text-xs text-gray-600">iPhone charger - ₵25</div>
                    </div>
                    
                    <div className="flex space-x-2">
                      <Button size="sm" className="flex-1 bg-ghana-green text-white text-xs">
                        <CreditCard className="w-3 h-3 mr-1" />
                        Pay MoMo
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1 text-xs">
                        <MessageCircle className="w-3 h-3 mr-1" />
                        Chat
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Floating trust badges */}
              <div className="absolute -top-4 -left-4 bg-white rounded-lg shadow-lg p-3 border">
                <div className="flex items-center space-x-2 text-sm">
                  <Shield className="w-4 h-4 text-green-600" />
                  <span className="font-medium">Protected</span>
                </div>
              </div>
              <div className="absolute -bottom-4 -right-4 bg-white rounded-lg shadow-lg p-3 border">
                <div className="flex items-center space-x-2 text-sm">
                  <Zap className="w-4 h-4 text-blue-600" />
                  <span className="font-medium">Instant MoMo</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Urgency/Scarcity Section */}
      <section className="py-20 bg-gradient-to-br from-ghana-green to-ghana-gold text-white">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-3xl mx-auto">
            <Badge className="bg-white/20 text-white border-white/30 mb-6 text-sm px-4 py-2">
              <Clock className="w-4 h-4 mr-2" />
              Limited Early Access
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Don't get left behind again
            </h2>
            <p className="text-xl mb-8 opacity-90">
              Remember when mobile money first launched? The early adopters got the best deals and service. 
              The same is happening with social commerce. Be early, or be sorry.
            </p>
            <div className="bg-white/10 rounded-2xl p-8 backdrop-blur-sm border border-white/20">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div>
                  <div className="text-3xl font-bold">₵50</div>
                  <div className="text-sm opacity-80">Free shopping credit</div>
                </div>
                <div>
                  <div className="text-3xl font-bold">1st</div>
                  <div className="text-sm opacity-80">Priority access to sellers</div>
                </div>
                <div>
                  <div className="text-3xl font-bold">0%</div>
                  <div className="text-sm opacity-80">Transaction fees (6 months)</div>
                </div>
              </div>
              <Link href="#hero">
                <Button size="lg" className="bg-white text-ghana-green hover:bg-gray-100 px-8 py-6 text-lg">
                  <Target className="w-5 h-5 mr-2" />
                  Secure My Early Access
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <p className="text-sm opacity-80 mt-4">
                Limited to first 1,000 users • Offer expires when we launch
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-ghana-green to-ghana-gold rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">E</span>
                </div>
                <span className="text-2xl font-bold text-white">Empawa</span>
              </div>
              <p className="text-gray-400 mb-4">
                Ghana's social marketplace for safe mobile money commerce.
              </p>
              <div className="text-sm text-gray-500">
                Made with ❤️ in Ghana
              </div>
            </div>
            
            <div>
              <h4 className="text-white font-semibold mb-4">Early Access</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#hero" className="hover:text-white">Join Waitlist</a></li>
                <li><Link href="/price-check-hub" className="hover:text-white">Check Prices Now</Link></li>
                <li><a href="mailto:hello@empawa.gh" className="hover:text-white">Contact Us</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-white font-semibold mb-4">Security & Trust</h4>
              <ul className="space-y-2 text-sm">
                <li>🛡️ Bank-level encryption</li>
                <li>🇬🇭 Ghana Data Protection Act compliant</li>
                <li>💳 PCI DSS certified payment processing</li>
                <li>✅ Licensed mobile money integration</li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400 text-sm">
            <p>&copy; 2025 Empawa. Launching Q1 2025. Join the waitlist to be notified.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}