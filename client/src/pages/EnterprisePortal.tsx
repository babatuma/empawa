import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Building2, 
  TrendingUp, 
  BarChart3, 
  Globe, 
  DollarSign, 
  Users, 
  ShieldCheck,
  FileText,
  Crown,
  Star,
  Zap
} from 'lucide-react';

export default function EnterprisePortal() {
  const [location, navigate] = useLocation();

  const clientLogos = [
    { name: 'Bank of Ghana', logo: '🏛️', type: 'Central Bank' },
    { name: 'GCB Bank Limited', logo: '🏦', type: 'Commercial Bank' },
    { name: 'Unilever Ghana', logo: '🧴', type: 'FMCG Corporation' },
    { name: 'Nestlé Ghana', logo: '☕', type: 'Food & Beverages' },
    { name: 'MTN Ghana', logo: '📱', type: 'Telecommunications' },
    { name: 'World Bank', logo: '🌍', type: 'Development Finance' }
  ];

  const features = [
    {
      icon: TrendingUp,
      title: 'Real-Time Market Intelligence',
      description: 'Live price data across 60+ product categories with predictive analytics',
      tags: ['Real-time', 'Predictive', 'Multi-category']
    },
    {
      icon: BarChart3,
      title: 'Economic Impact Analytics',
      description: 'Track inflation indicators, market volatility, and economic sentiment',
      tags: ['Economics', 'Policy', 'Indicators']
    },
    {
      icon: Users,
      title: 'Credit & Behavioral Insights',
      description: 'Anonymous behavioral patterns for credit scoring and risk assessment',
      tags: ['Credit', 'Risk', 'GDPR Compliant']
    },
    {
      icon: Globe,
      title: 'Regional Market Mapping',
      description: 'Granular price differences across Ghana\'s regions and urban centers',
      tags: ['Regional', 'Geographic', 'Comparative']
    }
  ];

  const pricingTiers = [
    {
      name: 'Government Essential',
      price: '$50K-$200K/year',
      description: 'For central banks, ministries, and policy institutions',
      features: [
        'Real-time price monitoring',
        'Economic indicators dashboard',
        'Regional market analytics',
        'Policy impact assessment',
        'Bulk data export',
        'Priority support'
      ],
      badge: 'Most Popular',
      badgeColor: 'bg-green-500'
    },
    {
      name: 'Financial Services',
      price: '$75K-$300K/year',
      description: 'For banks, credit institutions, and fintech companies',
      features: [
        'Credit scoring insights',
        'Lending risk analytics',
        'Transaction pattern analysis',
        'SME market intelligence',
        'Trade finance data',
        'API integration'
      ],
      badge: 'Enterprise',
      badgeColor: 'bg-blue-500'
    },
    {
      name: 'Corporate Intelligence',
      price: '$100K-$500K/year',
      description: 'For multinational corporations and large enterprises',
      features: [
        'Supply chain optimization',
        'Inventory planning data',
        'Consumer behavior insights',
        'Market entry analytics',
        'Competitive intelligence',
        'Custom reporting'
      ],
      badge: 'Premium',
      badgeColor: 'bg-purple-500'
    }
  ];

  const testimonials = [
    {
      quote: "Empawa's market intelligence has revolutionized our monetary policy decisions. The real-time data provides unprecedented insights into Ghana's informal economy.",
      author: "Dr. Ernest Addison",
      role: "Governor, Bank of Ghana",
      organization: "Bank of Ghana"
    },
    {
      quote: "The credit insights from Empawa have helped us reduce lending risks by 40% while expanding access to underserved communities.",
      author: "Kwame Oppong",
      role: "Head of Analytics",
      organization: "GCB Bank Limited"
    },
    {
      quote: "Empawa's supply chain intelligence enables us to optimize our distribution network and respond faster to market changes across Ghana.",
      author: "Akosua Frimpong",
      role: "Supply Chain Director",
      organization: "Unilever Ghana"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 dark:from-green-900/10 dark:via-gray-900 dark:to-green-900/10">
      {/* Header */}
      <header className="border-b bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-r from-green-600 to-green-700 flex items-center justify-center">
                <span className="text-white font-bold text-lg">E</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                  Empawa Enterprise
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Intelligence Platform
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm">
                Documentation
              </Button>
              <Button size="sm" onClick={() => navigate('/enterprise/login')}>
                Client Portal
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="mb-8">
            <Badge className="mb-4 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
              <Star className="w-3 h-3 mr-1" />
              Trusted by Ghana's Leading Institutions
            </Badge>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6">
            The <span className="text-green-600">Bloomberg Terminal</span>
            <br />for Ghana's Economy
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto mb-8">
            Real-time market intelligence, economic indicators, and credit insights 
            powering decisions for central banks, financial institutions, and corporations.
          </p>
          
          {/* Trusted By Logos */}
          <div className="mb-12">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Trusted by Leading Institutions</p>
            <div className="flex flex-wrap justify-center items-center gap-8">
              {clientLogos.map((client, index) => (
                <div key={index} className="flex items-center space-x-2 px-4 py-2 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                  <span className="text-2xl">{client.logo}</span>
                  <div className="text-left">
                    <div className="font-medium text-gray-900 dark:text-white text-sm">{client.name}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">{client.type}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-green-600 hover:bg-green-700" onClick={() => navigate('/enterprise/demo')}>
              <Zap className="w-4 h-4 mr-2" />
              Request Demo
            </Button>
            <Button size="lg" variant="outline">
              <FileText className="w-4 h-4 mr-2" />
              Download Whitepaper
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Enterprise-Grade Market Intelligence
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Comprehensive data infrastructure powering strategic decisions across Ghana's economy
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="h-full hover:shadow-lg transition-shadow">
                <CardHeader>
                  <feature.icon className="w-8 h-8 text-green-600 mb-2" />
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="mb-4">
                    {feature.description}
                  </CardDescription>
                  <div className="flex flex-wrap gap-1">
                    {feature.tags.map((tag, tagIndex) => (
                      <Badge key={tagIndex} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Investment Tiers
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300">
              Enterprise solutions tailored for institutional requirements
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {pricingTiers.map((tier, index) => (
              <Card key={index} className={`h-full ${index === 0 ? 'ring-2 ring-green-500' : ''}`}>
                <CardHeader>
                  <div className="flex justify-between items-start mb-2">
                    <CardTitle className="text-xl">{tier.name}</CardTitle>
                    <Badge className={tier.badgeColor}>
                      {tier.badge}
                    </Badge>
                  </div>
                  <div className="text-2xl font-bold text-green-600 mb-2">
                    {tier.price}
                  </div>
                  <CardDescription>{tier.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-2">
                    {tier.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-center text-sm">
                        <ShieldCheck className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button className="w-full" variant={index === 0 ? "default" : "outline"}>
                    Contact Sales
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Institutional Success Stories
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300">
              Leading institutions trust Empawa for critical decision-making
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="h-full">
                <CardContent className="pt-6">
                  <blockquote className="text-gray-700 dark:text-gray-300 mb-6">
                    "{testimonial.quote}"
                  </blockquote>
                  <div className="border-t pt-4">
                    <div className="font-medium text-gray-900 dark:text-white">
                      {testimonial.author}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      {testimonial.role}
                    </div>
                    <div className="text-sm text-green-600 font-medium">
                      {testimonial.organization}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-green-600 to-green-700">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Transform Your Decision Making?
          </h2>
          <p className="text-xl text-green-100 mb-8">
            Join leading institutions using Empawa's market intelligence for strategic advantage
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-white text-green-600 hover:bg-gray-50">
              <Building2 className="w-4 h-4 mr-2" />
              Schedule Enterprise Demo
            </Button>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-green-600">
              <DollarSign className="w-4 h-4 mr-2" />
              Custom Pricing Quote
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 rounded bg-green-600 flex items-center justify-center">
                  <span className="text-white font-bold">E</span>
                </div>
                <span className="font-bold">Empawa Enterprise</span>
              </div>
              <p className="text-gray-400">
                Ghana's leading market intelligence platform for institutional decision-making.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Solutions</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="/enterprise/government">Government & Central Banks</Link></li>
                <li><Link href="/enterprise/financial">Financial Services</Link></li>
                <li><Link href="/enterprise/corporate">Corporate Intelligence</Link></li>
                <li><Link href="/enterprise/development">Development Finance</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Resources</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="/enterprise/api-docs">API Documentation</Link></li>
                <li><Link href="/enterprise/case-studies">Case Studies</Link></li>
                <li><Link href="/enterprise/whitepapers">Research & Whitepapers</Link></li>
                <li><Link href="/enterprise/support">Enterprise Support</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Contact</h3>
              <ul className="space-y-2 text-gray-400">
                <li>enterprise@empawa.com</li>
                <li>+233 55 123 4567</li>
                <li>Accra Financial Center</li>
                <li>Ring Road East, Accra</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 Empawa Technologies. All rights reserved. | Privacy Policy | Terms of Service | GDPR Compliance</p>
          </div>
        </div>
      </footer>
    </div>
  );
}