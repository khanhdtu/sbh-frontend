"use client";

import { Button } from "@workspace/ui/components/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog";
import { Textarea } from "@workspace/ui/components/textarea";
import { CheckCircle, X } from "lucide-react";
import { useState } from "react";

interface RatingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  rating: number;
  onSubmitFeedback?: (feedback: string) => void;
}

export function RatingModal({ open, onOpenChange, rating, onSubmitFeedback }: RatingModalProps) {
  const [feedback, setFeedback] = useState("");

  const handleSubmit = () => {
    if (rating === 5) {
      // For 5 stars, redirect to Google review
      window.open("https://www.google.com/search?q=your+company+name", "_blank");
    } else {
      // For below 5 stars, submit feedback
      onSubmitFeedback?.(feedback);
    }
    onOpenChange(false);
  };

  const isFiveStars = rating === 5;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[535px] p-0">
        <DialogHeader>
          <DialogTitle className="sr-only">
            {isFiveStars ? "Thank You for Your 5 Stars!" : "Thank You for Your Feedback!"}
          </DialogTitle>
        </DialogHeader>
        <div className="p-8 space-y-9">
          {/* Close Button */}
          <div className="flex justify-end">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="h-6 w-6 p-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Content */}
          <div className="space-y-8 text-center">
            {/* Icon */}
            <div className="flex justify-center">
              <div className="relative">
                <div className="w-24 h-24 rounded-full border-2 border-red-500 bg-white flex items-center justify-center">
                  <CheckCircle className="w-12 h-12 text-red-500" />
                </div>
              </div>
            </div>

            {/* Text Content */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-900">
                {isFiveStars ? "Thank You for Your 5 Stars!" : "Thank You for Your Feedback!"}
              </h2>
              <p className="text-sm text-gray-600">
                {isFiveStars
                  ? "We appreciate your feedback! If you have a moment, please leave us a review on Google to help others find us."
                  : "We're sorry your experience wasn't perfect. Please share your thoughts below so we can improve."}
              </p>
            </div>

            {/* Feedback Form (only for below 5 stars) */}
            {!isFiveStars && (
              <div className="space-y-4">
                <Textarea
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Please share your thoughts..."
                  className="min-h-[79px] resize-none"
                />
                <div className="flex justify-end text-xs text-gray-500">{feedback.length}/500</div>
              </div>
            )}

            {/* Submit Button */}
            <Button
              onClick={handleSubmit}
              className="w-full bg-red-600 hover:bg-red-700 text-white"
            >
              {isFiveStars ? "Leave Google Review" : "Submit Feedback"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
