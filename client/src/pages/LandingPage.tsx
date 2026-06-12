import { useState } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { 
  BarChart3, 
  Shield, 
  Zap, 
  Globe, 
  TrendingUp, 
  Database, 
  Clock, 
  Users,
  CheckCircle,
  Star,
  ArrowRight,
  Building2,
  LineChart,
  MapPin,
  DollarSign
} from 'lucide-react';

export default function LandingPage() {
  const [email, setEmail] = useState('');

  const features = [
    {
      icon: <Database className="w-6 h-6" />,
      title: "Real-time Price Data",
      description: "450+ daily observations from 21 markets across Ghana. Fresh data every 30 minutes."
    },
    {
      icon: <MapPin className="w-6 h-6" />,
      title: "Complete Market Coverage",
      description: "From Kejetia to Makola - comprehensive coverage of Ghana's major trading centers."
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: "Quality Assured",
      description: "4.2/5.0 average quality score with field validation and collector transparency."
    },
    {
      icon: <Zap className="w-6 h-6" />,
      title: "Enterprise Performance",
      description: "Sub-200ms response times. Built to handle high-volume institutional usage."
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      title: "Historical Analysis",
      description: "Query any date range for trend analysis, volatility tracking, and forecasting."
    },
    {
      icon: <Clock className="w-6 h-6" />,
      title: "Always Fresh",
      description: "Live market intelligence updated continuously by our field collection network."
    }
  ];

  const useCases = [
    {
      icon: <Building2 className="w-8 h-8 text-blue-600" />,
      title: "Supply Chain Optimization",
      company: "Unilever, Nestle",
      description: "Optimize procurement strategies and distribution pricing across Ghana's markets."
    },
    {
      icon: <LineChart className="w-8 h-8 text-green-600" />,
      title: "Financial Risk Assessment", 
      company: "Banks, Insurance",
      description: "Assess market risks, price volatility, and economic indicators for lending decisions."
    },
    {
      icon: <DollarSign className="w-8 h-8 text-purple-600" />,
      title: "Market Research & Analysis",
      company: "Consultancies, NGOs",
      description: "Track price trends, inflation indicators, and market dynamics for strategic insights."
    }
  ];

  const pricingTiers = [
    {
      name: "Professional",
      price: "$150",
      period: "/month",
      description: "Perfect for growing businesses and market analysts",
      features: [
        "100,000 API requests/day",
        "Historical data access",
        "Email support",
        "Standard rate limits",
        "JSON data format"
      ],
      buttonText: "Start Professional",
      popular: false
    },
    {
      name: "Enterprise",
      price: "$400", 
      period: "/month",
      description: "Built for large corporations and financial institutions",
      features: [
        "50,000 API requests/day",
        "Collector transparency data",
        "Priority support",
        "Custom integrations",
        "SLA guarantees",
        "Dedicated account manager"
      ],
      buttonText: "Go Enterprise",
      popular: true
    }
  ];

  const testimonials = [
    {
      text: "The quality and freshness of Ghana price data is unmatched. Essential for our supply chain decisions.",
      author: "Supply Chain Director",
      company: "Fortune 500 FMCG Company"
    },
    {
      text: "Finally, reliable market intelligence for Ghana. The API integration was seamless.",
      author: "Head of Market Research", 
      company: "Financial Services"
    },
    {
      text: "Real-time pricing data that actually updates in real-time. Game-changer for our procurement team.",
      author: "Operations Manager",
      company: "Manufacturing Company"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900" data-testid="landing-page">
      {/* Navigation */}
      <nav className="border-b border-white/10 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-2">
              <BarChart3 className="w-8 h-8 text-blue-400" />
              <span className="text-xl font-bold text-white">Ghana Price Intelligence</span>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/api-docs" className="text-slate-300 hover:text-white transition-colors" data-testid="link-api-docs">
                API Docs
              </Link>
              <Link href="/api-management" className="text-slate-300 hover:text-white transition-colors" data-testid="link-api-management">
                Console
              </Link>
              <Button variant="outline" className="border-blue-400 text-blue-400 hover:bg-blue-400 hover:text-white" data-testid="button-login">
                Sign In
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <div className="flex items-center justify-center gap-2 text-green-400 text-sm font-mono mb-6" data-testid="status-indicator">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            LIVE DATA • 21 Markets • 23 Commodities • Real-time Updates
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight" data-testid="hero-title">
            Ghana's Authoritative
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
              Price Intelligence API
            </span>
          </h1>
          
          <p className="text-xl text-slate-300 mb-8 max-w-3xl mx-auto" data-testid="hero-description">
            The only enterprise-grade API delivering real-time pricing data from Ghana's markets. 
            Trusted by Fortune 500 companies, financial institutions, and government agencies.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
            <Link href="/api-signup">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3" data-testid="button-get-started">
                Get Started Free
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Button variant="outline" size="lg" className="border-slate-400 text-slate-300 hover:bg-slate-800 px-8 py-3" data-testid="button-view-docs">
              View API Docs
            </Button>
          </div>

          {/* Trust Indicators */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-blue-400" data-testid="metric-markets">21</div>
              <div className="text-slate-400">Markets Covered</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-green-400" data-testid="metric-observations">450+</div>
              <div className="text-slate-400">Daily Observations</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-purple-400" data-testid="metric-uptime">99.8%</div>
              <div className="text-slate-400">API Uptime</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-yellow-400" data-testid="metric-response-time">&lt;200ms</div>
              <div className="text-slate-400">Response Time</div>
            </div>
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-800/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white mb-4" data-testid="use-cases-title">
              Trusted by Leading Organizations
            </h2>
            <p className="text-xl text-slate-300" data-testid="use-cases-description">
              From supply chain optimization to financial risk assessment
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {useCases.map((useCase, index) => (
              <Card key={index} className="bg-slate-800/50 border-slate-700 backdrop-blur-sm" data-testid={`use-case-${index}`}>
                <CardHeader>
                  <div className="flex items-center gap-4">
                    {useCase.icon}
                    <div>
                      <CardTitle className="text-white">{useCase.title}</CardTitle>
                      <CardDescription className="text-slate-400">{useCase.company}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-300">{useCase.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white mb-4" data-testid="features-title">
              Enterprise-Grade Market Intelligence
            </h2>
            <p className="text-xl text-slate-300" data-testid="features-description">
              Built for the demands of institutional clients
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="bg-slate-800/50 border-slate-700 backdrop-blur-sm" data-testid={`feature-${index}`}>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-600/20 rounded-lg text-blue-400">
                      {feature.icon}
                    </div>
                    <CardTitle className="text-white">{feature.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-300">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* API Preview */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-800/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white mb-4" data-testid="api-preview-title">
              Simple, Powerful API
            </h2>
            <p className="text-xl text-slate-300" data-testid="api-preview-description">
              Get started in minutes with our RESTful API
            </p>
          </div>

          <div className="bg-slate-900/80 rounded-lg p-6 font-mono text-sm overflow-x-auto">
            <div className="text-green-400 mb-2"># Get real-time price data</div>
            <div className="text-blue-400">curl -H "Authorization: Bearer ek_live_xxx" \</div>
            <div className="text-blue-400 ml-4">"https://your-api.com/api/pi/observations?commodities[]=tomatoes&markets[]=kejetia_market"</div>
            
            <div className="text-slate-500 mt-4 mb-2"># Response:</div>
            <div className="text-slate-300">{`{
  "data": [
    {
      "market": "Kejetia Market",
      "marketRegion": "Ashanti",
      "commodity": "Tomatoes",
      "price": 8.50,
      "unit": "per kg",
      "observedAt": "2024-01-15T10:30:00Z",
      "qualityScore": 4.2,
      "collectorName": "Field Team Alpha"
    }
  ],
  "metadata": {
    "totalRecords": 1,
    "averageQualityScore": 4.2,
    "dataFreshness": "real-time"
  }
}`}</div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white mb-4" data-testid="pricing-title">
              Enterprise Pricing
            </h2>
            <p className="text-xl text-slate-300" data-testid="pricing-description">
              Transparent pricing for institutional clients
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {pricingTiers.map((tier, index) => (
              <Card key={index} className={`bg-slate-800/50 border-slate-700 backdrop-blur-sm relative ${tier.popular ? 'border-blue-500' : ''}`} data-testid={`pricing-tier-${index}`}>
                {tier.popular && (
                  <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-blue-600 text-white">
                    Most Popular
                  </Badge>
                )}
                <CardHeader>
                  <CardTitle className="text-white text-xl">{tier.name}</CardTitle>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-bold text-white">{tier.price}</span>
                    <span className="text-slate-400">{tier.period}</span>
                  </div>
                  <CardDescription className="text-slate-300">{tier.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Link href="/api-signup">
                    <Button 
                      className={`w-full ${tier.popular ? 'bg-blue-600 hover:bg-blue-700' : 'bg-slate-700 hover:bg-slate-600'} text-white`}
                      data-testid={`button-subscribe-${tier.name.toLowerCase()}`}
                    >
                      {tier.buttonText}
                    </Button>
                  </Link>
                  <ul className="space-y-3">
                    {tier.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-center gap-3 text-slate-300">
                        <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-800/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white mb-4" data-testid="testimonials-title">
              What Our Clients Say
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="bg-slate-800/50 border-slate-700 backdrop-blur-sm" data-testid={`testimonial-${index}`}>
                <CardHeader>
                  <div className="flex gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                </CardHeader>
                <CardContent>
                  <blockquote className="text-slate-300 mb-4">"{testimonial.text}"</blockquote>
                  <div>
                    <div className="font-semibold text-white">{testimonial.author}</div>
                    <div className="text-sm text-slate-400">{testimonial.company}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-white mb-6" data-testid="cta-title">
            Ready to Access Ghana's Price Intelligence?
          </h2>
          <p className="text-xl text-slate-300 mb-8" data-testid="cta-description">
            Join leading organizations using our API for market intelligence
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Input 
              type="email"
              placeholder="Enter your business email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-slate-800 border-slate-600 text-white max-w-sm"
              data-testid="input-email"
            />
            <Link href="/api-signup">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white px-8" data-testid="button-start-trial">
                Start Free Trial
              </Button>
            </Link>
          </div>
          
          <p className="text-sm text-slate-400 mt-4">
            No credit card required • 7-day free trial • Cancel anytime
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-700 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <BarChart3 className="w-6 h-6 text-blue-400" />
                <span className="font-bold text-white">Ghana Price Intelligence</span>
              </div>
              <p className="text-slate-400 text-sm">
                Ghana's authoritative source for real-time market pricing data.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold text-white mb-4">Product</h3>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><Link href="/api-docs" className="hover:text-white transition-colors">API Documentation</Link></li>
                <li><Link href="/api-management" className="hover:text-white transition-colors">API Console</Link></li>
                <li><Link href="/pricing" className="hover:text-white transition-colors">Pricing</Link></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold text-white mb-4">Company</h3>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><Link href="/about" className="hover:text-white transition-colors">About</Link></li>
                <li><Link href="/contact" className="hover:text-white transition-colors">Contact</Link></li>
                <li><Link href="/enterprise" className="hover:text-white transition-colors">Enterprise</Link></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold text-white mb-4">Support</h3>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><Link href="/help" className="hover:text-white transition-colors">Help Center</Link></li>
                <li><Link href="/status" className="hover:text-white transition-colors">API Status</Link></li>
                <li><Link href="/security" className="hover:text-white transition-colors">Security</Link></li>
              </ul>
            </div>
          </div>
          
          <Separator className="my-8 bg-slate-700" />
          
          <div className="flex flex-col md:flex-row justify-between items-center text-sm text-slate-400">
            <p>&copy; 2024 Ghana Price Intelligence. All rights reserved.</p>
            <div className="flex gap-6 mt-4 md:mt-0">
              <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
              <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}