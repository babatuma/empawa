import React, { useState } from 'react';
import { useLocation, Link } from 'wouter';
import { 
  Camera, 
  Mic, 
  CheckCircle, 
  AlertTriangle, 
  XCircle,
  MapPin,
  ArrowLeft,
  Zap,
  Volume2,
  ThumbsUp,
  ThumbsDown,
  MessageCircle,
  Receipt
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { useQuery } from '@tanstack/react-query';

export default function AtMarketInstant() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  const [mode, setMode] = useState<'input' | 'result'>('input');
  const [inputMethod, setInputMethod] = useState<'photo' | 'voice' | null>(null);
  const [result, setResult] = useState<any>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [hasPhoto, setHasPhoto] = useState(false);
  
  // Check for active reference codes for At-Market flow
  const { data: referenceCodes = [] } = useQuery<any[]>({
    queryKey: ['/api/reference-transactions/buyer'],
    enabled: !!user
  });
  
  const hasActiveCodes = (referenceCodes || []).filter((code: any) => 
    ['pending', 'contacted', 'negotiating'].includes(code.status) && 
    new Date(code.expiresAt) > new Date()
  ).length > 0;

  // Simulate vendor quote: "₵8.50 for rice"
  const vendorQuote = {
    product: "Rice (1kg)",
    price: 8.50,
    vendor: "Mama Akosua's Stall",
    market: "Kejetia Market"
  };

  const takePhoto = () => {
    setInputMethod('photo');
    setHasPhoto(true);
    
    // Simulate photo processing
    setTimeout(() => {
      processCheck('photo');
    }, 1500);
    
    toast({
      title: "📸 Photo captured",
      description: "Analyzing price..."
    });
  };

  const startVoiceRecording = () => {
    setInputMethod('voice');
    setIsRecording(true);
    
    // Simulate voice processing
    setTimeout(() => {
      setIsRecording(false);
      processCheck('voice');
    }, 2000);
    
    toast({
      title: "🎤 Listening...",
      description: "Say the product and price"
    });
  };

  const processCheck = (method: 'photo' | 'voice') => {
    // Simulate instant price analysis (<3 seconds)
    const analysis = analyzePrice(vendorQuote.price);
    setResult({
      ...analysis,
      method,
      vendor: vendorQuote.vendor,
      product: vendorQuote.product,
      price: vendorQuote.price
    });
    setMode('result');
  };

  const analyzePrice = (price: number) => {
    const marketAverage = 7.00;
    const difference = ((price - marketAverage) / marketAverage) * 100;
    
    if (difference > 15) {
      return {
        status: 'high',
        icon: <XCircle className="w-12 h-12 text-red-500" />,
        message: '20% above average - try ₵7.00',
        recommendation: 'Negotiate or find another stall',
        color: 'bg-red-50 border-red-200',
        textColor: 'text-red-800',
        savings: price - marketAverage,
        suggestedPrice: marketAverage
      };
    } else if (difference > 5) {
      return {
        status: 'fair',
        icon: <AlertTriangle className="w-12 h-12 text-yellow-500" />,
        message: 'Fair price, could negotiate',
        recommendation: 'Try asking for ₵7.50',
        color: 'bg-yellow-50 border-yellow-200',
        textColor: 'text-yellow-800',
        savings: price - marketAverage,
        suggestedPrice: 7.50
      };
    } else {
      return {
        status: 'good',
        icon: <CheckCircle className="w-12 h-12 text-green-500" />,
        message: 'Great price! Buy now',
        recommendation: 'Excellent deal',
        color: 'bg-green-50 border-green-200',
        textColor: 'text-green-800',
        savings: 0,
        suggestedPrice: price
      };
    }
  };

  const handleNegotiate = () => {
    toast({
      title: "💬 Negotiation tip",
      description: `Say: "I saw it for ₵${result.suggestedPrice.toFixed(2)} at another stall"`
    });
  };

  const handleFindAnother = () => {
    toast({
      title: "🗺️ Finding alternatives",
      description: "Showing nearby stalls with better prices"
    });
    setLocation('/sellers');
  };

  const handleBuyAnyway = () => {
    toast({
      title: "✅ Purchase logged",
      description: `₵${vendorQuote.price} spent on ${vendorQuote.product}`
    });
    setLocation('/instant-buyer-home');
  };

  const resetCheck = () => {
    setMode('input');
    setInputMethod(null);
    setResult(null);
    setHasPhoto(false);
    setIsRecording(false);
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-md mx-auto">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-4">
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-white hover:bg-white/20 p-2"
              onClick={() => setLocation('/instant-buyer-home')}
              data-testid="back-home"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold">Quick Price Check</h1>
              <p className="text-blue-100 text-sm">At {vendorQuote.market}</p>
            </div>
          </div>
        </div>

        {mode === 'input' ? (
          <div className="p-6">
            {/* Vendor Quote Display */}
            <Card className="mb-6 border-2 border-blue-100">
              <CardContent className="p-6 text-center">
                <div className="text-2xl mb-2">🛒</div>
                <h3 className="text-lg font-semibold mb-2">Vendor says:</h3>
                <p className="text-2xl font-bold text-blue-600 mb-1">
                  ₵{vendorQuote.price} for {vendorQuote.product}
                </p>
                <p className="text-sm text-gray-600">{vendorQuote.vendor}</p>
              </CardContent>
            </Card>

            {/* Quick Check Methods */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-center mb-4">
                Quick check this price:
              </h3>
              
              {/* Photo Check */}
              <Card className="border-2 border-gray-200 hover:border-blue-300 transition-colors">
                <CardContent className="p-0">
                  <Button
                    className="w-full h-20 bg-white hover:bg-blue-50 text-gray-800 border-0 rounded-lg"
                    onClick={takePhoto}
                    disabled={inputMethod === 'voice' && isRecording}
                    data-testid="photo-check"
                  >
                    <div className="flex items-center gap-4">
                      <Camera className="w-8 h-8 text-blue-500" />
                      <div className="text-left">
                        <p className="font-semibold">Take a Photo</p>
                        <p className="text-sm text-gray-600">Snap the product and price</p>
                      </div>
                    </div>
                  </Button>
                </CardContent>
              </Card>

              {/* Voice Check */}
              <Card className="border-2 border-gray-200 hover:border-green-300 transition-colors">
                <CardContent className="p-0">
                  <Button
                    className={`w-full h-20 border-0 rounded-lg ${
                      isRecording 
                        ? 'bg-red-50 hover:bg-red-100 text-red-800' 
                        : 'bg-white hover:bg-green-50 text-gray-800'
                    }`}
                    onClick={startVoiceRecording}
                    disabled={hasPhoto || isRecording}
                    data-testid="voice-check"
                  >
                    <div className="flex items-center gap-4">
                      <Mic className={`w-8 h-8 ${isRecording ? 'text-red-500 animate-pulse' : 'text-green-500'}`} />
                      <div className="text-left">
                        <p className="font-semibold">
                          {isRecording ? 'Listening...' : 'Voice Check'}
                        </p>
                        <p className="text-sm text-gray-600">
                          {isRecording ? 'Say "Rice eight fifty"' : 'Say product and price'}
                        </p>
                      </div>
                    </div>
                  </Button>
                </CardContent>
              </Card>

              {inputMethod && !result && (
                <div className="text-center py-4">
                  <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                  <p className="text-sm text-gray-600">
                    {inputMethod === 'photo' ? 'Processing photo...' : 'Processing voice...'}
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* INSTANT RESULT SCREEN */
          <div className="p-6">
            <Card className={`border-2 ${result.color} mb-6`}>
              <CardContent className="p-6 text-center">
                {result.icon}
                <h2 className={`text-2xl font-bold mt-4 mb-2 ${result.textColor}`}>
                  {result.message}
                </h2>
                <p className="text-lg font-semibold mb-2">
                  {result.product} - ₵{result.price}
                </p>
                {result.savings > 0 && (
                  <Badge variant="destructive" className="mb-4">
                    ₵{result.savings.toFixed(2)} above average
                  </Badge>
                )}
                <p className="text-sm opacity-70">
                  Based on {result.method === 'photo' ? '📸 photo' : '🎤 voice'} analysis
                </p>
              </CardContent>
            </Card>

            {/* ACTION BUTTONS - Single tap actions */}
            <div className="space-y-3">
              {result.status === 'high' && (
                <>
                  <Button 
                    className="w-full h-14 bg-blue-500 hover:bg-blue-600 text-white text-lg"
                    onClick={handleNegotiate}
                    data-testid="negotiate-price"
                  >
                    <MessageCircle className="w-5 h-5 mr-3" />
                    Negotiate to ₵{result.suggestedPrice.toFixed(2)}
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full h-14 text-lg border-2"
                    onClick={handleFindAnother}
                    data-testid="find-another-stall"
                  >
                    <MapPin className="w-5 h-5 mr-3" />
                    Find Another Stall
                  </Button>
                  <Button 
                    variant="ghost" 
                    className="w-full h-12 text-gray-600"
                    onClick={handleBuyAnyway}
                    data-testid="buy-anyway"
                  >
                    Buy Anyway
                  </Button>
                </>
              )}

              {result.status === 'fair' && (
                <>
                  <Button 
                    className="w-full h-14 bg-yellow-500 hover:bg-yellow-600 text-white text-lg"
                    onClick={handleNegotiate}
                    data-testid="try-negotiate"
                  >
                    <ThumbsDown className="w-5 h-5 mr-3" />
                    Try Negotiating
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full h-14 text-lg border-2"
                    onClick={handleBuyAnyway}
                    data-testid="buy-fair-price"
                  >
                    <ThumbsUp className="w-5 h-5 mr-3" />
                    Buy at Fair Price
                  </Button>
                </>
              )}

              {result.status === 'good' && (
                <div className="space-y-3">
                  <Button 
                    className="w-full h-14 bg-green-500 hover:bg-green-600 text-white text-lg"
                    onClick={handleBuyAnyway}
                    data-testid="buy-great-price"
                  >
                    <CheckCircle className="w-5 h-5 mr-3" />
                    Perfect! Buy Now
                  </Button>
                  
                  {/* AT-MARKET FLOW: Reference Code for Transaction Completion */}
                  {hasActiveCodes && user && (
                    <Link href="/reference-codes">
                      <Button
                        className="w-full h-14 bg-purple-600 hover:bg-purple-700 text-white text-lg"
                        data-testid="button-use-reference-code-transaction"
                      >
                        <Receipt className="w-5 h-5 mr-3" />
                        Complete Purchase with Reference Code
                      </Button>
                    </Link>
                  )}
                </div>
              )}

              {/* Always show option to check another price */}
              <Button 
                variant="ghost" 
                className="w-full h-12 mt-4"
                onClick={resetCheck}
                data-testid="check-another-price"
              >
                <Zap className="w-4 h-4 mr-2" />
                Check Another Price
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}