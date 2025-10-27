import { z } from "zod";

export const dateTimeSchema = z
  .object({
    startDate: z.date({ required_error: "Start date is required" }),
    endDate: z.date({ required_error: "End date is required" }),
  })
  .refine((data) => data.endDate >= data.startDate, {
    message: "End date must be after or equal to start date",
    path: ["endDate"],
  });

export type DateTime = z.infer<typeof dateTimeSchema>;

export const datetimesSchema = z.array(dateTimeSchema).superRefine((items, ctx) => {
  for (let i = 1; i < items.length; i++) {
    const prev = items[i - 1];
    const curr = items[i];
    if (!prev || !curr) continue;

    if (curr.startDate <= prev.endDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Start date of item ${i + 1} must be greater than end date of item ${i}`,
        path: [i, "startDate"],
      });
    }
  }
});

export type DateTimesArray = z.infer<typeof datetimesSchema>;
