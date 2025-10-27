import { ky } from "@client/services/ky";
import { BaseResponse } from "@workspace/schemas/api-response";
import { MenuBeverage } from "@workspace/schemas/menus";
import qs from "qs";

import {
  UpdateMenuBeverageSchema,
  updateMenuBeverageStatusSchema,
} from "../schemas/menus-beverage";
// catering
import {
  CateringMenuDetailById,
  cateringMenuDetailByIdSchema,
  createCateringMenuFormSchema,
  queryMenuCateringSchema,
} from "../schemas/menus-catering";
import { createTRPCRouter, protectedProcedure, publicProcedure } from "../trpc";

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

  const defaultMenuType = { menuType: { $eq: "Catering Menu" } };

  const filterConditions = [
    defaultMenuType,
    buildQueryFilter("menuName", filters.menuName),
    buildQueryFilter("menuStatus", filters.menuStatus),
  ].filter(Boolean);

  return filterConditions.length > 0 ? { $and: filterConditions } : undefined;
};

export const menusCateringRouter = createTRPCRouter({
  list: protectedProcedure.input(queryMenuCateringSchema).query(async ({ input }) => {
    const queryObj: Record<string, unknown> = {
      pagination: buildPagination(input.pagination?.pageIndex, input.pagination?.pageSize),
      sort: buildSort(input.sort?.sortBy, input.sort?.sortOrder),
      filters: buildFilters(input.filters),
      populate: ["menu_items"],
    };
    const query = qs.stringify(queryObj, { addQueryPrefix: true });

    const result = await ky.get<BaseResponse<MenuBeverage[]>>("menus", {
      searchParams: query,
    });
    return result;
  }),

  // TODO: refactor cateringMenuDetailByIdSchema with backend later
  getById: protectedProcedure
    .input(cateringMenuDetailByIdSchema.pick({ documentId: true }))
    .query(async ({ input }) =>
      ky.get<BaseResponse<CateringMenuDetailById>>(`menus/${input.documentId}?populate=*`)
    ),

  getByIdPublic: publicProcedure
    .input(cateringMenuDetailByIdSchema.pick({ documentId: true }))
    .query(async ({ input }) => {
      const populate = [
        "menuItems.image",
        "menuItems.subItems",
        "menuItems.subItems.subCateringMenu",
        "menuItems.subItems.subCateringMenu.menuItems",
      ];
      const queryObj: Record<string, unknown> = {
        populate: populate,
      };
      const query = qs.stringify(queryObj, { addQueryPrefix: true });
      const result = await ky.get<BaseResponse<CateringMenuDetailById>>(
        `/catering-menus/${input.documentId}${query}`
      );
      return result.data;
    }),

  create: protectedProcedure.input(createCateringMenuFormSchema).mutation(async ({ input }) => {
    const {
      menuAvailabilityList,
      minimumQtySpendingRuleList,
      documentIdChefRequirementRule,
      minimumRequiredCharterHourRuleList,
      chefPriceRuleList,
      menuItemList,
      chefRequirementRuleOne,
      chefRequirementRuleTwo,
      ...rest
    } = input;

    const menuConfigurationList = [
      ...(menuAvailabilityList ?? []),
      ...(minimumQtySpendingRuleList ?? []),
    ];

    const menuChefConfigList = [
      ...(minimumRequiredCharterHourRuleList ?? []),
      ...(chefPriceRuleList ?? []),
    ];

    const menuChefConfigDocumentIds = [...menuChefConfigList.map((item) => item.documentId)];

    if (documentIdChefRequirementRule) {
      menuChefConfigDocumentIds.push(documentIdChefRequirementRule);
    }

    const body = {
      data: {
        ...rest,
        menu_items: {
          set: menuItemList?.map((item) => item.documentId) ?? [],
        },
        menu_configurations: {
          set: menuConfigurationList?.map((item) => item.documentId) ?? [],
        },
        menu_chef_configs: {
          set: menuChefConfigList?.map((item) => item.documentId) ?? [],
        },
      },
    };

    const result = await ky.post<BaseResponse<MenuBeverage>>("menus", body);
    return result.data;
  }),

  update: protectedProcedure.input(UpdateMenuBeverageSchema).mutation(async ({ input }) => {
    const { documentId, ...rest } = input;
    const body = {
      data: {
        ...rest,
      },
    };
    const result = await ky.put<BaseResponse<MenuBeverage>>(`/menus/${documentId}`, body);
    return result.data;
  }),
  update_status: protectedProcedure
    .input(updateMenuBeverageStatusSchema)
    .mutation(async ({ input }) => {
      const { documentId, ...rest } = input;
      const body = { data: rest };
      const result = await ky.put<BaseResponse<MenuBeverage>>(`/menus/${documentId}`, body);
      return result.data;
    }),
});
