import {
  commonCodeOptionSchema,
  commonCodeSchema,
  requireStaffSchema,
  staffRateRuleSchema,
} from "@workspace/schemas/vessel/staff-rate-rule";
import { z } from "zod";

export const requireStaffFormSchema = requireStaffSchema.pick({
  requiresStaff: true,
  guestsExceed: true,
});

export type RequireStaffForm = z.infer<typeof requireStaffFormSchema>;

export const staffRateRuleFormSchema = staffRateRuleSchema
  .pick({
    required: true,
    type: true,
    price: true,
    time: true,
    additionalHourRate: true,
    requiresStaffs: true,
  })
  .extend({
    requiresStaffs: z.array(requireStaffFormSchema),
    type: commonCodeOptionSchema.optional().refine(
      (data) => {
        return data?.id && data?.value;
      },
      {
        message: "Type is required",
      }
    ),
  });

export type StaffRateRuleForm = z.infer<typeof staffRateRuleFormSchema>;
