import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Phone, User, Store, FileText, CreditCard, CheckCircle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function SellerOnboarding() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    phone: "",
    name: "",
    shopName: "",
    description: "",
    ghanaCardId: "",
    verificationCode: ""
  });

  // Step 1: Phone verification
  const sendCodeMutation = useMutation({
    mutationFn: async (phone: string) => {
      const response = await apiRequest("/api/sms/send-code", "POST", { phone });
      return await response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "SMS Sent!",
        description: `Verification code sent to ${formData.phone}. Code: ${data.code} (demo)`,
      });
      setStep(2);
    },
    onError: (error: any) => {
      toast({
        title: "Failed to send SMS",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const verifyCodeMutation = useMutation({
    mutationFn: async ({ phone, code }: { phone: string; code: string }) => {
      const response = await apiRequest("/api/sms/verify-code", "POST", { phone, code });
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Phone Verified!",
        description: "Your phone number has been verified successfully.",
      });
      setStep(3);
    },
    onError: (error: any) => {
      toast({
        title: "Verification Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Step 3: Create seller profile
  const createSellerMutation = useMutation({
    mutationFn: async (profileData: any) => {
      const response = await apiRequest("/api/auth/signup", "POST", {
        phone: profileData.phone,
        name: profileData.name,
        role: "seller"
      });
      return await response.json();
    },
    onSuccess: (data) => {
      // Store session
      localStorage.setItem("sessionId", data.sessionId);
      localStorage.setItem("user", JSON.stringify(data.user));
      
      toast({
        title: "Welcome to Empawa!",
        description: "Your seller account has been created successfully.",
      });
      
      setStep(5); // Skip Ghana Card for now, go to completion
    },
    onError: (error: any) => {
      toast({
        title: "Account Creation Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const handleNext = () => {
    if (step === 1) {
      if (!formData.phone.startsWith("+233")) {
        toast({
          title: "Invalid Phone Number",
          description: "Please enter a valid Ghana phone number starting with +233",
          variant: "destructive",
        });
        return;
      }
      sendCodeMutation.mutate(formData.phone);
    } else if (step === 2) {
      if (!formData.verificationCode || formData.verificationCode.length !== 6) {
        toast({
          title: "Invalid Code",
          description: "Please enter the 6-digit verification code",
          variant: "destructive",
        });
        return;
      }
      verifyCodeMutation.mutate({ 
        phone: formData.phone, 
        code: formData.verificationCode 
      });
    } else if (step === 3) {
      if (!formData.name || !formData.shopName) {
        toast({
          title: "Missing Information",
          description: "Please fill in your name and shop name",
          variant: "destructive",
        });
        return;
      }
      createSellerMutation.mutate(formData);
    } else if (step === 4) {
      setStep(5);
    } else if (step === 5) {
      navigate("/");
    }
  };

  const currentStep = step;
  const totalSteps = 5;
  const progress = (currentStep / totalSteps) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-ghana-green/10 to-ghana-gold/10 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl font-bold text-ghana-green">
                Join Empawa
              </CardTitle>
              <CardDescription>
                Start selling and build your credit profile
              </CardDescription>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-600">Step {currentStep} of {totalSteps}</div>
              <Progress value={progress} className="w-20 mt-1" />
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Step 1: Phone Verification */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="flex items-center space-x-2 text-ghana-green">
                <Phone className="w-5 h-5" />
                <h3 className="font-semibold">Verify Your Phone</h3>
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Ghana Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+233201234567"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  data-testid="input-phone"
                />
                <p className="text-sm text-gray-600">
                  We'll send you a verification code via SMS
                </p>
              </div>
            </div>
          )}

          {/* Step 2: Enter SMS Code */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center space-x-2 text-ghana-green">
                <Phone className="w-5 h-5" />
                <h3 className="font-semibold">Enter Verification Code</h3>
              </div>
              <div className="space-y-2">
                <Label htmlFor="code">6-Digit Code</Label>
                <Input
                  id="code"
                  type="text"
                  placeholder="123456"
                  maxLength={6}
                  value={formData.verificationCode}
                  onChange={(e) => setFormData({ ...formData, verificationCode: e.target.value })}
                  data-testid="input-verification-code"
                />
                <p className="text-sm text-gray-600">
                  Code sent to {formData.phone}
                </p>
              </div>
            </div>
          )}

          {/* Step 3: Basic Profile */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="flex items-center space-x-2 text-ghana-green">
                <User className="w-5 h-5" />
                <h3 className="font-semibold">Your Profile</h3>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Your Full Name</Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="John Doe"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    data-testid="input-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="shopName">Shop/Business Name</Label>
                  <Input
                    id="shopName"
                    type="text"
                    placeholder="Ama's Fashion"
                    value={formData.shopName}
                    onChange={(e) => setFormData({ ...formData, shopName: e.target.value })}
                    data-testid="input-shop-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Brief Description (Optional)</Label>
                  <Input
                    id="description"
                    type="text"
                    placeholder="Quality clothing and accessories"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    data-testid="input-description"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Ghana Card (Optional) */}
          {step === 4 && (
            <div className="space-y-4">
              <div className="flex items-center space-x-2 text-ghana-green">
                <CreditCard className="w-5 h-5" />
                <h3 className="font-semibold">Ghana Card (Optional)</h3>
              </div>
              <div className="space-y-2">
                <Label htmlFor="ghanaCard">Ghana Card ID</Label>
                <Input
                  id="ghanaCard"
                  type="text"
                  placeholder="GHA-000000000-0"
                  value={formData.ghanaCardId}
                  onChange={(e) => setFormData({ ...formData, ghanaCardId: e.target.value })}
                  data-testid="input-ghana-card"
                />
                <p className="text-sm text-gray-600">
                  Adding your Ghana Card increases your credit score and unlocks more features
                </p>
              </div>
            </div>
          )}

          {/* Step 5: Completion */}
          {step === 5 && (
            <div className="space-y-4 text-center">
              <div className="flex items-center justify-center space-x-2 text-ghana-green">
                <CheckCircle className="w-8 h-8" />
                <h3 className="text-xl font-semibold">Welcome to Empawa!</h3>
              </div>
              <div className="space-y-3">
                <p className="text-gray-600">
                  Your seller account is ready. You can now:
                </p>
                <div className="space-y-2 text-left">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Post products and stories</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Record sales and manage credit</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Build your credit score</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Chat with customers</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          <Separator />

          {/* Navigation Buttons */}
          <div className="flex justify-between">
            {step > 1 && step < 5 && (
              <Button
                variant="outline"
                onClick={() => setStep(step - 1)}
                data-testid="button-back"
              >
                Back
              </Button>
            )}
            <Button
              onClick={handleNext}
              disabled={
                sendCodeMutation.isPending ||
                verifyCodeMutation.isPending ||
                createSellerMutation.isPending
              }
              className="ml-auto bg-ghana-green hover:bg-ghana-green/90"
              data-testid="button-next"
            >
              {step === 1 && "Send Code"}
              {step === 2 && "Verify Code"}
              {step === 3 && "Create Account"}
              {step === 4 && "Skip for Now"}
              {step === 5 && "Start Selling"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}