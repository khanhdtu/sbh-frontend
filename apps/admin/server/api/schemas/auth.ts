import { userSchema } from "@workspace/schemas/user";
import { z } from "zod";

export const emailSchema = z
  .string({
    message: "Email is required",
  })
  .nonempty({
    message: "Email is required",
  })
  .email({
    message: "Invalid email address",
  });

export const passwordSchema = z
  .string({
    required_error: "Password is required",
  })
  .nonempty({
    message: "Password is required",
  })
  .min(8, {
    message: "Password must be at least 8 characters long",
  })
  .max(100, {
    message: "Password must be less than 100 characters",
  });

// LOGIN
export const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  rememberMe: z.boolean().optional(),
});

export type Login = z.infer<typeof loginSchema>;

export const loginResponseSchema = z.object({
  token: z.string(),
});

export type LoginResponse = z.infer<typeof loginResponseSchema>;

// CHANGE PASSWORD
export const changePasswordSchema = z
  .object({
    password: passwordSchema,
    passwordConfirmation: passwordSchema,
    token: z.string(),
  })
  .refine((data) => data.password === data.passwordConfirmation, {
    message: "Passwords do not match",
    path: ["passwordConfirmation"],
  });

export type ChangePassword = z.infer<typeof changePasswordSchema>;

// FORGOT PASSWORD
export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export type ForgotPassword = z.infer<typeof forgotPasswordSchema>;

const otpSchema = z
  .string()
  .length(6, {
    message: "OTP must be 6 digits",
  })
  .nonempty({
    message: "OTP is required",
  });

export const verifyOTPSchema = z.object({
  otp: otpSchema,
  email: emailSchema,
});

export type VerifyOTP = z.infer<typeof verifyOTPSchema>;

export const newPasswordByOTPSchema = z
  .object({
    otp: otpSchema,
    email: emailSchema,
    password: passwordSchema,
    passwordConfirmation: passwordSchema,
  })
  .refine((data) => data.password === data.passwordConfirmation, {
    message: "Passwords do not match",
    path: ["passwordConfirmation"],
  });

export type NewPasswordByOTP = z.infer<typeof newPasswordByOTPSchema>;

export const confirmEmailSchema = z
  .object({
    token: z.string(),
    password: passwordSchema,
    passwordConfirmation: passwordSchema,
  })
  .refine((data) => data.password === data.passwordConfirmation, {
    message: "Passwords do not match",
    path: ["passwordConfirmation"],
  });

export const verifyTokenSchema = z.object({
  token: z.string(),
});

export type ConfirmEmail = z.infer<typeof confirmEmailSchema>;
