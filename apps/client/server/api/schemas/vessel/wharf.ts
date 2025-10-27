import { wharfSchema } from "@workspace/schemas/vessel/wharf-fee-rule";
import { z } from "zod";

// Wharf schema
export const wharfFormSchema = wharfSchema
  .pick({
    display_name: true,
    documentId: true,
    lat: true,
    lon: true,
    id: true,
  })
  .extend({
    price: z.number().min(0, "Price is required"),
  })
  .transform((data) => ({
    ...data,
    displayName: data.display_name,
  }));

export type WharfForm = z.infer<typeof wharfFormSchema>;
