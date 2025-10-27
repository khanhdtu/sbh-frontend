import { z } from "zod";

import { mediaSchema } from "./media";

export const bookingTransactionCategory = z.enum([
  "BOOKING_PAYMENT",
  "SECURITY_BOND",
  "CANCELLATION",
  "OTHER",
  "BOOKING_REFUND",
  "BOOKING_ADDITIONAL_PAYMENT",
  "POST_CHARTER_PAYMENT",
]);

export const bookingTransactionStatus = z.enum(["PENDING_PAYMENT", "DEPOSITED", "DONE", "REFUND"]);

export const bookingTransactionSchema = z.object({
  documentId: z.string(), // Optional for creation, required for updates
  category: bookingTransactionCategory,
  paidAmount: z.number().optional(),
  remainingAmount: z.number().optional(),
  completeBefore: z.date().optional(),
  transactionStatus: bookingTransactionStatus,
  toWhichAccount: z.string().optional(),
  transactionProof: mediaSchema.optional(),
  invoiceId: z.string().optional(),
});

export type BookingTransaction = z.infer<typeof bookingTransactionSchema>;
export type BookingTransactionStatus = z.infer<typeof bookingTransactionStatus>;

export const BookingTransactionStatusMap = {
  ["PENDING_PAYMENT"]: "Pending Payment",
  ["DEPOSITED"]: "Deposited",
  ["DONE"]: "Done",
  ["REFUND"]: "Refund",
};

export const computeBookingTransactionStatus = (
  transaction: BookingTransaction
): BookingTransactionStatus => {
  if (transaction.transactionStatus === "PENDING_PAYMENT") {
    return "PENDING_PAYMENT";
  } else if (transaction.transactionStatus === "DEPOSITED") {
    return "DEPOSITED";
  } else if (transaction.transactionStatus === "DONE") {
    return "DONE";
  } else return "REFUND";
};

export const BookingTransactionCategoryLabelMap = {
  ["BOOKING_PAYMENT"]: "Booking Payment",
  ["SECURITY_BOND"]: "Security Bond",
  ["CANCELLATION"]: "Cancellation",
  ["OTHER"]: "Other",
  ["BOOKING_REFUND"]: "Booking Refund",
  ["BOOKING_ADDITIONAL_PAYMENT"]: "Booking Additional Payment",
  ["POST_CHARTER_PAYMENT"]: "Post Charter Payment",
};
