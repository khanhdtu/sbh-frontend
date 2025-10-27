"use client";

import { UpdateBookingTransaction } from "@admin/server/api/schemas/booking-transaction";
import { api } from "@admin/trpc/react";
import { zodResolver } from "@hookform/resolvers/zod";
import type { BookingStatus, BookingTransaction } from "@workspace/schemas/booking";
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
import React from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const markAsPaidFormSchema = () =>
  z.object({
    paymentType: z.enum(["DEPOSIT", "FULL_PAYMENT"], {
      required_error: "Please select a payment",
    }),
    toWhichAccount: z.enum(["PAYMENT_GATEWAY", "BOOKING_ACCOUNT"], {
      required_error: "Please select a to which account",
    }),
  });
// .refine(
//   (data) => {
//     // If toWhichAccount is BOOKING_ACCOUNT, paymentCategory is required
//     if (data.toWhichAccount === "BOOKING_ACCOUNT") {
//       return false;
//     }
//     return true;
//   },
//   {
//     message: "Payment category is required when to which account is BOOKING_ACCOUNT",
//     path: ["paymentCategory"],
//   }
// )
type MarkAsPaidFormData = z.infer<ReturnType<typeof markAsPaidFormSchema>>;

interface Props {
  bookingTransactions: BookingTransaction[];
  transactionId: string;
  booking: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// const [pendingTransaction, setPendingTransaction] = useState<{
//   remainingAmount: number;
//   completeBefore: Date | undefined;
// } | null>(null);

export function MarkAsPaidDialog({
  bookingTransactions,
  transactionId,
  booking,
  open,
  onOpenChange,
}: Props) {
  // Find the transaction from the array using the stable ID
  const transaction = bookingTransactions.find((t) => t.documentId === transactionId);
  const isAlreadyDeposited = bookingTransactions.find((t) => t.transactionStatus === "DEPOSITED")
    ? true
    : false;
  const securityBond = bookingTransactions.find((t) => t.category === "SECURITY_BOND");
  const utils = api.useUtils();
  const form = useForm<MarkAsPaidFormData>({
    resolver: zodResolver(markAsPaidFormSchema()),
    defaultValues: {
      paymentType: "FULL_PAYMENT",
      toWhichAccount: "BOOKING_ACCOUNT",
    },
  });

  if (!transaction) {
    return null;
  }

  const { mutate: createBookingTransaction } = api.bookingTransaction.create.useMutation({
    onSuccess: () => {
      toast.success("New payment transaction created successfully!");
    },
    onError: (error: any) => {
      console.error("Create new transaction failed:", error);
      toast.error("Failed to create new payment transaction");
    },
  });
  const { mutate: updateBookingStatus } = api.booking.updateStatus.useMutation({
    onSuccess: () => {
      toast.success("Booking status updated successfully");
      utils.booking.list.invalidate(undefined, { refetchType: "all" });
      if (booking?.documentId) {
        utils.booking.getById.invalidate(
          { documentId: booking.documentId },
          { refetchType: "all" }
        );
      }
    },
    onError: (error: any) => {
      console.error("Update booking status failed:", error);
      toast.error("Failed to update booking status");
    },
  });

  const { mutate: markAsPaid, isPending: isMarkAsPaidPending } =
    api.bookingTransaction.update.useMutation({
      onSuccess: (data) => {
        toast.success("Transaction marked as paid successfully!");

        // Remove the updated transaction from the list and add the updated data
        const newBookingTransaction = [
          ...bookingTransactions.filter(
            (transaction) => transaction.documentId !== data.documentId
          ),
          data,
        ];

        // Check if booking is already DEPOSITED and has remaining amounts
        // const isAlreadyDeposited = booking?.bookingStatus === "DEPOSITED";
        const hasRemainingAmounts = newBookingTransaction.some(
          (transaction) => transaction.transactionStatus === "PENDING_PAYMENT"
        );

        // Only call updateBookingStatus if:
        // 1. Booking is not already DEPOSITED, OR
        // 2. Booking is DEPOSITED but no remaining amounts exist
        if (data.transactionStatus === "DEPOSITED") {
          updateBookingStatus({
            documentId: booking?.documentId ? booking?.documentId : "",
            bookingLatestStatus: booking?.bookingStatus as BookingStatus,
            bookingStatus: "DEPOSITED",
          });
        }
        if (!hasRemainingAmounts && data.category !== "POST_CHARTER_PAYMENT") {
          updateBookingStatus({
            documentId: booking?.documentId ? booking?.documentId : "",
            bookingLatestStatus: booking?.bookingStatus as BookingStatus,
            bookingStatus: "PAID",
            // bookingStatus: data.remainingAmount && data.remainingAmount > 0 ? "DEPOSITED" : "PAID",
          });
        }
        if (
          data.category === "POST_CHARTER_PAYMENT" &&
          booking?.bookingStatus === "PENDING_ADDITIONAL_PAYMENT" &&
          !hasRemainingAmounts
        ) {
          updateBookingStatus({
            documentId: booking?.documentId ? booking?.documentId : "",
            bookingLatestStatus: booking?.bookingStatus as BookingStatus,
            bookingStatus: "DONE",
          });
        }
        // else if (!hasRemainingAmounts && data.category === "SECURITY_BOND") {
        //   updateBookingStatus({
        //     documentId: booking?.documentId ? booking?.documentId : "",
        //     bookingLatestStatus: booking?.bookingStatus as BookingStatus,
        //     bookingStatus: "PAID",
        //   });
        // }
        else if (
          data.category === "BOOKING_PAYMENT" &&
          isAlreadyDeposited &&
          securityBond?.transactionStatus === "PENDING_PAYMENT"
        ) {
          updateBookingStatus({
            documentId: booking?.documentId ? booking?.documentId : "",
            bookingLatestStatus: booking?.bookingStatus as BookingStatus,
            bookingStatus: "PENDING_PAYMENT",
          });
        }

        // Check if there's remaining amount and create new transaction
        if (data.remainingAmount && data.remainingAmount > 0 && booking?.documentId) {
          createBookingTransaction({
            booking: booking.documentId,
            category: "BOOKING_PAYMENT",
            paidAmount: 0,
            remainingAmount: data.remainingAmount,
            transactionStatus: "PENDING_PAYMENT",
            completeBefore: new Date(data.completeBefore || Date.now() + 2 * 24 * 60 * 60 * 1000),
          });
        }

        // Invalidate booking queries to refresh the data
        utils.booking.getById.invalidate(
          { documentId: booking?.documentId || "" },
          { refetchType: "all" }
        );
        utils.booking.list.invalidate(undefined, { refetchType: "all" });
        onOpenChange(false);
      },
      onError: (error: any) => {
        console.error("Mark as paid failed:", error);
        toast.error("Failed to mark transaction as paid");
        onOpenChange(false);
      },
    });

  const handleMarkAsPaid = (data: MarkAsPaidFormData) => {
    // Convert completeBefore to Date if it's a string
    const completeBeforeDate = transaction.completeBefore
      ? typeof transaction.completeBefore === "string"
        ? new Date(transaction.completeBefore)
        : transaction.completeBefore
      : undefined;

    // Update the current transaction
    const updateData: UpdateBookingTransaction = {
      documentId: transaction.documentId,
      category: transaction.category,
      transactionStatus: data.paymentType === "DEPOSIT" ? "DEPOSITED" : "DONE",
      paidAmount:
        data.paymentType === "DEPOSIT"
          ? (transaction?.remainingAmount || 0) / 2
          : transaction?.remainingAmount || 0,
      remainingAmount: data.paymentType === "DEPOSIT" ? (transaction?.remainingAmount || 0) / 2 : 0,
      completeBefore: completeBeforeDate,
    };

    // Only include optional fields if they have values
    if (transaction.toWhichAccount) {
      updateData.toWhichAccount = transaction.toWhichAccount;
    }
    // if (transaction.transactionProof) {
    //   updateData.transactionProof = transaction.transactionProof;
    // }

    // Send data as plain object with correct structure
    markAsPaid(updateData);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[699px] w-full rounded-2xl">
        <DialogHeader className="space-y-2">
          <DialogTitle className="text-xl font-semibold">Mark as Paid</DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(handleMarkAsPaid)} className="space-y-4">
          {/* Booking Information */}
          <div className="border border-red rounded-lg p-4 bg-white space-y-3">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Label className="text-gray-500 text-sm font-medium w-32">Reference No:</Label>
                <p className="text-sm font-semibold text-gray-900">{booking.refId}</p>
              </div>
              <div className="flex items-center gap-2">
                <Label className="text-gray-500 text-sm font-medium w-32">Client Name:</Label>
                <p className="text-sm font-semibold text-gray-900">
                  {booking.clients[0]?.name || "N/A"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Label className="text-gray-500 text-sm font-medium w-32">Vessel:</Label>
                <p className="text-sm font-semibold text-gray-900">
                  {booking.vessel?.vesselName || "N/A"}
                </p>
              </div>

              {/* Payment Category Radio Group */}
              <div className="space-y-4">
                <Label className="text-gray-900 text-sm font-medium w-32">Payment Type:</Label>
                <RadioGroup
                  value={form.watch("paymentType")}
                  onValueChange={(value) => {
                    form.setValue("paymentType", value as "DEPOSIT" | "FULL_PAYMENT");
                  }}
                  className="space-y-3"
                >
                  <div className="flex items-center space-x-3">
                    <RadioGroupItem
                      value="DEPOSIT"
                      id="DEPOSIT"
                      disabled={
                        isAlreadyDeposited ||
                        transaction.category === "SECURITY_BOND" ||
                        transaction.category === "BOOKING_ADDITIONAL_PAYMENT" ||
                        transaction.category === "POST_CHARTER_PAYMENT"
                      }
                    />
                    <Label htmlFor="DEPOSIT" className="text-sm font-medium text-gray-900">
                      Deposit
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3">
                    <RadioGroupItem value="FULL_PAYMENT" id="FULL_PAYMENT" />
                    <Label htmlFor="FULL_PAYMENT" className="text-sm font-medium text-gray-900">
                      Full Payment
                    </Label>
                  </div>
                </RadioGroup>
                {form.formState.errors.paymentType && (
                  <p className="text-sm text-red">{form.formState.errors.paymentType.message}</p>
                )}
              </div>

              {/* To Which Account Radio Group */}
              <div className="space-y-4">
                <Label className="text-gray-900 text-sm font-medium w-32">To Which Account:</Label>
                <RadioGroup
                  value={form.watch("toWhichAccount")}
                  onValueChange={(value) => {
                    form.setValue("toWhichAccount", value as "PAYMENT_GATEWAY" | "BOOKING_ACCOUNT");
                  }}
                  className="space-y-3"
                >
                  <div className="flex items-center space-x-3">
                    <RadioGroupItem value="BOOKING_ACCOUNT" id="bookingAccount" />
                    <Label htmlFor="bookingPayment" className="text-sm font-medium text-gray-900">
                      Booking Account
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3">
                    <RadioGroupItem value="PAYMENT_GATEWAY" id="paymentAccount" disabled />
                    <Label htmlFor="paymentAccount" className="text-sm font-medium text-gray-900">
                      Payment Account
                    </Label>
                  </div>
                </RadioGroup>
                {form.formState.errors.toWhichAccount && (
                  <p className="text-sm text-red">{form.formState.errors.toWhichAccount.message}</p>
                )}
              </div>
            </div>
          </div>
          {/* Deposit Amount Display - Only show when APPROVE is selected and has deposit */}
          <div className="bg-red rounded-lg p-4 flex justify-between items-center">
            <Label className="text-white text-sm font-semibold">Amount</Label>
            <p className="text-white text-sm font-semibold">
              AUD{" "}
              {form.watch("paymentType") === "DEPOSIT"
                ? (transaction?.remainingAmount || 0) / 2
                : transaction?.remainingAmount || 0}
            </p>
          </div>

          <DialogFooter className="flex justify-end gap-4 pt-6">
            <Button
              type="button"
              variant="secondary"
              onClick={() => onOpenChange(false)}
              disabled={isMarkAsPaidPending}
            >
              Cancel
            </Button>
            <LoadingButton type="submit" variant="default" isLoading={isMarkAsPaidPending}>
              Confirm
            </LoadingButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
