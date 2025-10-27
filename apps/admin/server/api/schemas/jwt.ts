import { roleSchema, userSchema } from "@workspace/schemas/user";
import { z } from "zod";

export const jwtSchema = z
  .object({
    iat: z.number(),
    exp: z.number(),
    jti: z.string().uuid(),
  })
  .merge(userSchema.pick({ id: true, activated: true, role: true }))
  .extend({
    role: roleSchema.pick({ type: true, name: true }),
  });

export type Jwt = z.infer<typeof jwtSchema>;
