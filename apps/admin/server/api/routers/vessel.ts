import { createTRPCRouter, protectedProcedure } from "@admin/server/api/trpc";
import { ky } from "@admin/services/ky";
import { omit } from "@admin/utils/object";
import {
  BaseResponse,
  GetVesselAndVesselPost,
  Vessel,
  VesselAndVesselPost,
} from "@workspace/schemas/api-response";
import qs from "qs";
import { z } from "zod";

import {
  createVesselSchema,
  deleteVesselSchema,
  getVesselByIdSchema,
  queryVesselSchema,
  updateVesselSchema,
  // updateVesselStatusSchema,
} from "../schemas/vessel/vessel";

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
            { vesselName: { $containsi: filters.search } },
            // { "[providers][username]": { $containsi: filters.search } },
            // { "[providers][phone]": { $containsi: filters.search } },
            // { "[providers][email]": { $containsi: filters.search } },
          ],
        }
      : undefined,
    filters.status && filters.status !== "All" ? { vesselStatus: filters.status } : undefined,
  ].filter(Boolean);

  return filterConditions.length > 0 ? { $and: filterConditions } : undefined;
};

export const vesselRouter = createTRPCRouter({
  listAll: protectedProcedure.query(async () => {
    const queryObj = {
      pagination: {
        limit: 1000,
      },
      sort: ["vesselName:asc"],
    };

    const query = qs.stringify(queryObj, { addQueryPrefix: true });
    const result = await ky.get<BaseResponse<Vessel[]>>(`/vessels${query}`);
    return result;
  }),
  list: protectedProcedure.input(queryVesselSchema).query(async ({ input }) => {
    const queryObj: Record<string, unknown> = {
      pagination: buildPagination(input.pagination?.pageIndex, input.pagination?.pageSize),
      sort: buildSort(input.sort?.sortBy, input.sort?.sortOrder),
      filters: buildFilters(input.filters),
    };
    const query = qs.stringify(queryObj, { addQueryPrefix: true });
    const result = await ky.get<BaseResponse<Vessel[]>>(`/vessels`, {
      searchParams: query,
    });
    return result;
  }),

  tableList: protectedProcedure.input(queryVesselSchema).query(async ({ input }) => {
    const populate = ["vesselPosts"];
    const queryObj: Record<string, unknown> = {
      pagination: buildPagination(input.pagination?.pageIndex, input.pagination?.pageSize),
      sort: buildSort(input.sort?.sortBy, input.sort?.sortOrder),
      filters: buildFilters(input.filters),
      populate: populate,
    };
    const query = qs.stringify(queryObj, { addQueryPrefix: true });
    const result = await ky.get<BaseResponse<VesselAndVesselPost[]>>(`/vessels`, {
      searchParams: query,
    });
    return result;
  }),

  getById: protectedProcedure.input(getVesselByIdSchema).query(async ({ input }) => {
    if (!input.documentId) return null;
    const relatedSuffixes = [
      "events",
      "events.datetimes",
      "qtyOrSpendingRule",
      "menuAvailability",
      "menuItems",
      "menuItems.image",
      "chefPrice",
      "minimumRequiredCharterHourRule",
      "staff",
      "menuItems.subItems",
      "menuItems.subItems.subCateringMenu",
      "menuItems.subItems.subCateringMenu.menuItems",
    ];

    const cateringPrefix = "foodAndBeverages.cateringMenus.cateringMenu";
    const populate = [
      "hourlyRateRules",
      "vesselManager",
      "wharfFeeRules",
      "staffRateRules.requiresStaffs",
      "staffRateRules.type",
      "additionalFees.type",
      "wharf",
      "wharf.wharf",
      "foodAndBeverages",
      "foodAndBeverages.cateringMenus",
      `${cateringPrefix}`,
      ...relatedSuffixes.map((s) => `${cateringPrefix}.${s}`),
      `${cateringPrefix}.related`,
      ...relatedSuffixes.map((s) => `${cateringPrefix}.related.${s}`),
      "foodAndBeverages.beverageMenus",
      "foodAndBeverages.beverageMenus.beverageMenu",
      "foodAndBeverages.beverageMenus.beverageMenu.menuItems",
      "foodAndBeverages.cateringAvailability",
      "foodAndBeverages.beverageAvailability",
      "additionalServices",
      "additionalServices.extra",
      "additionalServices.requiresStaffs",
      "serviceRules",
      "serviceRules.event",
      "serviceRules.service",
      "serviceRules.surchargeModel",
      "fabSurchargeRules",
      "fabSurchargeRules.event",
      "fabSurchargeRules.service",
      "fabSurchargeRules.surchargeModel",
      "extraSurchargeRules",
      "extraSurchargeRules.event",
      "extraSurchargeRules.service",
      "extraSurchargeRules.surchargeModel",
      "packagesAndTickets",
      "packagesAndTickets.caterings.cateringMenu",
      "packagesAndTickets.caterings.cateringMenu.menuItems",
      "packagesAndTickets.caterings.cateringMenu.menuItems.image",
      "packagesAndTickets.caterings.cateringMenu.menuItems.subItems",
      "packagesAndTickets.caterings.cateringMenu.menuItems.subItems.subCateringMenu",
      "packagesAndTickets.caterings.cateringMenu.menuItems.subItems.subCateringMenu.menuItems",
      "packagesAndTickets.beverages.beverageMenu",
      "packagesAndTickets.beverages.beverageMenu.menuItems",
      "packagesAndTickets.additionalServices",
      "packagesAndTickets.additionalServices.extra",
      "packagesAndTickets.eventAndHoliday",
      "packagesAndTickets.eventAndHoliday.datetimes",
      "packagesAndTickets.others",
      "packagesAndTickets.services",
      "packagesAndTickets.services.extra",
      "packagesAndTickets.wharfs",
      "packagesAndTickets.wharfs.wharf",
      "packagesAndTickets.pickupWharf",
      "packagesAndTickets.dropoffWharf",
      "vesselPosts",
      "promotions",
      "minimumSubTotals",
      "additionalFeesSurchargeRules",
      "additionalFeesSurchargeRules.event",
      "additionalFeesSurchargeRules.service",
      "additionalFeesSurchargeRules.surchargeModel",
    ];
    const queryObj: Record<string, unknown> = {
      populate: populate,
    };
    const query = qs.stringify(queryObj, { addQueryPrefix: true });
    const result = await ky.get<BaseResponse<Vessel>>(`/vessels/${input.documentId}${query}`);
    return result.data;
  }),
  create: protectedProcedure.input(createVesselSchema).mutation(async ({ input }) => {
    const minimumSpendCatering = input.foodAndBeverages?.minimumSpendCatering ?? 0;

    const transformedInput = {
      ...input,
      minimumSpendCatering: minimumSpendCatering,
      wharf: input?.wharf?.map((item) => ({
        wharf: {
          id: Number(item.id),
        },
        price: item.price,
      })),
      foodAndBeverages: input.foodAndBeverages
        ? {
            ...(() => {
              const { minimumSpendCatering, ...rest } = input.foodAndBeverages;
              return rest;
            })(),

            cateringMenus: (input.foodAndBeverages.cateringMenus ?? []).map((menu) => ({
              cateringMenu: { id: menu?.cateringMenu?.id ?? menu?.id },
            })),

            cateringAvailability: (input.foodAndBeverages.cateringAvailability ?? []).map(
              (item) => ({
                days: Array.isArray(item.days) ? item.days.join(",") : item.days,
                months: Array.isArray(item.months) ? item.months.join(",") : item.months,
                min: item.min,
                max: item.max,
                price: item.price,
                description: item.description,
                priceType: item.priceType,
                startTime: item.startTime,
                endTime: item.endTime,
              })
            ),

            beverageMenus: (input.foodAndBeverages.beverageMenus ?? []).map((menu) => ({
              beverageMenu: { id: menu.id },
            })),

            beverageAvailability: (input.foodAndBeverages.beverageAvailability ?? []).map(
              (item) => ({
                days: Array.isArray(item.days) ? item.days.join(",") : item.days,
                months: Array.isArray(item.months) ? item.months.join(",") : item.months,
                min: item.min,
                max: item.max,
                price: item.price,
                description: item.description,
                priceType: item.priceType,
                startTime: item.startTime,
                endTime: item.endTime,
              })
            ),
          }
        : undefined,

      packagesAndTickets: input?.packagesAndTickets?.map((item) => ({
        ...item,
        services: item.services
          ?.filter((service) => service.extra?.id !== 0)
          .map((service) => ({
            serviceName: service.serviceName,
            quantity: service.quantity,
            description: service.description,
            extra: service.extra,
          })),
        pickupWharf: Number(item.pickupWharf.id),
        dropoffWharf: Number(item.dropoffWharf.id),
        wharfs: item.wharfs?.map((wharf) => ({
          wharf: {
            id: Number(wharf.wharf.id),
          },
          Time: wharf.Time,
          type: wharf.type,
        })),
      })),
    };

    const result = await ky.post<BaseResponse<Vessel>>("/vessels", {
      data: transformedInput,
    });
    return result.data;
  }),
  update: protectedProcedure.input(updateVesselSchema).mutation(async ({ input }) => {
    const data = omit(input, ["documentId"]);

    const minimumSpendCatering = input.foodAndBeverages?.minimumSpendCatering ?? 0;
    const transformedInput = {
      ...data,
      minimumSpendCatering: minimumSpendCatering,
      wharf: input?.wharf?.map((item) => ({
        wharf: {
          id: Number(item.id),
        },
        price: item.price,
      })),
      foodAndBeverages: input.foodAndBeverages
        ? {
            ...omit(input.foodAndBeverages, ["minimumSpendCatering"]),

            cateringMenus: (input.foodAndBeverages.cateringMenus ?? []).map((menu) => ({
              cateringMenu: { id: menu?.cateringMenu?.id ?? menu?.id },
            })),

            cateringAvailability: (input.foodAndBeverages.cateringAvailability ?? []).map(
              (item) => ({
                days: Array.isArray(item.days) ? item.days.join(",") : item.days,
                months: Array.isArray(item.months) ? item.months.join(",") : item.months,
                min: item.min,
                max: item.max,
                price: item.price,
                description: item.description,
                priceType: item.priceType,
                startTime: item.startTime,
                endTime: item.endTime,
              })
            ),

            beverageMenus: (input.foodAndBeverages.beverageMenus ?? []).map((menu) => ({
              beverageMenu: { id: menu.id },
            })),

            beverageAvailability: (input.foodAndBeverages.beverageAvailability ?? []).map(
              (item) => ({
                days: Array.isArray(item.days) ? item.days.join(",") : item.days,
                months: Array.isArray(item.months) ? item.months.join(",") : item.months,
                min: item.min,
                max: item.max,
                price: item.price,
                description: item.description,
                priceType: item.priceType,
                startTime: item.startTime,
                endTime: item.endTime,
              })
            ),
          }
        : undefined,

      packagesAndTickets: input?.packagesAndTickets?.map((item) => ({
        ...item,
        services: item.services
          ?.filter((service) => service.extra?.id !== 0)
          .map((service) => ({
            serviceName: service.serviceName,
            quantity: service.quantity,
            description: service.description,
            extra: service.extra,
          })),
        pickupWharf: Number(item.pickupWharf.id),
        dropoffWharf: Number(item.dropoffWharf.id),
        wharfs: item.wharfs?.map((wharf) => ({
          wharf: {
            id: Number(wharf.wharf.id),
          },
          Time: wharf.Time,
          type: wharf.type,
        })),
      })),
    };
    const result = await ky.put<BaseResponse<Vessel>>(`/vessels/${input.documentId}`, {
      data: transformedInput,
    });
    return result.data;
  }),
  delete: protectedProcedure
    .input(deleteVesselSchema)
    .mutation(async ({ input }) => ky.delete<null>(`/vessels/${input.documentId}`)),

  updateStatus: protectedProcedure.input(z.any()).mutation(async ({ input }) => {
    const { documentId, ...rest } = input;
    const body = { data: rest };
    const result = await ky.put<BaseResponse<Vessel>>(`/vessels/${input.documentId}`, body);
    return result.data;
  }),

  listWithPost: protectedProcedure.input(queryVesselSchema).query(async ({ input }) => {
    const queryObj: Record<string, unknown> = {
      pagination: buildPagination(input.pagination?.pageIndex, input.pagination?.pageSize),
      sort: buildSort(input.sort?.sortBy, input.sort?.sortOrder),
      filters: buildFilters(input.filters),
      populate: ["vesselPosts"],
    };
    const query = qs.stringify(queryObj, { addQueryPrefix: true });
    const result = await ky.get<BaseResponse<GetVesselAndVesselPost[]>>(`/vessels`, {
      searchParams: query,
    });
    return result;
  }),
});
