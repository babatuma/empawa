import React, { useState } from 'react';
import { useLocation, Link } from 'wouter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  ArrowLeft,
  BarChart3, 
  Download,
  Filter,
  Calendar,
  Settings,
  Bookmark,
  Share,
  TrendingUp,
  TrendingDown,
  Activity
} from 'lucide-react';

export default function EnterpriseAnalysis() {
  const [location] = useLocation();
  const urlParams = new URLSearchParams(location.split('?')[1] || '');
  const metric = urlParams.get('metric') || 'Price Analysis';
  const userId = urlParams.get('user') || 'bog-analyst';

  // Mock time-series data for demonstration
  const timeSeriesData = Array.from({ length: 30 }, (_, i) => ({
    date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    value: 4.2 + Math.sin(i * 0.3) * 0.8 + Math.random() * 0.4,
    volume: 150 + Math.random() * 100
  }));

  const marketBreakdown = [
    { market: 'Kejetia Market', region: 'Ashanti', value: 'GHS 4.85', change: '+12.3%', trend: 'up' },
    { market: 'Circle Market', region: 'Greater Accra', value: 'GHS 4.20', change: '-2.1%', trend: 'down' },
    { market: 'Tamale Market', region: 'Northern', value: 'GHS 5.60', change: '+24.2%', trend: 'up' },
    { market: 'Takoradi Market', region: 'Western', value: 'GHS 4.45', change: '+5.8%', trend: 'up' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      {/* Header */}
      <header className="bg-black/30 backdrop-blur-sm border-b border-white/10">
        <div className="max-w-7xl mx-auto px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <Link href="/enterprise/demo">
                <Button variant="ghost" size="sm" className="text-white hover:bg-white/10">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Demo
                </Button>
              </Link>
              <div className="w-px h-6 bg-white/20"></div>
              <div>
                <h1 className="text-2xl font-bold text-white">{metric} - Deep Analysis</h1>
                <p className="text-blue-200 text-sm">Interactive price intelligence workbench</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Button variant="outline" className="border-white/30 text-white hover:bg-white/10">
                <Bookmark className="w-4 h-4 mr-2" />
                Save View
              </Button>
              <Button variant="outline" className="border-white/30 text-white hover:bg-white/10">
                <Share className="w-4 h-4 mr-2" />
                Share
              </Button>
              <Button variant="outline" className="border-white/30 text-white hover:bg-white/10">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-8 py-8">
        {/* Query Inspector */}
        <Card className="mb-6 bg-white/5 backdrop-blur-sm border-white/20">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-white flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Query Configuration
              </CardTitle>
              <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
                Live Data
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-white/60 mb-1">Metric</p>
                <p className="text-white font-mono">{metric}</p>
              </div>
              <div>
                <p className="text-white/60 mb-1">Time Range</p>
                <p className="text-white font-mono">Last 30 days</p>
              </div>
              <div>
                <p className="text-white/60 mb-1">Markets</p>
                <p className="text-white font-mono">All Ghana (847 markets)</p>
              </div>
              <div>
                <p className="text-white/60 mb-1">Data Source</p>
                <p className="text-white font-mono">Field Collection</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="timeseries" className="space-y-6">
          <TabsList className="grid grid-cols-3 w-full max-w-xl bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-xl">
            <TabsTrigger 
              value="timeseries" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-cyan-600 data-[state=active]:text-white text-slate-300 font-semibold rounded-lg transition-all duration-200"
              data-testid="tab-timeseries"
            >
              <BarChart3 className="w-4 h-4 mr-2" />
              Time Series
            </TabsTrigger>
            <TabsTrigger 
              value="breakdown" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-600 data-[state=active]:to-teal-600 data-[state=active]:text-white text-slate-300 font-semibold rounded-lg transition-all duration-200"
              data-testid="tab-breakdown"
            >
              <Activity className="w-4 h-4 mr-2" />
              Market Breakdown
            </TabsTrigger>
            <TabsTrigger 
              value="compare" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-pink-600 data-[state=active]:text-white text-slate-300 font-semibold rounded-lg transition-all duration-200"
              data-testid="tab-compare"
            >
              <TrendingUp className="w-4 h-4 mr-2" />
              Compare
            </TabsTrigger>
          </TabsList>

          {/* Time Series Analysis */}
          <TabsContent value="timeseries">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-2 bg-white/5 backdrop-blur-sm border-white/20">
                <CardHeader>
                  <CardTitle className="text-white">30-Day Price Movement</CardTitle>
                  <CardDescription className="text-white/60">
                    Historical {metric.toLowerCase()} with trend analysis
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {/* Interactive Chart Placeholder */}
                  <div className="h-64 bg-gradient-to-br from-slate-800/30 to-blue-900/20 rounded-xl p-6 border border-white/10">
                    <div className="mb-4 flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
                        <span className="text-cyan-400 font-mono text-xs tracking-wider">INTERACTIVE CHART</span>
                      </div>
                      <div className="text-white/60 font-mono text-xs">
                        Last updated: {new Date().toLocaleTimeString()}
                      </div>
                    </div>
                    
                    {/* Chart simulation with real interactivity feel */}
                    <div className="space-y-3">
                      <div className="flex items-end space-x-1 h-32">
                        {timeSeriesData.slice(-15).map((point, i) => (
                          <div 
                            key={i}
                            className="flex-1 bg-gradient-to-t from-blue-500/60 to-cyan-400/60 rounded-sm hover:from-blue-400/80 hover:to-cyan-300/80 transition-all duration-200 cursor-pointer group relative" 
                            style={{height: `${(point.value / 6) * 100}%`}}
                          >
                            <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-slate-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                              GHS {point.value.toFixed(2)}
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="flex justify-between text-xs text-white/60 font-mono">
                        <span>{timeSeriesData[timeSeriesData.length - 15]?.date}</span>
                        <span>Hover bars for values</span>
                        <span>{timeSeriesData[timeSeriesData.length - 1]?.date}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Key Statistics */}
              <Card className="bg-white/5 backdrop-blur-sm border-white/20">
                <CardHeader>
                  <CardTitle className="text-white">Key Statistics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-3 bg-white/5 rounded-lg">
                    <p className="text-white/60 text-sm">Current Value</p>
                    <p className="text-2xl font-bold text-white">GHS 4.85</p>
                    <p className="text-green-400 text-sm flex items-center">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      +12.3% vs last week
                    </p>
                  </div>
                  <div className="p-3 bg-white/5 rounded-lg">
                    <p className="text-white/60 text-sm">30-Day Range</p>
                    <p className="text-white">GHS 3.80 - GHS 5.20</p>
                    <p className="text-white/60 text-xs">Volatility: 18.4%</p>
                  </div>
                  <div className="p-3 bg-white/5 rounded-lg">
                    <p className="text-white/60 text-sm">Data Points</p>
                    <p className="text-white">2,340 observations</p>
                    <p className="text-white/60 text-xs">Across 124 markets</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Market Breakdown */}
          <TabsContent value="breakdown">
            <Card className="bg-white/5 backdrop-blur-sm border-white/20">
              <CardHeader>
                <CardTitle className="text-white">Market-by-Market Breakdown</CardTitle>
                <CardDescription className="text-white/60">
                  Detailed analysis across Ghana's major markets
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {marketBreakdown.map((market, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-gradient-to-r from-slate-800/30 to-slate-700/20 rounded-lg border border-slate-700/30 hover:from-slate-700/40 hover:to-slate-600/30 transition-all duration-200">
                      <div className="flex items-center space-x-4">
                        <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-lg flex items-center justify-center">
                          <Activity className="w-4 h-4 text-white" />
                        </div>
                        <div>
                          <p className="text-white font-semibold">{market.market}</p>
                          <p className="text-white/60 text-sm">{market.region} Region</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-white font-bold text-lg">{market.value}</p>
                        <p className={`text-sm flex items-center ${market.trend === 'up' ? 'text-green-400' : 'text-red-400'}`}>
                          {market.trend === 'up' ? (
                            <TrendingUp className="w-3 h-3 mr-1" />
                          ) : (
                            <TrendingDown className="w-3 h-3 mr-1" />
                          )}
                          {market.change}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Compare View */}
          <TabsContent value="compare">
            <Card className="bg-white/5 backdrop-blur-sm border-white/20">
              <CardHeader>
                <CardTitle className="text-white">Regional Comparison</CardTitle>
                <CardDescription className="text-white/60">
                  Compare {metric.toLowerCase()} across different regions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="text-white font-semibold">Northern vs Southern Ghana</h3>
                    <div className="p-4 bg-gradient-to-r from-red-500/20 to-orange-500/20 rounded-lg">
                      <p className="text-white/90 font-medium">Price Premium: +24%</p>
                      <p className="text-white/60 text-sm">Northern markets consistently higher</p>
                    </div>
                    <div className="p-4 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-lg">
                      <p className="text-white/90 font-medium">Transport Impact: +15%</p>
                      <p className="text-white/60 text-sm">Distance drives price differences</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-white font-semibold">Market Volatility</h3>
                    <div className="space-y-2">
                      {['Tamale', 'Bolgatanga', 'Wa', 'Yendi'].map((city, index) => (
                        <div key={city} className="flex items-center justify-between p-2 bg-white/5 rounded">
                          <span className="text-white text-sm">{city}</span>
                          <div className="flex items-center space-x-2">
                            <div className="w-16 h-2 bg-slate-700 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-gradient-to-r from-yellow-500 to-red-500 rounded-full"
                                style={{width: `${60 + index * 10}%`}}
                              ></div>
                            </div>
                            <span className="text-white/70 text-xs">{60 + index * 10}%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}