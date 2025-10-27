import { z } from "zod";

export const HourlyRateRuleSchema = z.object({
  days: z.string({ message: "Days is required" }),
  months: z.string({ message: "Months is required" }),
  id: z.string().optional(),
  minCharter: z
    .number({ message: "Min charter is required" })
    .min(0, { message: "Min charter must be greater than 0" })
    .refine((val) => /^\d{1,5}(\.\d{1,2})?$/.test(val.toString()), {
      message: "Maximum 5 digits ",
    }),
  maxCharter: z
    .number({ message: "Max charter is required" })
    .min(0, { message: "Max charter must be greater than 0" })
    .refine((val) => /^\d{1,5}(\.\d{1,2})?$/.test(val.toString()), {
      message: "Maximum 5 digits ",
    }),

  minGuest: z
    .number({ message: "Min guest is required" })
    .min(0, { message: "Min guest must be greater than 0" })
    .refine((val) => /^\d{1,5}$/.test(val.toString()), {
      message: "Min guest must be a number with maximum 5 digits",
    }),
  maxGuest: z
    .number({ message: "Max guest is required" })
    .min(0, { message: "Max guest must be greater than 0" })
    .refine((val) => /^\d{1,5}$/.test(val.toString()), {
      message: "Max guest must be a number with maximum 5 digits",
    }),

  pricePerHour: z
    .number({ required_error: "Price per hour is required" })
    .min(0, { message: "Price per hour must be greater than 0" })
    .refine((val) => /^(?!\.)(?!.*\.\.)(?!.*\.$)\d{1,10}(\.\d{1,2})?$/.test(val.toString()), {
      message: "Maximum 10 number digits and '.'",
    }),
  evening: z.boolean().optional(),
});
export type HourlyRateRule = z.infer<typeof HourlyRateRuleSchema>;
