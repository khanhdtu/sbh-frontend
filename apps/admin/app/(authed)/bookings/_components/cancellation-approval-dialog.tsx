"use client";

import { api } from "@admin/trpc/react";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Booking } from "@workspace/schemas/booking";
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
import { RadioGroup, RadioGroupItem } from "@workspace/ui/components/radio-group";
import { Textarea } from "@workspace/ui/components/textarea";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const createCancellationApprovalFormSchema = (hasDeposit: boolean) =>
  z
    .object({
      decision: z.enum(["APPROVE", "REJECT"], {
        required_error: "Please select a decision",
      }),
      refundDecision: z.enum(["REFUND", "KEEP"]).optional(),
      adminReason: z.string().optional(),
    })
    .refine(
      (data) => {
        // If decision is REJECT, adminReason is required
        if (data.decision === "REJECT" && !data.adminReason?.trim()) {
          return false;
        }
        return true;
      },
      {
        message: "Admin reason is required when rejecting the cancellation request",
        path: ["adminReason"],
      }
    )
    .refine(
      (data) => {
        // If decision is APPROVE and has deposit, refundDecision is required
        if (data.decision === "APPROVE" && hasDeposit && !data.refundDecision) {
          return false;
        }
        return true;
      },
      {
        message: "Please select a refund decision",
        path: ["refundDecision"],
      }
    );

type CancellationApprovalFormData = z.infer<
  ReturnType<typeof createCancellationApprovalFormSchema>
>;

