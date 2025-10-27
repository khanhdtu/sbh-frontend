import { contentSchemaBase, contentVersionSchema } from "@workspace/schemas/content/content";
import { faqItemSchema, faqSchema, pageTypeSchema } from "@workspace/schemas/content/faq";
import { z } from "zod";

export const faqItemFormSchema = faqItemSchema.pick({
  question: true,
  answer: true,
});

export type FaqItemForm = z.infer<typeof faqItemFormSchema>;

export const faqFormSchema = faqSchema.pick({ name: true }).extend({
  items: z.array(faqItemFormSchema),
});

export type FaqForm = z.infer<typeof faqFormSchema>;

export const faqNameFormSchema = faqSchema.pick({ name: true });

export type FaqNameForm = z.infer<typeof faqNameFormSchema>;

export const otherPostFormSchema = z.object({
  type: pageTypeSchema,
  faqs: z.array(faqFormSchema).optional(),
  content: contentSchemaBase.pick({ seo: true }).merge(contentVersionSchema.pick({ body: true })),
});

export type OtherPostForm = z.infer<typeof otherPostFormSchema>;

export const createOtherPostSchema = otherPostFormSchema;

export const updateOtherPostSchema = otherPostFormSchema.extend({
  documentId: z.string(),
});

export const otherPostRequestSchema = z.object({
  type: pageTypeSchema,
  faqs: z.array(faqFormSchema).optional(),
  content: z.object({
    connect: z.array(contentSchemaBase.shape.id),
  }),
});

export type OtherPostRequest = z.infer<typeof otherPostRequestSchema>;
