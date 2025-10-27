import { z } from "zod";

export const vesselSearchSchema = z.object({
  numberOfGuest: z.number().optional(),
  maxHireRatePerHour: z.number().optional(),
  date: z.date().optional(),
  time: z.string().optional(),
  boatType: z.string().optional(),
  bucksOrHens: z.string().optional(),
  catering: z.string().optional(),
  beverage: z.string().optional(),
  vesselName: z.string().optional(),
  event: z.string().optional(),
  eventPost: z.string().optional(),
});

export type vesselSearch = z.infer<typeof vesselSearchSchema>;
