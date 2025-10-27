import { createTRPCRouter, protectedProcedure } from "@client/server/api/trpc";
import { ky } from "@client/services/ky";
import { BaseResponse } from "@workspace/schemas/api-response";
import { Promotion } from "@workspace/schemas/promotion";
import qs from "qs";

import {
  createPromotionSchema,
  deletePromotionSchema,
  getPromotionByIdSchema,
  queryPromotionSchema,
  updatePromotionSchema,
  updatePromotionStatusSchema,
} from "../schemas/promotion";

const buildPagination = (pageIndex?: number, pageSize?: number) => ({
  page: (pageIndex ?? 0) + 1,
  pageSize,
});

const buildSort = (sortBy?: string, sortOrder?: string) =>
  sortBy && sortOrder ? [`${sortBy}:${sortOrder}`] : undefined;

const buildQueryFilter = (field: string, value?: string) =>
  value
    ? field === "promotion_name"
      ? { [field]: { $contains: value } }
      : { [field]: { $eq: value } }
    : undefined;

const buildFilters = (filters?: { promotion_name?: string; promotion_status?: string }) => {
  if (!filters) return undefined;

  const filterConditions = [
    buildQueryFilter("promotion_name", filters.promotion_name),
    buildQueryFilter("promotion_status", filters.promotion_status),
  ].filter(Boolean);

  return filterConditions.length > 0 ? { $and: filterConditions } : undefined;
};

export const promotionRouter = createTRPCRouter({
  list: protectedProcedure.input(queryPromotionSchema).query(async ({ input }) => {
    const queryObj: Record<string, unknown> = {
      pagination: buildPagination(input.pagination?.pageIndex, input.pagination?.pageSize),
      sort: buildSort(input.sort?.sortBy, input.sort?.sortOrder),
      filters: buildFilters(input.filters),
      populate: ["vessel.vessel"],
    };
    const query = qs.stringify(queryObj, { addQueryPrefix: true });

    const result = await ky.get<BaseResponse<Promotion[]>>("promotions", {
      searchParams: query,
    });
    return result;
  }),

  getById: protectedProcedure
    .input(getPromotionByIdSchema)
    .query(async ({ input }) =>
      ky.get<BaseResponse<Promotion>>(`promotions/${input.documentId}?populate=vessel.vessel`)
    ),

  create: protectedProcedure.input(createPromotionSchema).mutation(async ({ input }) => {
    const body = {
      data: {
        ...input,
        promotion_status: input.promotion_status ?? "activated",
        vessel: input?.vessel?.map((item) => ({
          vessel: {
            id: Number(item.id),
          },
        })),
      },
    };
    const result = await ky.post<BaseResponse<Promotion>>("promotions", body);
    return result.data;
  }),

  update: protectedProcedure.input(updatePromotionSchema).mutation(async ({ input }) => {
    const { documentId, ...rest } = input;
    const body = {
      data: {
        ...rest,
        vessel: rest?.vessel?.map((item) => ({
          vessel: {
            id: Number(item.id),
          },
        })),
      },
    };
    const result = await ky.put<BaseResponse<Promotion>>(`/promotions/${documentId}`, body);
    return result.data;
  }),
  update_status: protectedProcedure
    .input(updatePromotionStatusSchema)
    .mutation(async ({ input }) => {
      const { documentId, ...rest } = input;
      const body = { data: rest };
      const result = await ky.put<BaseResponse<Promotion>>(`/promotions/${documentId}`, body);
      return result.data;
    }),
  delete: protectedProcedure
    .input(deletePromotionSchema)
    .mutation(async ({ input }) =>
      ky.delete<BaseResponse<Promotion>>(`promotions/${input.documentId}`)
    ),
});
