import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  AlertTriangle, 
  RefreshCw, 
  Wifi, 
  WifiOff, 
  Phone, 
  Mail,
  ArrowLeft,
  Home,
  CheckCircle
} from "lucide-react";

interface ErrorRecoveryProps {
  error: Error;
  errorInfo?: React.ErrorInfo;
  onRetry: () => void;
  onGoHome: () => void;
  context?: 'network' | 'api' | 'general' | 'payment';
}

export default function ErrorRecovery({ error, errorInfo, onRetry, onGoHome, context = 'general' }: ErrorRecoveryProps) {
  const isNetworkError = error.message.includes('fetch') || error.message.includes('network') || context === 'network';
  const isAPIError = error.message.includes('401') || error.message.includes('500') || context === 'api';
  const isPaymentError = context === 'payment';

  const getErrorDetails = () => {
    if (isPaymentError) {
      return {
        title: "Payment Issue",
        icon: <AlertTriangle className="w-8 h-8 text-orange-500" />,
        description: "There was a problem processing your payment.",
        color: "orange",
        suggestions: [
          "Check your mobile money balance",
          "Verify your phone number is correct",
          "Try again in a few minutes",
          "Contact support if problem persists"
        ]
      };
    }
    
    if (isNetworkError) {
      return {
        title: "Connection Problem",
        icon: <WifiOff className="w-8 h-8 text-red-500" />,
        description: "Unable to connect to our servers. Please check your internet connection.",
        color: "red",
        suggestions: [
          "Check your WiFi or mobile data",
          "Move to an area with better signal",
          "Try refreshing the page",
          "Some features work offline"
        ]
      };
    }
    
    if (isAPIError) {
      return {
        title: "Service Temporarily Unavailable",
        icon: <RefreshCw className="w-8 h-8 text-blue-500" />,
        description: "Our servers are experiencing high traffic. This usually resolves quickly.",
        color: "blue",
        suggestions: [
          "Wait a moment and try again",
          "Your data is safe and saved",
          "Critical features still work",
          "We're working to fix this"
        ]
      };
    }
    
    return {
      title: "Something Went Wrong",
      icon: <AlertTriangle className="w-8 h-8 text-gray-500" />,
      description: "Don't worry - your data is safe. Let's get you back on track.",
      color: "gray",
      suggestions: [
        "Try refreshing the page",
        "Go back to your dashboard",
        "Contact support if needed",
        "Your progress has been saved"
      ]
    };
  };

  const errorDetails = getErrorDetails();

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="text-center">
            {errorDetails.icon}
            <CardTitle className="mt-4 text-xl">{errorDetails.title}</CardTitle>
            <p className="text-muted-foreground mt-2">
              {errorDetails.description}
            </p>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Quick Solutions */}
          <div className="space-y-3">
            <h4 className="font-medium flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span>Quick Solutions</span>
            </h4>
            <div className="space-y-2">
              {errorDetails.suggestions.map((suggestion, index) => (
                <div key={index} className="flex items-start space-x-2 text-sm">
                  <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-2 flex-shrink-0" />
                  <span>{suggestion}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <Button
              onClick={onRetry}
              className="w-full bg-green-500 hover:bg-green-600 text-white h-12"
              size="lg"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Try Again
            </Button>
            
            <div className="grid grid-cols-2 gap-3">
              <Button
                onClick={onGoHome}
                variant="outline"
                className="h-11"
              >
                <Home className="w-4 h-4 mr-2" />
                Go Home
              </Button>
              <Button
                onClick={() => window.history.back()}
                variant="outline"
                className="h-11"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Go Back
              </Button>
            </div>
          </div>

          {/* Emergency Support - Only for critical errors */}
          {(isPaymentError || isAPIError) && (
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 rounded-lg p-4">
              <h4 className="font-medium text-yellow-800 dark:text-yellow-200 mb-2">
                Need Immediate Help?
              </h4>
              <div className="space-y-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => window.location.href = 'tel:+233302123456'}
                  className="w-full justify-start text-yellow-700 dark:text-yellow-300"
                >
                  <Phone className="w-4 h-4 mr-2" />
                  Call Support: 0302-123-456
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => window.location.href = 'mailto:help@empawa.com'}
                  className="w-full justify-start text-yellow-700 dark:text-yellow-300"
                >
                  <Mail className="w-4 h-4 mr-2" />
                  Email: help@empawa.com
                </Button>
              </div>
            </div>
          )}

          {/* Error Code for Support */}
          <div className="text-center">
            <Badge variant="outline" className="text-xs">
              Error Code: {error.name || 'GEN'}-{Date.now().toString().slice(-4)}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Error Boundary Component
interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
  errorInfo?: React.ErrorInfo;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode; context?: string },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode; context?: string }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
    this.setState({ error, errorInfo });
    
    // Log to error tracking service
    if (typeof window !== 'undefined') {
      try {
        // Store error for support
        localStorage.setItem('lastError', JSON.stringify({
          error: error.message,
          stack: error.stack,
          context: this.props.context,
          timestamp: new Date().toISOString(),
          userAgent: navigator.userAgent,
          url: window.location.href
        }));
      } catch (e) {
        console.error('Could not store error info:', e);
      }
    }
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: undefined, errorInfo: undefined });
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError && this.state.error) {
      return (
        <ErrorRecovery
          error={this.state.error}
          errorInfo={this.state.errorInfo}
          onRetry={this.handleRetry}
          onGoHome={this.handleGoHome}
          context={this.props.context as any}
        />
      );
    }

    return this.props.children;
  }
}

// Hook for handling async errors
export function useErrorHandler() {
  const handleError = (error: Error, context?: string) => {
    console.error(`Error in ${context}:`, error);
    
    // Store error info for recovery
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('lastAsyncError', JSON.stringify({
          error: error.message,
          context,
          timestamp: new Date().toISOString(),
          url: window.location.href
        }));
      } catch (e) {
        console.error('Could not store async error info:', e);
      }
    }
    
    // You can trigger additional error handling here
    // Like showing toast notifications or logging to external services
  };

  return { handleError };
}