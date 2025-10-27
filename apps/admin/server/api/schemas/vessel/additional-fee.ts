import {
  additionalFeeSchema,
  commonCodeOptionSchema,
  commonCodeSchema,
} from "@workspace/schemas/vessel/additional-fee";
import { z } from "zod";

export const additionalFeeFormSchema = additionalFeeSchema
  .pick({
    type: true,
    price: true,
    priceType: true,
    description: true,
    required: true,
  })
  .extend({
    type: commonCodeOptionSchema.optional().refine(
      (data) => {
        return data?.id && data?.value;
      },
      {
        message: "Type is required",
      }
    ),
  });

export type AdditionalFeeForm = z.infer<typeof additionalFeeFormSchema>;
