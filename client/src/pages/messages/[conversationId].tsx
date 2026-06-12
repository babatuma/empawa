import { useState } from 'react';
import { useParams } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MessageSquare, CheckCircle, ArrowLeft, Star } from 'lucide-react';
import { RatingDialog } from '@/components/rating-dialog';

export default function ConversationPage() {
  console.log('🔧 ConversationPage rendered!', window.location.pathname);
  const params = useParams();
  console.log('🔧 Route params:', params);
  const conversationId = params.conversationId;

  // Extract buyer request context from URL
  const urlParams = new URLSearchParams(window.location.search);
  const originalMessage = urlParams.get('message');
  const productName = urlParams.get('product');
  const productPrice = urlParams.get('price');
  const sellerId = urlParams.get('sellerId');
  const sellerName = urlParams.get('sellerName');
  
  // Rating dialog state
  const [showRatingDialog, setShowRatingDialog] = useState(false);
  
  console.log('🔧 Conversation page context:', { originalMessage, productName, productPrice, conversationId, sellerId, sellerName });

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-2xl mx-auto">
        <Button 
          variant="ghost" 
          className="mb-4"
          onClick={() => window.history.back()}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <Card>
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
            </div>
            <CardTitle className="text-xl">Message Sent Successfully!</CardTitle>
          </CardHeader>
          
          <CardContent className="space-y-4">
            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
              <h3 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
                🎯 Direct Conversation Created
              </h3>
              <p className="text-sm text-blue-800 dark:text-blue-200">
                Conversation ID: <code className="bg-blue-100 dark:bg-blue-800 px-2 py-1 rounded">{conversationId}</code>
              </p>
              {originalMessage && (
                <div className="mt-3 p-3 bg-blue-100 dark:bg-blue-800 rounded border-l-4 border-blue-500">
                  <p className="text-sm font-medium text-blue-900 dark:text-blue-100">Your message sent:</p>
                  <p className="text-sm text-blue-800 dark:text-blue-200 mt-1">"{originalMessage}"</p>
                  {productName && productPrice && (
                    <p className="text-xs text-blue-700 dark:text-blue-300 mt-2">
                      Product: {productName} - GH₵{productPrice}
                    </p>
                  )}
                </div>
              )}
              <p className="text-sm text-blue-800 dark:text-blue-200 mt-2">
                Your message was sent directly to the seller because they are comfortable with app messaging.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium">What happens next:</h4>
              <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                <li>• The seller will receive your message in their app</li>
                <li>• They can respond directly to you</li>
                <li>• You'll get a notification when they reply</li>
                <li>• If needed, Jennifer can step in to help</li>
              </ul>
            </div>

            {/* Rating prompt after successful conversation */}
            {sellerId && sellerName && (
              <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border-l-4 border-yellow-400">
                <h4 className="font-medium text-yellow-900 dark:text-yellow-100 mb-2">
                  ⭐ How was your experience?
                </h4>
                <p className="text-sm text-yellow-800 dark:text-yellow-200 mb-3">
                  Help other buyers by rating your experience with {sellerName}
                </p>
                <Button 
                  onClick={() => setShowRatingDialog(true)}
                  size="sm"
                  data-testid="button-rate-seller"
                  className="bg-yellow-600 hover:bg-yellow-700 text-white"
                >
                  <Star className="w-4 h-4 mr-2" />
                  Rate Seller
                </Button>
              </div>
            )}

            <div className="pt-4 border-t">
              <div className="flex space-x-2">
                <Button 
                  variant="outline" 
                  onClick={() => window.location.href = '/'}
                  className="flex-1"
                  data-testid="button-continue-shopping"
                >
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Continue Shopping
                </Button>
                
                <Button 
                  onClick={() => window.location.href = '/test-tiers'}
                  className="flex-1"
                  data-testid="button-test-tiers"
                >
                  Test More Tiers
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Rating Dialog */}
        {sellerId && sellerName && (
          <RatingDialog
            open={showRatingDialog}
            onOpenChange={setShowRatingDialog}
            ratedUserId={parseInt(sellerId)}
            ratedUserName={sellerName}
            ratingType="buyer_to_seller"
            orderId={parseInt(conversationId || '0')}
          />
        )}
      </div>
    </div>
  );
}