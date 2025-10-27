import { z } from "zod";

import { auditSchema } from "../audit";
import { mediaSchema } from "../media";
import { vesselOptionSchema } from "../vessel/vessel";
import { amenitySchema } from "./amentity";
import { contentSchemaBase } from "./content";
import { faqSchema } from "./faq";

// Base VesselPost Schema without relationships
export const vesselPostSchemaBase = auditSchema.extend({
  files: z.array(mediaSchema).optional(),
  boatStyle: z
    .string({ message: "Boat Style is required" })
    .nonempty({ message: "Boat Style is required" })
    .max(100, { message: "Boat Style must be less than 100 characters" })
    .trim(),
  minimumHours: z
    .number({ message: "Minimum Hours is required" })
    .min(1, { message: "Minimum Hours must be greater than 0" })
    .refine((val) => val.toString().length <= 10, {
      message: "Value is not over 10 characters",
    }),
  capacity: z
    .number({ message: "Capacity is required" })
    .min(1, { message: "Capacity must be greater than 0" })
    .refine((val) => val.toString().length <= 10, {
      message: "Value is not over 10 characters",
    }),
  length: z
    .number({ message: "Length is required" })
    .min(1, { message: "Length must be greater than 0" })
    .refine((val) => val.toString().length <= 10, {
      message: "Value is not over 10 characters",
    }),
  vessel: vesselOptionSchema,
  featuredOnHomepage: z.boolean(),
});

export type VesselPostBase = z.infer<typeof vesselPostSchemaBase>;

// Full VesselPost type with relationships
export type VesselPost = VesselPostBase & {
  content: z.infer<typeof contentSchemaBase>;
  faqs?: z.infer<typeof faqSchema>[];
  amenities?: z.infer<typeof amenitySchema>[];
  vessel: z.infer<typeof vesselOptionSchema>;
};

// Full VesselPost schema with relationships
export const vesselPostSchema: z.ZodType<VesselPost> = vesselPostSchemaBase.extend({
  content: z.lazy(() => contentSchemaBase),
  faqs: faqSchema.array().optional(),
  amenities: amenitySchema.array().optional(),
  vessel: z.lazy(() => vesselOptionSchema),
});
