import { z } from "zod";

export const eventSchema = z.object({
  id: z.number({
    message: "Event ID is required",
  }),
  year: z.string({
    required_error: "Year is required",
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
  event_name: z
    .string({})
    .max(100, {
      message: "Event name must be less than 100 characters",
    })
    .trim()
    .optional(),
  start_date: z.date(),
  end_date: z.date(),
  documentId: z.string({
    required_error: "Document ID is required",
  }),
  event: z.string({ required_error: "Event is required" }),
});

export type Event = z.infer<typeof eventSchema>;
