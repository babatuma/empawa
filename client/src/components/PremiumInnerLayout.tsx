import { ArrowLeft, Menu, X, Sun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useTheme } from 'next-themes';
import { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';

interface PremiumInnerLayoutProps {
  /** Page title displayed in header */
  title: string;
  /** Optional subtitle/description */
  subtitle?: string;
  /** Back navigation URL */
  backUrl?: string;
  /** Back button label */
  backLabel?: string;
  /** Show theme toggle */
  showThemeToggle?: boolean;
  /** Additional header actions */
  headerActions?: React.ReactNode;
  /** Footer content */
  footer?: React.ReactNode;
  /** Page content */
  children: React.ReactNode;
  /** Custom CSS class */
  className?: string;
  /** SEO meta tags */
  seo?: {
    description?: string;
    keywords?: string;
    ogTitle?: string;
    ogDescription?: string;
  };
  /** Loading state */
  isLoading?: boolean;
}

export default function PremiumInnerLayout({
  title,
  subtitle,
  backUrl = '/',
  backLabel = 'Back',
  showThemeToggle = true,
  headerActions,
  footer,
  children,
  className = '',
  seo,
  isLoading = false
}: PremiumInnerLayoutProps) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [location] = useLocation();

  // Avoid hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  // Set document title and meta tags
  useEffect(() => {
    document.title = title ? `${title} | Empawa` : 'Empawa';
    
    if (seo?.description) {
      const metaDescription = document.querySelector('meta[name="description"]');
      if (metaDescription) {
        metaDescription.setAttribute('content', seo.description);
      } else {
        const meta = document.createElement('meta');
        meta.name = 'description';
        meta.content = seo.description;
        document.head.appendChild(meta);
      }
    }

    if (seo?.keywords) {
      const metaKeywords = document.querySelector('meta[name="keywords"]');
      if (metaKeywords) {
        metaKeywords.setAttribute('content', seo.keywords);
      } else {
        const meta = document.createElement('meta');
        meta.name = 'keywords';
        meta.content = seo.keywords;
        document.head.appendChild(meta);
      }
    }

    // Open Graph tags
    if (seo?.ogTitle) {
      let ogTitle = document.querySelector('meta[property="og:title"]') as HTMLMetaElement;
      if (ogTitle) {
        ogTitle.content = seo.ogTitle;
      } else {
        ogTitle = document.createElement('meta');
        ogTitle.setAttribute('property', 'og:title');
        ogTitle.content = seo.ogTitle;
        document.head.appendChild(ogTitle);
      }
    }

    if (seo?.ogDescription) {
      let ogDescription = document.querySelector('meta[property="og:description"]') as HTMLMetaElement;
      if (ogDescription) {
        ogDescription.content = seo.ogDescription;
      } else {
        ogDescription = document.createElement('meta');
        ogDescription.setAttribute('property', 'og:description');
        ogDescription.content = seo.ogDescription;
        document.head.appendChild(ogDescription);
      }
    }
  }, [title, seo]);

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gray-50 dark:bg-gray-900 pb-24 ${className}`}>
      {/* Premium Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
        <div className="px-4 py-4">
          {/* Navigation Bar */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              {backUrl && (
                <Link href={backUrl}>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="flex items-center gap-2 hover:bg-gray-100 dark:hover:bg-gray-700" 
                    data-testid="back-button"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    {backLabel}
                  </Button>
                </Link>
              )}
            </div>

            <div className="flex items-center gap-2">
              {headerActions}
              {showThemeToggle && mounted && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={toggleTheme}
                  className="w-9 h-9 p-0"
                  data-testid="theme-toggle"
                >
                  {theme === 'dark' ? (
                    <Sun className="h-4 w-4" />
                  ) : (
                    <Moon className="h-4 w-4" />
                  )}
                </Button>
              )}
            </div>
          </div>

          {/* Page Title */}
          <div>
            <h1 
              className="text-display font-bold text-gray-900 dark:text-white" 
              data-testid="page-title"
            >
              {title}
            </h1>
            {subtitle && (
              <p className="text-caption text-gray-600 dark:text-gray-400 mt-1" data-testid="page-subtitle">
                {subtitle}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="px-4 py-6">
        {children}
      </main>

      {/* Footer */}
      {footer && (
        <div className="px-4 py-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
          {footer}
        </div>
      )}
    </div>
  );
}

// Loading Skeleton Component for consistent loading states
export function PremiumInnerLayoutSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-24">
      {/* Header Skeleton */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-4">
        <div className="flex items-center justify-between mb-4">
          <div className="h-9 w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
          <div className="h-9 w-9 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
        </div>
        <div className="h-8 w-64 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mb-2"></div>
        <div className="h-4 w-96 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
      </div>

      {/* Content Skeleton */}
      <div className="px-4 py-6">
        <div className="space-y-6">
          <Card className="p-6">
            <div className="h-6 w-48 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mb-4"></div>
            <div className="space-y-3">
              <div className="h-4 w-full bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
              <div className="h-4 w-3/4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
              <div className="h-4 w-1/2 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

// Error Boundary Component for premium pages
interface PremiumInnerErrorBoundaryProps {
  error?: Error;
  resetError?: () => void;
  title?: string;
}

export function PremiumInnerErrorBoundary({ 
  error, 
  resetError, 
  title = "Something went wrong" 
}: PremiumInnerErrorBoundaryProps) {
  return (
    <PremiumInnerLayout
      title={title}
      subtitle="We encountered an unexpected error"
      backUrl="/"
      backLabel="Go Home"
      seo={{
        description: "An error occurred while loading the page",
        ogTitle: title
      }}
    >
      <Card className="max-w-md mx-auto text-center">
        <div className="p-8">
          <div className="w-16 h-16 mx-auto mb-4 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center">
            <X className="w-8 h-8 text-red-600 dark:text-red-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            Oops! Something went wrong
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            {error?.message || "We're having trouble loading this page. Please try again."}
          </p>
          {resetError && (
            <Button onClick={resetError} data-testid="retry-button">
              Try Again
            </Button>
          )}
        </div>
      </Card>
    </PremiumInnerLayout>
  );
}