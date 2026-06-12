import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

// Dashboard Loading Skeleton - Matches exact layout structure
export function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 pb-24">
      <div className="max-w-md mx-auto space-y-6">
        
        {/* Header Skeleton */}
        <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white border-0 rounded-none md:rounded-b-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <Skeleton className="w-12 h-12 rounded-full bg-white/20" />
                <div>
                  <Skeleton className="h-6 w-24 bg-white/30 mb-2" />
                  <div className="flex items-center space-x-2">
                    <Skeleton className="w-2 h-2 rounded-full bg-white/20" />
                    <Skeleton className="h-4 w-28 bg-white/20" />
                  </div>
                </div>
              </div>
              <Skeleton className="w-8 h-8 bg-white/20" />
            </div>
            
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div className="text-center">
                <Skeleton className="h-8 w-20 bg-white/30 mx-auto mb-1" />
                <Skeleton className="h-4 w-24 bg-white/20 mx-auto" />
              </div>
              <div className="text-center">
                <Skeleton className="h-8 w-12 bg-white/30 mx-auto mb-1" />
                <Skeleton className="h-4 w-24 bg-white/20 mx-auto" />
              </div>
            </div>
            
            {/* Ambassador Impact Skeleton */}
            <div className="bg-white/10 rounded-lg p-3 mt-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Skeleton className="w-8 h-8 rounded-full bg-white/20" />
                  <div>
                    <Skeleton className="h-4 w-32 bg-white/20 mb-1" />
                    <Skeleton className="h-3 w-28 bg-white/15" />
                  </div>
                </div>
                <div className="text-right">
                  <Skeleton className="h-5 w-16 bg-white/25 mb-1" />
                  <Skeleton className="h-3 w-20 bg-white/15" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="px-4 space-y-6">
          {/* Action Buttons Skeleton */}
          <div className="space-y-6">
            <Card className="p-1 bg-gradient-to-r from-blue-500 to-blue-600 shadow-2xl rounded-3xl">
              <Skeleton className="w-full h-20 bg-white rounded-3xl" />
            </Card>
            <Card className="p-1 bg-gradient-to-r from-purple-500 to-purple-600 shadow-2xl rounded-3xl">
              <Skeleton className="w-full h-20 bg-white rounded-3xl" />
            </Card>
          </div>
          
          {/* Stats Cards Skeleton */}
          <Card>
            <CardHeader>
              <Skeleton className="h-5 w-32" />
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4 text-center">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="text-center">
                    <Skeleton className="w-12 h-12 rounded-full mx-auto mb-2" />
                    <Skeleton className="h-8 w-16 mx-auto mb-1" />
                    <Skeleton className="h-4 w-20 mx-auto" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          
          {/* Recent Customers Skeleton */}
          <Card>
            <CardHeader>
              <Skeleton className="h-5 w-40" />
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Skeleton className="w-6 h-6 rounded-full" />
                      <div>
                        <Skeleton className="h-4 w-24 mb-1" />
                        <Skeleton className="h-3 w-16" />
                      </div>
                    </div>
                    <div className="text-right">
                      <Skeleton className="h-4 w-16 mb-1" />
                      <Skeleton className="h-3 w-12" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

// Record Sale Loading Skeleton
export function RecordSaleSkeleton() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="max-w-md mx-auto space-y-6">
        
        {/* Header Skeleton */}
        <Card>
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <Skeleton className="w-6 h-6" />
              <div className="text-center flex-1">
                <Skeleton className="h-6 w-32 mx-auto mb-2" />
                <Skeleton className="h-4 w-24 mx-auto" />
              </div>
              <div className="w-6" />
            </div>
            <div className="flex items-center justify-between mt-4">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-2 w-20" />
            </div>
          </CardHeader>
        </Card>

        {/* Form Content Skeleton */}
        <Card>
          <CardContent className="p-6 space-y-6">
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Skeleton className="w-5 h-5" />
                <Skeleton className="h-5 w-32" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Skeleton className="h-20 w-full rounded-lg" />
                <Skeleton className="h-20 w-full rounded-lg" />
              </div>
            </div>
            
            <div className="space-y-4">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-10 w-full" />
            </div>
            
            <div className="space-y-4">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-10 w-full" />
            </div>
            
            <div className="flex justify-between">
              <Skeleton className="h-10 w-20" />
              <Skeleton className="h-10 w-24" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Receivables Loading Skeleton
export function ReceivablesSkeleton() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 pb-24">
      <div className="max-w-md mx-auto space-y-6">
        
        {/* Header Skeleton */}
        <Card className="bg-gradient-to-r from-orange-500 to-red-600 text-white border-0 rounded-none md:rounded-b-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <Skeleton className="w-12 h-12 rounded-full bg-white/20" />
                <div>
                  <Skeleton className="h-6 w-32 bg-white/30 mb-2" />
                  <Skeleton className="h-4 w-40 bg-white/20" />
                </div>
              </div>
              <Skeleton className="w-6 h-6 bg-white/30" />
            </div>
            
            <div className="grid grid-cols-3 gap-4 text-center">
              {[...Array(3)].map((_, i) => (
                <div key={i}>
                  <Skeleton className="h-8 w-16 bg-white/30 mx-auto mb-1" />
                  <Skeleton className="h-4 w-20 bg-white/20 mx-auto" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="px-4 space-y-6">
          {/* Search Skeleton */}
          <div className="relative">
            <Skeleton className="h-10 w-full" />
          </div>
          
          {/* Action Buttons Skeleton */}
          <div className="grid grid-cols-2 gap-3">
            <Skeleton className="h-12 w-full rounded-lg" />
            <Skeleton className="h-12 w-full rounded-lg" />
          </div>
          
          {/* Receivables List Skeleton */}
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <Skeleton className="w-4 h-4" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                    <div className="flex items-center space-x-2">
                      <Skeleton className="h-5 w-12 rounded-full" />
                      <Skeleton className="h-8 w-16" />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Skeleton className="h-3 w-32" />
                    <Skeleton className="h-3 w-28" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                  
                  <div className="flex gap-2 mt-3">
                    <Skeleton className="h-8 w-16" />
                    <Skeleton className="h-8 w-20" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Generic Loading Button for Mutations
export function LoadingButton({ children, isLoading, ...props }: { 
  children: React.ReactNode; 
  isLoading: boolean; 
  [key: string]: any; 
}) {
  return (
    <button 
      {...props} 
      disabled={isLoading || props.disabled}
      className={`${props.className} ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
    >
      {isLoading ? (
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
          <span>Loading...</span>
        </div>
      ) : (
        children
      )}
    </button>
  );
}