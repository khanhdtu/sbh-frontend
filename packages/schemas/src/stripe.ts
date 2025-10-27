import { z } from "zod";

export const paymentRequestSchema = z.object({
  email: z.string(),
  name: z.string(),
  documentId: z.string(),
  transactionStatus: z.enum(["PENDING_PAYMENT", "DEPOSITED", "DONE", "REFUND"]),
  amount: z.number(),
  remainingAmount: z.number(),
  currency: z.string(),
});

export const createPaymentSchema = z.object({
  message: z.string(),
  invoice_status: z.string(),
  invoice_url: z.string(),
  invoice_id: z.string(),
  customer_id: z.string(),
});

export type CreatePayment = z.infer<typeof createPaymentSchema>;
