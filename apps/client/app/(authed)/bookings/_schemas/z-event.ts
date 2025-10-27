import { z } from "zod";

export const zEvent = z.object({
  id: z.number(),
  documentId: z.string(),
  datetimes: z.array(
    z.object({
      startDate: z.string(),
      endDate: z.string(),
    })
  ),
  event: z.string(),
  eventName: z.string(),
  name: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  type: z.string(),
  year: z.number(),
  publishedAt: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type ZEvent = z.infer<typeof zEvent>;
