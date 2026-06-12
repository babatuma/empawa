import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { 
  MapPin, 
  Phone, 
  Zap, 
  CheckCircle, 
  ArrowRight,
  Star,
  Target
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

export default function Onboarding30s() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState('');
  const [smsCode, setSmsCode] = useState('');
  const [demoProduct, setDemoProduct] = useState('Rice');
  const [demoPrice, setDemoPrice] = useState('8.50');
  const [demoResult, setDemoResult] = useState(false);

  // Auto-progress for demo purposes
  useEffect(() => {
    if (step === 1) {
      // Auto-grant location after 2 seconds
      setTimeout(() => setStep(2), 2000);
    }
  }, [step]);

  const requestLocation = () => {
    setStep(2);
    toast({
      title: "📍 Location enabled",
      description: "We'll show prices near you"
    });
  };

  const submitPhone = () => {
    if (phone.length >= 10) {
      setStep(3);
      toast({
        title: "📱 SMS sent",
        description: "Check your messages for the code"
      });
    }
  };

  const verifySMS = () => {
    if (smsCode.length >= 4) {
      setStep(4);
    }
  };

  const runPriceDemo = () => {
    setDemoResult(true);
    setTimeout(() => {
      setStep(5);
      toast({
        title: "🎉 Welcome to Empawa!",
        description: "You're ready to start saving money"
      });
    }, 2000);
  };

  const completeOnboarding = () => {
    setLocation('/instant-buyer-home');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-400 to-blue-500 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        
        {/* Step 1: Welcome + Location */}
        {step === 1 && (
          <Card className="text-center bg-white/95 backdrop-blur-sm">
            <CardContent className="p-8">
              <div className="text-6xl mb-4">🛒</div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                Welcome to Empawa
              </h1>
              <p className="text-gray-600 mb-6">
                Ghana's Smart Shopping Assistant
              </p>
              
              <Button 
                className="w-full h-12 text-lg bg-green-500 hover:bg-green-600"
                onClick={requestLocation}
                data-testid="grant-location"
              >
                <MapPin className="w-5 h-5 mr-2" />
                Enable Location
              </Button>
              
              <p className="text-sm text-gray-500 mt-3">
                We'll show you the best prices nearby
              </p>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Phone Number */}
        {step === 2 && (
          <Card className="bg-white/95 backdrop-blur-sm">
            <CardContent className="p-8">
              <div className="text-center mb-6">
                <Phone className="w-16 h-16 mx-auto text-blue-500 mb-4" />
                <h2 className="text-2xl font-bold text-gray-800">
                  Enter your phone number
                </h2>
                <p className="text-gray-600 mt-2">
                  We'll send you a quick verification code
                </p>
              </div>
              
              <div className="space-y-4">
                <Input
                  placeholder="+233 50 123 4567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="h-12 text-lg text-center"
                  data-testid="phone-input"
                />
                
                <Button 
                  className="w-full h-12 text-lg bg-blue-500 hover:bg-blue-600"
                  onClick={submitPhone}
                  disabled={phone.length < 10}
                  data-testid="submit-phone"
                >
                  Send Code
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: SMS Verification */}
        {step === 3 && (
          <Card className="bg-white/95 backdrop-blur-sm">
            <CardContent className="p-8">
              <div className="text-center mb-6">
                <div className="w-16 h-16 mx-auto bg-green-100 rounded-full flex items-center justify-center mb-4">
                  <CheckCircle className="w-8 h-8 text-green-500" />
                </div>
                <h2 className="text-2xl font-bold text-gray-800">
                  Enter verification code
                </h2>
                <p className="text-gray-600 mt-2">
                  Sent to {phone}
                </p>
              </div>
              
              <div className="space-y-4">
                <Input
                  placeholder="1234"
                  value={smsCode}
                  onChange={(e) => setSmsCode(e.target.value)}
                  className="h-12 text-2xl text-center tracking-widest"
                  maxLength={4}
                  data-testid="sms-code-input"
                />
                
                <Button 
                  className="w-full h-12 text-lg bg-green-500 hover:bg-green-600"
                  onClick={verifySMS}
                  disabled={smsCode.length < 4}
                  data-testid="verify-sms"
                >
                  Verify
                  <CheckCircle className="w-5 h-5 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 4: Price Check Demo */}
        {step === 4 && (
          <Card className="bg-white/95 backdrop-blur-sm">
            <CardContent className="p-8">
              <div className="text-center mb-6">
                <Zap className="w-16 h-16 mx-auto text-yellow-500 mb-4" />
                <h2 className="text-2xl font-bold text-gray-800">
                  Check your first price!
                </h2>
                <p className="text-gray-600 mt-2">
                  See how easy it is to save money
                </p>
              </div>
              
              {!demoResult ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      value={demoProduct}
                      readOnly
                      className="h-12 text-lg text-center bg-gray-50"
                    />
                    <Input
                      value={`₵${demoPrice}`}
                      readOnly
                      className="h-12 text-lg text-center bg-gray-50"
                    />
                  </div>
                  
                  <Button 
                    className="w-full h-12 text-lg bg-yellow-500 hover:bg-yellow-600"
                    onClick={runPriceDemo}
                    data-testid="demo-price-check"
                  >
                    <Zap className="w-5 h-5 mr-2" />
                    Check This Price
                  </Button>
                </div>
              ) : (
                <div className="bg-green-50 border-2 border-green-200 rounded-lg p-6 text-center">
                  <CheckCircle className="w-12 h-12 mx-auto text-green-500 mb-3" />
                  <h3 className="text-xl font-bold text-green-800 mb-2">
                    Great price! Buy now
                  </h3>
                  <p className="text-green-600 mb-4">
                    ₵{demoPrice} is fair for {demoProduct}
                  </p>
                  <div className="text-sm text-green-700">
                    🎉 You're ready to save money!
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Step 5: Welcome to Dashboard */}
        {step === 5 && (
          <Card className="bg-white/95 backdrop-blur-sm">
            <CardContent className="p-8 text-center">
              <Star className="w-20 h-20 mx-auto text-yellow-500 mb-4" />
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                🎉 You're all set!
              </h2>
              <p className="text-gray-600 mb-6">
                Start checking prices and saving money every day
              </p>
              
              <Button 
                className="w-full h-12 text-lg bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600"
                onClick={completeOnboarding}
                data-testid="start-saving"
              >
                <Target className="w-5 h-5 mr-2" />
                Start Saving Money
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Progress indicator */}
        <div className="flex justify-center mt-6 gap-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className={`w-3 h-3 rounded-full transition-colors ${
                i <= step ? 'bg-white' : 'bg-white/30'
              }`}
            />
          ))}
        </div>
        
        <p className="text-center text-white/80 text-sm mt-4">
          Step {step} of 5 • 30 seconds to savings
        </p>
      </div>
    </div>
  );
}