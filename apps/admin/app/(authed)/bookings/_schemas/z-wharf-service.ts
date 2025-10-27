import { z } from "zod";

export const zWharfService = z.object({
    id: z.union([z.string(), z.number()]).optional(),
    name: z.string().optional(),
    pickupTime: z.number().optional(),
    dropoffTime: z.number().optional(),
    cartodb_id: z.string().optional(),
    type: z.string().optional(),
    price: z.number().optional(),
    documentId: z.string().optional(),
    wharf: z.string().optional(),
    Time: z.number().optional(),
    lat: z.string().optional(),
    lon: z.string().optional(),
    display_name: z.string().optional(),
    displayName: z.string().optional(),
});

export type ZWharfService = z.infer<typeof zWharfService>;
