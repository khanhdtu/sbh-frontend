import { additionalServiceSchema, extraSchema } from "@workspace/schemas/vessel/additional-service";
import { z } from "zod";

import { requireStaffFormSchema } from "./staff-rate-rule";

export const additionalServiceFormSchema = additionalServiceSchema
  .pick({
    days: true,
    months: true,
    extra: true,
    requiredStaff: true,
    staffPrice: true,
    requiresStaffs: true,
  })
  .extend({
    requiresStaffs: z.array(requireStaffFormSchema),
    extra: extraSchema
      .pick({
        id: true,
        extra_name: true,
      })
      .optional(),
  })
  .refine(
    (data) => {
      return !!data.extra;
    },
    {
      message: "Extra is required",
      path: ["extra"],
    }
  );

export type AdditionalServiceForm = z.infer<typeof additionalServiceFormSchema>;
