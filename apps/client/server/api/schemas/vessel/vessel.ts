import {
  paginationSchema,
  sortSchema,
  vesselPostSchema,
  vesselSchema,
} from "@workspace/schemas/pagination";
import { z } from "zod";

import { vesselSearchFormSchema } from "./vessel-search";

export const queryVesselSchema = z.object({
  pagination: paginationSchema,
  sort: sortSchema.optional(),
  filters: z.object({
    search: z.string().optional(),
    vesselStatus: z.string().optional(),
    vesselSearchForm: vesselSearchFormSchema.optional(),
  }),
});

// New schema for advanced vessel search
export const vesselAdvancedSearchSchema = z.object({
  status: z.string().optional(),
  day: z.number().min(1).max(31).optional(),
  month: z.number().min(1).max(12).optional(),
  charterDuration: z.number().min(0).optional(),
  guestAmount: z.number().min(0).optional(),
});

export type VesselAdvancedSearch = z.infer<typeof vesselAdvancedSearchSchema>;

export const getVesselByIdSchema = vesselSchema.pick({ documentId: true });

export type GetVesselById = z.infer<typeof getVesselByIdSchema>;
export type QueryVessel = z.infer<typeof queryVesselSchema>;

export const getVesselAndVesselPostSchema = vesselSchema.extend({
  vesselPosts: vesselPostSchema.optional(),
});
export type GetVesselAndVesselPost = z.infer<typeof getVesselAndVesselPostSchema>;
