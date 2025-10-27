import {
  blogPostSchema,
  blogPostSchemaBase,
  contentSchemaBase,
  contentVersionSchema,
  mediaSchema,
  seoSchema,
} from "@workspace/schemas/content/blog-post";
import { z } from "zod";
import { zfd } from "zod-form-data";

export const blogFormSchema = blogPostSchemaBase
  .pick({
    title: true,
    shortDescription: true,
  })
  .extend({
    thumbnailFile: z
      .instanceof(File, { message: "Thumbnail file is required" })
      .refine(
        (file) =>
          ["image/png", "image/jpeg", "image/jpg", "image/svg+xml", "image/gif"].includes(
            file.type
          ),
        { message: "Invalid image file type" }
      )
      .refine((file) => file.size <= 10 * 1024 * 1024, {
        message: "File size must be less than 10MB",
      }),
  })
  .extend({
    content: contentSchemaBase.pick({ seo: true }).merge(contentVersionSchema.pick({ body: true })),
  });

export type BlogForm = z.infer<typeof blogFormSchema>;

export const createBlogSchema = zfd.formData({
  data: zfd.json(blogFormSchema.omit({ thumbnailFile: true })),
  file: zfd.file(),
});

export const updateBlogSchema = zfd.formData({
  data: zfd.json(
    blogFormSchema
      .omit({ thumbnailFile: true })
      .merge(blogPostSchemaBase.pick({ documentId: true }))
  ),
  file: zfd.file(),
});

export const blogPostRequestSchema = blogPostSchemaBase
  .pick({
    title: true,
    shortDescription: true,
  })
  .extend({
    content: z.object({
      connect: z.array(
        contentSchemaBase.pick({
          documentId: true,
          id: true,
        })
      ),
    }),
    thumbnail: mediaSchema.pick({
      id: true,
    }),
  });

export type BlogPostRequest = z.infer<typeof blogPostRequestSchema>;
