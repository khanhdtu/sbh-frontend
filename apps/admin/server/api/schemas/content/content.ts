import { contentSchemaBase, contentTypeSchema } from "@workspace/schemas/content";
import {
  contentStateSchema,
  contentVersionSchema,
  paginationSchema,
  safeTypeSortSchema,
  userSchema,
} from "@workspace/schemas/query";
import { z } from "zod";

const allowedSortField = contentSchemaBase
  .pick({
    // title: true,
    publishedAt: true,
    updatedAt: true,
    createdAt: true,
  })
  .extend({
    // follow by useTable tanstack
    last_edited_by: z.string(),
    blog_title: z.string(),
    service_name: z.string(),
    event_name: z.string(),
    other_type: z.string(),
    vessel_name: z.string(),
  });

export type AllowedSortField = z.infer<typeof allowedSortField>;

// 👉 Query schema
export const queryContentSchema = z.object({
  pagination: paginationSchema,
  sort: safeTypeSortSchema(allowedSortField).default({
    sortBy: "createdAt",
    sortOrder: "desc",
  }),
  filters: z.object({
    title: z.string().optional(),
    state: z.union([contentStateSchema, z.literal("hidden")]).optional(),
    type: contentTypeSchema.default("blog"),
  }),
});
export type QueryContent = z.infer<typeof queryContentSchema>;

// 👉 Get by ID
export const getContentByIdSchema = contentSchemaBase.pick({ documentId: true });
export type GetContentById = z.infer<typeof getContentByIdSchema>;

export const updateBlogStateSchema = contentSchemaBase
  .pick({
    documentId: true,
  })
  .merge(
    contentSchemaBase.pick({
      state: true,
    })
  );

export type UpdateBlogStatus = z.infer<typeof updateBlogStateSchema>;

export const contentRequestSchema = contentSchemaBase
  .pick({
    type: true,
    isHidden: true,
    state: true,
    releasedAt: true,
    lastEditedBy: true,
    lastEditedAt: true,
    seo: true,
  })
  .extend({
    contentVersions: z.object({
      connect: z.array(
        z.object({
          id: z.number(),
          documentId: z.string(),
        })
      ),
    }),
    lastEditedBy: userSchema.pick({
      id: true,
    }),
  });

export type ContentRequest = z.infer<typeof contentRequestSchema>;

export const ContentVersionRequest = contentVersionSchema.pick({
  body: true,
  type: true,
});

export type ContentVersionRequest = z.infer<typeof ContentVersionRequest>;

// Hide
export const updateVisibleBlogSchema = contentSchemaBase
  .pick({
    documentId: true,
  })
  .merge(
    contentSchemaBase.pick({
      isHidden: true,
    })
  );

export type UpdateVisibleBlog = z.infer<typeof updateVisibleBlogSchema>;

// Delete
export const deleteBlogSchema = contentSchemaBase.pick({ documentId: true, type: true });
export type DeleteBlog = z.infer<typeof deleteBlogSchema>;

// Publish
export const publishContentSchema = contentSchemaBase
  .pick({
    documentId: true,
  })
  .extend({
    type: z.enum(["now", "schedule"]),
    date: z.date().optional(),
  });

export type PublishContent = z.infer<typeof publishContentSchema>;

export const publishContentFormSchema = publishContentSchema
  .omit({
    documentId: true,
  })
  .refine(
    (data) => {
      if (data.type === "schedule") {
        return data.date && data.date > new Date();
      }
      return true;
    },
    {
      message: "Schedule date must be in the future",
      path: ["date"],
    }
  );

export type PublishContentForm = z.infer<typeof publishContentFormSchema>;

export const createContentVersionSchema = contentVersionSchema.pick({
  body: true,
  type: true,
});

export type CreateContentVersion = z.infer<typeof createContentVersionSchema>;

export const createAndPublishContentSchema = z.object({
  // content: blogFormSchema,
  // publish: publishContentSchema.omit({ documentId: true }),
});

export type CreateAndPublishContent = z.infer<typeof createAndPublishContentSchema>;