interface Props {
  booking: Booking;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CancellationApprovalDialog({ booking, open, onOpenChange }: Props) {
  const utils = api.useUtils();

  // Check if booking has any transaction with DEPOSITED status
  const hasDeposit =
    booking.bookingTransactions?.some(
      (transaction) => transaction.transactionStatus === "DEPOSITED"
    ) ?? false;

  // Get deposit amount from DEPOSITED transaction
  const depositAmount =
    booking.bookingTransactions?.find(
      (transaction) => transaction.transactionStatus === "DEPOSITED"
    )?.paidAmount ?? 0;

  const form = useForm<CancellationApprovalFormData>({
    resolver: zodResolver(createCancellationApprovalFormSchema(hasDeposit)),
    defaultValues: {
      decision: undefined,
      refundDecision: undefined,
      adminReason: "",
    },
  });
  const { mutate: refund } = api.stripe.refund.useMutation({
    onSuccess: () => {
      toast.success("Refund created successfully");
      utils.booking.list.invalidate(undefined, { refetchType: "all" });
      utils.booking.getById.invalidate({ documentId: booking.documentId }, { refetchType: "all" });
      onOpenChange(false);
      form.reset();
    },
    onError: (error: any) => {
      console.error("Refund failed:", error);
      toast.error("Failed to refund");
    },
  });
  const { mutate: updateBookingStatus, isPending } = api.booking.updateStatus.useMutation({
    onSuccess: (_, variables) => {
      // Only process refunds if the booking status update was successful and refund decision is REFUND
      if (variables.refundDecision === "REFUND") {
        const transactionsToRefund = booking.bookingTransactions.filter(
          (transaction) =>
            transaction.transactionStatus === "DEPOSITED" ||
            transaction.transactionStatus === "DONE"
        );

        if (transactionsToRefund.length > 0) {
          // Refund all qualifying transactions
          transactionsToRefund.forEach((transaction) => {
            refund({
              invoiceId: transaction.invoiceId ?? "",
              amount: transaction.paidAmount ?? 0,
              bookingId: booking.id,
            });
          });
        }
      }

      toast.success("Booking cancellation request processed successfully");
      utils.booking.list.invalidate(undefined, { refetchType: "all" });
      utils.booking.getById.invalidate({ documentId: booking.documentId }, { refetchType: "all" });
      onOpenChange(false);
      form.reset();
    },
    onError: (error: any) => {
      console.error("Update booking status failed:", error);
      toast.error("Failed to process cancellation request");
    },
  });

  const onSubmit = (data: CancellationApprovalFormData) => {
    let newStatus = booking.bookingStatus;
    console.log("booking.bookingLatestStatus", booking.bookingLatestStatus);
    if (data.decision === "APPROVE") {
      // If approving cancellation, set status to CANCELLED
      newStatus = "CANCELLED";
    } else {
      newStatus = booking.bookingLatestStatus ?? booking.bookingStatus;
    }
    updateBookingStatus({
      documentId: booking.documentId,
      bookingStatus: newStatus,
      bookingLatestStatus: booking.bookingStatus,
      cancellationReason: data.adminReason,
      // Include refund decision if provided
      refundDecision: data.refundDecision,
    });
  };

  const watchedDecision = form.watch("decision");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[699px] w-full rounded-2xl">
        <DialogHeader className="space-y-2">
          <DialogTitle className="text-xl font-semibold">Booking Cancellation Approval</DialogTitle>
          <DialogDescription className="text-gray-600">
            Review the cancellation request and decide whether to approve or reject it.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          {/* Booking Information */}
          <div className="border border-red rounded-lg p-4 bg-white space-y-3">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className="text-gray-500 text-sm font-medium">Booking ID</Label>
                <p className="text-sm font-semibold text-gray-900">{booking.id}</p>
              </div>
              <div className="space-y-1">
                <Label className="text-gray-500 text-sm font-medium">Client</Label>
                <p className="text-sm font-semibold text-gray-900">
                  {booking.client?.name || "N/A"}
                </p>
              </div>
              <div className="space-y-1">
                <Label className="text-gray-500 text-sm font-medium">Vessel</Label>
                <p className="text-sm font-semibold text-gray-900">
                  {booking.vessel?.vesselName || "N/A"}
                </p>
              </div>
              <div className="space-y-1">
                <Label className="text-gray-500 text-sm font-medium">Date</Label>
                <p className="text-sm font-semibold text-gray-900">
                  {booking.charterDate ? new Date(booking.charterDate).toLocaleDateString() : "N/A"}
                </p>
              </div>
            </div>

            <div className="bg-red-50 border border-red rounded-lg p-3">
              <Label className="text-red text-sm font-semibold">Cancellation Reason</Label>
              <p className="text-sm text-red-700 mt-1">
                {booking.rejectionReason || "No reason provided"}
              </p>
            </div>
          </div>

          {/* Refund Decision - Only show when APPROVE is selected and has deposit */}
          {watchedDecision === "APPROVE" && hasDeposit && (
            <div className="space-y-4">
              <Label className="text-base font-semibold text-gray-900">Refund *</Label>
              <RadioGroup
                value={form.watch("refundDecision")}
                onValueChange={(value) =>
                  form.setValue("refundDecision", value as "REFUND" | "KEEP")
                }
                className="space-y-3"
              >
                <div className="flex items-center space-x-3">
                  <RadioGroupItem value="REFUND" id="refund" />
                  <Label htmlFor="refund" className="text-sm font-medium text-gray-900">
                    The deposit of $ {depositAmount.toLocaleString()} will be refunded
                  </Label>
                </div>
                <div className="flex items-center space-x-3">
                  <RadioGroupItem value="KEEP" id="keep" />
                  <Label htmlFor="keep" className="text-sm font-medium text-gray-900">
                    The deposit of $ {depositAmount.toLocaleString()} will NOT be refunded
                  </Label>
                </div>
              </RadioGroup>
              {form.formState.errors.refundDecision && (
                <p className="text-sm text-red">{form.formState.errors.refundDecision.message}</p>
              )}
            </div>
          )}

          {/* Deposit Amount Display - Only show when APPROVE is selected and has deposit */}
          {watchedDecision === "APPROVE" && hasDeposit && (
            <div className="bg-red rounded-lg p-4 flex justify-between items-center">
              <Label className="text-white text-sm font-semibold">Deposit Amount</Label>
              <p className="text-white text-sm font-semibold">
                AUD {depositAmount.toLocaleString()}
              </p>
            </div>
          )}

          {/* Decision Radio Group */}
          <div className="space-y-4">
            <Label className="text-base font-semibold text-gray-900">Decision *</Label>
            <RadioGroup
              value={form.watch("decision")}
              onValueChange={(value) => {
                form.setValue("decision", value as "APPROVE" | "REJECT");
                // Reset refund decision when changing main decision
                if (value === "REJECT") {
                  form.setValue("refundDecision", undefined);
                }
              }}
              className="space-y-3"
            >
              <div className="flex items-center space-x-3">
                <RadioGroupItem value="APPROVE" id="approve" />
                <Label htmlFor="approve" className="text-sm font-medium text-gray-900">
                  Approve the cancellation request
                </Label>
              </div>
              <div className="flex items-center space-x-3">
                <RadioGroupItem value="REJECT" id="reject" />
                <Label htmlFor="reject" className="text-sm font-medium text-gray-900">
                  Reject the cancellation request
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
              <Label htmlFor="adminReason" className="text-base font-medium text-gray-900">
                Admin Reason *
              </Label>
              <Textarea
                id="adminReason"
                placeholder="Please provide a reason for rejecting the cancellation request..."
                {...form.register("adminReason")}
                disabled={isPending}
                className="min-h-20 rounded-lg border-gray-300 focus:border-red focus:ring-red"
              />
              {form.formState.errors.adminReason && (
                <p className="text-sm text-red">{form.formState.errors.adminReason.message}</p>
              )}
            </div>
          )}

          <DialogFooter className="flex justify-end gap-4 pt-6">
            <Button
              type="button"
              variant="secondary"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending} variant="default">
              {isPending ? (
                <>
                  <Loader2 className="size-4 mr-2" />
                  Processing...
                </>
              ) : (
                "Confirm"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
