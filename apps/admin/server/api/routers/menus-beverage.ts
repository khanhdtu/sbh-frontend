import { ky } from "@admin/services/ky";
import { BaseResponse } from "@workspace/schemas/api-response";
import { Beverage } from "@workspace/schemas/menu/beverage";
import qs from "qs";

import {
  CreateMenuBeverageSchema,
  UpdateMenuBeverageSchema,
  getMenuBeverageByIdSchema,
  queryMenuBeverageSchema,
  updateMenuBeverageStatusSchema,
} from "../schemas/menus-beverage";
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

export const menusBeverageRouter = createTRPCRouter({
  getAll: protectedProcedure.query(async () => {
    const query = qs.stringify(
      {
        filters: {
          menuStatus: {
            $eq: "ACTIVATED",
          },
        },
        populate: "*",
      },
      { addQueryPrefix: true }
    );

    const result = await ky.get<BaseResponse<Beverage[]>>(`beverage-menus${query}`);
    return result;
  }),
  list: protectedProcedure.input(queryMenuBeverageSchema).query(async ({ input }) => {
    const queryObj: Record<string, unknown> = {
      pagination: buildPagination(input.pagination?.pageIndex, input.pagination?.pageSize),
      sort: buildSort(input.sort?.sortBy, input.sort?.sortOrder),
      filters: buildFilters(input.filters),
      populate: ["menuItems"],
    };
    const query = qs.stringify(queryObj, { addQueryPrefix: true });

    const result = await ky.get<BaseResponse<Beverage[]>>("beverage-menus", {
      searchParams: query,
    });
    return result;
  }),

  getById: protectedProcedure
    .input(getMenuBeverageByIdSchema)
    .query(async ({ input }) =>
      ky.get<BaseResponse<Beverage>>(`beverage-menus/${input.documentId}?populate=menuItems`)
    ),

  create: protectedProcedure.input(CreateMenuBeverageSchema).mutation(async ({ input }) => {
    const result = await ky.post<BaseResponse<Beverage>>("beverage-menus?populate=menuItems", {
      data: input,
    });

    return result.data;
  }),

  update: protectedProcedure.input(UpdateMenuBeverageSchema).mutation(async ({ input }) => {
    const { documentId, ...rest } = input;
    const result = await ky.put<BaseResponse<Beverage>>(
      `/beverage-menus/${documentId}?populate=menuItems`,
      {
        data: rest,
      }
    );
    return result.data;
  }),
  update_status: protectedProcedure
    .input(updateMenuBeverageStatusSchema)
    .mutation(async ({ input }) => {
      const { documentId, ...rest } = input;
      const body = { data: rest };
      const result = await ky.put<BaseResponse<Beverage>>(
        `/beverage-menus/${documentId}?populate=menuItems`,
        body
      );
      return result.data;
    }),
});
