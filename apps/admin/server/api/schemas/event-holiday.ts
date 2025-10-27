import { eventHolidaySchema } from "@workspace/schemas/event-holiday";
import { paginationSchema, sortSchema } from "@workspace/schemas/pagination";
import { z } from "zod";

export const queryEventHolidaySchema = z.object({
  pagination: paginationSchema,
  sort: sortSchema.optional(),
  filters: z.object({
    name: z.string().optional(),
  }),
});

export const getEventHolidayByIdSchema = eventHolidaySchema.pick({ documentId: true });

export type GetEventHolidayById = z.infer<typeof getEventHolidayByIdSchema>;
export type QueryEventHoliday = z.infer<typeof queryEventHolidaySchema>;

export const createEventHolidaySchema = eventHolidaySchema.pick({
  type: true,
  name: true,
  datetimes: true,
  isActive: true,
});

export type CreateEventHoliday = z.infer<typeof createEventHolidaySchema>;

export const updateEventHolidaySchema = eventHolidaySchema.pick({
  documentId: true,
  type: true,
  name: true,
  datetimes: true,
  isActive: true,
});

export type UpdateEventHoliday = z.infer<typeof updateEventHolidaySchema>;

export const deleteEventHolidaySchema = eventHolidaySchema.pick({ documentId: true });

export type DeleteEventHoliday = z.infer<typeof deleteEventHolidaySchema>;
