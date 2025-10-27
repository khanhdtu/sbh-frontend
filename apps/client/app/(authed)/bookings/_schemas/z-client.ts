import { z } from "zod";

export const zClient = z.object({
  id: z.number(),
  email: z.string(),
  phone: z.string(),
  name: z.string(),
  companyName: z.string(),
});

export type ZClient = z.infer<typeof zClient>;
