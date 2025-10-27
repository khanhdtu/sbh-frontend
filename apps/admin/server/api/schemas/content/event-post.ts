import {
  contentSchemaBase,
  contentVersionSchema,
  eventPostSchemaBase,
  mediaSchema,
} from "@workspace/schemas/content/content";
import { contentSchema } from "@workspace/schemas/event";
import { eventHolidaySchema } from "@workspace/schemas/event-holiday";
import { z } from "zod";
import { file, zfd } from "zod-form-data";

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

export const eventResponseSchema = eventHolidaySchema
  .pick({
    id: true,
    type: true,
    name: true,
  })
  .extend({
    thumbnailFile: thumbnailFileSchema,
  })
  .extend({
    post: contentSchema,
  });

export type EventResponse = z.infer<typeof eventResponseSchema>;

export const eventPostFormSchema = z.object({
  event: eventHolidaySchema
    .pick({
      id: true,
    })
    .extend({
      id: z.number({
        message: "Event is required",
      }),
    }),
  content: contentSchemaBase.pick({ seo: true }).merge(contentVersionSchema.pick({ body: true })),
  thumbnailFile: thumbnailFileSchema,
});

export type EventPostForm = z.infer<typeof eventPostFormSchema>;

export const createEventPostSchema = zfd.formData({
  data: zfd.json(eventPostFormSchema.omit({ thumbnailFile: true })),
  file: zfd.file(),
});

export const updateEventPostSchema = zfd.formData({
  data: zfd.json(
    eventPostFormSchema
      .omit({ thumbnailFile: true })
      .merge(eventPostSchemaBase.pick({ documentId: true }))
  ),
  file: zfd.file(),
});

export const eventPostRequestSchema = z.object({
  event: z.object({
    connect: z.array(eventHolidaySchema.shape.id),
  }),
  content: z.object({
    connect: z.array(contentSchemaBase.shape.id),
  }),
  thumbnail: mediaSchema.pick({
    id: true,
  }),
});

export type EventPostRequest = z.infer<typeof eventPostRequestSchema>;
