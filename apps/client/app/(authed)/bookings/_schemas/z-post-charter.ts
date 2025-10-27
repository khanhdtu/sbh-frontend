import { mediaSchema } from "@workspace/schemas/media";
import { z } from "zod";

export const zPostCharter = z.object({
  documentId: z.string(),
  isNoDamage: z.boolean(),
  politeness: z.number().optional(),
  cleanliness: z.number().optional(),
  punctuality: z.number().optional(),
  items: z.array(
    z.object({
      itemName: z.string(),
      quantity: z.number(),
      pricePerUnit: z.number(),
      attachments: z.array(mediaSchema).optional(),
    })
  ),
});

export type ZPostCharter = z.infer<typeof zPostCharter>;
