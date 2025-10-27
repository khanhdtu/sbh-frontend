import { mediaSchema } from "@workspace/schemas/content/blog-post";
import {
  contentSchemaBase,
  contentVersionSchema,
  servicePostSchemaBase,
} from "@workspace/schemas/content/content";
import { contentSchema } from "@workspace/schemas/extra";
import { extraSchema } from "@workspace/schemas/extra";
import { z } from "zod";
import { zfd } from "zod-form-data";

const thumbnailFileSchema = z
  .instanceof(File, { message: "Thumbnail file is required" })
  .refine(
    (file) =>
      ["image/png", "image/jpeg", "image/jpg", "image/svg+xml", "image/gif"].includes(file.type),
    { message: "Invalid image file type" }
  )
  .refine((file) => file.size <= 10 * 1024 * 1024, {
    message: "File size must be less than 10MB",
  });

export const extraResponseSchema = extraSchema
  .pick({
    id: true,
    extra_name: true,
    extra_status: true,
  })
  .extend({
    thumbnailFile: thumbnailFileSchema,
  })
  .extend({
    post: contentSchema,
  });

export type ExtraResponse = z.infer<typeof extraResponseSchema>;

export const servicePostFormSchema = z.object({
  extra: extraSchema.pick({ id: true }).extend({
    id: z.number({
      message: "Service is required",
    }),
  }),
  content: contentSchemaBase.pick({ seo: true }).merge(contentVersionSchema.pick({ body: true })),
  thumbnailFile: thumbnailFileSchema,
});

export type ServicePostForm = z.infer<typeof servicePostFormSchema>;

export const createServicePostSchema = zfd.formData({
  data: zfd.json(servicePostFormSchema.omit({ thumbnailFile: true })),
  file: zfd.file(),
});

export const updateServicePostSchema = zfd.formData({
  data: zfd.json(
    servicePostFormSchema
      .omit({ thumbnailFile: true })
      .merge(servicePostSchemaBase.pick({ documentId: true }))
  ),
  file: zfd.file(),
});

export const servicePostRequestSchema = z.object({
  extra: z.object({
    connect: z.array(extraSchema.shape.id),
  }),
  content: z.object({
    connect: z.array(contentSchemaBase.shape.id),
  }),
  thumbnail: mediaSchema.pick({
    id: true,
  }),
});

export type ServicePostRequest = z.infer<typeof servicePostRequestSchema>;
