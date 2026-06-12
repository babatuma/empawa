import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  TrendingUp,
  TrendingDown,
  ArrowUp,
  ArrowDown,
  Minus,
  MapPin,
  Users,
  Star,
  Clock,
  Bell,
  Mic,
  MicOff,
  Volume2,
  BarChart3,
  Zap,
  Eye,
  MessageCircle,
  Search,
  Filter,
  ChevronRight,
  Globe,
  Shield,
  Trophy
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface MarketIntelligenceData {
  priceComparison: {
    product: string;
    currentPrice: number;
    priceRange: { min: number; max: number };
    trend: 'up' | 'down' | 'stable';
    changePercent: number;
    sellers: Array<{
      id: string;
      name: string;
      price: number;
      location: string;
      trustScore: number;
      distance: number;
      responseTime: string;
    }>;
  };
  marketTrends: Array<{
    product: string;
    category: string;
    currentPrice: number;
    trend: 'up' | 'down' | 'stable';
    changePercent: number;
    demandLevel: 'high' | 'medium' | 'low';
  }>;
  voiceInsights: {
    enabled: boolean;
    lastQuery: string;
    responseText: string;
  };
}

export default function MarketIntelligenceDashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Voice integration state
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceQuery, setVoiceQuery] = useState("");
  
  // Search and filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("Accra");
  const [selectedProduct, setSelectedProduct] = useState("");

  // Get comprehensive market intelligence
  const { data: marketData, isLoading } = useQuery<MarketIntelligenceData>({
    queryKey: ['/api/market-intelligence', selectedLocation, selectedProduct],
    queryFn: async () => {
      const params = new URLSearchParams({
        location: selectedLocation,
        ...(selectedProduct && { product: selectedProduct })
      });
      const response = await apiRequest(`/api/market-intelligence?${params}`, 'GET');
      return await response.json();
    },
    refetchInterval: 30000 // Refresh every 30 seconds for live data
  });

  // Voice query mutation - Fatima responds with authentic Ghana audio + visual
  const voiceQueryMutation = useMutation({
    mutationFn: async (query: string) => {
      const response = await apiRequest('/api/fatima/voice-query', 'POST', {
        query,
        location: selectedLocation,
        context: 'market_intelligence'
      });
      return response;
    },
    onSuccess: async (data) => {
      // Show cultural response
      toast({
        title: "🎤 Fatima (Ghana AI Assistant)",
        description: `"${data.responseText.substring(0, 60)}..."`,
        duration: 5000,
      });

      // Enhanced Ghana voice experience
      if (data.audioUrl && data.audioUrl.includes('/api/voice/tts')) {
        try {
          // Get the enhanced Ghana audio
          const ttsResponse = await fetch(data.audioUrl);
          const audioData = await ttsResponse.json();
          
          if (audioData.success) {
            // Display Ghana voice characteristics to user
            console.log('🇬🇭 Ghana Voice Features:', {
              accent: audioData.accent,
              culturalMarkers: audioData.culturalMarkers,
              optimizedText: audioData.ghanaOptimizedText
            });
            
            // Show what Fatima will say with Ghana pronunciations
            toast({
              title: "🗣️ Fatima says (Ghana voice):",
              description: audioData.ghanaOptimizedText,
              duration: audioData.duration * 1000 + 2000, // Match voice duration
            });
            
            // In production, this would play the actual audio file
            // For now, show the enhanced text representation
            setVoiceQuery(`🎤 ${data.originalQuery} → 🇬🇭 ${audioData.ghanaOptimizedText}`);
          }
        } catch (error) {
          console.error('Ghana voice processing error:', error);
          // Fallback to text display
          setVoiceQuery(`🎤 "${data.originalQuery}" → "${data.responseText}"`);
        }
      }
      
      queryClient.invalidateQueries({ queryKey: ['/api/market-intelligence'] });
    },
    onError: (error) => {
      toast({
        title: "Voice Query Error",
        description: "Fatima couldn't process your request. Try again.",
        variant: "destructive"
      });
    }
  });

  // Voice recognition setup (browser Web Speech API)
  useEffect(() => {
    if (typeof window !== 'undefined' && 'webkitSpeechRecognition' in window) {
      setIsVoiceEnabled(true);
    }
  }, []);

  const startVoiceQuery = () => {
    if (!isVoiceEnabled) {
      toast({
        title: "Voice not available",
        description: "Voice recognition not supported in this browser",
        variant: "destructive"
      });
      return;
    }
    
    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.lang = 'en-GH'; // Ghana English for local accent recognition
    recognition.continuous = false;
    recognition.interimResults = true; // Show partial results
    recognition.maxAlternatives = 3; // Get multiple possibilities

    recognition.onstart = () => {
      setIsListening(true);
      setVoiceQuery("🎤 Listening... (Ghana English)");
      toast({
        title: "🎤 Ready to listen",
        description: "Ask Fatima about prices in Ghana English!",
        duration: 2000,
      });
    };

    recognition.onend = () => setIsListening(false);
    
    recognition.onresult = (event: any) => {
      const results = event.results[event.resultIndex];
      const query = results[0].transcript;
      
      // Handle interim results (partial speech)
      if (!results.isFinal) {
        setVoiceQuery(`🎤 Hearing: "${query}..."`);
        return;
      }
      
      // Enhanced Ghana English preprocessing
      const cleanQuery = query
        .replace(/gari/gi, 'gari') // Keep local food names as-is
        .replace(/akples/gi, 'akple')
        .replace(/banku/gi, 'banku')
        .replace(/cedis|cedi/gi, 'Ghana cedis')
        .replace(/how much be|how much dey cost/gi, 'what is the price of')
        .replace(/chale|charley/gi, '') // Remove fillers but keep meaning
        .replace(/wai$/gi, '') // Remove Ghanaian emphasis words
        .trim();

      console.log('🇬🇭 Ghana Voice Input:', { 
        original: query, 
        processed: cleanQuery,
        alternatives: Array.from({length: results.length}, (_, i) => results[i].transcript)
      });

      setVoiceQuery(`🎤 "${query}" (processed: ${cleanQuery})`);
      voiceQueryMutation.mutate(cleanQuery);
    };

    recognition.onerror = (event: any) => {
      setIsListening(false);
      console.error('Voice recognition error:', event.error);
      
      let errorMessage = "Please try speaking again";
      if (event.error === 'no-speech') {
        errorMessage = "No speech detected. Try again and speak clearly.";
      } else if (event.error === 'audio-capture') {
        errorMessage = "Microphone not accessible. Please check permissions.";
      } else if (event.error === 'not-allowed') {
        errorMessage = "Microphone permission denied. Please allow access.";
      }
      
      toast({
        title: "Voice Recognition Issue",
        description: errorMessage,
        variant: "destructive"
      });
    };

    recognition.start();
  };

  const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up': return <ArrowUp className="w-4 h-4 text-red-500" />;
      case 'down': return <ArrowDown className="w-4 h-4 text-green-500" />;
      default: return <Minus className="w-4 h-4 text-gray-500" />;
    }
  };

  const getTrustScoreBadge = (score: number) => {
    if (score >= 80) return { color: 'bg-green-500', text: 'text-white', label: 'Excellent' };
    if (score >= 60) return { color: 'bg-yellow-500', text: 'text-white', label: 'Good' };
    return { color: 'bg-red-500', text: 'text-white', label: 'Caution' };
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 pb-24">
        <div className="max-w-6xl mx-auto p-6">
          <div className="text-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-gray-600">Loading market intelligence...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 pb-24">
      <div className="max-w-6xl mx-auto">
        
        {/* Header - Fatima-Powered Intelligence */}
        <Card className="bg-gradient-to-r from-purple-600 via-blue-600 to-green-600 text-white border-0 rounded-none md:rounded-b-xl">
          <CardContent className="p-6">
            <div className="text-center mb-6">
              <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <BarChart3 className="w-10 h-10" />
              </div>
              <h1 className="text-3xl font-bold mb-2">🧠 Fatima Market Intelligence</h1>
              <p className="text-blue-100 text-lg max-w-2xl mx-auto">
                Your smart market assistant with voice commands and real-time Ghana price insights
              </p>
            </div>

            {/* Voice Interface - Core Feature */}
            <div className="bg-white/10 rounded-xl p-4 mb-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-lg">🎤 Voice Commands</h3>
                <Badge className="bg-green-500 text-white">
                  {isVoiceEnabled ? 'Enabled' : 'Disabled'}
                </Badge>
              </div>
              
              <div className="flex items-center space-x-4">
                <Button
                  size="lg"
                  variant="secondary"
                  className={`${isListening ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse' : 'bg-white/20 hover:bg-white/30 text-white'}`}
                  onClick={startVoiceQuery}
                  disabled={!isVoiceEnabled || voiceQueryMutation.isPending}
                  data-testid="voice-query-button"
                >
                  {isListening ? <Mic className="w-5 h-5 mr-2" /> : <MicOff className="w-5 h-5 mr-2" />}
                  {isListening ? 'Listening...' : 'Ask Fatima'}
                </Button>
                
                <div className="flex-1">
                  <div className="text-sm text-white/80 mb-1">Try saying:</div>
                  <div className="text-white text-sm font-medium">
                    "Fatima, what's the price for rice today?" • "Show me tomato trends"
                  </div>
                </div>
              </div>
              
              {voiceQuery && (
                <div className="mt-3 p-3 bg-white/10 rounded-lg">
                  <div className="text-sm text-white/80">Your question:</div>
                  <div className="text-white font-medium">"{voiceQuery}"</div>
                </div>
              )}
            </div>

            {/* Quick Search */}
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Type product or ask Fatima..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-white/20 border-white/30 text-white placeholder:text-white/70"
                  data-testid="search-market-intelligence"
                />
              </div>
              <Button variant="secondary" size="icon">
                <Filter className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="p-6 space-y-6">
          
          {/* Price Comparison Intelligence - Connected to Seller Discovery */}
          {marketData?.priceComparison && (
            <Card className="border-l-4 border-l-blue-500">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl flex items-center">
                      <Globe className="w-5 h-5 mr-2 text-blue-600" />
                      {marketData.priceComparison.product} Price Intelligence
                    </CardTitle>
                    <CardDescription>
                      Smart comparison across {marketData.priceComparison.sellers.length} verified sellers
                    </CardDescription>
                  </div>
                  {getTrendIcon(marketData.priceComparison.trend)}
                </div>
              </CardHeader>
              <CardContent>
                {/* Main Price Display */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600 mb-1">
                      GH₵{marketData.priceComparison.currentPrice.toFixed(2)}
                    </div>
                    <div className="text-sm text-gray-600">Fair Price</div>
                  </div>
                  
                  <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div className="text-lg font-semibold text-gray-700 dark:text-gray-300">
                      GH₵{marketData.priceComparison.priceRange.min.toFixed(2)} - GH₵{marketData.priceComparison.priceRange.max.toFixed(2)}
                    </div>
                    <div className="text-sm text-gray-600">Price Range</div>
                  </div>
                  
                  <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <div className="text-lg font-semibold text-green-600 flex items-center justify-center">
                      {getTrendIcon(marketData.priceComparison.trend)}
                      <span className="ml-2">{Math.abs(marketData.priceComparison.changePercent).toFixed(1)}%</span>
                    </div>
                    <div className="text-sm text-gray-600">Price Change</div>
                  </div>
                </div>

                {/* Seller Comparison Cards - Enhanced from Seller Discovery */}
                <div className="space-y-3 mb-4">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Best Sellers for {marketData.priceComparison.product}</h4>
                  {marketData.priceComparison.sellers.slice(0, 3).map((seller) => {
                    const trustBadge = getTrustScoreBadge(seller.trustScore);
                    
                    return (
                      <Card key={seller.id} className="cursor-pointer hover:shadow-lg transition-all" 
                            onClick={() => setLocation(`/seller/${seller.id}`)}>
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <Avatar className="w-12 h-12">
                                <AvatarFallback className="bg-green-100 text-green-600 font-semibold">
                                  {seller.name.split(' ').map(n => n[0]).join('')}
                                </AvatarFallback>
                              </Avatar>
                              
                              <div>
                                <div className="flex items-center space-x-2">
                                  <h5 className="font-semibold">{seller.name}</h5>
                                  <Badge className={`${trustBadge.color} ${trustBadge.text} text-xs`}>
                                    {seller.trustScore}
                                  </Badge>
                                </div>
                                <div className="flex items-center space-x-4 text-sm text-gray-500">
                                  <div className="flex items-center">
                                    <MapPin className="w-3 h-3 mr-1" />
                                    {seller.location} • {seller.distance}km
                                  </div>
                                  <div className="flex items-center">
                                    <Clock className="w-3 h-3 mr-1" />
                                    {seller.responseTime}
                                  </div>
                                </div>
                              </div>
                            </div>
                            
                            <div className="text-right">
                              <div className="text-lg font-bold text-green-600">
                                GH₵{seller.price.toFixed(2)}
                              </div>
                              <div className="text-xs text-gray-500">per unit</div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>

                {/* Quick Actions */}
                <div className="flex flex-wrap gap-3">
                  <Link href={`/seller-discovery?prod=${marketData.priceComparison.product}&city=${selectedLocation}`}>
                    <Button className="bg-blue-600 hover:bg-blue-700">
                      <Users className="w-4 h-4 mr-2" />
                      View All Sellers ({marketData.priceComparison.sellers.length})
                    </Button>
                  </Link>
                  
                  <Link href={`/fatima-chat?product=${marketData.priceComparison.product}&action=reserve`}>
                    <Button className="bg-green-600 hover:bg-green-700">
                      <MessageCircle className="w-4 h-4 mr-2" />
                      Chat with Fatima
                    </Button>
                  </Link>
                  
                  <Button variant="outline">
                    <Bell className="w-4 h-4 mr-2" />
                    Set Price Alert
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Market Trends Intelligence */}
          {marketData?.marketTrends && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Trending Products */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <TrendingUp className="w-5 h-5 mr-2 text-orange-500" />
                    Hot Products in {selectedLocation}
                  </CardTitle>
                  <CardDescription>
                    Real-time trending products with price movements
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {marketData.marketTrends.slice(0, 5).map((item, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
                           onClick={() => setSelectedProduct(item.product)}>
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-gradient-to-r from-orange-400 to-red-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                            {index + 1}
                          </div>
                          <div>
                            <h4 className="font-semibold">{item.product}</h4>
                            <div className="flex items-center space-x-2 text-sm text-gray-500">
                              <span>{item.category}</span>
                              <Badge variant={item.demandLevel === 'high' ? 'default' : 'secondary'} className="text-xs">
                                {item.demandLevel} demand
                              </Badge>
                            </div>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <div className="font-semibold">GH₵{item.currentPrice.toFixed(2)}</div>
                          <div className="flex items-center text-sm">
                            {getTrendIcon(item.trend)}
                            <span className={`ml-1 ${item.trend === 'up' ? 'text-red-500' : item.trend === 'down' ? 'text-green-500' : 'text-gray-500'}`}>
                              {Math.abs(item.changePercent).toFixed(1)}%
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Market Activity Feed */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <Zap className="w-5 h-5 mr-2 text-purple-500" />
                    Live Market Activity
                  </CardTitle>
                  <CardDescription>
                    Real-time price updates and seller activity
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[...Array(5)].map((_, index) => (
                      <div key={index} className="flex items-start space-x-3 p-3 border-l-2 border-purple-200">
                        <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
                        <div className="flex-1">
                          <div className="text-sm">
                            <span className="font-medium">Rice prices updated</span> in Madina Market
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            3 sellers • 2 minutes ago
                          </div>
                        </div>
                        <div className="text-xs text-purple-600 font-medium">
                          Live
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="mt-4 pt-4 border-t">
                    <Link href="/price-check">
                      <Button variant="outline" className="w-full">
                        <Eye className="w-4 h-4 mr-2" />
                        View Full Market Analysis
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Strategic Cross-Feature Hook: Market Intelligence → Smart Savings */}
          <Card className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 border-green-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="w-6 h-6 text-green-600" />
                    <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                      See Your Savings Potential
                    </h4>
                  </div>
                  <p className="text-gray-600 dark:text-gray-400 mb-3">
                    Chale! Based on these market prices, you could save ₵200+ this month. 
                    Track your smart buying and watch your savings grow paa!
                  </p>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <BarChart3 className="w-4 h-4" />
                      Smart tracking
                    </span>
                    <span className="flex items-center gap-1">
                      <Trophy className="w-4 h-4" />
                      Milestone rewards
                    </span>
                  </div>
                </div>
                <Link href="/smart-savings">
                  <Button size="lg" className="bg-green-600 hover:bg-green-700">
                    <BarChart3 className="w-5 h-5 mr-2" />
                    Track My Savings
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Cultural Enhancement - Ghana Market Context */}
          <Card className="bg-gradient-to-r from-green-100 to-yellow-100 dark:from-green-900/20 dark:to-yellow-900/20 border-green-200">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center text-2xl">
                  🇬🇭
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-green-800 dark:text-green-200 mb-2">
                    Ghana Market Intelligence
                  </h3>
                  <p className="text-green-700 dark:text-green-300 mb-3">
                    Akwaaba! Get authentic market prices from Kejetia, Makola, and markets across Ghana. 
                    Fatima knows the real street prices - no more getting overcharged!
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Badge className="bg-green-600 text-white">Twi Supported</Badge>
                    <Badge className="bg-yellow-600 text-white">Cedis Pricing</Badge>
                    <Badge className="bg-red-600 text-white">Local Markets</Badge>
                  </div>
                </div>
                <ChevronRight className="w-6 h-6 text-green-600" />
              </div>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}