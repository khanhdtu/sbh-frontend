import { eventSchema } from "@workspace/schemas/event";
import { paginationSchema, sortSchema } from "@workspace/schemas/pagination";
import { z } from "zod";

export const queryEventSchema = z.object({
  pagination: paginationSchema,
  sort: sortSchema.optional(),
  filters: z.object({
    eventName: z.string().optional(),
    year: z.string().optional(),
    event: z.string().optional(),
  }),
});

export const getEventByIdSchema = eventSchema.pick({ documentId: true });

export type GetEventById = z.infer<typeof getEventByIdSchema>;
export type QueryEvent = z.infer<typeof queryEventSchema>;

export const createEventSchema = eventSchema
  .pick({
    year: true,
    type: true,
    event_name: true,
    start_date: true,
    end_date: true,
    event: true,
  })
  .refine(
    (data) =>
      (data.event !== "event_other" && data.event !== "holiday_other") ||
      (data.event_name && /^(?=.*[a-zA-Z])[a-zA-Z' -]+$/.test(data.event_name)),
    {
      message: "Event name is required and must contain at least one letter",
      path: ["event_name"],
    }
  );

export const createAllEventSchema = z.object({
  data: z.array(
    z.object({
      year: z.string(),
      type: z.string(),
      event_name: z.string(),
      start_date: z.string(),
      end_date: z.string(),
      event: z.string(),
    })
  ),
});

export type CreateEvent = z.infer<typeof createEventSchema>;

export const updateEventSchema = eventSchema
  .pick({
    documentId: true,
    year: true,
    type: true,
    event_name: true,
    start_date: true,
    end_date: true,
    event: true,
  })
  .refine(
    (data) =>
      (data.event !== "event_other" && data.event !== "holiday_other") ||
      (data.event_name && /^(?=.*[a-zA-Z])[a-zA-Z'-]+$/.test(data.event_name)),
    {
      message: "Event name is required and must contain at least one letter",
      path: ["event_name"],
    }
  );

export type UpdateEvent = z.infer<typeof updateEventSchema>;

export const deleteEventSchema = eventSchema.pick({ documentId: true });

export type DeleteEvent = z.infer<typeof deleteEventSchema>;
