import { createTRPCRouter, protectedProcedure } from "@client/server/api/trpc";
import { ky } from "@client/services/ky";
import { BaseResponse } from "@workspace/schemas/api-response";
import { CustomWharf } from "@workspace/schemas/wharf";
import qs from "qs";

import { WharfForm } from "../schemas/vessel/wharf";
import { getCustomWharfByIdSchema, queryCustomWharfSchema } from "../schemas/wharf";

const buildPagination = (pageIndex?: number, pageSize?: number) => ({
  page: (pageIndex ?? 0) + 1,
  pageSize,
});

const buildSort = (sortBy?: string, sortOrder?: string) =>
  sortBy && sortOrder ? [`${sortBy}:${sortOrder}`] : [`createdAt:desc`];

const buildQueryFilter = (query?: string) =>
  query
    ? {
        $or: [{ displayName: { $containsi: query } }],
      }
    : undefined;

const buildFilters = (filters?: { displayName?: string }) => {
  if (!filters) return undefined;

  const filterConditions = [buildQueryFilter(filters.displayName)].filter(Boolean);

  return filterConditions.length > 0 ? { $and: filterConditions } : undefined;
};

export const wharvesRouter = createTRPCRouter({
  getAll: protectedProcedure.query(async () => {
    const query = qs.stringify(
      {
        pagination: {
          pageSize: 1000,
        },
        sort: ["displayName:asc"],
      },
      { addQueryPrefix: true }
    );

    const response = await ky.get<BaseResponse<WharfForm[]>>(`wharves${query}`);
    return response;
  }),
  list: protectedProcedure.input(queryCustomWharfSchema).query(async ({ input }) => {
    const queryObj: Record<string, unknown> = {
      pagination: buildPagination(input.pagination?.pageIndex, input.pagination?.pageSize),
      sort: buildSort(input.sort?.sortBy, input.sort?.sortOrder),
      filters: buildFilters(input.filters),
    };
    const query = qs.stringify(queryObj, { addQueryPrefix: true });
    return ky.get<BaseResponse<CustomWharf[]>>(`wharves${query}`);
  }),
  getById: protectedProcedure.input(getCustomWharfByIdSchema).query(async ({ input }) => {
    const queryObj: Record<string, unknown> = {
      populate: ["media"],
    };
    const query = qs.stringify(queryObj, { addQueryPrefix: true });
    return ky.get<BaseResponse<CustomWharf>>(`wharves/${input.documentId}${query}`);
  }),
});
