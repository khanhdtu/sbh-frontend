import { paymentRequestSchema } from "@workspace/schemas/stripe";

export const paymentRequestFormSchema = paymentRequestSchema.pick({
  email: true,
  name: true,
  documentId: true,
  transactionStatus: true,
  amount: true,
  remainingAmount: true,
  currency: true,
});
