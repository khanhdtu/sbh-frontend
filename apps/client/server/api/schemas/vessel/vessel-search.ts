import { vesselSearchSchema } from "@workspace/schemas/vessel/vessel-search";
import { z } from "zod";

export const vesselSearchFormSchema = vesselSearchSchema.pick({
  numberOfGuest: true,
  maxHireRatePerHour: true,
  date: true,
  time: true,
  boatType: true,
  bucksOrHens: true,
  catering: true,
  beverage: true,
  vesselName: true,
  event: true,
  eventPost: true,
});

export type VesselSearchForm = z.infer<typeof vesselSearchFormSchema>;
