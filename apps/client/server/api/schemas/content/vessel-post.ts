import { amenitySchema } from "@workspace/schemas/content/amentity";
import {
  contentSchemaBase,
  contentVersionSchema,
  vesselOptionSchema,
  vesselPostSchemaBase,
} from "@workspace/schemas/content/content";
import { faqItemSchema, faqSchema } from "@workspace/schemas/content/faq";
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

export const vesselPostFormSchema = vesselPostSchemaBase
  .pick({
    minimumHours: true,
    capacity: true,
    length: true,
    boatStyle: true,
    featuredOnHomepage: true,
  })
  .extend({
    faqs: z.array(faqFormSchema).optional(),
    amenities: z.array(amenitySchema).optional(),
    content: contentSchemaBase.pick({ seo: true }).merge(contentVersionSchema.pick({ body: true })),
    vessel: vesselOptionSchema.optional().refine(
      (data) => {
        return data?.id && data?.vesselName;
      },
      {
        message: "vessel is required",
      }
    ),
  })
  .extend({
    files: z.array(
      z
        .instanceof(File)
        .refine(
          (file) =>
            [
              "image/png",
              "image/jpeg",
              "image/jpg",
              "image/svg+xml",
              "image/gif",
              "video/mp4",
            ].includes(file.type),
          { message: "Invalid media file type" }
        )
        .refine((file) => file.size <= 50 * 1024 * 1024, {
          message: "File size must be less than 50MB",
        })
    ),
  });

export type VesselPostForm = z.infer<typeof vesselPostFormSchema>;
