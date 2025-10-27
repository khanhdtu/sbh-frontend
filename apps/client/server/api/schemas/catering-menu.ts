import { cateringMenuSchema, cateringMenuStatusSchema } from "@workspace/schemas/catering-menu";
import { paginationSchema } from "@workspace/schemas/pagination";
import { sortSchema } from "@workspace/schemas/sort";
import { z } from "zod";

export const queryCateringMenuSchema = z.object({
  pagination: paginationSchema,
  sort: sortSchema.optional(),
  filters: z.object({
    menuName: z.string().optional(),
    menuStatus: cateringMenuStatusSchema.optional(),
  }),
});
export type QueryCateringMenu = z.infer<typeof queryCateringMenuSchema>;

// Get by ID
export const getCateringMenuByIdSchema = cateringMenuSchema.pick({ documentId: true });
export type GetCateringMenuById = z.infer<typeof getCateringMenuByIdSchema>;
