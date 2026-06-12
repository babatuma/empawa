import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  TrendingUp, 
  TrendingDown, 
  BarChart3, 
  Globe, 
  DollarSign, 
  Users, 
  Shield,
  Download,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Clock,
  Building2,
  LogOut,
  Settings,
  HelpCircle,
  Activity,
  FileText,
  User,
  Bookmark,
  Bell,
  Database,
  Palette,
  X
} from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useEnterpriseRole } from '@/contexts/EnterpriseRoleContext';
import { 
  RoleRestricted, 
  AdminDashboardCards, 
  GovernmentDashboardCards, 
  BankDashboardCards,
  CorporateDashboardCards,
  RoleBasedHeaderTools,
  getRoleBasedViewOptions 
} from '@/components/RoleBasedComponents';

interface EnterpriseUser {
  id: string;
  email: string;
  name: string;
  role: string;
  organization: {
    id: string;
    name: string;
    type: string;
  };
  permissions: string[];
}

interface MarketData {
  product: string;
  currentPrice: number;
  priceChange: number;
  priceChangePercent: number;
  volatility: 'low' | 'medium' | 'high';
  region: string;
  lastUpdated: string;
}

interface EconomicIndicator {
  indicator: string;
  value: number;
  change: number;
  changePercent: number;
  trend: 'up' | 'down' | 'stable';
  period: string;
}

