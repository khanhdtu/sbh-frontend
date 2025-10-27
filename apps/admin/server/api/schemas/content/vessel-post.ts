import { amenitySchema } from "@workspace/schemas/content/amentity";
import {
  contentSchemaBase,
  contentVersionSchema,
  vesselOptionSchema,
  vesselPostSchemaBase,
} from "@workspace/schemas/content/content";
import { faqItemSchema, faqSchema } from "@workspace/schemas/content/faq";
import { mediaSchema } from "@workspace/schemas/media";
import { z } from "zod";
import { zfd } from "zod-form-data";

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

export const createVesselPostSchema = zfd.formData({
  data: zfd.json(vesselPostFormSchema.omit({ files: true })),
  files: z.array(zfd.file()).optional(),
});

export const updateVesselPostSchema = zfd.formData({
  data: zfd.json(
    vesselPostFormSchema
      .omit({ files: true })
      .merge(vesselPostSchemaBase.pick({ documentId: true }))
  ),
  files: zfd.repeatableOfType(z.custom<File>((f) => f instanceof File)),
});

export const vesselPostRequestSchema = z.object({
  boatStyle: z.string(),
  length: z.number(),
  capacity: z.number(),
  minimumHours: z.number(),
  faqs: z.array(faqFormSchema).optional(),
  content: z.object({
    connect: z.array(contentSchemaBase.shape.id),
  }),
  vessel: vesselOptionSchema.optional(),
  amenities: z.array(amenitySchema).optional(),
  files: z.array(
    mediaSchema.pick({
      id: true,
    })
  ),
  featuredOnHomepage: z.boolean(),
});

export type VesselPostRequest = z.infer<typeof vesselPostRequestSchema>;
