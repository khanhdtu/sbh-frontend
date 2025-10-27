import { changeHistorySchema } from "@workspace/schemas/change-history";
import { z } from "zod";

export const updateChangeHistorySchema = changeHistorySchema
  .pick({
    documentId: true,
  })
  .extend({
    remarks: z.string(),
  });

export type UpdateChangeHistory = z.infer<typeof updateChangeHistorySchema>;
