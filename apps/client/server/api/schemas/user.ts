import { vesselSchema } from "@workspace/schemas/vessel/vessel";
import { z } from "zod";

// Define a schema for base64 file data
const fileDataSchema = z.object({
  data: z.string(), // base64 data
  filename: z.string(),
  mimetype: z.string(),
});

export const createClientSchema = z.object({
  role: z.number(),
  name: z
    .string()
    .min(1, { message: "Name is required" })
    .max(100, { message: "Name must be less than 100 characters" })
    .regex(/^[A-Za-z\s\-&,.'\u00C0-\u017F]+$/, {
      message: "Name can only contain letters, spaces, and symbols (-, &, ,, ., ')",
    }),
  gender: z.string().min(1, { message: "Gender is required" }),
  dateOfBirth: z
    .string()
    .min(1, { message: "Date of birth is required" })
    .refine((val) => /^\d{4}-\d{2}-\d{2}$/.test(val), {
      message: "Date of birth must be in YYYY-MM-DD format",
    }),
  email: z
    .string()
    .min(1, { message: "Email is required" })
    .max(200, { message: "Email must be less than 200 characters" })
    .email({
      message: "Invalid email address",
    }),
  phone: z
    .string()
    .min(1, { message: "Phone is required" })
    .refine((val) => /^[+]?[0-9]+$/.test(val), {
      message: "Phone must be a number",
    })
    .refine((val) => val.length <= 16, {
      message: "Phone must be at most 15 digits",
    }),
  homeAddress: z.string().max(255, "Home address must be at most 255 characters").optional(),
  companyName: z.string().max(200, "Company name must be at most 200 characters").optional(),
});

export type ClientCreate = z.infer<typeof createClientSchema>;

export const clientUpdateSchema = z
  .object({
    id: z.number().optional(),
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
      .trim()
      .optional(),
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
      .trim()
      .optional(),
    gender: z.string().optional(),
    dateOfBirth: z.string().date().optional(),
    homeAddress: z
      .string()
      .max(255, {
        message: "Home address must be less than 255 characters",
      })
      .optional(),
    companyName: z
      .string()
      .max(200, {
        message: "Company name must be less than 200 characters",
      })
      .optional(),
    avatarURL: z.string().optional(),
    avatar: z.union([z.custom<File>().optional(), fileDataSchema.optional()]),
    favoriteBoats: z.array(z.object({ id: z.string() })).optional(), // Array of objects with id property
  })
  .refine(
    (data) => {
      // Only validate name if it's provided
      if (data.name) {
        return /^(?=.*[a-zA-Z])[a-zA-Z' -]+$/.test(data.name);
      }
      return true;
    },
    {
      message: "Name must contain at least one letter",
      path: ["name"],
    }
  );

export type ClientUpdate = z.infer<typeof clientUpdateSchema>;
