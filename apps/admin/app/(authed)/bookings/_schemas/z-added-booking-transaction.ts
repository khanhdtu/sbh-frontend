import {
  bookingTransactionCategory,
  bookingTransactionStatus,
} from "@workspace/schemas/booking-transaction";
import { mediaSchema } from "@workspace/schemas/media";
import { z } from "zod";

export const zAddedBookingTransaction = z.object({
  documentId: z.string(),
  category: bookingTransactionCategory,
  paidAmount: z.number().optional(),
  remainingAmount: z.number().optional(),
  completeBefore: z.date().optional(),
  transactionStatus: bookingTransactionStatus,
  toWhichAccount: z.string().optional(),
  transactionProof: mediaSchema.optional(),
  invoiceId: z.string().optional(),
});

export type ZAddedBookingTransaction = z.infer<typeof zAddedBookingTransaction>;
