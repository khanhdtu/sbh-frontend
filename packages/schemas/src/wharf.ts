import { z } from "zod";

import { mediaSchema } from "./media";

export const customWharfSchema = z.object({
  id: z.number(),
  documentId: z.string(),
  lat: z
    .number({ message: "Latitude is required" })
    .min(-90, { message: "Latitude must be between -90 and 90" })
    .max(90, { message: "Latitude must be between -90 and 90" }),
  lon: z
    .number({ message: "Longitude is required" })
    .min(-180, { message: "Longitude must be between -180 and 180" })
    .max(180, { message: "Longitude must be between -180 and 180" }),
  displayName: z
    .string()
    .min(1, { message: "Display name is required" })
    .max(1000, { message: "Display name must be less than 1000 characters" }),
  description: z
    .string()
    .max(1000, { message: "Description must be less than 1000 characters" })
    .optional(),
  media: mediaSchema,
});

export type CustomWharf = z.infer<typeof customWharfSchema>;
