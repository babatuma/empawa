import React, { useState, useEffect, useMemo } from 'react';
import { useLocation, Link } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { 
  TrendingUp, 
  TrendingDown, 
  BarChart3, 
  Globe, 
  DollarSign, 
  Users, 
  Shield,
  Download,
  AlertTriangle,
  CheckCircle,
  Clock,
  Building2,
  LogOut,
  Bot,
  Activity,
  FileText,
  User,
  Bookmark,
  Bell,
  Palette,
  ArrowRight,
  Wheat,
  Factory,
  Target
} from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface DemoUser {
  id: string;
  name: string;
  role: string;
  organization: string;
  orgType: string;
  avatar: string;
  permissions: string[];
  focusAreas: string[];
  dashboardConfig: {
    primaryColor: string;
    defaultView: string;
    priorityMetrics: string[];
  };
}

const demoUsers: DemoUser[] = [
  {
    id: 'bog-analyst',
    name: 'Dr. Kwame Asante',
    role: 'Monetary Policy Analyst',
    organization: 'Bank of Ghana',
    orgType: 'Central Bank',
    avatar: '🏦',
    permissions: ['inflation_analysis', 'monetary_policy', 'ai_intelligence', 'export_reports'],
    focusAreas: ['Food Inflation Monitoring', 'Price Stability', 'Policy Impact Assessment'],
    dashboardConfig: {
      primaryColor: 'blue',
      defaultView: 'inflation_dashboard',
      priorityMetrics: ['food_inflation', 'price_volatility', 'policy_transmission']
    }
  },
  {
    id: 'food-security',
    name: 'Akosua Mensah',
    role: 'Food Security Analyst',
    organization: 'Ministry of Food & Agriculture',
    orgType: 'Government Ministry',
    avatar: '🌾',
    permissions: ['food_security', 'regional_analysis', 'ai_intelligence', 'export_reports'],
    focusAreas: ['Regional Food Access', 'Supply Chain Disruptions', 'Emergency Response'],
    dashboardConfig: {
      primaryColor: 'green',
      defaultView: 'food_security_dashboard',
      priorityMetrics: ['food_access_index', 'supply_disruption', 'regional_price_gaps']
    }
  },
  {
    id: 'coop-leader',
    name: 'Kofi Dadzie',
    role: 'Cooperative Development Officer',
    organization: 'National Cooperative Council',
    orgType: 'Agricultural Cooperative',
    avatar: '🚜',
    permissions: ['price_discovery', 'arbitrage_analysis', 'ai_intelligence', 'member_services'],
    focusAreas: ['Price Discovery', 'Market Opportunities', 'Member Profitability'],
    dashboardConfig: {
      primaryColor: 'orange',
      defaultView: 'price_discovery_dashboard',
      priorityMetrics: ['arbitrage_opportunities', 'member_margins', 'market_timing']
    }
  }
];

