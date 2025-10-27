import { createTRPCRouter, protectedProcedure } from "@client/server/api/trpc";
import { ky } from "@client/services/ky";
import { BaseResponse } from "@workspace/schemas/api-response";
import { Extra } from "@workspace/schemas/extra";
import qs from "qs";

import {
  createExtraSchema,
  deleteExtraSchema,
  getExtraByIdSchema,
  queryExtraSchema,
  updateExtraSchema,
  updateExtraStatusSchema,
} from "../schemas/extra";

const buildPagination = (pageIndex?: number, pageSize?: number) => ({
  page: (pageIndex ?? 0) + 1,
  pageSize,
});

const buildSort = (sortBy?: string, sortOrder?: string) =>
  sortBy && sortOrder ? [`${sortBy}:${sortOrder}`] : [`createdAt:desc`];

const buildFilters = (filters?: { search?: string | undefined; status?: string | undefined }) => {
  if (!filters) return undefined;

  const filterConditions = [
    filters.search
      ? {
          $or: [
            { extra_name: { $containsi: filters.search } },
            { "[providers][username]": { $containsi: filters.search } },
            { "[providers][phone]": { $containsi: filters.search } },
            { "[providers][email]": { $containsi: filters.search } },
          ],
        }
      : undefined,
    filters.status && filters.status !== "All" ? { extra_status: filters.status } : undefined,
  ].filter(Boolean);

  return filterConditions.length > 0 ? { $and: filterConditions } : undefined;
};

export const extraRouter = createTRPCRouter({
  list: protectedProcedure.input(queryExtraSchema).query(async ({ input }) => {
    const queryObj: Record<string, unknown> = {
      pagination: buildPagination(input.pagination?.pageIndex, input.pagination?.pageSize),
      sort: buildSort(input.sort?.sortBy, input.sort?.sortOrder),
      filters: buildFilters(input.filters),
      populate: ["providers", ...(input.populate || [])], // Use input populate or default to providers
    };
    const query = qs.stringify(queryObj, { addQueryPrefix: true });
    const result = await ky.get<BaseResponse<Extra[]>>(`/extras`, {
      searchParams: query,
    });
    return result;
  }),
  getById: protectedProcedure.input(getExtraByIdSchema).query(async ({ input }) => {
    const populate = [
      "providers",
      "extraSurchargeRules.event",
      "extraSurchargeRules.surchargeModel",
    ];
    const queryObj: Record<string, unknown> = {
      populate: populate,
    };
    const query = qs.stringify(queryObj, { addQueryPrefix: true });
    const result = await ky.get<BaseResponse<Extra>>(`/extras/${input.documentId}${query}`);
    return result;
  }),
  create: protectedProcedure.input(createExtraSchema).mutation(async ({ input }) => {
    const body = { data: input };
    const result = await ky.post<BaseResponse<Extra>>("/extras", body);
    return result.data;
  }),
  update: protectedProcedure.input(updateExtraSchema).mutation(async ({ input }) => {
    const { documentId, ...rest } = input;
    const body = { data: rest };
    const result = await ky.put<BaseResponse<Extra>>(`/extras/${input.documentId}`, body);
    return result.data;
  }),
  delete: protectedProcedure
    .input(deleteExtraSchema)
    .mutation(async ({ input }) => ky.delete<null>(`/extras/${input.documentId}`)),

  updateStatus: protectedProcedure.input(updateExtraStatusSchema).mutation(async ({ input }) => {
    const { documentId, ...rest } = input;
    const body = { data: rest };
    const result = await ky.put<BaseResponse<Extra>>(`/extras/${input.documentId}`, body);
    return result.data;
  }),
});
