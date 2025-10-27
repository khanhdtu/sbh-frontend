import { z } from "zod";

export const amenitySchema = z.object({
  id: z.number({
    message: "Amenity ID is required",
  }),
  documentId: z.string().optional(),
  amenity_name: z.string({
    required_error: "Amenity name is required",
  }),
  amenity_icon: z.string({
    required_error: "Amenity icon is required",
  }),
  _meta: z
    .object({
      selected: z.boolean(),
    })
    .optional(),
});

export type Amenity = z.infer<typeof amenitySchema>;
