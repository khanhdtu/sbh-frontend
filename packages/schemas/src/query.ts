import { ZodObject, ZodRawShape, z } from "zod";

export const paginationSchema = z.object({
  pageIndex: z.number().default(0),
  pageSize: z.number().default(5),
});

export type Pagination = z.infer<typeof paginationSchema>;

export const paginationResponseSchema = z.object({
  page: z.number(),
  pageSize: z.number(),
  pageCount: z.number(),
  total: z.number(),
});

export type PaginationResponse = z.infer<typeof paginationResponseSchema>;

export const sortSchema = z.object({
  sortBy: z.string(),
  sortOrder: z.enum(["asc", "desc"]),
});

export type Sort = z.infer<typeof sortSchema>;

// safe type sort  is a helper function that takes a zod schema and returns a zod schema that is safe to use as a sort field
export const safeTypeSortSchema = <
  T extends ZodObject<ZodRawShape>,
  Keys extends keyof T["shape"] & string = keyof T["shape"] & string,
>(
  schema: T
) => {
  return z.object({
    sortBy: schema.keyof() as unknown as z.ZodEnum<[Keys, ...Keys[]]>,
    sortOrder: z.enum(["asc", "desc"]),
  });
};

export type SafeTypeSort<T extends ZodObject<any>> = z.infer<
  ReturnType<typeof safeTypeSortSchema<T>>
>;
