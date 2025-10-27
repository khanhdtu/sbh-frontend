import { z } from "zod";

export const MinimumSubTotalsSchema = z.object({
  days: z.string({ message: "Days is required" }),
  months: z.string({ message: "Months is required" }),
  id: z.string().optional(),
  minimumSubTotal: z
    .number({ required_error: "Minimum sub total is required" })
    .min(0, { message: "Minimum sub total must be greater than 0" })
    .refine((val) => /^(?!\.)(?!.*\.\.)(?!.*\.$)\d{1,10}(\.\d{1,2})?$/.test(val.toString()), {
      message: "Maximum 10 number digits and '.'",
    }),
  startTime: z.number(),
  endTime: z.number(),
});

export type MinimumSubTotals = z.infer<typeof MinimumSubTotalsSchema>;
