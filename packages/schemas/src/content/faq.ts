import { z } from "zod";

import { auditSchema } from "../audit";

export const faqItemSchema = auditSchema.extend({
  question: z
    .string({ message: "Question is required" })
    .nonempty({ message: "Question is required" })
    .max(255, { message: "Question must be less than 255 characters" })
    .trim(),
  answer: z
    .string({ message: "Answer is required" })
    .nonempty({ message: "Answer is required" })
    .max(255, { message: "Answer must be less than 255 characters" })
    .trim(),
});

export type FaqItem = z.infer<typeof faqItemSchema>;

export const faqSchema = auditSchema.extend({
  name: z
    .string({ message: "Name is required" })
    .nonempty({ message: "Name is required" })
    .max(100, { message: "Name must be less than 100 characters" })
    .trim(),
  items: z.array(faqItemSchema),
});
export type Faq = z.infer<typeof faqSchema>;
