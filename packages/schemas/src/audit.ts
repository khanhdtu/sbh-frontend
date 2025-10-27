import { z } from "zod";

export const auditSchema = z.object({
  createdAt: z.date(),
  updatedAt: z.date(),
  publishedAt: z.date().nullable(),
  id: z.number({
    message: "ID is required",
  }),
  documentId: z.string({
    message: "Document ID is required",
  }),
});

export type Audit = z.infer<typeof auditSchema>;
