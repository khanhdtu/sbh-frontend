import { ky } from "@admin/services/ky";
import { omit } from "@admin/utils/object";
import { BaseResponse, CateringMenu, PartialCateringMenu } from "@workspace/schemas/api-response";
import qs from "qs";

import {
  createCateringMenuSchema,
  getCateringMenuByIdSchema,
  queryCateringMenuSchema,
  updateCateringMenuSchema,
  updateCateringMenuStatusSchema,
} from "../schemas/catering-menu";
import { MenuItem } from "../schemas/menus-catering";
import { createTRPCRouter, protectedProcedure } from "../trpc";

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

export const cateringMenuRouter = createTRPCRouter({
  getAllPop: protectedProcedure.query(async () => {
    const queryObj: Record<string, unknown> = {
      populate: [
        "menuItems",
        "menuItems.subItems",
        "menuItems.subItems.subCateringMenu",
        "menuItems.subItems.subCateringMenu.menuItems",
      ],
      filters: {
        menuStatus: {
          $eq: "ACTIVATED",
        },
      },
      pagination: {
        pageIndex: 0,
        pageSize: 1000, // Large page size to get all activated
      },
    };

    const query = qs.stringify(queryObj, { addQueryPrefix: true });
    const result = await ky.get<BaseResponse<PartialCateringMenu[]>>(`/catering-menus/${query}`);
    return result;
  }),

  getAll: protectedProcedure.query(async () => {
    const result = await ky.get<BaseResponse<CateringMenu[]>>("catering-menus?populate=*");
    return result;
  }),

  getList: protectedProcedure.input(queryCateringMenuSchema).query(async ({ input }) => {
    const queryObj: Record<string, unknown> = {
      pagination: buildPagination(input.pagination?.pageIndex, input.pagination?.pageSize),
      sort: buildSort(input.sort?.sortBy, input.sort?.sortOrder),
      filters: buildFilters(input.filters),
    };
    const query = qs.stringify(queryObj, { addQueryPrefix: true });
    const result = await ky.get<BaseResponse<CateringMenu[]>>("catering-menus", {
      searchParams: query,
    });
    return result;
  }),
  getById: protectedProcedure.input(getCateringMenuByIdSchema).query(async ({ input }) => {
    const queryObj: Record<string, unknown> = {
      populate: {
        menuAvailability: true,
        qtyOrSpendingRule: true,
        menuItems: {
          populate: ["subItems.subCateringMenu", "image"],
        },
        events: true,
        minimumRequiredCharterHourRule: true,
        chefPrice: true,
        related: true,
        staff: true,
      },
    };
    const query = qs.stringify(queryObj, { addQueryPrefix: true });

    const result = await ky.get<BaseResponse<CateringMenu>>(`catering-menus/${input.documentId}`, {
      searchParams: query,
    });

    return result.data;
  }),
  create: protectedProcedure.input(createCateringMenuSchema).mutation(async ({ input }) => {
    const request = input;
    // Extract just the image id from menu items if present
    if (request.menuItems) {
      request.menuItems = request.menuItems.map((item) => ({
        ...item,
        image: item.image ? { id: item.image.id } : undefined,
        days: Array.isArray(item.days) ? item.days.join(",") : item.days,
        months: Array.isArray(item.months) ? item.months.join(",") : item.months,
        spendingRuleValue: Number(item.spendingRuleValue || 1),
        minimumQtyValue: Number(item.minimumQtyValue || 0),
      })) as any;
    }
    if (request.related) {
      request.related = request.related.map((item: any) => ({
        id: Number(item.id),
      })) as any;
    }
    const result = await ky.post<BaseResponse<CateringMenu>>("catering-menus", { data: request });
    return result.data;
  }),
  update: protectedProcedure.input(updateCateringMenuSchema).mutation(async ({ input }) => {
    const { documentId, ...rest } = input;
    if (rest.menuItems) {
      rest.menuItems = rest.menuItems.map((item: any) => ({
        ...item,
        image: item.image ? omit(item.image, ["documentId"]) : undefined,
        days: Array.isArray(item.days) ? item.days.join(",") : item.days,
        months: Array.isArray(item.months) ? item.months.join(",") : item.months,
        spendingRuleValue: Number(item.spendingRuleValue || 1),
        minimumQtyValue: Number(item.minimumQtyValue || 0),
      })) as any;
    }

    if (rest.related) {
      rest.related = rest.related.map((item: any) => ({
        id: Number(item.id),
      })) as any;
    }
    const result = await ky.put<BaseResponse<CateringMenu>>(`catering-menus/${documentId}`, {
      data: rest,
    });
    return result.data;
  }),
  updateStatus: protectedProcedure
    .input(updateCateringMenuStatusSchema)
    .mutation(async ({ input }) => {
      const { documentId, ...rest } = input;
      const result = await ky.put<BaseResponse<CateringMenu>>(`catering-menus/${documentId}`, {
        data: rest,
      });
      return result.data;
    }),
});
