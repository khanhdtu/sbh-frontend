import { z } from "zod";

import { staffSchema } from "../staff";

export const requireStaffSchema = z.object({
  id: z.number(),
  requiresStaff: z.number().default(1),
  guestsExceed: z.number().default(1),
});

export const staffRateRuleSchema = z.object({
  id: z.number(),
  documentId: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
  publishedAt: z.date(),
  required: z.boolean().default(false),
  price: z
    .number({
      message: "Price is required",
    })
    .max(99999, {
      message: "Price must not exceed 5 digits",
    }),
  time: z
    .number({
      message: "Time is required",
    })
    .max(99, {
      message: "Hours must not exceed 2 digits",
    }),
  additionalHourRate: z
    .number({
      message: "Additional hour rate is required",
    })
    .max(99999, {
      message: "Additional hour rate must not exceed 5 digits",
    }),
  requiresStaffs: z.array(requireStaffSchema),
  type: staffSchema,
});

export type StaffRateRule = z.infer<typeof staffRateRuleSchema>;
