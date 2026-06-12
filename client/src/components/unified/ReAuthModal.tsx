import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Shield, 
  AlertTriangle, 
  Eye, 
  EyeOff,
  Lock,
  CheckCircle,
  XCircle
} from "lucide-react";

interface ReAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  action: string;
  description: string;
  warningLevel: 'medium' | 'high' | 'critical';
  testId?: string;
}

export function ReAuthModal({ 
  isOpen, 
  onClose, 
  onSuccess, 
  action, 
  description, 
  warningLevel,
  testId 
}: ReAuthModalProps) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState("");
  const [attempts, setAttempts] = useState(0);

  const maxAttempts = 3;
  
  const getWarningConfig = (level: string) => {
    switch (level) {
      case 'critical':
        return {
          color: 'from-red-500/20 to-red-600/10 border-red-500/30',
          icon: '🚨',
          badgeClass: 'bg-red-500/20 text-red-400 border border-red-500/30',
          title: 'Danger Zone'
        };
      case 'high':
        return {
          color: 'from-orange-500/20 to-orange-600/10 border-orange-500/30',
          icon: '⚠️',
          badgeClass: 'bg-orange-500/20 text-orange-400 border border-orange-500/30',
          title: 'High Risk Action'
        };
      default:
        return {
          color: 'from-yellow-500/20 to-yellow-600/10 border-yellow-500/30',
          icon: '🔐',
          badgeClass: 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
          title: 'Security Check'
        };
    }
  };

  const config = getWarningConfig(warningLevel);

  const handleVerify = async () => {
    if (!password.trim()) {
      setError("Please enter your password");
      return;
    }

    setIsVerifying(true);
    setError("");

    try {
      // Simulate password verification API call
      // In real implementation, this would call your auth API
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // For demo: accept any password with 'empawa' in it
      if (password.toLowerCase().includes('empawa') || password.length >= 6) {
        onSuccess();
        onClose();
        setPassword("");
        setAttempts(0);
      } else {
        throw new Error("Wrong password");
      }
    } catch (err) {
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      
      if (newAttempts >= maxAttempts) {
        setError(`Too many wrong tries. Account locked for 15 minutes.`);
        setTimeout(() => {
          onClose();
          setPassword("");
          setAttempts(0);
          setError("");
        }, 3000);
      } else {
        setError(`Wrong password. ${maxAttempts - newAttempts} tries left.`);
        setPassword("");
      }
    } finally {
      setIsVerifying(false);
    }
  };

  const handleClose = () => {
    onClose();
    setPassword("");
    setError("");
    setAttempts(0);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent 
        className={`max-w-md bg-gradient-to-br ${config.color} border-2`}
        data-testid={testId}
      >
        <DialogHeader className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gray-700/50 flex items-center justify-center text-white">
              <Shield className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <DialogTitle className="text-white text-lg font-semibold">
                {config.icon} {config.title}
              </DialogTitle>
              <Badge className={`text-xs px-2 py-1 ${config.badgeClass}`}>
                Re-authentication Required
              </Badge>
            </div>
          </div>
          
          <DialogDescription className="text-gray-300">
            To <strong className="text-white">{action}</strong>, confirm your password.
            <br />
            <span className="text-yellow-300">{description}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          
          {/* Security Warning */}
          <Alert className="bg-gray-800/50 border-gray-700/50">
            <AlertTriangle className="h-4 w-4 text-yellow-400" />
            <AlertDescription className="text-gray-300">
              We need to confirm it's really you before making sensitive changes to your account.
            </AlertDescription>
          </Alert>

          {/* Password Input */}
          <div className="space-y-2">
            <Label htmlFor="reauth-password" className="text-white">
              Enter Your Password
            </Label>
            <div className="relative">
              <Input
                id="reauth-password"
                type={showPassword ? "text" : "password"}
                placeholder="Your account password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleVerify()}
                className="bg-gray-800/50 border-gray-700/50 text-white pr-10"
                disabled={isVerifying || attempts >= maxAttempts}
                data-testid="input-reauth-password"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 p-0 text-gray-400 hover:text-white"
                onClick={() => setShowPassword(!showPassword)}
                data-testid="button-toggle-password"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
            
            {/* Ghana-specific password tips */}
            <p className="text-xs text-gray-400">
              💡 Use a strong password with your name + numbers (e.g., "Kwame2025!")
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <Alert className="bg-red-500/20 border-red-500/30">
              <XCircle className="h-4 w-4 text-red-400" />
              <AlertDescription className="text-red-300">
                {error}
              </AlertDescription>
            </Alert>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              onClick={handleClose}
              className="flex-1 bg-gray-700/50 border-gray-600/50 text-gray-300 hover:bg-gray-600/50"
              disabled={isVerifying}
              data-testid="button-cancel-reauth"
            >
              Cancel
            </Button>
            <Button
              onClick={handleVerify}
              disabled={!password.trim() || isVerifying || attempts >= maxAttempts}
              className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
              data-testid="button-confirm-reauth"
            >
              {isVerifying ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                  Checking...
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Confirm {action}
                </>
              )}
            </Button>
          </div>

          {/* Attempt Counter */}
          {attempts > 0 && attempts < maxAttempts && (
            <div className="text-center">
              <Badge className="bg-gray-700/50 text-gray-400 text-xs">
                {attempts}/{maxAttempts} attempts used
              </Badge>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}