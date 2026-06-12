import React from 'react';
import { ArrowLeft, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';

interface NavigationHeaderProps {
  title: string;
  showBack?: boolean;
  showHome?: boolean;
  backPath?: string;
  onBack?: () => void;
}

export function NavigationHeader({ 
  title, 
  showBack = true, 
  showHome = false, 
  backPath,
  onBack 
}: NavigationHeaderProps) {
  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (backPath) {
      window.location.href = backPath;
    } else {
      window.history.back();
    }
  };

  return (
    <div className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center justify-between px-4">
        <div className="flex items-center space-x-3">
          {showBack && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBack}
              className="p-2"
              data-testid="back-button"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="sr-only">Go back</span>
            </Button>
          )}
          <h1 className="text-lg font-semibold">{title}</h1>
        </div>
        
        {showHome && (
          <Link href="/">
            <Button variant="ghost" size="sm" className="p-2" data-testid="home-button">
              <Home className="h-4 w-4" />
              <span className="sr-only">Go home</span>
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
}