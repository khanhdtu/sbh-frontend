import { z } from "zod";

import { commonCodeSchema } from "../common-code";

export enum PriceType {
  FlatPrice = "FLAT_PRICE",
  PerHour = "PER_HOUR",
  PerGuest = "PER_GUEST",
}

export const PriceTypeLabel = {
  [PriceType.FlatPrice]: "Flat Price",
  [PriceType.PerHour]: "Per Hour",
  [PriceType.PerGuest]: "Per Guest",
};

export const PriceTypeOptions = Object.values(PriceType).map((type) => ({
  label: PriceTypeLabel[type],
  value: type,
}));

export const priceTypeSchema = z.nativeEnum(PriceType, {
  message: "Price type is required",
});

export const additionalFeeSchema = z.object({
  id: z.number(),
  documentId: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
  publishedAt: z.date(),
  required: z.boolean().default(false),
  priceType: priceTypeSchema,
  price: z
    .number({
      message: "Price is required",
    })
    .min(0, { message: "Price must be greater than 0" })
    .max(99999, { message: "Price must not exceed 5 digits" }),
  description: z
    .string({ message: "Description is required" })
    .nonempty({ message: "Description is required" })
    .max(1000, { message: "Description must be less than 1000 characters" })
    .trim(),
  type: commonCodeSchema,
});

export type AdditionalFee = z.infer<typeof additionalFeeSchema>;
