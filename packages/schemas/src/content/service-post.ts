import { z } from "zod";

import { auditSchema } from "../audit";
import { extraSchema } from "../extra";
import { mediaSchema } from "../media";
import { contentSchemaBase } from "./content";

export const servicePostSchemaBase = auditSchema.extend({
  thumbnail: mediaSchema,
});

export type ServicePostBase = z.infer<typeof servicePostSchemaBase>;

export type ServicePost = ServicePostBase & {
  content: z.infer<typeof contentSchemaBase>;
  extra: z.infer<typeof extraSchema>;
};

export const servicePostSchema: z.ZodType<ServicePost> = servicePostSchemaBase.extend({
  extra: z.lazy(() => extraSchema),
  content: z.lazy(() => contentSchemaBase),
});
