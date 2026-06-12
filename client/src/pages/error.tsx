import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";
import { Link } from "wouter";

export default function ErrorPage() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
      <Card className="w-full max-w-md">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center text-center space-y-4">
            <AlertCircle className="h-12 w-12 text-red-500" />
            
            <div className="space-y-2">
              <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                We couldn't load that page. Try again.
              </h1>
            </div>

            <Button asChild className="w-full" data-testid="back-to-prices-button">
              <Link href="/prices">
                Back to Prices
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}