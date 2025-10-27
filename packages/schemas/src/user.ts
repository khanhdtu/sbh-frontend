import { z } from "zod";

import { roleSchema } from "./role";

export const userStatusSchema = z.enum([
  "activated",
  "deactivated",
  "pendingActivation",
  "invitationExpired",
]);
export type UserStatus = z.infer<typeof userStatusSchema>;

export const UserStatusMap = {
  ["activated"]: "Activated",
  ["deactivated"]: "Deactivated",
  ["pendingActivation"]: "Pending Activation",
  ["invitationExpired"]: "Invitation Expired",
};

export const UserStatusOptions = Object.entries(UserStatusMap).map(([key, value]) => ({
  label: value,
  value: key,
}));

export const userSchema = z.object({
  id: z.number(),
  documentId: z.string(),
  username: z.string(),
  name: z
    .string({
      message: "Name is required",
    })
    .nonempty({
      message: "Name is required",
    })
    .regex(/^[A-Za-z\s\-']+$/, {
      message: "Name can only contain letters, spaces, hyphens, and apostrophes",
    })
    .max(100, {
      message: "Name must be less than 100 characters",
    })
    .trim(),
  email: z
    .string({
      message: "Email is required",
    })
    .min(1, {
      message: "Email is required",
    })
    .max(100, {
      message: "Email must be less than 100 characters",
    })
    .email({
      message: "Invalid email address",
    })
    .trim(),
  provider: z.string(),
  confirmed: z.boolean(),
  activated: z.boolean(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  publishedAt: z.string().datetime(),
  phone: z
    .string({
      message: "Contact number is required",
    })
    .nonempty({
      message: "Contact number is required",
    })
    .regex(/^\+?\d{1,15}$/, {
      message: "Contact number must contain only numbers (max 15 digits)",
    })
    .trim(),
  role: roleSchema,
  confirmationExpiry: z.string().datetime().optional(),
  companyName: z
    .string()
    .max(200, {
      message: "Company name must be less than 200 characters",
    })
    .nullable()
    .optional()
    .or(z.literal("")),
  dateOfBirth: z.string().date().optional(),
  gender: z.enum(["male", "female"]).optional(),
  homeAddress: z
    .string()
    .max(255, {
      message: "Home address must be less than 255 characters",
    })
    .nullable()
    .optional()
    .or(z.literal("")),
  averageRating: z.number().min(0).max(5).optional(),
  totalRatings: z.number().optional(),
  avatar: z.object({
    url: z.string(),
  }),
  favoriteBoats: z.array(z.any()).optional(),
});

export type User = z.infer<typeof userSchema>;

export const computeUserStatus = (user: User): UserStatus => {
  const now = new Date();

  if (!user.activated) {
    return "deactivated";
  }

  if (!user.confirmed) {
    if (user.confirmationExpiry) {
      const expiryDate = new Date(user.confirmationExpiry);
      if (expiryDate < now) {
        return "invitationExpired";
      }
      return "pendingActivation";
    }
    return "pendingActivation";
  }

  return "activated";
};
