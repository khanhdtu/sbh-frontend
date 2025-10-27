import { z } from "zod";

import { auditSchema } from "./audit";

export const permissionSchema = auditSchema.extend({
  action: z.string(),
});

export type Permission = z.infer<typeof permissionSchema>;
