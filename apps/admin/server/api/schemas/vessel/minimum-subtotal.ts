import { MinimumSubTotalsSchema } from "@workspace/schemas/vessel/minimum-subtotal";
import { z } from "zod";

export const minimumSubTotalsFormItemSchema = MinimumSubTotalsSchema.pick({
  days: true,
  months: true,
  id: true,
  minimumSubTotal: true,
  startTime: true,
  endTime: true,
});

export type MinimumSubTotalsFormItem = z.infer<typeof minimumSubTotalsFormItemSchema>;
