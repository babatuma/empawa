import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { StarRating } from "@/components/ui/star-rating";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface RatingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ratedUserId: number;
  ratedUserName: string;
  ratingType: "seller_to_buyer" | "buyer_to_seller";
  orderId?: number;
}

export function RatingDialog({
  open,
  onOpenChange,
  ratedUserId,
  ratedUserName,
  ratingType,
  orderId
}: RatingDialogProps) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const submitRatingMutation = useMutation({
    mutationFn: (data: any) => apiRequest('/api/ratings', {
      method: 'POST',
      body: JSON.stringify(data),
      headers: { 'Content-Type': 'application/json' }
    }),
    onSuccess: () => {
      toast({
        title: "Rating submitted!",
        description: `Thank you for rating ${ratedUserName}`
      });
      
      // Invalidate user ratings cache
      queryClient.invalidateQueries({ queryKey: ['/api/ratings/user', ratedUserId] });
      
      // Reset form and close dialog
      setRating(5);
      setComment("");
      onOpenChange(false);
    },
    onError: () => {
      toast({
        title: "Failed to submit rating",
        description: "Please try again",
        variant: "destructive"
      });
    }
  });
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    submitRatingMutation.mutate({
      ratedUserId,
      ratingType,
      orderId,
      stars: rating,
      comment: comment.trim() || null,
      wouldRecommend: rating >= 4
    });
  };
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle data-testid="rating-dialog-title">
            Rate {ratedUserName}
          </DialogTitle>
          <DialogDescription>
            Your feedback helps build trust in our community
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">How was your experience?</label>
            <div className="flex justify-center">
              <StarRating
                rating={rating}
                onRatingChange={setRating}
                size="lg"
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <label htmlFor="comment" className="text-sm font-medium">
              Leave a comment (optional)
            </label>
            <Textarea
              id="comment"
              data-testid="input-rating-comment"
              placeholder={`Tell others about your experience with ${ratedUserName}...`}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
            />
          </div>
          
          <DialogFooter>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              data-testid="button-cancel-rating"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={submitRatingMutation.isPending}
              data-testid="button-submit-rating"
            >
              {submitRatingMutation.isPending ? "Submitting..." : "Submit Rating"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}