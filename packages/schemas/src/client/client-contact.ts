import { z } from "zod";

export const clientContactSchema = z.object({
  id: z.number().optional(),
  documentId: z.string().optional(),
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional(),
  publishedAt: z.string().datetime().optional(),
  clientName: z.string().trim().min(1, { message: "Name is required" }),
  email: z.string().trim().email({ message: "Invalid email address" }),
  phone: z
    .string()
    .trim()
    .min(1, { message: "Phone is required" })
    .refine((val) => /^[0-9]+$/.test(val), { message: "Phone must be a number" })
    .refine((val) => val.length >= 15, { message: "Phone must be at least 15 digits" }),
  subject: z
    .string()
    .trim()
    .min(1, { message: "Subject is required" })
    .max(255, { message: "Subject must be less than 255 characters" }),
  message: z
    .string()
    .trim()
    .min(1, { message: "Message is required" })
    .max(1000, { message: "Message must be less than 1000 characters" }),
});

export type ClientContact = z.infer<typeof clientContactSchema>;
