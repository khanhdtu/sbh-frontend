import { z } from "zod";

export const clientContactSchema = z.object({
  clientName: z.string().min(1, { message: "Name is required" }),
  email: z.string().email({ message: "Invalid email address" }),
  phone: z.string().min(1, { message: "Phone is required" }),
  subject: z.string().min(1, { message: "Subject is required" }),
  message: z.string().min(1, { message: "Message is required" }),
  recaptchaToken: z.string().min(1, { message: "Please complete the reCAPTCHA verification" }),
});

export type ClientContact = z.infer<typeof clientContactSchema>;
