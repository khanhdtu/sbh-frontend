import { z } from "zod";

export enum CommonCodeType {
  PRICE_TYPE = "PRICE_TYPE",
  ADDITIONAL_FEE = "ADDTIONAL_FEE",
  STAFF_TYPE = "STAFF_TYPE",
  EVENT_TYPE = "EVENT",
  HOLIDAY_TYPE = "HOLIDAY",
  SURCHARGE_MODEL = "SURCHARGE_MODEL",
  FAB_SERVICE = "FAB_SERVICE",
  CHARTER_TYPE = "CHARTER_TYPE",
}

export const commonCodeTypeSchema = z.nativeEnum(CommonCodeType);

export const commonCodeSchema = z.object({
  id: z.number(),
  documentId: z.string(),
  key: z.string(),
  value: z.string().optional(), // TODO: Remove this
  name: z.string().optional(),
  type: commonCodeTypeSchema,
  createdAt: z.date(),
  updatedAt: z.date(),
  publishedAt: z.date(),
});

export type CommonCode = z.infer<typeof commonCodeSchema>;

export const commonCodeOptionSchema = commonCodeSchema.pick({
  id: true,
  value: true,
});

export type CommonCodeOption = z.infer<typeof commonCodeOptionSchema>;
