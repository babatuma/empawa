import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Star, MessageCircle, ThumbsUp, ThumbsDown, User, Check, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

interface Review {
  id: number;
  buyerName: string;
  buyerId: number;
  buyerAvatar?: string;
  rating: number;
  reviewText: string;
  productName?: string;
  purchaseVerified: boolean;
  helpfulCount: number;
  createdAt: string;
  response?: {
    sellerName: string;
    responseText: string;
    createdAt: string;
  };
}

interface SellerReviewSystemProps {
  sellerId: number;
  sellerName: string;
  canReview?: boolean; // User has purchased from this seller
}

export function SellerReviewSystem({ sellerId, sellerName, canReview = false }: SellerReviewSystemProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [newRating, setNewRating] = useState(5);
  const [newReviewText, setNewReviewText] = useState('');
  const [newProductName, setNewProductName] = useState('');

  // Get seller reviews
  const { data: reviews = [], isLoading } = useQuery({
    queryKey: [`/api/sellers/${sellerId}/reviews`],
    queryFn: () => apiRequest(`/api/sellers/${sellerId}/reviews`, 'GET'),
  });

  // Submit review mutation
  const submitReviewMutation = useMutation({
    mutationFn: (reviewData: any) => apiRequest(`/api/sellers/${sellerId}/reviews`, 'POST', reviewData),
    onSuccess: () => {
      toast({
        title: "Review submitted!",
        description: "Thank you for helping the Empawa community",
      });
      setShowReviewForm(false);
      setNewReviewText('');
      setNewProductName('');
      setNewRating(5);
      queryClient.invalidateQueries({ queryKey: [`/api/sellers/${sellerId}/reviews`] });
    },
    onError: () => {
      toast({
        title: "Error submitting review",
        description: "Please try again later",
        variant: "destructive",
      });
    }
  });

  // Mark review as helpful mutation
  const markHelpfulMutation = useMutation({
    mutationFn: (reviewId: number) => apiRequest(`/api/reviews/${reviewId}/helpful`, 'POST'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/sellers/${sellerId}/reviews`] });
    }
  });

  const handleSubmitReview = () => {
    if (!newReviewText.trim()) {
      toast({
        title: "Review required",
        description: "Please write a review before submitting",
        variant: "destructive",
      });
      return;
    }

    submitReviewMutation.mutate({
      rating: newRating,
      reviewText: newReviewText.trim(),
      productName: newProductName.trim() || undefined,
    });
  };

  const renderStars = (rating: number, interactive = false, onChange?: (rating: number) => void) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-5 h-5 ${
              star <= rating
                ? 'text-yellow-400 fill-yellow-400'
                : 'text-gray-300 dark:text-gray-600'
            } ${interactive ? 'cursor-pointer hover:text-yellow-400' : ''}`}
            onClick={interactive && onChange ? () => onChange(star) : undefined}
            data-testid={`star-${star}`}
          />
        ))}
      </div>
    );
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-1/4"></div>
            <div className="space-y-2">
              <div className="h-4 bg-gray-200 rounded"></div>
              <div className="h-4 bg-gray-200 rounded w-5/6"></div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const averageRating = reviews.length > 0 
    ? reviews.reduce((sum: number, review: Review) => sum + review.rating, 0) / reviews.length 
    : 0;

  return (
    <Card data-testid="seller-review-system">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <MessageCircle className="w-5 h-5" />
            Reviews & Recommendations
          </span>
          <div className="flex items-center gap-2">
            {renderStars(averageRating)}
            <span className="text-sm text-gray-600 dark:text-gray-400">
              ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})
            </span>
          </div>
        </CardTitle>
        {canReview && (
          <CardDescription>
            <Button 
              onClick={() => setShowReviewForm(!showReviewForm)} 
              variant="outline" 
              className="mt-2"
              data-testid="write-review-button"
            >
              ✍️ Write a Review
            </Button>
          </CardDescription>
        )}
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Review Form */}
        {showReviewForm && (
          <Card className="border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950">
            <CardContent className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Your Rating</label>
                {renderStars(newRating, true, setNewRating)}
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Product (Optional)</label>
                <Input
                  value={newProductName}
                  onChange={(e) => setNewProductName(e.target.value)}
                  placeholder="What did you buy from this seller?"
                  data-testid="product-input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Your Review</label>
                <Textarea
                  value={newReviewText}
                  onChange={(e) => setNewReviewText(e.target.value)}
                  placeholder="How was your experience with this seller?"
                  className="min-h-[100px]"
                  data-testid="review-textarea"
                />
              </div>

              <div className="flex gap-2">
                <Button 
                  onClick={handleSubmitReview}
                  disabled={submitReviewMutation.isPending}
                  data-testid="submit-review-button"
                >
                  {submitReviewMutation.isPending ? 'Submitting...' : 'Submit Review'}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setShowReviewForm(false)}
                  data-testid="cancel-review-button"
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Reviews List */}
        {reviews.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <MessageCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No reviews yet. Be the first to review {sellerName}!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((review: Review) => (
              <Card key={review.id} className="border-l-4 border-l-blue-500" data-testid={`review-${review.id}`}>
                <CardContent className="p-4">
                  {/* Review Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={review.buyerAvatar} />
                        <AvatarFallback>
                          <User className="w-5 h-5" />
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{review.buyerName}</span>
                          {review.purchaseVerified && (
                            <Badge variant="secondary" className="text-xs">
                              <Check className="w-3 h-3 mr-1" />
                              Verified Purchase
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          {renderStars(review.rating)}
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {new Date(review.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Product Name */}
                  {review.productName && (
                    <div className="mb-2">
                      <Badge variant="outline" className="text-xs">
                        {review.productName}
                      </Badge>
                    </div>
                  )}

                  {/* Review Text */}
                  <p className="text-gray-700 dark:text-gray-300 mb-3">
                    {review.reviewText}
                  </p>

                  {/* Seller Response */}
                  {review.response && (
                    <div className="bg-blue-50 dark:bg-blue-950 rounded-lg p-3 mb-3">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="secondary" className="text-xs">
                          Response from {review.response.sellerName}
                        </Badge>
                        <span className="text-xs text-gray-500">
                          {new Date(review.response.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700 dark:text-gray-300">
                        {review.response.responseText}
                      </p>
                    </div>
                  )}

                  {/* Helpful Actions */}
                  <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => markHelpfulMutation.mutate(review.id)}
                      disabled={markHelpfulMutation.isPending}
                      className="p-0 h-auto font-normal"
                      data-testid={`helpful-button-${review.id}`}
                    >
                      <ThumbsUp className="w-4 h-4 mr-1" />
                      Helpful ({review.helpfulCount})
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}