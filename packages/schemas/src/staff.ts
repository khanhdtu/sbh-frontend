import { z } from "zod";

export const staffSchema = z.object({
  id: z.number(),
  documentId: z.string(),
  name: z.string(),
  key: z.string(),
  isActive: z.boolean(),
  type: z.enum(["STAFF", "OTHER"]),
});

export type Staff = z.infer<typeof staffSchema>;

export const staffOptionSchema = staffSchema.pick({
  id: true,
  name: true,
});

export type StaffOption = z.infer<typeof staffOptionSchema>;
