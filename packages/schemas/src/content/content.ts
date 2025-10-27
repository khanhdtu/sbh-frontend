import { z } from "zod";

import { auditSchema } from "../audit";
import { userSchema } from "../user";
import { blogPostSchema } from "./blog-post";
import { eventPostSchema } from "./event-post";
import { otherPostSchema } from "./other-post";
import { servicePostSchema } from "./service-post";
import { vesselPostSchema } from "./vessel-post";

export const contentTypeSchema = z.enum(["blog", "vessel", "event", "service", "other"]);
export type ContentType = z.infer<typeof contentTypeSchema>;

export const contentVersionTypeSchema = z.enum(["outdated", "current", "latest"]);
export type ContentVersionType = z.infer<typeof contentVersionTypeSchema>;

export const contentStateSchema = z.enum(["draft", "pending", "published", "modified"]);
export type ContentState = z.infer<typeof contentStateSchema>;

export const seoSchema = z.object({
  url: z
    .string()
    .url({ message: "Customized URL Slug must be a valid URL" })
    .optional()
    .nullable()
    .or(z.literal("")),
  title: z
    .string()
    .max(255, { message: "Customized Title must be less than 255 characters" })
    .optional()
    .nullable()
    .or(z.literal("")),
  description: z
    .string()
    .max(255, { message: "Customized Description must be less than 255 characters" })
    .optional()
    .nullable()
    .or(z.literal("")),
});

export type SEO = z.infer<typeof seoSchema>;

export const contentVersionSchema = z.object({
  id: z.number({
    message: "Blog ID is required",
  }),
  documentId: z.string(),
  version: z.number(),
  body: z.union([z.string(), z.any()]).optional(),
  type: contentVersionTypeSchema,
  createdAt: z.date(),
  updatedAt: z.date(),
  editedBy: z.number(),
  editedAt: z.string().datetime(),
});

export type ContentVersion = z.infer<typeof contentVersionSchema>;

export const contentSchemaBase = auditSchema.extend({
  type: contentTypeSchema,
  state: contentStateSchema,
  isHidden: z.boolean(),

  contentVersions: z.array(contentVersionSchema),

  seo: seoSchema.optional(),

  lastEditedBy: userSchema.pick({ id: true, name: true }),
  releasedAt: z.date().optional(),
  lastEditedAt: z.date(),
});

export type ContentBase = z.infer<typeof contentSchemaBase>;

export type Content = ContentBase & {
  blogPost?: z.infer<typeof blogPostSchema>;
  servicePost?: z.infer<typeof servicePostSchema>;
  eventPost?: z.infer<typeof eventPostSchema>;
  otherPost?: z.infer<typeof otherPostSchema>;
  vesselPost?: z.infer<typeof vesselPostSchema>;
};

export const contentSchema: z.ZodType<Content> = contentSchemaBase.extend({
  blogPost: z.lazy(() => blogPostSchema).optional(),
  servicePost: z.lazy(() => servicePostSchema).optional(),
  eventPost: z.lazy(() => eventPostSchema).optional(),
  otherPost: z.lazy(() => otherPostSchema).optional(),
  vesselPost: z.lazy(() => vesselPostSchema).optional(),
});
