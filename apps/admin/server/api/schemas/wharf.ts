import { paginationSchema, sortSchema } from "@workspace/schemas/pagination";
import { customWharfSchema } from "@workspace/schemas/wharf";
import { z } from "zod";
import { zfd } from "zod-form-data";

export const queryCustomWharfSchema = z.object({
  pagination: paginationSchema,
  sort: sortSchema.optional(),
  filters: z.object({
    displayName: z.string().optional(),
  }),
});

export type QueryCustomWharf = z.infer<typeof queryCustomWharfSchema>;

export const getCustomWharfByIdSchema = customWharfSchema.pick({ documentId: true });

export type GetCustomWharfById = z.infer<typeof getCustomWharfByIdSchema>;

export const customWharfFormSchema = customWharfSchema
  .pick({
    displayName: true,
    lat: true,
    lon: true,
    description: true,
  })
  .extend({
    mediaFile: z
      .instanceof(File, { message: "Media file is required" })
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
  });

export type CustomWharfForm = z.infer<typeof customWharfFormSchema>;

export const createCustomWharfSchema = zfd.formData({
  data: zfd.json(customWharfFormSchema.omit({ mediaFile: true })),
  file: zfd.file(),
});

export type CreateCustomWharf = z.infer<typeof createCustomWharfSchema>;

export const updateCustomWharfSchema = zfd.formData({
  data: zfd.json(
    customWharfFormSchema
      .omit({ mediaFile: true })
      .merge(customWharfSchema.pick({ documentId: true }))
  ),
  file: zfd.file(),
});

export type UpdateCustomWharf = z.infer<typeof updateCustomWharfSchema>;

export const deleteCustomWharfSchema = customWharfSchema.pick({ documentId: true });

export type DeleteCustomWharf = z.infer<typeof deleteCustomWharfSchema>;
