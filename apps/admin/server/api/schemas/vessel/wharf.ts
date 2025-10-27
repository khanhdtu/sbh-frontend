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
    price: z
      .number({
        required_error: "Price is required",
        invalid_type_error: "Price must be a number",
      })
      .min(1, "Price must be at least 1"),
  })
  .transform((data) => ({
    ...data,
    displayName: data.display_name,
  }));

export type WharfForm = z.infer<typeof wharfFormSchema>;