export default function EnterpriseDashboard() {
  const [, navigate] = useLocation();
  const [user, setUser] = useState<EnterpriseUser | null>(null);
  const [selectedRegion, setSelectedRegion] = useState<string>('all');
  const [selectedTimeframe, setSelectedTimeframe] = useState<string>('7d');
  const [dataRefreshKey, setDataRefreshKey] = useState<number>(0); // Force re-render key
  const [activeTab, setActiveTab] = useState<string>('overview'); // Tab navigation state
  const [showSettingsModal, setShowSettingsModal] = useState(false); // Admin Settings modal
  const [showAIChat, setShowAIChat] = useState(false); // Fatima AI Chat modal
  const [aiQuery, setAiQuery] = useState(''); // AI query input
  const [savedViews, setSavedViews] = useState<any[]>([]); // User's saved views
  
  // Role-based UI state
  const { user: enterpriseUser, availableTabs, dashboardLayout, headerConfig, isLoading: roleLoading } = useEnterpriseRole();

  // Demo user personas - cycle through different users
  const demoUsers = [
    {
      id: 'user-bog-001',
      email: 'kwame.asante@bog.gov.gh',
      name: 'Dr. Kwame Asante',
      role: 'BoG Monetary Policy Analyst',
      organization: {
        id: 'bog-001',
        name: 'Bank of Ghana',
        type: 'Central Bank'
      },
      permissions: ['price_trends', 'market_analytics', 'inflation_indicators', 'monetary_policy', 'ai_intelligence', 'bulk_analytics_export']
    },
    {
      id: 'user-mofa-001',
      email: 'akosua.mensah@mofa.gov.gh',
      name: 'Akosua Mensah',
      role: 'Food Security Analyst',
      organization: {
        id: 'mofa-001',
        name: 'Ministry of Food & Agriculture',
        type: 'Government Ministry'
      },
      permissions: ['food_security', 'regional_analysis', 'supply_chain', 'ai_intelligence', 'export_reports', 'price_alerts']
    },
    {
      id: 'user-coop-001',
      email: 'kofi.dadzie@ncce.gov.gh',
      name: 'Kofi Dadzie',
      role: 'Cooperative Development Officer',
      organization: {
        id: 'coop-001',
        name: 'National Cooperative Council',
        type: 'Agricultural Cooperative'
      },
      permissions: ['coop_access', 'price_discovery', 'arbitrage_analysis', 'ai_intelligence', 'member_services']
    }
  ];

  // Load user from localStorage or cycle demo users
  useEffect(() => {
    const storedUser = localStorage.getItem('enterprise_user');
    const token = localStorage.getItem('enterprise_token');
    
    if (!storedUser || !token) {
      // Cycle through demo users every 30 seconds for showcase
      const userIndex = Math.floor(Date.now() / 30000) % demoUsers.length;
      const mockUser = demoUsers[userIndex];
      
      setUser(mockUser);
      localStorage.setItem('enterprise_user', JSON.stringify(mockUser));
      localStorage.setItem('enterprise_token', `demo_token_${mockUser.id}`);
      return;
    }
    
    try {
      setUser(JSON.parse(storedUser));
    } catch (error) {
      console.error('Error parsing stored user:', error);
      navigate('/enterprise/login');
    }
  }, [navigate]);

  // Mock data for demo
  const mockMarketData: MarketData[] = [
    {
      product: 'Rice (Local)',
      currentPrice: 8.50,
      priceChange: 0.25,
      priceChangePercent: 3.03,
      volatility: 'low',
      region: 'Greater Accra',
      lastUpdated: '5 minutes ago'
    },
    {
      product: 'Tomatoes (Fresh)',
      currentPrice: 4.20,
      priceChange: -0.80,
      priceChangePercent: -16.0,
      volatility: 'high',
      region: 'Ashanti',
      lastUpdated: '2 minutes ago'
    },
    {
      product: 'Maize (Yellow)',
      currentPrice: 3.75,
      priceChange: 0.15,
      priceChangePercent: 4.17,
      volatility: 'medium',
      region: 'Northern',
      lastUpdated: '8 minutes ago'
    }
  ];

  const mockEconomicIndicators: EconomicIndicator[] = [
    {
      indicator: 'Food Inflation',
      value: 12.4,
      change: 1.2,
      changePercent: 10.7,
      trend: 'up',
      period: 'Monthly'
    },
    {
      indicator: 'Price Volatility Index',
      value: 0.74,
      change: -0.05,
      changePercent: -6.3,
      trend: 'down',
      period: 'Weekly'
    },
    {
      indicator: 'Market Activity Score',
      value: 85.2,
      change: 3.1,
      changePercent: 3.8,
      trend: 'up',
      period: 'Daily'
    }
  ];

  // Market data query
  const { data: marketDataResponse, isLoading: marketDataLoading, refetch: refetchMarketData } = useQuery({
    queryKey: ['/enterprise/api/market-data', selectedRegion, selectedTimeframe],
    queryFn: async () => {
      try {
        const token = localStorage.getItem('enterprise_token');
        const response = await fetch(`/enterprise/api/market-data?region=${selectedRegion}&timeframe=${selectedTimeframe}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        if (!response.ok) {
          console.error('Market data API error:', response.status, response.statusText);
          return null;
        }
        
        const data = await response.json();
        console.log('Market data API success:', data);
        return data;
      } catch (error) {
        console.error('Market data fetch error:', error);
        return null;
      }
    },
    enabled: !!user,
    refetchInterval: 60000 // Refetch every minute for real-time data
  });

  // Economic indicators query
  const { data: economicIndicatorsResponse, isLoading: economicIndicatorsLoading } = useQuery({
    queryKey: ['/enterprise/economic-indicators', selectedTimeframe],
    queryFn: async () => {
      try {
        // No auth token required for demo - endpoint is public now
        const response = await fetch(`/enterprise/api/economic-indicators?timeframe=${selectedTimeframe}`);
        
        if (!response.ok) {
          console.error('Economic indicators API error:', response.status, response.statusText);
          return null;
        }
        
        const data = await response.json();
        console.log('Economic indicators API success:', data);
        return data;
      } catch (error) {
        console.error('Economic indicators fetch error:', error);
        return null;
      }
    },
    enabled: !!user, // Remove permission check for demo
    refetchInterval: 30000 // Auto-refresh every 30 seconds
  });

  // Credit insights query (for financial institutions)
  const { data: creditInsightsResponse, isLoading: creditInsightsLoading } = useQuery({
    queryKey: ['/enterprise/api/credit-insights', selectedTimeframe],
    queryFn: async () => {
      try {
        const token = localStorage.getItem('enterprise_token');
        const response = await fetch(`/enterprise/api/credit-insights?timeframe=${selectedTimeframe}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        if (!response.ok) {
          console.error('Credit insights API error:', response.status, response.statusText);
          return null;
        }
        
        const data = await response.json();
        console.log('Credit insights API success:', data);
        return data;
      } catch (error) {
        console.error('Credit insights fetch error:', error);
        return null;
      }
    },
    enabled: !!user && user.permissions?.includes('credit_insights')
  });

  // Generate fresh data every time filters change - use useMemo to regenerate when dependencies change
  const marketData = React.useMemo(() => {
    if (marketDataResponse?.data) return marketDataResponse.data;
    
    // Generate fresh random data based on current filter selections
    const regionName = selectedRegion === 'all' ? 'Multi-Region' : selectedRegion.replace('-', ' ');
    const baseMultiplier = selectedRegion === 'greater-accra' ? 1.2 : selectedRegion === 'northern' ? 0.8 : 1.0;
    
    return [
      {
        product: `Rice (${regionName})`,
        currentPrice: parseFloat(((Math.random() * 5 + 6) * baseMultiplier).toFixed(2)),
        priceChange: parseFloat(((Math.random() - 0.5) * 2 * baseMultiplier).toFixed(2)),
        priceChangePercent: parseFloat(((Math.random() - 0.5) * 20).toFixed(1)),
        volatility: Math.random() > 0.7 ? 'high' : Math.random() > 0.4 ? 'medium' : 'low',
        region: regionName,
        lastUpdated: `${Math.floor(Math.random() * 10) + 1} minutes ago`
      },
      {
        product: `Tomatoes (${regionName})`,
        currentPrice: parseFloat(((Math.random() * 3 + 2) * baseMultiplier).toFixed(2)),
        priceChange: parseFloat(((Math.random() - 0.5) * 1.5 * baseMultiplier).toFixed(2)),
        priceChangePercent: parseFloat(((Math.random() - 0.5) * 25).toFixed(1)),
        volatility: Math.random() > 0.6 ? 'high' : Math.random() > 0.3 ? 'medium' : 'low',
        region: regionName,
        lastUpdated: `${Math.floor(Math.random() * 15) + 1} minutes ago`
      },
      {
        product: `Maize (${regionName})`,
        currentPrice: parseFloat(((Math.random() * 2 + 3) * baseMultiplier).toFixed(2)),
        priceChange: parseFloat(((Math.random() - 0.5) * 1 * baseMultiplier).toFixed(2)),
        priceChangePercent: parseFloat(((Math.random() - 0.5) * 15).toFixed(1)),
        volatility: Math.random() > 0.8 ? 'high' : Math.random() > 0.5 ? 'medium' : 'low',
        region: regionName,
        lastUpdated: `${Math.floor(Math.random() * 8) + 2} minutes ago`
      }
    ];
  }, [marketDataResponse, selectedRegion, selectedTimeframe, dataRefreshKey]); // Regenerate when filters change
  const economicIndicators = React.useMemo(() => {
    console.log('Economic indicators response:', economicIndicatorsResponse); // Debug log
    if (economicIndicatorsResponse?.data) {
      // Handle nested response structure: { data: { data: [...] } }
      if (economicIndicatorsResponse.data.data?.data) {
        return economicIndicatorsResponse.data.data.data; // Navigate to the actual array
      }
      if (Array.isArray(economicIndicatorsResponse.data.data)) {
        return economicIndicatorsResponse.data.data;
      }
      if (Array.isArray(economicIndicatorsResponse.data)) {
        return economicIndicatorsResponse.data;
      }
    }
    
    // Generate fresh dynamic data that changes with filters
    const regionMultiplier = selectedRegion === 'greater-accra' ? 1.3 : selectedRegion === 'northern' ? 0.9 : 1.1;
    const timeframeMultiplier = selectedTimeframe === '1d' ? 0.7 : selectedTimeframe === '30d' ? 1.4 : 1.0;
    
    return [
      {
        indicator: `Food Inflation (${selectedRegion === 'all' ? 'National' : selectedRegion.replace('-', ' ')})`,
        value: parseFloat((Math.random() * 25 + 5 * regionMultiplier * timeframeMultiplier).toFixed(1)),
        change: parseFloat(((Math.random() - 0.5) * 4 * regionMultiplier).toFixed(1)),
        changePercent: parseFloat(((Math.random() - 0.5) * 20 * timeframeMultiplier).toFixed(1)),
        trend: Math.random() > 0.5 ? 'up' : 'down',
        period: selectedTimeframe === '1d' ? 'Daily' : selectedTimeframe === '7d' ? 'Weekly' : 'Monthly'
      },
      {
        indicator: `Price Volatility Index (${selectedTimeframe})`,
        value: parseFloat((Math.random() * 2 * regionMultiplier).toFixed(2)),
        change: parseFloat(((Math.random() - 0.5) * 0.3 * timeframeMultiplier).toFixed(2)),
        changePercent: parseFloat(((Math.random() - 0.5) * 15 * regionMultiplier).toFixed(1)),
        trend: Math.random() > 0.5 ? 'up' : 'down',
        period: selectedTimeframe === '1d' ? 'Daily' : selectedTimeframe === '7d' ? 'Weekly' : 'Monthly'
      },
      {
        indicator: `Market Activity Score (${selectedRegion === 'all' ? 'All Regions' : selectedRegion.replace('-', ' ')})`,
        value: parseFloat((Math.random() * 40 + 60 * regionMultiplier).toFixed(1)),
        change: parseFloat(((Math.random() - 0.5) * 10 * timeframeMultiplier).toFixed(1)),
        changePercent: parseFloat(((Math.random() - 0.5) * 12 * regionMultiplier).toFixed(1)),
        trend: Math.random() > 0.5 ? 'up' : 'down',
        period: selectedTimeframe === '1d' ? 'Daily' : selectedTimeframe === '7d' ? 'Weekly' : 'Monthly'
      }
    ];
  }, [economicIndicatorsResponse, selectedRegion, selectedTimeframe, dataRefreshKey]); // Regenerate when filters change
  const creditInsights = creditInsightsResponse?.data || null;

  const logoutMutation = useMutation({
    mutationFn: async () => {
      const token = localStorage.getItem('enterprise_token');
      if (token) {
        await fetch('/enterprise/auth/logout', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
      }
    },
    onSettled: () => {
      localStorage.removeItem('enterprise_token');
      localStorage.removeItem('enterprise_user');
      queryClient.clear();
      navigate('/enterprise/login');
    }
  });

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }





  const getVolatilityColor = (volatility: string) => {
    switch (volatility) {
      case 'low': return 'text-green-600 bg-green-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'high': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getTrendIcon = (trend: string, change: number) => {
    if (change > 0) {
      return <TrendingUp className="w-4 h-4 text-green-600" />;
    } else if (change < 0) {
      return <TrendingDown className="w-4 h-4 text-red-600" />;
    } else {
      return <Activity className="w-4 h-4 text-gray-600" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      {/* Header */}
      <header className="relative">
        {/* Top Tier - Utility Icons */}
        <div className="bg-slate-800/50 backdrop-blur-sm border-b border-white/10">
          <div className="max-w-7xl mx-auto px-8">
            <div className="flex items-center justify-end py-2 gap-2">
              <Button
                variant="ghost"
                size="sm"
                className="text-white/80 hover:text-white hover:bg-white/10 p-2 relative"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white rounded-full w-3 h-3 flex items-center justify-center text-[9px]">3</span>
              </Button>

              <Button
                variant="ghost"
                size="sm"
                className="text-white/80 hover:text-white hover:bg-white/10 p-2"
                title="User Profile"
              >
                <User className="w-4 h-4" />
              </Button>

              <Button
                variant="ghost"
                size="sm"
                className="text-white/80 hover:text-white hover:bg-white/10 p-2"
                onClick={() => setShowSettingsModal(true)}
                title="Settings"
              >
                <Settings className="w-4 h-4" />
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                disabled={logoutMutation.isPending}
                className="border-white/30 text-white hover:bg-white/10"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>

        {/* Main Header */}
        <div className="bg-black/30 backdrop-blur-sm border-b border-white/10">
          <div className="max-w-7xl mx-auto px-8">
            <div className="flex justify-between items-center py-5">
              {/* Left Side - Brand Only */}
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 flex items-center justify-center shadow-lg">
                  <span className="text-white font-bold text-xl">E</span>
                </div>
                <div>
                  <h1 className="font-bold text-white text-2xl">
                    Empawa Enterprise Intelligence
                  </h1>
                  <p className="text-blue-200 text-sm -mt-1">
                    {user?.role} • {user?.organization.name}
                  </p>
                </div>
              </div>

              {/* Center - Live Status */}
              <div className="flex items-center space-x-2 bg-green-500/20 backdrop-blur-sm rounded-lg px-3 py-2 border border-green-400/30">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-green-300 text-sm font-medium">Live Feed Active</span>
              </div>

              {/* Right Side - Time and View Selector */}
              <div className="flex items-center space-x-6">
                <div className="text-right">
                  <div className="text-white text-lg font-semibold">1:07:38 PM</div>
                  <div className="text-blue-300 text-sm">GMT+0 Accra</div>
                </div>

{headerConfig.showViewSelector && enterpriseUser && (
                  <select 
                    className="bg-white/10 backdrop-blur-sm text-white text-sm px-3 py-2 rounded-lg border border-white/20 outline-none cursor-pointer hover:bg-white/20 transition-colors" 
                    value={dashboardLayout}
                    onChange={(e) => {
                      // Update dashboard layout based on selection
                      console.log('View changed to:', e.target.value);
                      // Force re-render to show different view
                      setDataRefreshKey(prev => prev + 1);
                    }}
                  >
                    {getRoleBasedViewOptions(enterpriseUser.role, enterpriseUser.organizationType).map(option => (
                      <option key={option.value} className="bg-slate-800" value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8 pb-16">

        {/* Sticky Context Bar - Always Visible Filters */}
        <div className="sticky top-0 z-40 bg-black/90 backdrop-blur-md border-b border-white/20 shadow-lg mb-6">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-3">
            <div className="flex items-center justify-between">
              {/* Left: Context Indicators */}
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-1">
                  <Globe className="w-4 h-4 text-blue-400" />
                  <span className="text-white/90 text-sm font-medium" data-testid="text-region">
                    {selectedRegion === 'all' ? 'All Regions' : selectedRegion.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </span>
                </div>
                <div className="w-px h-4 bg-white/20"></div>
                <div className="flex items-center space-x-1">
                  <Clock className="w-4 h-4 text-green-400" />
                  <span className="text-white/90 text-sm font-medium" data-testid="text-timeframe">
                    {selectedTimeframe === '1d' ? '24H' : selectedTimeframe === '7d' ? '7D' : selectedTimeframe === '30d' ? '30D' : '3M'}
                  </span>
                </div>
              </div>

              {/* Center: Quick Filters */}
              <div className="flex items-center space-x-3">
                {/* Region Segmented Control */}
                <div className="flex items-center bg-white/5 rounded-lg p-0.5 border border-white/10">
                  {[
                    { value: 'all', label: 'All' },
                    { value: 'greater-accra', label: 'Accra' },
                    { value: 'ashanti', label: 'Ashanti' },
                    { value: 'northern', label: 'Northern' }
                  ].map((option) => (
                    <button
                      key={option.value}
                      onClick={() => setSelectedRegion(option.value)}
                      data-testid={`button-region-${option.value}`}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all focus:outline-none focus:ring-2 focus:ring-blue-400/50 ${
                        selectedRegion === option.value
                          ? 'bg-blue-500 text-white shadow-sm'
                          : 'text-white/70 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>

                {/* Timeframe Segmented Control */}
                <div className="flex items-center bg-white/5 rounded-lg p-0.5 border border-white/10">
                  {[
                    { value: '1d', label: '1D' },
                    { value: '7d', label: '7D' },
                    { value: '30d', label: '30D' },
                    { value: '90d', label: '3M' }
                  ].map((option) => (
                    <button
                      key={option.value}
                      onClick={() => setSelectedTimeframe(option.value)}
                      data-testid={`button-timeframe-${option.value}`}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all focus:outline-none focus:ring-2 focus:ring-green-400/50 ${
                        selectedTimeframe === option.value
                          ? 'bg-green-500 text-white shadow-sm'
                          : 'text-white/70 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Right: Actions & Status */}
              <div className="flex items-center space-x-3">
                <div className="text-xs text-white/50" data-testid="status-updated">
                  Updated {Math.floor(Date.now() / 1000 / 60) % 5 === 0 ? 'now' : `${Math.floor(Date.now() / 1000 / 60) % 5}m ago`}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setDataRefreshKey(prev => prev + 1);
                    refetchMarketData();
                  }}
                  data-testid="button-refresh"
                  className="h-8 w-8 p-0 text-white/70 hover:text-white hover:bg-white/10 border border-white/20 hover:border-white/40 transition-all focus:outline-none focus:ring-2 focus:ring-blue-400/50"
                  title="Refresh Data"
                >
                  <RefreshCw className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Command Center Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
          {/* Market Intelligence Card */}
          <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl p-6 text-white cursor-pointer hover:transform hover:scale-105 transition-all duration-200 shadow-2xl" onClick={() => setActiveTab('intelligence')}>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <Badge className="bg-blue-500 text-white px-3 py-1">ACTIVE</Badge>
            </div>
            <h3 className="text-lg font-bold mb-2">Market Intelligence</h3>
            <p className="text-blue-100 text-sm mb-4">Real-time price analytics & forecasting</p>
            <div className="text-3xl font-bold mb-1">
              {1247 + Math.floor(Math.random() * 100) + dataRefreshKey}
            </div>
            <div className="text-blue-200 text-sm">Price updates today</div>
          </div>

          {/* Fatima AI Insights Card */}
          <div className="bg-gradient-to-br from-green-600 to-green-800 rounded-2xl p-6 text-white cursor-pointer hover:transform hover:scale-105 transition-all duration-200 shadow-2xl" onClick={() => setActiveTab('analytics')}>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <Badge className="bg-green-500 text-white px-3 py-1">AI</Badge>
            </div>
            <h3 className="text-lg font-bold mb-2">Fatima AI Insights</h3>
            <p className="text-green-100 text-sm mb-4">Intelligent market analysis assistant</p>
            <div className="text-3xl font-bold mb-1">
              {(94.7 + (Math.random() - 0.5) * 2).toFixed(1)}%
            </div>
            <div className="text-green-200 text-sm">Prediction accuracy</div>
          </div>

          {/* Live Monitoring Card */}
          <div className="bg-gradient-to-br from-purple-600 to-purple-800 rounded-2xl p-6 text-white cursor-pointer hover:transform hover:scale-105 transition-all duration-200 shadow-2xl" onClick={() => setActiveTab('operations')}>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-white" />
              </div>
              <Badge className="bg-purple-500 text-white px-3 py-1">ALERTS</Badge>
            </div>
            <h3 className="text-lg font-bold mb-2">Live Monitoring</h3>
            <p className="text-purple-100 text-sm mb-4">Real-time alerts & notifications</p>
            <div className="text-3xl font-bold mb-1">
              {3 + Math.floor(Math.random() * 2)}
            </div>
            <div className="text-purple-200 text-sm">Active alerts</div>
          </div>

          {/* Platform Management Card */}
          <div className="bg-gradient-to-br from-orange-600 to-orange-800 rounded-2xl p-6 text-white cursor-pointer hover:transform hover:scale-105 transition-all duration-200 shadow-2xl" onClick={() => setActiveTab('platform')}>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <Settings className="w-6 h-6 text-white" />
              </div>
              <Badge className="bg-orange-500 text-white px-3 py-1">ENTERPRISE</Badge>
            </div>
            <h3 className="text-lg font-bold mb-2">Platform Management</h3>
            <p className="text-orange-100 text-sm mb-4">API, integrations & system controls</p>
            <div className="text-3xl font-bold mb-1">
              {23 + Math.floor(Math.random() * 5)}
            </div>
            <div className="text-orange-200 text-sm">API endpoints active</div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className={`grid w-full grid-cols-${availableTabs.length} bg-black/20 backdrop-blur-sm p-1.5 rounded-xl h-14 border border-white/10`}>
            {availableTabs.includes('overview') && (
              <TabsTrigger value="overview" className="data-[state=active]:bg-white/20 data-[state=active]:text-white data-[state=active]:shadow-md rounded-lg font-semibold text-sm transition-all text-white/70">Executive Overview</TabsTrigger>
            )}
            {availableTabs.includes('intelligence') && (
              <TabsTrigger value="intelligence" className="data-[state=active]:bg-white/20 data-[state=active]:text-white data-[state=active]:shadow-md rounded-lg font-semibold text-sm transition-all text-white/70">Market Intelligence</TabsTrigger>
            )}
            {availableTabs.includes('insights') && (
              <TabsTrigger value="insights" className="data-[state=active]:bg-white/20 data-[state=active]:text-white data-[state=active]:shadow-md rounded-lg font-semibold text-sm transition-all text-white/70">AI Insights</TabsTrigger>
            )}
            {availableTabs.includes('analytics') && (
              <TabsTrigger value="analytics" className="data-[state=active]:bg-white/20 data-[state=active]:text-white data-[state=active]:shadow-md rounded-lg font-semibold text-sm transition-all text-white/70">Advanced Analytics</TabsTrigger>
            )}
            {availableTabs.includes('platform') && (
              <TabsTrigger value="platform" className="data-[state=active]:bg-white/20 data-[state=active]:text-white data-[state=active]:shadow-md rounded-lg font-semibold text-sm transition-all text-white/70">Platform Tools</TabsTrigger>
            )}
            {availableTabs.includes('operations') && (
              <TabsTrigger value="operations" className="data-[state=active]:bg-white/20 data-[state=active]:text-white data-[state=active]:shadow-md rounded-lg font-semibold text-sm transition-all text-white/70">Operations</TabsTrigger>
            )}
            {/* Universal Reference Intelligence tab for all enterprise clients */}
            <TabsTrigger 
              value="reference-intelligence" 
              className="flex-1 text-sm font-medium data-[state=active]:bg-white/20 data-[state=active]:text-white transition-all duration-300"
            >
              Reference Intelligence
            </TabsTrigger>
          </TabsList>

          {/* Executive Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Role-Specific Dashboard Cards */}
            <AdminDashboardCards />
            <GovernmentDashboardCards />
            <BankDashboardCards />
            <CorporateDashboardCards />
            
            {/* Key Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Active Products
                  </CardTitle>
                  <BarChart3 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">64</div>
                  <p className="text-xs text-muted-foreground">
                    +3 from last week
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Price Updates
                  </CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">1,247</div>
                  <p className="text-xs text-muted-foreground">
                    Today
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Market Regions
                  </CardTitle>
                  <Globe className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">16</div>
                  <p className="text-xs text-muted-foreground">
                    Across Ghana
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    API Usage
                  </CardTitle>
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">87.3%</div>
                  <p className="text-xs text-muted-foreground">
                    Of monthly limit
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Recent Market Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Market Activity</CardTitle>
                <CardDescription>
                  Latest price movements and market updates
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {marketData.map((item: MarketData, index: number) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div>
                          <div className="font-medium">{item.product}</div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            {item.region} • {item.lastUpdated}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <div className="font-bold">GH₵{item.currentPrice.toFixed(2)}</div>
                          <div className={`text-sm flex items-center ${
                            item.priceChange >= 0 ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {getTrendIcon('trend', item.priceChange)}
                            <span className="ml-1">
                              {item.priceChange >= 0 ? '+' : ''}{item.priceChangePercent.toFixed(1)}%
                            </span>
                          </div>
                        </div>
                        
                        <Badge className={getVolatilityColor(item.volatility)} variant="secondary">
                          {item.volatility} volatility
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Market Intelligence Tab */}
          <TabsContent value="intelligence" className="space-y-6">
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 rounded-xl p-6 border border-blue-200 dark:border-blue-800">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-blue-900 dark:text-blue-100">Market Intelligence Workspace</h2>
                  <p className="text-blue-600 dark:text-blue-300">Real-time price analytics, forecasting & market insights</p>
                </div>
                <Badge className="bg-blue-500 text-white">LIVE DATA</Badge>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="border-blue-200 dark:border-blue-800">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <TrendingUp className="w-5 h-5 text-blue-600 mr-2" />
                      Price Analytics
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="text-2xl font-bold text-blue-600 transition-all duration-500">
                        {1247 + Math.floor(Math.random() * 100) + dataRefreshKey}
                      </div>
                      <p className="text-sm text-gray-600">Price updates today</p>
                      <div className="mt-2 text-xs text-gray-500">
                        <div className="flex justify-between">
                          <span>Accuracy:</span>
                          <span className="font-semibold text-green-600 transition-all">
                            {(98.7 + (Math.random() - 0.5) * 0.4).toFixed(1)}%
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Sources:</span>
                          <span className="font-semibold transition-all">
                            {15 + Math.floor(Math.random() * 3)}
                          </span>
                        </div>
                        <div className="mt-1 text-xs text-blue-600">
                          Last update: {new Date().toLocaleTimeString()}
                        </div>
                      </div>
                      <Button className="w-full mt-3" onClick={() => {
                        setActiveTab('analytics');
                      }}>View Live Analytics</Button>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-blue-200 dark:border-blue-800">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <BarChart3 className="w-5 h-5 text-green-600 mr-2" />
                      Volatility Analysis
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="text-2xl font-bold text-green-600 transition-all duration-500">
                        {(23.4 + (Math.random() - 0.5) * 2 + (dataRefreshKey * 0.1)).toFixed(1)}%
                      </div>
                      <p className="text-sm text-gray-600">Average volatility</p>
                      <div className="mt-2 space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span>Rice:</span>
                          <Badge className="text-xs bg-red-50 text-red-700">High 34.2%</Badge>
                        </div>
                        <div className="flex justify-between">
                          <span>Cocoa:</span>
                          <Badge className="text-xs bg-yellow-50 text-yellow-700">Med 18.6%</Badge>
                        </div>
                        <div className="flex justify-between">
                          <span>Maize:</span>
                          <Badge className="text-xs bg-green-50 text-green-700">Low 12.1%</Badge>
                        </div>
                      </div>
                      <Button className="w-full mt-3" onClick={() => {
                        setActiveTab('analytics');
                      }}>Analyze Risk Patterns</Button>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-blue-200 dark:border-blue-800">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <AlertTriangle className="w-5 h-5 text-orange-600 mr-2" />
                      Market Alerts
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="text-2xl font-bold text-orange-600 transition-all duration-500">
                        {5 + Math.floor(Math.random() * 3)}
                      </div>
                      <p className="text-sm text-gray-600">Active price alerts</p>
                      <div className="mt-2 space-y-1 text-xs">
                        <div className="flex items-center justify-between">
                          <span>Critical:</span>
                          <Badge className="text-xs bg-red-100 text-red-800">2</Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span>Warning:</span>
                          <Badge className="text-xs bg-yellow-100 text-yellow-800">3</Badge>
                        </div>
                        <div className="text-xs text-gray-500 mt-2">Last: Rice +15% (2m ago)</div>
                      </div>
                      <Button className="w-full mt-3" onClick={() => {
                        setActiveTab('operations');
                      }}>Manage Alert Center</Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Advanced Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="bg-gradient-to-br from-purple-50 to-violet-50 dark:from-purple-950 dark:to-violet-950 rounded-xl p-6 border border-purple-200 dark:border-purple-800">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-purple-900 dark:text-purple-100">Advanced Analytics Suite</h2>
                  <p className="text-purple-600 dark:text-purple-300">Predictive modeling, forecasting & business intelligence</p>
                </div>
                <Badge className="bg-purple-500 text-white">AI POWERED</Badge>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="border-purple-200 dark:border-purple-800">
                  <CardHeader>
                    <CardTitle>Predictive Models</CardTitle>
                    <CardDescription>23 active forecasting models</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span>Price Forecasting:</span>
                        <span className="font-semibold text-green-600">94.7% accuracy</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Supply Chain:</span>
                        <span className="font-semibold text-blue-600">87.2% accuracy</span>
                      </div>
                      <Button className="w-full">Build Custom Model</Button>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-purple-200 dark:border-purple-800">
                  <CardHeader>
                    <CardTitle>Market Correlations</CardTitle>
                    <CardDescription>Cross-commodity analysis</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span>Rice - Maize:</span>
                        <span className="font-semibold">0.73</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Cocoa - USD:</span>
                        <span className="font-semibold">-0.45</span>
                      </div>
                      <Button className="w-full">View Full Matrix</Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Platform Tools Tab */}
          <TabsContent value="platform" className="space-y-6">
            <div className="bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-950 dark:to-red-950 rounded-xl p-6 border border-orange-200 dark:border-orange-800">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-orange-900 dark:text-orange-100">Platform Tools & Integrations</h2>
                  <p className="text-orange-600 dark:text-orange-300">API management, data sources & operational tools</p>
                </div>
                <Badge className="bg-orange-500 text-white">OPERATIONAL</Badge>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="border-orange-200 dark:border-orange-800">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      API Management
                      <Badge className="bg-orange-100 text-orange-800">23 Active</Badge>
                    </CardTitle>
                    <CardDescription>Enterprise API gateway & monitoring</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span>Monthly Usage:</span>
                        <span className="font-semibold">87.3% (2.1M calls)</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Avg Response:</span>
                        <span className="font-semibold text-green-600">127ms</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Success Rate:</span>
                        <span className="font-semibold text-green-600">99.94%</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Rate Limits:</span>
                        <span className="font-semibold text-blue-600">5K/hr active</span>
                      </div>
                      <div className="flex space-x-2 pt-2">
                        <Button size="sm" className="flex-1" onClick={() => {
                          setActiveTab('management');
                        }}>Manage</Button>
                        <Button size="sm" variant="outline" className="flex-1">Analytics</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-orange-200 dark:border-orange-800">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      Data Integrations
                      <Badge className="bg-green-100 text-green-800">15 Live</Badge>
                    </CardTitle>
                    <CardDescription>Enterprise data pipeline management</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between items-center">
                          <span className="flex items-center">
                            <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                            Bank of Ghana
                          </span>
                          <Badge className="text-xs bg-green-50 text-green-700">Real-time</Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="flex items-center">
                            <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                            GSS Statistical
                          </span>
                          <Badge className="text-xs bg-green-50 text-green-700">Hourly sync</Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="flex items-center">
                            <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                            World Bank APIs
                          </span>
                          <Badge className="text-xs bg-blue-50 text-blue-700">Daily batch</Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="flex items-center">
                            <div className="w-2 h-2 bg-yellow-500 rounded-full mr-2"></div>
                            Weather Service
                          </span>
                          <Badge className="text-xs bg-yellow-50 text-yellow-700">Pending</Badge>
                        </div>
                      </div>
                      <div className="flex space-x-2 pt-2">
                        <Button size="sm" className="flex-1" onClick={() => {
                          setActiveTab('management');
                        }}>Configure</Button>
                        <Button size="sm" variant="outline" className="flex-1">Monitor</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Enterprise Workflow Automation */}
                <Card className="border-orange-200 dark:border-orange-800">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      Workflow Automation
                      <Badge className="bg-purple-100 text-purple-800">12 Active</Badge>
                    </CardTitle>
                    <CardDescription>Automated business processes</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between items-center">
                          <span>Price Alert Triggers</span>
                          <Badge className="text-xs bg-green-50 text-green-700">Running</Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Report Generation</span>
                          <Badge className="text-xs bg-blue-50 text-blue-700">Scheduled</Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Data Quality Checks</span>
                          <Badge className="text-xs bg-green-50 text-green-700">Active</Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>API Health Monitoring</span>
                          <Badge className="text-xs bg-green-50 text-green-700">24/7</Badge>
                        </div>
                      </div>
                      <div className="pt-2">
                        <Button size="sm" className="w-full" onClick={() => {
                          setActiveTab('operations');
                        }}>Manage Workflows</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* AI Insights Tab */}
          <TabsContent value="insights" className="space-y-6">
            <div className="bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-950 dark:to-green-950 rounded-xl p-6 border border-emerald-200 dark:border-emerald-800">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-emerald-900 dark:text-emerald-100">Fatima AI Intelligence Center</h2>
                  <p className="text-emerald-600 dark:text-emerald-300">Intelligent analysis, predictions & automated insights</p>
                </div>
                <Badge className="bg-emerald-500 text-white">AI ASSISTANT</Badge>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="border-emerald-200 dark:border-emerald-800">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <div className="w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center mr-2">
                        <span className="text-white font-bold text-xs">F</span>
                      </div>
                      Latest Insights
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="bg-blue-50 dark:bg-blue-950 p-3 rounded-lg">
                        <p className="text-sm italic">"Cocoa prices showing 15% upward trend in Ashanti region. Recommend increasing allocation."</p>
                        <p className="text-xs text-gray-500 mt-1">2 minutes ago</p>
                      </div>
                      <Button className="w-full">Chat with Fatima</Button>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-emerald-200 dark:border-emerald-800">
                  <CardHeader>
                    <CardTitle>Prediction Performance</CardTitle>
                    <CardDescription>AI model accuracy metrics</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span>Overall Accuracy:</span>
                        <span className="font-semibold text-green-600">94.7%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Models Active:</span>
                        <span className="font-semibold">23</span>
                      </div>
                      <Button className="w-full">View Model Details</Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Operations Tab */}
          <TabsContent value="operations" className="space-y-6">
            <div className="bg-gradient-to-br from-gray-50 to-slate-50 dark:from-gray-950 dark:to-slate-950 rounded-xl p-6 border border-gray-200 dark:border-gray-800">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Operations Control Center</h2>
                  <p className="text-gray-600 dark:text-gray-300">System monitoring, alerts & operational intelligence</p>
                </div>
                <Badge className="bg-gray-500 text-white">MONITORING</Badge>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950">
                  <CardHeader>
                    <CardTitle className="flex items-center text-red-800 dark:text-red-200">
                      <AlertTriangle className="w-5 h-5 mr-2" />
                      Active Alerts
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-red-600 mb-2">3</div>
                    <p className="text-sm text-red-600">Critical: 1, Warning: 2</p>
                    <Button className="w-full mt-3">View All Alerts</Button>
                  </CardContent>
                </Card>

                <Card className="border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950">
                  <CardHeader>
                    <CardTitle className="flex items-center text-green-800 dark:text-green-200">
                      <CheckCircle className="w-5 h-5 mr-2" />
                      System Health
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-green-600 mb-2">98.7%</div>
                    <p className="text-sm text-green-600">All systems operational</p>
                    <Button className="w-full mt-3">System Status</Button>
                  </CardContent>
                </Card>

                <Card className="border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950">
                  <CardHeader>
                    <CardTitle className="flex items-center text-blue-800 dark:text-blue-200">
                      <Activity className="w-5 h-5 mr-2" />
                      Performance
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-blue-600 mb-2">127ms</div>
                    <p className="text-sm text-blue-600">Average response time</p>
                    <Button className="w-full mt-3">Performance Metrics</Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Legacy Market Intelligence Tab (for backwards compatibility) */}
          <TabsContent value="market" className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Price Trends</CardTitle>
                  <CardDescription>
                    Real-time price movements across key commodities
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64 p-4">
                    <div className="h-full flex flex-col">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="font-medium">Price Movements (Last 7 Days)</h3>
                        <Badge className="bg-green-100 text-green-800">Live Data</Badge>
                      </div>
                      <div className="flex-1 space-y-3">
                        {marketData.map((item: MarketData, index: number) => (
                          <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                            <div className="flex items-center space-x-3">
                              <div className={`w-3 h-3 rounded-full ${
                                item.priceChange >= 0 ? 'bg-green-500' : 'bg-red-500'
                              }`}></div>
                              <span className="font-medium">{item.product}</span>
                            </div>
                            <div className="text-right">
                              <div className="font-bold">GH₵{item.currentPrice.toFixed(2)}</div>
                              <div className={`text-sm ${
                                item.priceChange >= 0 ? 'text-green-600' : 'text-red-600'
                              }`}>
                                {item.priceChange >= 0 ? '+' : ''}{item.priceChangePercent.toFixed(1)}%
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Regional Comparison</CardTitle>
                  <CardDescription>
                    Price variations across Ghana's regions
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64 p-4">
                    <div className="h-full flex flex-col">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="font-medium">Regional Price Analysis</h3>
                        <Badge className="bg-blue-100 text-blue-800">16 Regions</Badge>
                      </div>
                      <div className="flex-1 space-y-2">
                        {['Greater Accra', 'Ashanti', 'Northern', 'Eastern', 'Central', 'Western'].map((region, index) => {
                          const basePrice = 5 + Math.random() * 3;
                          const variation = (Math.random() - 0.5) * 20;
                          return (
                            <div key={region} className="flex items-center justify-between p-2 border-b border-gray-100 dark:border-gray-700">
                              <div className="flex items-center space-x-2">
                                <div className={`w-2 h-2 rounded-full ${
                                  variation > 10 ? 'bg-red-500' : variation > 0 ? 'bg-green-500' : 'bg-gray-400'
                                }`}></div>
                                <span className="text-sm">{region}</span>
                              </div>
                              <div className="text-right">
                                <div className="text-sm font-medium">GH₵{basePrice.toFixed(2)}</div>
                                <div className={`text-xs ${
                                  variation > 0 ? 'text-green-600' : variation < 0 ? 'text-red-600' : 'text-gray-500'
                                }`}>
                                  {variation > 0 ? '+' : ''}{variation.toFixed(1)}%
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Enterprise Command Center with Collaboration */}
            <div className="bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 rounded-xl p-6 mb-8 text-white relative overflow-hidden">
              <div className="absolute inset-0 bg-grid-white/[0.05] bg-[size:20px_20px]"></div>
              <div className="relative">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg flex items-center justify-center shadow-lg">
                      <span className="text-white font-bold text-xl">E</span>
                    </div>
                    <div>
                      <div className="flex items-center space-x-3">
                        <h2 className="text-2xl font-bold">Empawa Intelligence Command Center</h2>
                        {/* Real-time collaboration indicators */}
                        <div className="flex -space-x-2">
                          <div className="w-8 h-8 bg-blue-500 rounded-full border-2 border-white flex items-center justify-center text-xs font-bold" title="Kwame Asante (Bank of Ghana) - Active">KA</div>
                          <div className="w-8 h-8 bg-green-500 rounded-full border-2 border-white flex items-center justify-center text-xs font-bold" title="Sarah Osei (Ministry of Finance) - Viewing">SO</div>
                          <div className="w-8 h-8 bg-purple-500 rounded-full border-2 border-white flex items-center justify-center text-xs font-bold" title="3 more viewers">+3</div>
                        </div>
                      </div>
                      <p className="text-blue-200">Real-time market intelligence for Ghana's informal economy</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    {/* Enterprise Status Bar */}
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center space-x-2 bg-emerald-500/20 rounded-lg px-3 py-2 border border-emerald-500/30">
                        <CheckCircle className="w-4 h-4 text-emerald-400" />
                        <span className="text-sm text-emerald-200">SOC2 Compliant</span>
                      </div>
                      <div className="flex items-center space-x-2 bg-blue-500/20 rounded-lg px-3 py-2 border border-blue-500/30">
                        <Activity className="w-4 h-4 text-blue-400" />
                        <span className="text-sm text-blue-200">99.9% Uptime</span>
                      </div>
                      <div className="flex items-center space-x-2 bg-white/10 rounded-lg px-3 py-2">
                        <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                        <span className="text-sm">Live Feed Active</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold">{new Date().toLocaleTimeString()}</div>
                      <div className="text-sm text-blue-200">GMT+0 Accra • Session: {user.organization.id}</div>
                    </div>
                  </div>
                </div>

                {/* Enterprise Workspaces */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20 hover:bg-white/20 transition-all cursor-pointer group">
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                        <BarChart3 className="w-4 h-4 text-white" />
                      </div>
                      <Badge className="bg-blue-500/20 text-blue-200 border-blue-500/30">ACTIVE</Badge>
                    </div>
                    <h3 className="font-semibold mb-1">Market Intelligence</h3>
                    <p className="text-xs text-blue-200 mb-3">Real-time price analytics & forecasting</p>
                    <div className="text-2xl font-bold text-blue-300">1,247</div>
                    <div className="text-xs text-blue-200">Price updates today</div>
                  </div>

                  <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20 hover:bg-white/20 transition-all cursor-pointer group">
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                        <div className="w-4 h-4 bg-white rounded-full flex items-center justify-center">
                          <span className="text-emerald-500 font-bold text-xs">F</span>
                        </div>
                      </div>
                      <Badge className="bg-emerald-500/20 text-emerald-200 border-emerald-500/30">AI</Badge>
                    </div>
                    <h3 className="font-semibold mb-1">Fatima AI Insights</h3>
                    <p className="text-xs text-blue-200 mb-3">Intelligent market analysis assistant</p>
                    <div className="text-2xl font-bold text-emerald-300">94.7%</div>
                    <div className="text-xs text-blue-200">Prediction accuracy</div>
                  </div>

                  <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20 hover:bg-white/20 transition-all cursor-pointer group">
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Activity className="w-4 h-4 text-white" />
                      </div>
                      <Badge className="bg-red-500/20 text-red-200 border-red-500/30">ALERTS</Badge>
                    </div>
                    <h3 className="font-semibold mb-1">Live Monitoring</h3>
                    <p className="text-xs text-blue-200 mb-3">Real-time alerts & notifications</p>
                    <div className="text-2xl font-bold text-red-300">3</div>
                    <div className="text-xs text-blue-200">Active alerts</div>
                  </div>

                  <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20 hover:bg-white/20 transition-all cursor-pointer group">
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Settings className="w-4 h-4 text-white" />
                      </div>
                      <Badge className="bg-orange-500/20 text-orange-200 border-orange-500/30">ENTERPRISE</Badge>
                    </div>
                    <h3 className="font-semibold mb-1">Platform Management</h3>
                    <p className="text-xs text-blue-200 mb-3">API, integrations & system controls</p>
                    <div className="text-2xl font-bold text-orange-300">23</div>
                    <div className="text-xs text-blue-200">API endpoints active</div>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Economic Indicators Tab */}
          {user.permissions.includes('economic_trends') && (
            <TabsContent value="economics" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Economic Indicators</CardTitle>
                  <CardDescription>
                    Key economic metrics derived from market activity
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {economicIndicatorsLoading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-4"></div>
                      <p className="text-gray-600 dark:text-gray-400">Loading economic indicators...</p>
                    </div>
                  ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {economicIndicators.map((indicator: EconomicIndicator, index: number) => (
                      <Card key={index}>
                        <CardContent className="pt-6">
                          <div className="flex items-center justify-between mb-2">
                            <div className="font-medium text-sm">{indicator.indicator}</div>
                            {getTrendIcon(indicator.trend, indicator.change)}
                          </div>
                          <div className="text-2xl font-bold mb-1">
                            {indicator.value.toFixed(1)}
                            {indicator.indicator.includes('Inflation') || indicator.indicator.includes('Score') ? '%' : ''}
                          </div>
                          <div className={`text-sm ${
                            indicator.change >= 0 ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {indicator.change >= 0 ? '+' : ''}{indicator.changePercent.toFixed(1)}% {indicator.period}
                          </div>
                        </CardContent>
                      </Card>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {/* Credit Insights Tab */}
          {(user.permissions.includes('credit_insights') || user.permissions.includes('lending_analytics')) && (
            <TabsContent value="credit" className="space-y-6">
              <div className="grid lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Credit Score Distribution</CardTitle>
                    <CardDescription>
                      Anonymous behavioral credit insights
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-64 p-4">
                      <div className="h-full flex flex-col">
                        <div className="flex justify-between items-center mb-4">
                          <h3 className="font-medium">Credit Score Ranges</h3>
                          <Badge className="bg-purple-100 text-purple-800">Anonymous Data</Badge>
                        </div>
                        <div className="flex-1 space-y-3">
                          {[
                            { range: '750-800', percentage: 12, color: 'bg-green-500' },
                            { range: '700-749', percentage: 22, color: 'bg-green-400' },
                            { range: '650-699', percentage: 28, color: 'bg-yellow-400' },
                            { range: '600-649', percentage: 23, color: 'bg-orange-400' },
                            { range: '550-599', percentage: 10, color: 'bg-red-400' },
                            { range: '< 550', percentage: 5, color: 'bg-red-500' }
                          ].map((item, index) => (
                            <div key={item.range} className="flex items-center space-x-3">
                              <div className="w-16 text-sm font-medium">{item.range}</div>
                              <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-3 relative overflow-hidden">
                                <div
                                  className={`h-full ${item.color} transition-all duration-1000 ease-out`}
                                  style={{ width: `${item.percentage}%` }}
                                ></div>
                              </div>
                              <div className="w-8 text-sm font-semibold">{item.percentage}%</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Risk Metrics</CardTitle>
                    <CardDescription>
                      Market-based risk assessment indicators
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                        <div>
                          <div className="font-medium">Low Risk Population</div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">Credit scores 700+</div>
                        </div>
                        <div className="text-2xl font-bold text-green-600">34%</div>
                      </div>
                      
                      <div className="flex justify-between items-center p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                        <div>
                          <div className="font-medium">Medium Risk Population</div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">Credit scores 500-699</div>
                        </div>
                        <div className="text-2xl font-bold text-yellow-600">51%</div>
                      </div>
                      
                      <div className="flex justify-between items-center p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
                        <div>
                          <div className="font-medium">High Risk Population</div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">Credit scores &lt;500</div>
                        </div>
                        <div className="text-2xl font-bold text-red-600">15%</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          )}
        </Tabs>

        {/* Data Export Section */}
        {user.permissions.includes('bulk_analytics_export') && (
          <Card>
            <CardHeader>
              <CardTitle>Data Export</CardTitle>
              <CardDescription>
                Export market intelligence data for further analysis
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4">
                <Button variant="outline" onClick={() => {
                  console.log('Exporting market data...');
                  const data = JSON.stringify(marketData, null, 2);
                  const blob = new Blob([data], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const link = document.createElement('a');
                  link.href = url;
                  link.download = `market-data-${selectedRegion}-${selectedTimeframe}-${new Date().toISOString().split('T')[0]}.json`;
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                  URL.revokeObjectURL(url);
                }}>
                  <Download className="w-4 h-4 mr-2" />
                  Export Market Data
                </Button>
                <Button variant="outline" onClick={() => {
                  console.log('Generating report...');
                  const reportData = {
                    organization: user.organization.name,
                    generatedAt: new Date().toISOString(),
                    region: selectedRegion,
                    timeframe: selectedTimeframe,
                    marketData,
                    economicIndicators,
                    summary: {
                      totalProducts: marketData.length,
                      avgVolatility: marketData.filter((item: MarketData) => item.volatility === 'high').length / marketData.length,
                      reportType: 'Enterprise Intelligence Summary'
                    }
                  };
                  const data = JSON.stringify(reportData, null, 2);
                  const blob = new Blob([data], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const link = document.createElement('a');
                  link.href = url;
                  link.download = `enterprise-report-${user.organization.name.toLowerCase().replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.json`;
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                  URL.revokeObjectURL(url);
                }}>
                  <FileText className="w-4 h-4 mr-2" />
                  Generate Report
                </Button>
                <Button variant="outline" onClick={() => {
                  setActiveTab('management');
                }}>
                  <Activity className="w-4 h-4 mr-2" />
                  API Usage Report
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
      
      {/* Admin Settings Modal */}
      <Dialog open={showSettingsModal} onOpenChange={setShowSettingsModal}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader className="flex flex-row items-center justify-between pr-6">
            <div>
              <DialogTitle className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                Admin Settings
              </DialogTitle>
              <DialogDescription className="text-gray-600 dark:text-gray-400">
                Configure your enterprise platform preferences and system settings
              </DialogDescription>
            </div>
          </DialogHeader>

          <div className="grid gap-6 py-4">
            {/* User Profile Section */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center space-x-2">
                  <User className="w-5 h-5 text-blue-600" />
                  <CardTitle className="text-lg">User Profile</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="userName">Display Name</Label>
                    <Input id="userName" defaultValue={user?.name || 'Enterprise Admin'} className="mt-1" />
                  </div>
                  <div>
                    <Label htmlFor="userEmail">Email Address</Label>
                    <Input id="userEmail" defaultValue={user?.email || 'admin@bog.gov.gh'} className="mt-1" />
                  </div>
                </div>
                <div>
                  <Label htmlFor="userRole">Role & Permissions</Label>
                  <Select defaultValue="admin">
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">System Administrator</SelectItem>
                      <SelectItem value="analyst">Senior Analyst</SelectItem>
                      <SelectItem value="viewer">Executive Viewer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Notifications Section */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center space-x-2">
                  <Bell className="w-5 h-5 text-green-600" />
                  <CardTitle className="text-lg">Notifications & Alerts</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="emailAlerts">Email Notifications</Label>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Receive price alerts and system notifications</p>
                  </div>
                  <Switch id="emailAlerts" defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="smsAlerts">SMS Alerts</Label>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Critical market alerts via SMS</p>
                  </div>
                  <Switch id="smsAlerts" defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="realTimeAlerts">Real-time Dashboard Alerts</Label>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Live notifications in dashboard</p>
                  </div>
                  <Switch id="realTimeAlerts" defaultChecked />
                </div>
                <Separator />
                <div>
                  <Label htmlFor="alertFreq">Alert Frequency</Label>
                  <Select defaultValue="immediate">
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="immediate">Immediate</SelectItem>
                      <SelectItem value="hourly">Hourly Summary</SelectItem>
                      <SelectItem value="daily">Daily Digest</SelectItem>
                      <SelectItem value="weekly">Weekly Report</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Dashboard Customization */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center space-x-2">
                  <Palette className="w-5 h-5 text-purple-600" />
                  <CardTitle className="text-lg">Dashboard Customization</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="dashboardTheme">Theme Preference</Label>
                  <Select defaultValue="dark">
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="light">Light Mode</SelectItem>
                      <SelectItem value="dark">Dark Mode</SelectItem>
                      <SelectItem value="auto">Auto (System)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="defaultView">Default Landing View</Label>
                  <Select defaultValue="overview">
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="overview">Executive Overview</SelectItem>
                      <SelectItem value="intelligence">Market Intelligence</SelectItem>
                      <SelectItem value="analytics">Advanced Analytics</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="refreshRate">Data Refresh Rate</Label>
                  <Select defaultValue="30">
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="15">15 seconds</SelectItem>
                      <SelectItem value="30">30 seconds</SelectItem>
                      <SelectItem value="60">1 minute</SelectItem>
                      <SelectItem value="300">5 minutes</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Security & Access */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center space-x-2">
                  <Shield className="w-5 h-5 text-red-600" />
                  <CardTitle className="text-lg">Security & Access Control</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="twoFactor">Two-Factor Authentication</Label>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Enhanced account security</p>
                  </div>
                  <Switch id="twoFactor" defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="auditLog">Audit Logging</Label>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Track all user actions</p>
                  </div>
                  <Switch id="auditLog" defaultChecked />
                </div>
                <div>
                  <Label htmlFor="sessionTimeout">Session Timeout</Label>
                  <Select defaultValue="480">
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="60">1 hour</SelectItem>
                      <SelectItem value="240">4 hours</SelectItem>
                      <SelectItem value="480">8 hours</SelectItem>
                      <SelectItem value="1440">24 hours</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Separator />
                <div>
                  <Label>API Access Keys</Label>
                  <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <p className="text-sm font-mono text-gray-700 dark:text-gray-300">bog-key-***************-xxxx</p>
                    <Button variant="ghost" size="sm" className="mt-1 h-6 text-xs">Regenerate Key</Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Data & Export Settings */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center space-x-2">
                  <Database className="w-5 h-5 text-blue-600" />
                  <CardTitle className="text-lg">Data & Export Preferences</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="dataRegion">Default Data Region</Label>
                  <Select defaultValue="all">
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Regions</SelectItem>
                      <SelectItem value="greater-accra">Greater Accra</SelectItem>
                      <SelectItem value="ashanti">Ashanti</SelectItem>
                      <SelectItem value="northern">Northern</SelectItem>
                      <SelectItem value="western">Western</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="exportFormat">Default Export Format</Label>
                  <Select defaultValue="excel">
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="excel">Excel (.xlsx)</SelectItem>
                      <SelectItem value="csv">CSV (.csv)</SelectItem>
                      <SelectItem value="pdf">PDF Report</SelectItem>
                      <SelectItem value="json">JSON Data</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="dataRetention">Extended Data Retention</Label>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Keep historical data beyond 90 days</p>
                  </div>
                  <Switch id="dataRetention" defaultChecked />
                </div>
              </CardContent>
            </Card>

            {/* System Information */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center space-x-2">
                  <Activity className="w-5 h-5 text-gray-600" />
                  <CardTitle className="text-lg">System Information</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Platform Version:</span>
                  <span className="font-mono">v2.1.4</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Last Updated:</span>
                  <span>2025-01-02</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Organization:</span>
                  <span>{user?.organization?.name || 'Bank of Ghana'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">License Type:</span>
                  <span>Enterprise Premium</span>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3 pt-4 border-t">
              <Button variant="outline" onClick={() => setShowSettingsModal(false)}>
                Cancel
              </Button>
              <Button className="bg-blue-600 hover:bg-blue-700">
                Save Settings
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Enhanced Reference Intelligence Tab */}
      <TabsContent value="reference-intelligence" className="space-y-6">
        <div className="bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-950 dark:to-blue-950 rounded-xl p-6 border border-indigo-200 dark:border-indigo-800">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-indigo-900 dark:text-indigo-100">Enhanced Reference Intelligence</h2>
              <p className="text-indigo-600 dark:text-indigo-300">AI-powered seller matching & transaction analytics for institutional insights</p>
            </div>
            <Badge className="bg-indigo-500 text-white">PREMIUM FEATURE</Badge>
          </div>
          
          {/* Reference System Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            <Card className="border-indigo-200 dark:border-indigo-800">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-indigo-600 dark:text-indigo-400">Active Reference Codes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-indigo-900 dark:text-indigo-100">1,247</div>
                <div className="text-xs text-indigo-500">+12% from yesterday</div>
              </CardContent>
            </Card>

            <Card className="border-indigo-200 dark:border-indigo-800">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-indigo-600 dark:text-indigo-400">AI Matching Success Rate</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-indigo-900 dark:text-indigo-100">78.3%</div>
                <div className="text-xs text-green-500">+5.2% improvement</div>
              </CardContent>
            </Card>

            <Card className="border-indigo-200 dark:border-indigo-800">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-indigo-600 dark:text-indigo-400">Transaction Volume</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-indigo-900 dark:text-indigo-100">GH₵89.2K</div>
                <div className="text-xs text-indigo-500">This month</div>
              </CardContent>
            </Card>

            <Card className="border-indigo-200 dark:border-indigo-800">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-indigo-600 dark:text-indigo-400">Credit Profile Impact</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-indigo-900 dark:text-indigo-100">+23%</div>
                <div className="text-xs text-green-500">Average score improvement</div>
              </CardContent>
            </Card>
          </div>

          {/* AI Insights & Market Intelligence */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="border-indigo-200 dark:border-indigo-800">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-indigo-600" />
                  Fatima AI Market Intelligence
                </CardTitle>
                <CardDescription>AI-driven insights for financial decision making</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="bg-indigo-50 dark:bg-indigo-900/20 p-4 rounded-lg">
                    <h4 className="font-semibold text-indigo-800 dark:text-indigo-200 mb-2">🤖 Key Insights</h4>
                    <ul className="space-y-2 text-sm text-indigo-700 dark:text-indigo-300">
                      <li>• 23% increase in reference code adoption drives market efficiency</li>
                      <li>• Sellers using AI insights show 31% higher transaction success</li>
                      <li>• Mobile money integration reduces payment friction by 67%</li>
                      <li>• Group buying features demonstrate 89% market adoption rate</li>
                    </ul>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" className="flex-1">View Full Report</Button>
                    <Button size="sm" variant="outline" className="flex-1">Export Data</Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-indigo-200 dark:border-indigo-800">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-indigo-600" />
                  Enterprise Analytics Access
                </CardTitle>
                <CardDescription>B2B API endpoints for institutional intelligence</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <code className="text-xs bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">/api/references/analytics/seller-performance</code>
                      <Badge variant="secondary" className="text-xs">Active</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <code className="text-xs bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">/api/references/ai-matching/insights</code>
                      <Badge variant="secondary" className="text-xs">Active</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <code className="text-xs bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">/api/references/transaction-analytics</code>
                      <Badge variant="secondary" className="text-xs">Active</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <code className="text-xs bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">/api/references/credit-impact-analysis</code>
                      <Badge className="bg-yellow-100 text-yellow-800 text-xs">Beta</Badge>
                    </div>
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 p-3 bg-gray-50 dark:bg-gray-800 rounded">
                    <strong>Financial Institution Benefits:</strong>
                    <br />• Enhanced credit scoring through behavioral data
                    <br />• Market segmentation for targeted lending
                    <br />• SME activity monitoring for risk assessment
                  </div>
                  <Button className="w-full" onClick={() => setActiveTab('platform')}>
                    Manage API Access
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </TabsContent>

      {/* Bottom spacer to ensure content is not blocked */}
      <div className="h-16"></div>
    </div>
  );
}