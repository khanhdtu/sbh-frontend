import { z } from "zod";

import { paginationResponseSchema } from "./query";

export const baseResponseSchema = <T>(schema: z.ZodType<T>) =>
  z.object({
    data: schema,
    meta: z
      .object({
        pagination: paginationResponseSchema.optional(),
      })
      .optional(),
  });

export type BaseResponse<T> = z.infer<ReturnType<typeof baseResponseSchema<T>>>;

export const errorResponseSchema = z.object({
  data: z.unknown(),
  error: z.object({
    status: z.number(),
    name: z.string(),
    message: z.string(),
    details: z.unknown(),
  }),
});

export type ErrorResponse = z.infer<typeof errorResponseSchema>;