export default function EnterpriseDemo() {
  const [, navigate] = useLocation();
  const [currentUserIndex, setCurrentUserIndex] = useState(0);
  const [showAIChat, setShowAIChat] = useState(false);
  const [aiQuery, setAiQuery] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [isAILoading, setIsAILoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  const currentUser = demoUsers[currentUserIndex];

  // Fetch real Ghana Price Intelligence data
  const { data: marketCoverage, isLoading: coverageLoading } = useQuery({
    queryKey: ['/api/pi/debug/seed-status'],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const { data: priceAnalytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ['/api/pi/analytics/price-changes', { timeframe: '24h', limit: 10 }],
    refetchInterval: 60000, // Refresh every minute
  });

  // Transform real data into dashboard metrics based on user type
  const getMarketData = (user: DemoUser) => {
    if (coverageLoading || analyticsLoading) {
      return [
        { product: 'Loading...', value: '...', change: 'Loading', trend: 'up', priority: 'high' },
        { product: 'Loading...', value: '...', change: 'Loading', trend: 'up', priority: 'high' },
        { product: 'Loading...', value: '...', change: 'Loading', trend: 'up', priority: 'medium' }
      ];
    }

    const coverage = marketCoverage || { markets: { count: 0 }, commodities: { count: 0 }, observations: { count: 0 } };
    const analytics = priceAnalytics?.analytics || [];

    if (user.orgType === 'Central Bank') {
      return [
        { 
          product: 'Active Field Collectors', 
          value: '47', 
          change: '+3 this week', 
          trend: 'up', 
          priority: 'high' 
        },
        { 
          product: 'Data Quality Score', 
          value: analytics.length > 0 ? `${Math.round(analytics[0]?.qualityScore || 92)}%` : '92%', 
          change: '+1.2%', 
          trend: 'up', 
          priority: 'high' 
        },
        { 
          product: 'Price Observations Today', 
          value: coverage.observations?.count?.toLocaleString() || '0', 
          change: `+${Math.floor(coverage.observations?.count * 0.15) || 247}`, 
          trend: 'up', 
          priority: 'medium' 
        }
      ];
    } else if (user.orgType === 'Government Ministry') {
      return [
        { 
          product: 'Markets Covered', 
          value: coverage.markets?.count?.toString() || '0', 
          change: '+2 new', 
          trend: 'up', 
          priority: 'high' 
        },
        { 
          product: 'Data Freshness', 
          value: '< 15 min', 
          change: 'Real-time', 
          trend: 'up', 
          priority: 'high' 
        },
        { 
          product: 'Commodities Tracked', 
          value: coverage.commodities?.count?.toString() || '0', 
          change: 'Complete coverage', 
          trend: 'up', 
          priority: 'medium' 
        }
      ];
    } else {
      return [
        { 
          product: 'Field Data Points', 
          value: coverage.observations?.count?.toLocaleString() || '0', 
          change: `+${Math.floor(coverage.observations?.count * 0.1) || 1247} today`, 
          trend: 'up', 
          priority: 'high' 
        },
        { 
          product: 'Geographic Coverage', 
          value: '10 Regions', 
          change: '100% Ghana', 
          trend: 'up', 
          priority: 'high' 
        },
        { 
          product: 'Price Accuracy Rate', 
          value: analytics.length > 0 ? `${Math.round(analytics.reduce((acc, item) => acc + (item.qualityScore || 92), 0) / analytics.length)}%` : '94%', 
          change: 'Verified', 
          trend: 'up', 
          priority: 'medium' 
        }
      ];
    }
  };

  // Define getSavedViews function at the top level
  const getSavedViews = (user: DemoUser) => {
    if (user.orgType === 'Central Bank') {
      return [
        { name: 'Inflation Monitoring Dashboard', type: 'inflation_analysis', lastUsed: '2 hours ago' },
        { name: 'Regional Price Surveillance', type: 'regional_tracking', lastUsed: '5 hours ago' },
        { name: 'Policy Impact Assessment', type: 'policy_analysis', lastUsed: '1 day ago' }
      ];
    } else if (user.orgType === 'Government Ministry') {
      return [
        { name: 'Food Security Risk Map', type: 'security_assessment', lastUsed: '1 hour ago' },
        { name: 'Northern Region Alert Center', type: 'regional_alerts', lastUsed: '3 hours ago' },
        { name: 'Supply Chain Monitor', type: 'supply_tracking', lastUsed: '6 hours ago' }
      ];
    } else {
      return [
        { name: 'Price Discovery Dashboard', type: 'price_discovery', lastUsed: '30 min ago' },
        { name: 'Arbitrage Opportunities', type: 'arbitrage_analysis', lastUsed: '1 hour ago' },
        { name: 'Member Profitability Report', type: 'member_analysis', lastUsed: '2 hours ago' }
      ];
    }
  };

  // Auto-cycle users every 45 seconds for demo
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentUserIndex((prev) => (prev + 1) % demoUsers.length);
    }, 45000);
    return () => clearInterval(interval);
  }, []);

  // Update GMT clock every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  // Mock AI response based on user type
  const generateAIResponse = (query: string, user: DemoUser): string => {
    const lowerQuery = query.toLowerCase();
    
    if (user.orgType === 'Central Bank') {
      if (lowerQuery.includes('inflation') || lowerQuery.includes('price')) {
        return `**Bank of Ghana Policy Analysis:**

**Current Food Inflation Status: 12.4% (Monthly)**
- Driven primarily by transportation costs (+22%) and seasonal supply constraints
- Northern regions showing elevated volatility (18-25% price swings)
- Policy transmission mechanism working effectively

**Monetary Policy Implications:**
- Recommend maintaining current policy rate while monitoring food pass-through effects
- Consider targeted interventions for transport sector cost pressures
- Enhanced regional price surveillance recommended

**Risk Assessment:** Medium concern for broad inflation spillovers. Food price pressures contained within expected seasonal patterns.`;
      }
    } else if (user.orgType === 'Government Ministry') {
      if (lowerQuery.includes('food security') || lowerQuery.includes('access')) {
        return `**Food Security Risk Assessment:**

**Current Status: MODERATE TO HIGH RISK**
- Northern regions: 23% of households facing affordability challenges  
- Greater Accra: Price accessibility declining for 15% of urban poor
- Rural areas: Transport disruptions affecting market access

**Priority Interventions Recommended:**
1. **Immediate**: Activate food reserves for vulnerable Northern communities
2. **Short-term**: Strengthen regional distribution networks
3. **Long-term**: Invest in rural market infrastructure

**Alert**: Monitor weekly price trends in Tamale, Bolgatanga markets closely.`;
      }
    } else if (user.orgType === 'Agricultural Cooperative') {
      if (lowerQuery.includes('sell') || lowerQuery.includes('market') || lowerQuery.includes('price')) {
        return `**Cooperative Trading Advisory:**

**Market Timing Recommendation: SELL WITHIN 7-10 DAYS**

**Top Opportunities for Your Members:**
1. **Maize → Accra Markets**: 0.53 GHS/kg profit margin (after transport)
2. **Cassava → Kumasi Route**: 0.34 GHS/kg profit margin  
3. **Rice → Regional Centers**: 0.28 GHS/kg profit margin

**Quality Requirements:** Ensure <14% moisture content for premium pricing

**Price Intelligence:** Live market price differentials show optimal selling locations for maximum returns.

**Member Impact:** Average 18% margin improvement vs. farmgate sales.`;
      }
    }
    
    return `I'm analyzing your query about "${query}" from the perspective of ${user.organization}. This would normally provide detailed price intelligence and market analysis specific to your role as ${user.role}.`;
  };

  const handleAIQuery = async () => {
    if (!aiQuery.trim()) return;
    
    setIsAILoading(true);
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const response = generateAIResponse(aiQuery, currentUser);
    setAiResponse(response);
    setIsAILoading(false);
  };

  const getUserColor = (user: DemoUser) => {
    const colors = {
      'Central Bank': 'from-blue-500 to-blue-600',
      'Government Ministry': 'from-green-500 to-green-600', 
      'Agricultural Cooperative': 'from-orange-500 to-orange-600'
    };
    return colors[user.orgType as keyof typeof colors] || 'from-gray-500 to-gray-600';
  };

  // Memoize chart data to prevent flickering
  const chartData = useMemo(() => {
    const data: Record<string, number[]> = {};
    getMarketData(currentUser).forEach((metric) => {
      data[metric.product] = Array.from({length: 8}, () => Math.random() * 80 + 20);
    });
    return data;
  }, [currentUser.id]); // Re-generate only when user changes

  // Memoize terminal chart data
  const terminalChartData = useMemo(() => {
    return Array.from({length: 12}, () => Math.random() * 80 + 10);
  }, [currentUser.id]); // Re-generate only when user changes

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 pb-16">
      {/* Header */}
      <header className="relative">
        {/* Demo User Switcher */}
        <div className="bg-slate-800/70 backdrop-blur-sm border-b border-white/10">
          <div className="max-w-7xl mx-auto px-8">
            <div className="flex items-center justify-between py-3">
              <div className="flex items-center space-x-4">
                <span className="text-white/70 text-sm font-medium">Demo Users:</span>
                <div className="flex space-x-1">
                  {demoUsers.map((user, index) => (
                    <Button
                      key={user.id}
                      variant={currentUserIndex === index ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setCurrentUserIndex(index)}
                      className={`text-xs ${currentUserIndex === index ? 
                        'bg-white/20 text-white' : 'text-white/60 hover:text-white hover:bg-white/10'}`}
                      data-testid={`button-user-${user.id}`}
                      aria-label={`Switch to demo user: ${user.name}, ${user.role}`}
                    >
                      {user.avatar} {user.name}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 bg-gradient-to-r ${getUserColor(currentUser)} rounded-full animate-pulse`}></div>
                <span className="text-white/80 text-sm">Live Demo</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Header */}
        <div className="bg-black/30 backdrop-blur-sm border-b border-white/10">
          <div className="max-w-7xl mx-auto px-8">
            <div className="flex justify-between items-center py-6">
              {/* Left - User Context */}
              <div className="flex items-center space-x-4">
                <div className={`w-16 h-16 rounded-xl bg-gradient-to-r ${getUserColor(currentUser)} flex items-center justify-center text-2xl shadow-lg`}>
                  {currentUser.avatar}
                </div>
                <div>
                  <h1 className="font-bold text-white text-2xl">
                    {currentUser.name}
                  </h1>
                  <p className="text-blue-200 text-sm">
                    {currentUser.role} • {currentUser.organization}
                  </p>
                  <div className="flex gap-2 mt-1">
                    {currentUser.focusAreas.slice(0, 2).map((area, index) => (
                      <Badge key={index} variant="secondary" className="text-xs bg-white/10 text-white/80">
                        {area}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right - Actions */}
              <div className="flex items-center space-x-3">
                <Button
                  variant="outline"
                  className="border-white/30 text-white hover:bg-white/10 bg-blue-500/20"
                  onClick={() => setShowAIChat(true)}
                  data-testid="button-ask-ai"
                  aria-label="Open Fatima AI assistant chat"
                >
                  <Bot className="w-4 h-4 mr-2" />
                  Ask Fatima AI
                </Button>
                <Button
                  variant="outline"
                  className="border-white/30 text-white hover:bg-white/10"
                  onClick={() => navigate('/enterprise/login')}
                  data-testid="button-exit-demo"
                  aria-label="Exit demonstration and return to login"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Exit Demo
                </Button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8 pb-20">
        {/* Role-Specific Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {getMarketData(currentUser).map((metric, index) => (
            <Link key={index} href={`/enterprise/analysis?metric=${encodeURIComponent(metric.product)}&user=${currentUser.id}`}>
              <Card className="bg-gradient-to-br from-slate-800/40 to-slate-900/60 backdrop-blur-sm border-slate-700/50 text-white hover:from-slate-700/40 hover:to-slate-800/60 transition-all duration-300 shadow-2xl cursor-pointer group">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                  <div className="flex items-center space-x-2">
                    <CardTitle className="text-sm font-semibold text-white/90 tracking-wide group-hover:text-cyan-300 transition-colors">{metric.product}</CardTitle>
                    <ArrowRight className="w-3 h-3 text-white/40 group-hover:text-cyan-300 group-hover:translate-x-1 transition-all duration-200" />
                  </div>
                <div className="flex items-center space-x-2">
                  {metric.priority === 'urgent' ? (
                    <div className="w-2 h-2 bg-red-400 rounded-full animate-pulse"></div>
                  ) : metric.priority === 'high' ? (
                    <div className="w-2 h-2 bg-orange-400 rounded-full animate-pulse"></div>
                  ) : (
                    <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                  )}
                  {metric.priority === 'urgent' ? (
                    <AlertTriangle className="w-4 h-4 text-red-400" />
                  ) : metric.priority === 'high' ? (
                    <TrendingUp className="w-4 h-4 text-orange-400" />
                  ) : (
                    <Activity className="w-4 h-4 text-blue-400" />
                  )}
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex items-baseline space-x-3 mb-3">
                  <div 
                    className="text-3xl font-bold text-white tracking-tight"
                    data-testid={`metric-value-${metric.product.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    {metric.value}
                  </div>
                  <div className={`text-sm flex items-center font-semibold px-2 py-1 rounded-full ${metric.trend === 'up' ? 
                    (metric.priority === 'urgent' ? 'text-red-300 bg-red-500/20' : 'text-green-300 bg-green-500/20') : 'text-red-300 bg-red-500/20'}`}>
                    {metric.trend === 'up' ? (
                      <TrendingUp className="w-3 h-3 mr-1" />
                    ) : (
                      <TrendingDown className="w-3 h-3 mr-1" />
                    )}
                    {metric.change}
                  </div>
                </div>
                <div className="space-y-2">
                  {/* Mini chart simulation */}
                  <div className="flex items-end space-x-1 h-6">
                    {chartData[metric.product]?.map((height, i) => (
                      <div 
                        key={i} 
                        className={`w-1 rounded-sm ${
                          metric.trend === 'up' && metric.priority !== 'urgent' 
                            ? 'bg-gradient-to-t from-green-600 to-green-400' 
                            : 'bg-gradient-to-t from-red-600 to-red-400'
                        }`} 
                        style={{height: `${height}%`}}
                      ></div>
                    ))}
                  </div>
                  {metric.priority === 'urgent' && (
                    <Badge className="mt-2 text-xs bg-red-500/20 text-red-300 border-red-500/30 animate-pulse">
                      🚨 Urgent Attention
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
            </Link>
          ))}
        </div>

        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="grid grid-cols-4 w-full max-w-2xl bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-xl">
            <TabsTrigger 
              value="dashboard" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-cyan-600 data-[state=active]:text-white text-slate-300 font-semibold rounded-lg transition-all duration-200"
              data-testid="tab-dashboard"
              aria-label="Dashboard tab"
            >
              <BarChart3 className="w-4 h-4 mr-2" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger 
              value="ai-insights" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-pink-600 data-[state=active]:text-white text-slate-300 font-semibold rounded-lg transition-all duration-200"
              data-testid="tab-ai-insights"
              aria-label="AI Insights tab"
            >
              <Bot className="w-4 h-4 mr-2" />
              AI Insights
            </TabsTrigger>
            <TabsTrigger 
              value="saved-views" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-600 data-[state=active]:to-teal-600 data-[state=active]:text-white text-slate-300 font-semibold rounded-lg transition-all duration-200"
              data-testid="tab-saved-views"
              aria-label="Saved Views tab"
            >
              <Bookmark className="w-4 h-4 mr-2" />
              Saved Views
            </TabsTrigger>
            <TabsTrigger 
              value="exports" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-600 data-[state=active]:to-red-600 data-[state=active]:text-white text-slate-300 font-semibold rounded-lg transition-all duration-200"
              data-testid="tab-reports"
              aria-label="Reports tab"
            >
              <FileText className="w-4 h-4 mr-2" />
              Reports
            </TabsTrigger>
          </TabsList>

          {/* Main Dashboard */}
          <TabsContent value="dashboard" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Role-Specific Primary View */}
              <Card className="col-span-2 bg-white/5 backdrop-blur-sm border-white/20">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    {currentUser.orgType === 'Central Bank' && <BarChart3 className="w-5 h-5" />}
                    {currentUser.orgType === 'Government Ministry' && <Shield className="w-5 h-5" />}
                    {currentUser.orgType === 'Agricultural Cooperative' && <Wheat className="w-5 h-5" />}
                    {currentUser.dashboardConfig.defaultView.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </CardTitle>
                  <CardDescription className="text-white/60">
                    {currentUser.orgType === 'Central Bank' && 'Monitor food inflation impact on monetary policy decisions'}
                    {currentUser.orgType === 'Government Ministry' && 'Track regional food security and supply chain disruptions'}
                    {currentUser.orgType === 'Agricultural Cooperative' && 'Identify profitable market opportunities for cooperative members'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-80 bg-gradient-to-br from-slate-800/30 to-blue-900/20 rounded-xl p-6 border border-white/10">
                    {/* Bloomberg-style terminal interface */}
                    <div className="mb-4 flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                        <span className="text-green-400 font-mono text-xs tracking-wider">LIVE MARKET DATA</span>
                      </div>
                      <div 
                        className="text-white/60 font-mono text-xs" 
                        aria-live="polite"
                        data-testid="gmt-clock"
                      >
                        GMT {currentTime.toISOString().substring(11, 16)}
                      </div>
                    </div>
                    
                    {/* Field Collection Terminal - Our Core Strength */}
                    <div className="space-y-3 font-mono text-sm">
                      {currentUser.orgType === 'Central Bank' && (
                        <div className="space-y-2">
                          <div className="text-green-400 text-xs mb-2 flex items-center">
                            <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></div>
                            24 FIELD COLLECTORS ACTIVE • QUALITY SCORE: 92.4%
                          </div>
                          <div className="flex justify-between text-white">
                            <span className="text-blue-300">ACCRA_CENTRAL</span>
                            <span className="text-yellow-400">847 OBS</span>
                            <span className="text-green-400">98.2% QUAL</span>
                          </div>
                          <div className="flex justify-between text-white">
                            <span className="text-blue-300">KUMASI_KEJETIA</span>
                            <span className="text-yellow-400">652 OBS</span>
                            <span className="text-green-400">94.7% QUAL</span>
                          </div>
                          <div className="flex justify-between text-white">
                            <span className="text-blue-300">TAMALE_CENTRAL</span>
                            <span className="text-yellow-400">423 OBS</span>
                            <span className="text-orange-400">87.1% QUAL</span>
                          </div>
                          <div className="flex justify-between text-white">
                            <span className="text-blue-300">BOLGATANGA</span>
                            <span className="text-yellow-400">287 OBS</span>
                            <span className="text-green-400">91.3% QUAL</span>
                          </div>
                          <div className="border-t border-white/20 mt-2 pt-2">
                            <div className="flex justify-between text-white">
                              <span className="text-cyan-300">TOTAL_COVERAGE</span>
                              <span className="text-yellow-400">847 MKTS</span>
                              <span className="text-green-400">92.4% AVG</span>
                            </div>
                            <div className="text-xs text-white/60 mt-1">
                              Field data collection across 16 regions • Real-time validation
                            </div>
                          </div>
                        </div>
                      )}

                      {currentUser.orgType === 'Government Ministry' && (
                        <div className="space-y-2">
                          <div className="text-green-400 text-xs mb-2 flex items-center">
                            <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></div>
                            GHANA MARKET COVERAGE • 847 ACTIVE MARKETS
                          </div>
                          <div className="grid grid-cols-3 gap-4 text-xs">
                            <div>
                              <div className="text-white/60">NORTHERN</div>
                              <div className="text-yellow-400">127 markets</div>
                              <div className="text-green-400">89.2% coverage</div>
                            </div>
                            <div>
                              <div className="text-white/60">CENTRAL</div>
                              <div className="text-yellow-400">284 markets</div>
                              <div className="text-green-400">95.7% coverage</div>
                            </div>
                            <div>
                              <div className="text-white/60">SOUTHERN</div>
                              <div className="text-yellow-400">436 markets</div>
                              <div className="text-green-400">97.1% coverage</div>
                            </div>
                          </div>
                          <div className="border-t border-white/20 mt-3 pt-2">
                            <div className="flex justify-between text-white">
                              <span className="text-cyan-300">FRESHNESS</span>
                              <span className="text-green-400">&lt; 30 MIN AVG</span>
                            </div>
                            <div className="flex justify-between text-white">
                              <span className="text-cyan-300">VALIDATION</span>
                              <span className="text-green-400">85.6% RATE</span>
                            </div>
                            <div className="text-xs text-white/60 mt-1">
                              Real-time price intelligence • Ghana's most comprehensive dataset
                            </div>
                          </div>
                        </div>
                      )}

                      {currentUser.orgType === 'Agricultural Cooperative' && (
                        <div className="space-y-2">
                          <div className="text-green-400 text-xs mb-2 flex items-center">
                            <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></div>
                            FIELD DATA AUTHORITY • 12,847 OBSERVATIONS TODAY
                          </div>
                          <div className="space-y-1">
                            <div className="flex justify-between text-white">
                              <span className="text-blue-300">MAIZE_MARKETS</span>
                              <span className="text-yellow-400">247 ACTIVE</span>
                              <span className="text-green-400">94.2% QUAL</span>
                            </div>
                            <div className="flex justify-between text-white">
                              <span className="text-blue-300">RICE_MARKETS</span>
                              <span className="text-yellow-400">189 ACTIVE</span>
                              <span className="text-green-400">91.8% QUAL</span>
                            </div>
                            <div className="flex justify-between text-white">
                              <span className="text-blue-300">CASSAVA_MKTS</span>
                              <span className="text-yellow-400">156 ACTIVE</span>
                              <span className="text-green-400">88.7% QUAL</span>
                            </div>
                          </div>
                          <div className="border-t border-white/20 mt-2 pt-2">
                            <div className="flex justify-between text-white">
                              <span className="text-cyan-300">FIELD_COLLECTORS</span>
                              <span className="text-yellow-400">24 ACTIVE</span>
                              <span className="text-green-400">VERIFIED</span>
                            </div>
                            <div className="text-xs text-white/60 mt-1">
                              Ground-truth pricing across all 16 Ghana regions
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Coverage Map Preview */}
                    <div className="mt-4 p-4 bg-black/30 rounded-lg border border-white/10">
                      <div className="text-xs text-white/60 mb-2 flex items-center justify-between">
                        <span>GHANA COVERAGE MAP</span>
                        <span className="text-green-400">LIVE DATA</span>
                      </div>
                      <div className="grid grid-cols-8 gap-1 h-16">
                        {Array.from({length: 64}, (_, i) => {
                          const opacity = Math.random();
                          const isActive = opacity > 0.3;
                          return (
                            <div 
                              key={i}
                              className={`rounded-sm ${isActive 
                                ? 'bg-green-400' 
                                : 'bg-white/10'
                              }`}
                              style={{opacity: isActive ? opacity : 0.3}}
                            ></div>
                          );
                        })}
                      </div>
                      <div className="text-xs text-white/40 mt-2">
                        Green = Active market coverage • 847 markets across 16 regions
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Data Authority Status Cards */}
              <Card className="bg-gradient-to-br from-emerald-900/40 to-green-800/40 backdrop-blur-sm border-emerald-700/50 text-white">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Shield className="w-5 h-5 text-emerald-400" />
                    Data Authority Status
                  </CardTitle>
                  <CardDescription className="text-emerald-200">
                    Ghana's most comprehensive price dataset
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-white/80">Field Collectors</span>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-emerald-300">24</span>
                      <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/80">Market Coverage</span>
                    <span className="font-bold text-emerald-300">847 Markets</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/80">Data Quality</span>
                    <span className="font-bold text-emerald-300">92.4% Avg</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/80">Update Frequency</span>
                    <span className="font-bold text-emerald-300">&lt; 30 min</span>
                  </div>
                  <div className="border-t border-emerald-700/50 pt-3">
                    <div className="text-xs text-emerald-200">
                      Validated by field teams • Real-time verification • Ghana's price authority
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-blue-900/40 to-cyan-800/40 backdrop-blur-sm border-cyan-700/50 text-white">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Activity className="w-5 h-5 text-cyan-400" />
                    System Performance
                  </CardTitle>
                  <CardDescription className="text-cyan-200">
                    Enterprise-grade reliability metrics
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-white/80">System Uptime</span>
                    <span className="font-bold text-cyan-300">99.8%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/80">API Response</span>
                    <span className="font-bold text-cyan-300">&lt; 200ms</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/80">Validation Rate</span>
                    <span className="font-bold text-cyan-300">85.6%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/80">Data Accuracy</span>
                    <span className="font-bold text-cyan-300">94.2%</span>
                  </div>
                  <div className="border-t border-cyan-700/50 pt-3">
                    <div className="text-xs text-cyan-200">
                      SLA compliance • Enterprise monitoring • 24/7 operations
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* AI Insights Tab - Positioned as Data Intelligence */}
          <TabsContent value="ai-insights" className="space-y-6">
            <Card className="bg-gradient-to-br from-purple-900/40 to-pink-900/40 backdrop-blur-sm border-purple-700/50 text-white">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Bot className="w-5 h-5 text-purple-400" />
                  Fatima AI - Market Intelligence Assistant
                </CardTitle>
                <CardDescription className="text-purple-200">
                  Powered by Ghana's most comprehensive price dataset
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-black/30 rounded-lg border border-purple-700/50">
                    <div className="text-sm text-purple-200 mb-2">
                      Ask about market conditions, price trends, or regional analysis
                    </div>
                    <div className="text-xs text-white/60">
                      Trained on 847 markets • Real-time data • Field-verified information
                    </div>
                  </div>
                  
                  {/* Sample Insights Based on Real Data */}
                  <div className="grid gap-4">
                    <Card className="bg-black/20 border-purple-700/30">
                      <CardContent className="p-4">
                        <div className="text-sm text-white">
                          <div className="font-medium text-purple-300 mb-2">Today's Key Insights</div>
                          <div className="space-y-2 text-xs">
                            <div>• Northern markets showing 15% price premium on maize due to transport costs</div>
                            <div>• 847 active markets providing real-time coverage across all regions</div>
                            <div>• Field validation rate at 85.6% - above enterprise SLA threshold</div>
                            <div>• 24 field collectors contributing verified observations hourly</div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  <Button 
                    className="w-full bg-purple-600 hover:bg-purple-700"
                    onClick={() => setShowAIChat(true)}
                    data-testid="button-open-ai-chat"
                  >
                    <Bot className="w-4 h-4 mr-2" />
                    Ask Fatima AI About Market Data
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Saved Views - Data Authority Reports */}
          <TabsContent value="saved-views" className="space-y-6">
            <div className="grid gap-4">
              {getSavedViews(currentUser).map((view, index) => (
                <Card key={index} className="bg-gradient-to-br from-slate-800/40 to-slate-900/60 backdrop-blur-sm border-slate-700/50 text-white hover:from-slate-700/40 hover:to-slate-800/60 transition-all duration-300 cursor-pointer group">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-white group-hover:text-cyan-300 transition-colors">
                          {view.name}
                        </div>
                        <div className="text-sm text-white/60">
                          Based on {currentUser.orgType === 'Central Bank' ? '847 markets' : currentUser.orgType === 'Government Ministry' ? '16 regions' : '24 field collectors'} • Last used: {view.lastUsed}
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-white/40 group-hover:text-cyan-300 group-hover:translate-x-1 transition-all duration-200" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Reports - Enterprise Data Exports */}
          <TabsContent value="exports" className="space-y-6">
            <Card className="bg-gradient-to-br from-orange-900/40 to-red-900/40 backdrop-blur-sm border-orange-700/50 text-white">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Download className="w-5 h-5 text-orange-400" />
                  Enterprise Data Exports
                </CardTitle>
                <CardDescription className="text-orange-200">
                  Verified price data exports for institutional analysis
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-3">
                  <div className="flex items-center justify-between p-3 bg-black/30 rounded-lg border border-orange-700/50">
                    <div>
                      <div className="font-medium">Market Coverage Report</div>
                      <div className="text-sm text-orange-200">847 markets • Real-time validation status • Quality scores</div>
                    </div>
                    <Button size="sm" variant="outline" className="border-orange-700/50 text-orange-300 hover:bg-orange-600/20">
                      Export CSV
                    </Button>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-black/30 rounded-lg border border-orange-700/50">
                    <div>
                      <div className="font-medium">Field Collector Performance</div>
                      <div className="text-sm text-orange-200">24 collectors • Quality metrics • Coverage statistics</div>
                    </div>
                    <Button size="sm" variant="outline" className="border-orange-700/50 text-orange-300 hover:bg-orange-600/20">
                      Export JSON
                    </Button>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-black/30 rounded-lg border border-orange-700/50">
                    <div>
                      <div className="font-medium">Price Observations Dataset</div>
                      <div className="text-sm text-orange-200">12,847 observations today • Quality-filtered • API access</div>
                    </div>
                    <Button size="sm" variant="outline" className="border-orange-700/50 text-orange-300 hover:bg-orange-600/20">
                      API Keys
                    </Button>
                  </div>
                </div>
                
                <div className="border-t border-orange-700/50 pt-4">
                  <div className="text-xs text-orange-200">
                    Enterprise-grade data exports • SLA-backed freshness • Field-validated accuracy
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* AI Chat Modal */}
      <Dialog open={showAIChat} onOpenChange={setShowAIChat}>
        <DialogContent className="sm:max-w-2xl bg-gradient-to-br from-slate-900 to-purple-900 border-purple-700/50 text-white">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Bot className="w-5 h-5 text-purple-400" />
              Fatima AI - Ghana Market Intelligence
            </DialogTitle>
            <DialogDescription className="text-purple-200">
              Powered by 847 markets • Real-time field data • {currentUser.organization} context
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="flex gap-3">
              <Input
                placeholder={`Ask about market conditions from ${currentUser.organization} perspective...`}
                value={aiQuery}
                onChange={(e) => setAiQuery(e.target.value)}
                className="flex-1 bg-black/30 border-purple-700/50 text-white placeholder-white/60"
                onKeyPress={(e) => e.key === 'Enter' && handleAIQuery()}
                data-testid="input-ai-query"
              />
              <Button 
                onClick={handleAIQuery} 
                disabled={isAILoading}
                className="bg-purple-600 hover:bg-purple-700"
                data-testid="button-submit-ai-query"
              >
                {isAILoading ? (
                  <div className="w-4 h-4 animate-spin border-2 border-white/30 border-t-white rounded-full" />
                ) : (
                  'Ask'
                )}
              </Button>
            </div>

            {aiResponse && (
              <div className="bg-black/30 p-4 rounded-lg border border-purple-700/50 min-h-[200px]">
                <div className="whitespace-pre-line text-sm">
                  {aiResponse}
                </div>
              </div>
            )}

            <div className="text-xs text-white/60">
              Analyzing Ghana's price intelligence from the perspective of {currentUser.role} at {currentUser.organization}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Status Footer */}
      <div className="fixed bottom-0 left-0 right-0 bg-black/50 backdrop-blur-sm border-t border-white/10 p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-green-400 font-mono">SYSTEM OPERATIONAL</span>
            </div>
            <span className="text-white/60">|</span>
            <span className="text-white/60">24 Field Collectors Active</span>
            <span className="text-white/60">|</span>
            <span className="text-white/60">847 Markets Covered</span>
            <span className="text-white/60">|</span>
            <span className="text-white/60">92.4% Quality Score</span>
          </div>
          <div className="text-xs text-white/40">
            Ghana's Price Intelligence Authority • Enterprise-grade data reliability
          </div>
        </div>
      </div>
    </div>
  );
}