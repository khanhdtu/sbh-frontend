import { z } from "zod";

// Define a schema for base64 file data
const fileDataSchema = z.object({
  data: z.string(), // base64 data
  filename: z.string(),
  mimetype: z.string(),
});

export const userUpdateSchema = z
  .object({
    id: z.number(),
    name: z
      .string({
        required_error: "Name is required",
      })
      .nonempty({
        message: "Name is required",
      })
      .max(100, {
        message: "Name must be less than 100 characters",
      })
      .trim(),
    phone: z
      .string({
        message: "Contact number is required",
      })
      .regex(/^\+?\d{1,15}$/, {
        message: "Contact number must contain only numbers (max 15 digits)",
      })
      .trim(),
    avatarURL: z.string().optional(),
    avatar: z.union([z.custom<File>().optional(), fileDataSchema.optional()]),
  })
  .refine((data) => /^(?=.*[a-zA-Z])[a-zA-Z' -]+$/.test(data.name), {
    message: "Name must contain at least one letter",
    path: ["name"],
  });

export type UserUpdate = z.infer<typeof userUpdateSchema>;
