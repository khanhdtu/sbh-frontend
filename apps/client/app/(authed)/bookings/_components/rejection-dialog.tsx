"use client";

import { api } from "@client/trpc/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Booking } from "@workspace/schemas/booking";
import { Button } from "@workspace/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog";
import { Label } from "@workspace/ui/components/label";
import { Textarea } from "@workspace/ui/components/textarea";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const rejectionFormSchema = z.object({
  rejectionReason: z
    .string()
    .min(1, "Rejection reason is required")
    .max(255, "Rejection reason must be less than 255 characters"),
});

type RejectionFormData = z.infer<typeof rejectionFormSchema>;

interface Props {
  bookingId: string;
  booking: Booking;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RejectionDialog({ bookingId, booking, open, onOpenChange }: Props) {
  const utils = api.useUtils();

  const form = useForm<RejectionFormData>({
    resolver: zodResolver(rejectionFormSchema),
    defaultValues: {
      rejectionReason: "",
    },
  });

  const { mutate: updateBookingStatus, isPending } = api.booking.updateStatus.useMutation({
    onSuccess: () => {
      toast.success("Booking status updated to CANCELLATION REQUESTED");
      utils.booking.list.invalidate(undefined, { refetchType: "all" });
      utils.booking.getById.invalidate({ documentId: bookingId }, { refetchType: "all" });
      onOpenChange(false);
      form.reset();
    },
    onError: (error: any) => {
      console.error("Update booking status failed:", error);
      toast.error("Failed to update booking status");
    },
  });

  const onSubmitRejection = (data: RejectionFormData) => {
    updateBookingStatus({
      documentId: bookingId,
      bookingLatestStatus: booking.bookingStatus,
      bookingStatus: "CANCELLATION_REQUESTED",
      rejectionReason: data.rejectionReason,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Request Cancel Booking</DialogTitle>
          <DialogDescription>
            Please provide a reason for requesting cancel this booking.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmitRejection)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="rejectionReason">
              Request Cancel Reason <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="rejectionReason"
              placeholder="Enter description"
              {...form.register("rejectionReason")}
              disabled={isPending}
              maxLength={255}
              className="min-h-20"
            />
            {form.formState.errors.rejectionReason && (
              <p className="text-sm text-red-500">
                {form.formState.errors.rejectionReason.message}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="size-4 mr-1" />
                  Processing...
                </>
              ) : (
                "Request Cancel Booking"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
