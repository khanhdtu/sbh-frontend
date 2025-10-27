import { z } from "zod";

import { auditSchema } from "../audit";
import { eventHolidaySchema } from "../event-holiday";
import { mediaSchema } from "../media";
import { contentSchemaBase } from "./content";

export const eventPostSchemaBase = auditSchema.extend({
  thumbnail: mediaSchema,
});

export type EventPostBase = z.infer<typeof eventPostSchemaBase>;

export type EventPost = EventPostBase & {
  content: z.infer<typeof contentSchemaBase>;
  event: z.infer<typeof eventHolidaySchema>;
};

export const eventPostSchema: z.ZodType<EventPost> = eventPostSchemaBase.extend({
  event: z.lazy(() => eventHolidaySchema),
  content: z.lazy(() => contentSchemaBase),
});
