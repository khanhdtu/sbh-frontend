import { z } from "zod";

import { datetimesSchema } from "./date-time";

export const eventHolidaySchema = z.object({
  id: z.number({
    message: "Event ID is required",
  }),
  type: z
    .string({
      required_error: "Event type is required",
    })
    .nonempty({
      message: "Event type is required",
    })
    .max(255, {
      message: "Event must be less than 255 characters",
    })
    .trim(),
  name: z
    .string({})
    .max(100, {
      message: "Event name must be less than 100 characters",
    })
    .trim()
    .optional(),
  datetimes: datetimesSchema.nullable().optional(),
  documentId: z.string({
    required_error: "Document ID is required",
  }),
  isActive: z.boolean().optional(),
});

export type EventHoliday = z.infer<typeof eventHolidaySchema>;

export const eventOptionSchema = eventHolidaySchema.pick({
  id: true,
  name: true,
});

export type EventOption = z.infer<typeof eventOptionSchema>;
