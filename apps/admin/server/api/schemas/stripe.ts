import { paymentRequestSchema } from "@workspace/schemas/stripe";
import { z } from "zod";

export const paymentRequestFormSchema = paymentRequestSchema.pick({
  email: true,
  name: true,
  documentId: true,
  transactionStatus: true,
  amount: true,
  remainingAmount: true,
  currency: true,
});

export const refundSchema = paymentRequestSchema
  .pick({
    amount: true,
  })
  .extend({
    invoiceId: z.string(),
    bookingId: z.number(),
  });
