import { useState, useRef, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { Loader2, Shield, Smartphone } from 'lucide-react';

interface OTPModalProps {
  isOpen: boolean;
  onClose: () => void;
  phone: string;
  action: string;
  onSuccess: () => void;
  title?: string;
  description?: string;
}

export function OTPModal({ 
  isOpen, 
  onClose, 
  phone, 
  action, 
  onSuccess,
  title = "Verify Your Phone",
  description
}: OTPModalProps) {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [step, setStep] = useState<'send' | 'verify'>('send');
  const [timeLeft, setTimeLeft] = useState(0);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const { toast } = useToast();

  const defaultDescription = `We need to verify your phone number ${phone} to continue with ${action}. This helps keep Empawa secure.`;

  // Auto-clear OTP when modal opens
  useEffect(() => {
    if (isOpen) {
      setOtp(['', '', '', '', '', '']);
      setStep('send');
      setTimeLeft(0);
    }
  }, [isOpen]);

  // Countdown timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(time => time - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timeLeft]);

  const sendOTPMutation = useMutation({
    mutationFn: async () => {
      return apiRequest('/api/auth/send-otp', {
        method: 'POST',
        body: { phone, action }
      });
    },
    onSuccess: () => {
      setStep('verify');
      setTimeLeft(60); // 60 second cooldown
      toast({
        title: "OTP Sent",
        description: `Verification code sent to ${phone}`,
      });
      // Focus first input
      setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 100);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send OTP",
        variant: "destructive",
      });
    },
  });

  const verifyOTPMutation = useMutation({
    mutationFn: async () => {
      const otpCode = otp.join('');
      return apiRequest('/api/auth/verify-otp', {
        method: 'POST',
        body: { phone, otp: otpCode, action }
      });
    },
    onSuccess: () => {
      toast({
        title: "Verified Successfully",
        description: "Phone number verified! You can now continue.",
      });
      onSuccess();
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Verification Failed",
        description: error.message || "Invalid OTP code",
        variant: "destructive",
      });
      // Clear OTP on error
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    },
  });

  const handleOTPChange = (index: number, value: string) => {
    if (value.length > 1) return; // Prevent multiple characters
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all fields are filled
    if (index === 5 && value && newOtp.every(digit => digit !== '')) {
      setTimeout(() => {
        verifyOTPMutation.mutate();
      }, 100);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pastedData.length === 6) {
      const newOtp = pastedData.split('');
      setOtp(newOtp);
      // Auto-submit after paste
      setTimeout(() => {
        verifyOTPMutation.mutate();
      }, 100);
    }
  };

  const isOTPComplete = otp.every(digit => digit !== '');

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-blue-600" />
            {title}
          </DialogTitle>
          <DialogDescription>
            {description || defaultDescription}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {step === 'send' ? (
            // Step 1: Send OTP
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto">
                <Smartphone className="h-8 w-8 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  We'll send a 6-digit verification code to:
                </p>
                <p className="font-medium text-lg">{phone}</p>
              </div>
              <Button 
                onClick={() => sendOTPMutation.mutate()}
                disabled={sendOTPMutation.isPending}
                className="w-full"
                data-testid="button-send-otp"
              >
                {sendOTPMutation.isPending && (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                )}
                Send Verification Code
              </Button>
            </div>
          ) : (
            // Step 2: Verify OTP
            <div className="space-y-4">
              <div className="text-center">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Enter the 6-digit code sent to {phone}
                </p>
              </div>

              <div className="flex justify-center gap-2" onPaste={handlePaste}>
                {otp.map((digit, index) => (
                  <Input
                    key={index}
                    ref={el => inputRefs.current[index] = el}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]"
                    maxLength={1}
                    value={digit}
                    onChange={e => handleOTPChange(index, e.target.value.replace(/\D/g, ''))}
                    onKeyDown={e => handleKeyDown(index, e)}
                    className="w-12 h-12 text-center text-lg font-semibold"
                    data-testid={`input-otp-${index}`}
                  />
                ))}
              </div>

              <Button 
                onClick={() => verifyOTPMutation.mutate()}
                disabled={!isOTPComplete || verifyOTPMutation.isPending}
                className="w-full"
                data-testid="button-verify-otp"
              >
                {verifyOTPMutation.isPending && (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                )}
                Verify Code
              </Button>

              {/* Resend option */}
              <div className="text-center">
                {timeLeft > 0 ? (
                  <p className="text-sm text-gray-500">
                    Resend code in {timeLeft}s
                  </p>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setStep('send');
                      setOtp(['', '', '', '', '', '']);
                    }}
                    className="text-sm"
                    data-testid="button-resend-otp"
                  >
                    Didn't receive code? Send again
                  </Button>
                )}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button variant="outline" onClick={onClose} data-testid="button-cancel-otp">
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}