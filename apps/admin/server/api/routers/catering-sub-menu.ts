import { ky } from "@admin/services/ky";
import { BaseResponse } from "@workspace/schemas/api-response";
import { SubCatering } from "@workspace/schemas/menu/sub-catering";
import qs from "qs";

import {
  CreateMenuCateringSubmenuSchema,
  UpdateMenuCateringSubmenuSchema,
  getMenuCateringSubmenuByIdSchema,
  queryMenuCateringSubmenuSchema,
  updateMenuCateringSubmenuStatusSchema,
} from "../schemas/catering-sub-menu";
import { createTRPCRouter } from "../trpc";
import { protectedProcedure } from "../trpc";

const buildPagination = (pageIndex?: number, pageSize?: number) => ({
  page: (pageIndex ?? 0) + 1,
  pageSize,
});

const buildSort = (sortBy?: string, sortOrder?: string) =>
  sortBy && sortOrder ? [`${sortBy}:${sortOrder}`] : undefined;

const buildQueryFilter = (field: string, value?: string) =>
  value
    ? field === "menuName"
      ? { [field]: { $containsi: value } }
      : { [field]: { $eq: value } }
    : undefined;

const buildFilters = (filters?: { menuName?: string; menuStatus?: string }) => {
  if (!filters) return undefined;

  const filterConditions = [
    buildQueryFilter("menuName", filters.menuName),
    buildQueryFilter("menuStatus", filters.menuStatus),
  ].filter(Boolean);

  return filterConditions.length > 0 ? { $and: filterConditions } : undefined;
};

export const cateringSubMenuRouter = createTRPCRouter({
  list: protectedProcedure.input(queryMenuCateringSubmenuSchema).query(async ({ input }) => {
    const queryObj: Record<string, unknown> = {
      pagination: buildPagination(input.pagination?.pageIndex, input.pagination?.pageSize),
      sort: buildSort(input.sort?.sortBy, input.sort?.sortOrder),
      filters: buildFilters(input.filters),
      populate: ["menuItems"],
    };
    const query = qs.stringify(queryObj, { addQueryPrefix: true });

    const result = await ky.get<BaseResponse<SubCatering[]>>("sub-catering-menus", {
      searchParams: query,
    });
    return result;
  }),

  getById: protectedProcedure
    .input(getMenuCateringSubmenuByIdSchema)
    .query(async ({ input }) =>
      ky.get<BaseResponse<SubCatering>>(`sub-catering-menus/${input.documentId}?populate=*`)
    ),

  create: protectedProcedure.input(CreateMenuCateringSubmenuSchema).mutation(async ({ input }) => {
    const result = await ky.post<BaseResponse<SubCatering>>(
      "sub-catering-menus?populate=menuItems",
      {
        data: input,
      }
    );

    return result.data;
  }),

  update: protectedProcedure.input(UpdateMenuCateringSubmenuSchema).mutation(async ({ input }) => {
    const { documentId, ...rest } = input;
    const result = await ky.put<BaseResponse<SubCatering>>(
      `/sub-catering-menus/${documentId}?populate=menuItems`,
      {
        data: rest,
      }
    );
    return result.data;
  }),
  update_status: protectedProcedure
    .input(updateMenuCateringSubmenuStatusSchema)
    .mutation(async ({ input }) => {
      const { documentId, ...rest } = input;
      const body = { data: rest };
      const result = await ky.put<BaseResponse<SubCatering>>(
        `/sub-catering-menus/${documentId}`,
        body
      );
      return result.data;
    }),
});
