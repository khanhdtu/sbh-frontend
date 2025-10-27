import { createTRPCRouter, protectedProcedure } from "@admin/server/api/trpc";
import { ky } from "@admin/services/ky";
import { BaseResponse } from "@workspace/schemas/api-response";
import { Amenity } from "@workspace/schemas/content/amentity";
import qs from "qs";

import { queryAmenitySchema } from "../../schemas/content/amenity";
import { getAmenityByIdSchema } from "../../schemas/content/amenity";
import { createAmenitySchema } from "../../schemas/content/amenity";
import { updateAmenitySchema } from "../../schemas/content/amenity";
import { deleteAmenitySchema } from "../../schemas/content/amenity";
import { updateAmenityStatusSchema } from "../../schemas/content/amenity";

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
          $or: [{ name: { $containsi: filters.search } }],
        }
      : undefined,
    filters.status && filters.status !== "All" ? { status: filters.status } : undefined,
  ].filter(Boolean);

  return filterConditions.length > 0 ? { $and: filterConditions } : undefined;
};

export const amenityRouter = createTRPCRouter({
  list: protectedProcedure.input(queryAmenitySchema).query(async ({ input }) => {
    const queryObj: Record<string, unknown> = {
      pagination: buildPagination(input.pagination?.pageIndex, input.pagination?.pageSize),
      sort: buildSort(input.sort?.sortBy, input.sort?.sortOrder),
      filters: buildFilters(input.filters),
    };
    const query = qs.stringify(queryObj, { addQueryPrefix: true });
    const result = await ky.get<BaseResponse<Amenity[]>>(`/amenities`, {
      searchParams: query,
    });
    return result;
  }),
  getById: protectedProcedure
    .input(getAmenityByIdSchema)
    .query(async ({ input }) => ky.get<BaseResponse<Amenity>>(`/amenities/${input.documentId}`)),
  create: protectedProcedure.input(createAmenitySchema).mutation(async ({ input }) => {
    const body = { data: input };
    const result = await ky.post<BaseResponse<Amenity>>("/amenities", body);
    return result.data;
  }),
  update: protectedProcedure.input(updateAmenitySchema).mutation(async ({ input }) => {
    const { documentId, ...rest } = input;
    const body = { data: rest };
    const result = await ky.put<BaseResponse<Amenity>>(`/amenities/${input.documentId}`, body);
    return result.data;
  }),
  delete: protectedProcedure
    .input(deleteAmenitySchema)
    .mutation(async ({ input }) => ky.delete<null>(`/amenities/${input.documentId}`)),

  updateStatus: protectedProcedure.input(updateAmenityStatusSchema).mutation(async ({ input }) => {
    const { documentId, ...rest } = input;
    const body = { data: rest };
    const result = await ky.put<BaseResponse<Amenity>>(`/amenities/${input.documentId}`, body);
    return result.data;
  }),
});
