import { ky } from "@client/services/ky";
import { BaseResponse, CateringMenu, PartialCateringMenu } from "@workspace/schemas/api-response";
import qs from "qs";

import { getCateringMenuByIdSchema } from "../schemas/catering-menu";
import { createTRPCRouter, protectedProcedure } from "../trpc";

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
    };

    const query = qs.stringify(queryObj, { addQueryPrefix: true });
    const result = await ky.get<BaseResponse<PartialCateringMenu[]>>(`/catering-menus/${query}`);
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
        minimumRequiredCharterHourRule: true,
        chefPrice: true,
      },
    };
    const query = qs.stringify(queryObj, { addQueryPrefix: true });

    const result = await ky.get<BaseResponse<CateringMenu>>(`catering-menus/${input.documentId}`, {
      searchParams: query,
    });

    return result.data;
  }),
});
