import { amenitySchema } from "@workspace/schemas/content/amentity";
import { paginationSchema } from "@workspace/schemas/pagination";
import { sortSchema } from "@workspace/schemas/pagination";
import { z } from "zod";

export const queryAmenitySchema = z.object({
  pagination: paginationSchema.optional(),
  sort: sortSchema.optional(),
  filters: z.object({
    search: z.string().optional(),
    status: z.string().optional(),
  }),
});

export const getAmenityByIdSchema = amenitySchema.pick({ documentId: true });

export type GetAmenityById = z.infer<typeof getAmenityByIdSchema>;
export type QueryAmenity = z.infer<typeof queryAmenitySchema>;

export const createAmenitySchema = amenitySchema.pick({
  amenity_name: true,
  amenity_icon: true,
});

export type CreateAmenity = z.infer<typeof createAmenitySchema>;

export const updateAmenitySchema = amenitySchema.pick({
  documentId: true,
  amenity_name: true,
  amenity_icon: true,
});

export const updateAmenityStatusSchema = amenitySchema.pick({
  documentId: true,
  amenity_name: true,
  amenity_icon: true,
});

export type UpdateAmenity = z.infer<typeof updateAmenitySchema>;

export const deleteAmenitySchema = amenitySchema.pick({ documentId: true });

export type DeleteAmenity = z.infer<typeof deleteAmenitySchema>;
