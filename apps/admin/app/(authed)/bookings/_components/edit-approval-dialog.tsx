"use client";

import { api } from "@admin/trpc/react";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Booking, BookingStatus } from "@workspace/schemas/booking";
import { Button, LoadingButton } from "@workspace/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog";
import { Label } from "@workspace/ui/components/label";
import { RadioGroup, RadioGroupItem } from "@workspace/ui/components/radio-group";
import { Textarea } from "@workspace/ui/components/textarea";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const editApprovalFormSchema = () =>
  z
    .object({
      decision: z.enum(["APPROVE", "REJECT"], {
        required_error: "Please select a decision",
      }),
      rejectReason: z.string().optional(),
    })
    .refine(
      (data) => {
        // If decision is REJECT, rejectReason is required
        if (data.decision === "REJECT" && !data.rejectReason?.trim()) {
          return false;
        }
        return true;
      },
      {
        message: "Admin reason is required when rejecting the edit request",
        path: ["rejectReason"],
      }
    );

type EditApprovalFormData = z.infer<ReturnType<typeof editApprovalFormSchema>>;

interface Props {
  booking: Booking;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isAdmin: boolean;
}

export function EditApprovalDialog({ booking, open, onOpenChange, isAdmin }: Props) {
  const utils = api.useUtils();
  const form = useForm<EditApprovalFormData>({
    resolver: zodResolver(editApprovalFormSchema()),
    defaultValues: {
      decision: undefined,
      rejectReason: "",
    },
  });

  const { mutate: updateBookingStatus, isPending } = api.booking.updateStatus.useMutation({
    onSuccess: () => {
      toast.success("Booking edit request processed successfully");
      utils.booking.list.invalidate(undefined, { refetchType: "all" });
      utils.booking.getById.invalidate({ documentId: booking.documentId }, { refetchType: "all" });
      onOpenChange(false);
      form.reset();
    },
    onError: (error: any) => {
      console.error("Update booking status failed:", error);
      toast.error("Failed to process edit request");
    },
  });

  const { mutate: rejectRequestEdit, isPending: isRejecting } =
    api.booking.rejectRequestEdit.useMutation({
      onSuccess: () => {
        utils.booking.list.invalidate(undefined, { refetchType: "all" });
        utils.booking.getById.invalidate(
          { documentId: booking.documentId },
          { refetchType: "all" }
        );
        toast.success("Booking edit request rejected successfully");
        onOpenChange(false);
        form.reset();
      },
      onError: (error: any) => {
        console.error("Reject request edit failed:", error);
        toast.error("Failed to reject edit request");
      },
    });

  const onSubmit = (data: EditApprovalFormData) => {
    let newStatus = booking.bookingStatus;
    if (data.decision === "APPROVE") {
      if (booking.totalFee > (booking.oldTotalFee || 0)) {
        if (booking.bookingLatestStatus === "PAID") {
          newStatus = "PENDING_ADDITIONAL_PAYMENT";
        } else {
          newStatus = booking.bookingLatestStatus as BookingStatus;
        }
      } else {
        newStatus = booking.bookingLatestStatus as BookingStatus;
      }
      updateBookingStatus({
        documentId: booking.documentId,
        bookingStatus: newStatus,
        bookingLatestStatus: booking.bookingStatus,
      });
    } else {
      newStatus = booking.bookingLatestStatus as BookingStatus;
      // TODO: call the api to reject the edit request
      rejectRequestEdit({
        documentId: booking.documentId,
        rejectionReason: data.rejectReason,
      });
    }
  };

  const watchedDecision = form.watch("decision");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[699px] w-full rounded-2xl">
        <DialogHeader className="space-y-2">
          <DialogTitle className="text-xl font-semibold">Booking Edit Approval</DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          {/* Booking Information */}
          <div className="border border-red rounded-lg p-4 bg-white space-y-3">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Label className="text-gray-500 text-sm font-medium w-32">Reference No:</Label>
                <p className="text-sm font-semibold text-gray-900">{booking.id}</p>
              </div>
              <div className="flex items-center gap-2">
                <Label className="text-gray-500 text-sm font-medium w-32">Client Name:</Label>
                <p className="text-sm font-semibold text-gray-900">
                  {booking.client?.name || "N/A"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Label className="text-gray-500 text-sm font-medium w-32">Vessel:</Label>
                <p className="text-sm font-semibold text-gray-900">
                  {booking.vessel?.vesselName || "N/A"}
                </p>
              </div>
              {isAdmin && (
                <div className="flex items-center gap-2">
                  <Label className="text-gray-500 text-sm font-medium w-32">Old Subtotal:</Label>
                  <p className="text-sm font-semibold text-gray-900">
                    {booking.oldTotalFee || "N/A"}
                  </p>
                </div>
              )}
            </div>
          </div>
          {isAdmin && (
            <div className="bg-red rounded-lg p-4 flex justify-between items-center">
              <Label className="text-white text-sm font-semibold">New Subtotal</Label>
              <p className="text-white text-sm font-semibold">AUD {booking.totalFee}</p>
            </div>
          )}

          {/* Decision Radio Group */}
          <div className="space-y-4">
            <RadioGroup
              value={form.watch("decision")}
              onValueChange={(value) => {
                form.setValue("decision", value as "APPROVE" | "REJECT");
                // Reset refund decision when changing main decision
                if (value === "REJECT") {
                  form.setValue("rejectReason", undefined);
                }
              }}
              className="space-y-3"
            >
              <div className="flex items-center space-x-3">
                <RadioGroupItem value="APPROVE" id="approve" />
                <Label htmlFor="approve" className="text-sm font-medium text-gray-900">
                  Approve the edit request
                </Label>
              </div>
              <div className="flex items-center space-x-3">
                <RadioGroupItem value="REJECT" id="reject" />
                <Label htmlFor="reject" className="text-sm font-medium text-gray-900">
                  Reject the edit request
                </Label>
              </div>
            </RadioGroup>
            {form.formState.errors.decision && (
              <p className="text-sm text-red">{form.formState.errors.decision.message}</p>
            )}
          </div>

          {/* Admin Reason - Only show when REJECT is selected */}
          {watchedDecision === "REJECT" && (
            <div className="space-y-2">
              <Label htmlFor="rejectReason" className="text-base font-medium text-gray-900">
                Rejection Reason *
              </Label>
              <Textarea
                id="rejectReason"
                placeholder="Please provide a reason for rejecting the edit request..."
                {...form.register("rejectReason")}
                disabled={isPending}
                className="min-h-20 rounded-lg border-gray-300 focus:border-red focus:ring-red"
              />
              {form.formState.errors.rejectReason && (
                <p className="text-sm text-red">{form.formState.errors.rejectReason.message}</p>
              )}
            </div>
          )}

          <DialogFooter className="flex justify-end gap-4 pt-6">
            <Button
              type="button"
              variant="secondary"
              onClick={() => onOpenChange(false)}
              disabled={isPending || isRejecting}
            >
              Cancel
            </Button>
            <LoadingButton type="submit" variant="default" isLoading={isPending || isRejecting}>
              Confirm
            </LoadingButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
