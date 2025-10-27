import { z } from "zod";

import { auditSchema } from "../audit";
import { mediaSchema } from "../media";
import { contentSchemaBase } from "./content";

// Base BlogPost Schema without relationships
export const blogPostSchemaBase = auditSchema.extend({
  thumbnail: mediaSchema,
  title: z
    .string({ message: "Title is required" })
    .nonempty({ message: "Title is required" })
    .max(255, { message: "Title must be less than 255 characters" })
    .trim(),
  shortDescription: z
    .string({ message: "Short Description is required" })
    .nonempty({ message: "Short Description is required" })
    .max(255, { message: "Short Description must be less than 255 characters" })
    .trim(),
});

export type BlogPostBase = z.infer<typeof blogPostSchemaBase>;

// Full BlogPost type with relationships
export type BlogPost = BlogPostBase & {
  content: z.infer<typeof contentSchemaBase>;
};

// Full BlogPost schema with relationships
export const blogPostSchema: z.ZodType<BlogPost> = blogPostSchemaBase.extend({
  content: z.lazy(() => contentSchemaBase),
});
