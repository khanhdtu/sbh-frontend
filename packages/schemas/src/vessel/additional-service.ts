import { z } from "zod";

import { extraSchema } from "../extra";
import { requireStaffSchema } from "./staff-rate-rule";

export const additionalServiceSchema = z.object({
  id: z.number(),
  documentId: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
  publishedAt: z.date(),
  days: z
    .string({ message: "Select at least one day" })
    .nonempty({ message: "Select at least one day" }),
  months: z
    .string({ message: "Select at least one month" })
    .nonempty({ message: "Select at least one month" }),
  extra: extraSchema,
  requiredStaff: z.boolean(),
  staffPrice: z.number().optional(),
  requiresStaffs: z.array(requireStaffSchema).optional(),
});

export type AdditionalService = z.infer<typeof additionalServiceSchema>;
