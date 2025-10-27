"use client";

import { Button } from "@workspace/ui/components/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog";
import { CheckCircle, X } from "lucide-react";

interface FiveStarModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function FiveStarModal({ open, onOpenChange }: FiveStarModalProps) {
  const handleLeaveReview = () => {
    // Open Google review link
    window.open("https://maps.app.goo.gl/54mEXvH6Zy4t2CWQA", "_blank");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[535px] p-0">
        <DialogHeader>
          <DialogTitle className="sr-only">Thank You for Your 5 Stars!</DialogTitle>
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
              <h2 className="text-xl font-semibold text-gray-900">Thank You for Your 5 Stars!</h2>
              <p className="text-sm text-gray-600">
                We appreciate your feedback! If you have a moment, please leave us a review on
                Google to help others find us.
              </p>
            </div>

            {/* Leave Review Button */}
            <Button
              onClick={handleLeaveReview}
              className="w-full bg-red-600 hover:bg-red-700 text-white"
            >
              Leave Google Review
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
