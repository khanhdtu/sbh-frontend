import { env } from "@client/env";
import { ClientContact, clientContactSchema } from "@client/server/api/schemas/clientContact";
import { createTRPCRouter, protectedProcedure, publicProcedure } from "@client/server/api/trpc";
import { ky } from "@client/services/ky";
import { TRPCError } from "@trpc/server";
import { BaseResponse } from "@workspace/schemas/api-response";
import { z } from "zod";

async function verifyRecaptcha(token: string): Promise<boolean> {
  try {
    const response = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        secret: env.RECAPTCHA_SECRET_KEY,
        response: token,
      }),
    });

    const data = await response.json();
    return data.success === true;
  } catch (error) {
    console.error("reCAPTCHA verification error:", error);
    return false;
  }
}

export const clientContactRouter = createTRPCRouter({
  create: publicProcedure.input(clientContactSchema).mutation(async ({ input }) => {
    // Verify reCAPTCHA token
    const isRecaptchaValid = await verifyRecaptcha(input.recaptchaToken);
    if (!isRecaptchaValid) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "reCAPTCHA verification failed",
      });
    }

    // Remove reCAPTCHA token from the data sent to backend
    const { recaptchaToken, ...contactData } = input;
    const body = { data: contactData };
    const result = await ky.post<BaseResponse<ClientContact>>("/client-contacts", body);
    return result.data;
  }),
});
