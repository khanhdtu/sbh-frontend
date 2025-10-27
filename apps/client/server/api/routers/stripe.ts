import { createTRPCRouter, protectedProcedure } from "@client/server/api/trpc";
import { ky } from "@client/services/ky";
import { CreatePayment } from "@workspace/schemas/api-response";

import { paymentRequestFormSchema } from "../schemas/stripe";

export const stripeRouter = createTRPCRouter({
  create: protectedProcedure.input(paymentRequestFormSchema).mutation(async ({ input }) => {
    const result = await ky.post<CreatePayment>("/stripe/create-invoice", input);
    return result;
  }),
});
