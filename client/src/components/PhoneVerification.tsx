import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { CheckCircle, Clock, RefreshCw, Smartphone } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface PhoneVerificationProps {
  phoneNumber: string;
  onVerified: (user?: any) => void;
  onCancel: () => void;
}

export function PhoneVerification({ phoneNumber, onVerified, onCancel }: PhoneVerificationProps) {
  const [verificationCode, setVerificationCode] = useState("");
  const [codeDigits, setCodeDigits] = useState(["", "", "", "", "", ""]);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const { toast } = useToast();
  const { loginWithOtp } = useAuth();

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const fullCode = codeDigits.join('');
    if (fullCode.length !== 6) {
      toast({
        title: "Invalid code",
        description: "Please enter the 6-digit verification code",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await apiRequest('/api/auth/verify-otp', {
        method: 'POST',
        body: {
          phone: phoneNumber,
          otp: fullCode,
          action: 'login',
        }
      });

      // Parse the authentication response
      const data = await response.json();
      
      if (data.token && data.user) {
        // Set authentication state using the loginWithOtp method
        loginWithOtp(
          {
            id: data.user.id,
            phone: data.user.phone,
            name: data.user.name,
            role: data.user.role,
            permissions: data.user.permissions || [],
            tenantId: data.user.tenantId
          },
          data.token,
          data.refreshToken
        );
        
        toast({
          title: "✅ Login Successful!",
          description: `Welcome to Empawa, ${data.user.name}`,
        });
        
        onVerified(data.user);
      } else {
        // Fallback for old response format
        toast({
          title: "Phone verified!",
          description: "Your phone number has been successfully verified",
        });
        onVerified();
      }
    } catch (error) {
      toast({
        title: "Verification failed",
        description: error instanceof Error ? error.message : "Invalid verification code",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendCode = async () => {
    setIsResending(true);
    try {
      await apiRequest('/api/auth/send-otp', {
        method: 'POST',
        body: {
          phone: phoneNumber,
          action: 'login',
        }
      });

      toast({
        title: "Code sent",
        description: "A new verification code has been sent to your phone",
      });
      setTimeLeft(300);
      setVerificationCode("");
      setCodeDigits(["", "", "", "", "", ""]);
    } catch (error) {
      toast({
        title: "Failed to resend",
        description: error instanceof Error ? error.message : "Could not resend verification code",
        variant: "destructive",
      });
    } finally {
      setIsResending(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 bg-gradient-to-r from-green-600 to-yellow-500 rounded-full flex items-center justify-center">
            <Smartphone className="text-white text-xl" />
          </div>
        </div>
        <CardTitle className="text-2xl font-bold text-foreground">
          Verify Your Phone
        </CardTitle>
        <CardDescription>
          We've sent a 6-digit code to <strong>{phoneNumber}</strong>
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Timer */}
        <div className="flex items-center justify-center space-x-2">
          <Clock className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">
            Code expires in {formatTime(timeLeft)}
          </span>
        </div>

        {/* Verification Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="verification-code" className="text-sm font-medium">
              Verification Code
            </label>
            <div className="flex justify-center space-x-2">
              {codeDigits.map((digit, index) => (
                <Input
                  key={index}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '');
                    if (value.length <= 1) {
                      const newDigits = [...codeDigits];
                      newDigits[index] = value;
                      setCodeDigits(newDigits);
                      setVerificationCode(newDigits.join(''));
                      
                      // Auto-focus next input
                      if (value && index < 5) {
                        const nextInput = document.querySelector(`[data-testid="code-input-${index + 1}"]`) as HTMLInputElement;
                        if (nextInput) nextInput.focus();
                      }
                    }
                  }}
                  onKeyDown={(e) => {
                    // Handle backspace to focus previous input
                    if (e.key === 'Backspace' && !digit && index > 0) {
                      const prevInput = document.querySelector(`[data-testid="code-input-${index - 1}"]`) as HTMLInputElement;
                      if (prevInput) prevInput.focus();
                    }
                  }}
                  className="w-12 h-12 text-center text-2xl font-mono border-2 rounded-lg"
                  data-testid={`code-input-${index}`}
                />
              ))}
            </div>
          </div>

          <Button
            type="submit"
            className="w-full bg-green-600 hover:bg-green-700"
            disabled={isSubmitting || verificationCode.length !== 6}
            data-testid="verify-button"
          >
            {isSubmitting ? (
              <>
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                Verifying...
              </>
            ) : (
              <>
                <CheckCircle className="mr-2 h-4 w-4" />
                Verify Phone
              </>
            )}
          </Button>
        </form>

        {/* Resend Code */}
        <div className="text-center space-y-3">
          <p className="text-sm text-muted-foreground">
            Didn't receive the code?
          </p>
          <Button
            variant="outline"
            onClick={handleResendCode}
            disabled={isResending || timeLeft > 240} // Allow resend after 1 minute
            data-testid="resend-code"
          >
            {isResending ? (
              <>
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                Sending...
              </>
            ) : (
              "Resend Code"
            )}
          </Button>
        </div>

        {/* Cancel */}
        <div className="text-center">
          <Button
            variant="ghost"
            onClick={onCancel}
            className="text-sm"
            data-testid="cancel-button"
          >
            Use different phone number
          </Button>
        </div>

        {/* Security Notice */}
        <div className="bg-muted/50 rounded-lg p-3">
          <div className="flex items-start space-x-2">
            <div className="w-2 h-2 bg-green-600 rounded-full mt-2 flex-shrink-0"></div>
            <p className="text-xs text-muted-foreground">
              We use SMS verification to keep your account secure and prevent fraud. 
              Your phone number will not be shared with others.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}