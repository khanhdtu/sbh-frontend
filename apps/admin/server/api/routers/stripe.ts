import { createTRPCRouter, protectedProcedure, publicProcedure } from "@admin/server/api/trpc";
import { ky } from "@admin/services/ky";
import { BaseResponse } from "@workspace/schemas/api-response";

import { refundSchema } from "../schemas/stripe";

export const stripeRouter = createTRPCRouter({
  refund: publicProcedure.input(refundSchema).mutation(async ({ input }) => {
    const result = await ky.post<BaseResponse<void>>("/stripe/refund-invoice", input);
    return result;
  }),
});
