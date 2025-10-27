import { createTRPCRouter, protectedProcedure, publicProcedure } from "@client/server/api/trpc";
import {
  deleteStrapiTokenSession,
  getStrapiTokenSession,
  setStrapiTokenSession,
} from "@client/server/lib/cookie";
import { ky } from "@client/services/ky";

import {
  LoginResponse,
  changePasswordSchema,
  confirmEmailSchema,
  forgotPasswordSchema,
  loginSchema,
  newPasswordByOTPSchema,
  verifyOTPSchema,
  verifyTokenSchema,
} from "../schemas/auth";

export const authRouter = createTRPCRouter({
  login: publicProcedure.input(loginSchema).mutation(async ({ input }) => {
    const { email, password, rememberMe } = input;

    const res = await ky.post<LoginResponse>("auth/login", {
      email,
      password,
      rememberMe,
      portal: "client",
    });
    const maxAge = rememberMe ? 30 * 24 * 60 * 60 : undefined;
    await setStrapiTokenSession(res.token, maxAge);
    return res;
  }),
  logout: protectedProcedure.mutation(async () => deleteStrapiTokenSession()),

  getTokenSession: protectedProcedure.query(() => getStrapiTokenSession()),

  forgotPassword: publicProcedure
    .input(forgotPasswordSchema)
    .mutation(async ({ input }) => ky.post(`auth/forgot-password`, input)),

  verifyOTP: publicProcedure
    .input(verifyOTPSchema)
    .mutation(async ({ input }) => ky.post(`auth/verify-otp`, input)),

  resetPassword: publicProcedure
    .input(newPasswordByOTPSchema)
    .mutation(async ({ input }) => ky.post(`auth/reset-password`, input)),

  confirmEmail: publicProcedure.input(confirmEmailSchema).mutation(async ({ input }) =>
    ky.post(`auth/confirm-email`, {
      password: input.password,
      token: input.token,
      portal: "client",
    })
  ),

  verifyToken: publicProcedure
    .input(verifyTokenSchema)
    .query(async ({ input }) => ky.get(`auth/verify-token/${input.token}/client`)),
});
