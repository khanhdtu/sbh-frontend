import { ky } from "@admin/services/ky";
import { z } from "zod";

import { createTRPCRouter, protectedProcedure } from "../trpc";

export const xeroRouter = createTRPCRouter({
  sendInvoice: protectedProcedure
    .input(z.object({ booking: z.any() })) // pass the full booking object
    .mutation(async ({ input }) => {
      // Step 1: Call Xero invoice API
      const result = await ky.post<{ message?: string }>(`/xero/invoice/send`, {
        json: input.booking,
      });

      // Step 2: Return the parsed response
      return result;
    }),
});
