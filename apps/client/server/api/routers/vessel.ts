import { createTRPCRouter, protectedProcedure, publicProcedure } from "@client/server/api/trpc";
import { ky } from "@client/services/ky";
import { BaseResponse } from "@workspace/schemas/api-response";
import { addDays, parseISO, setHours, setMinutes } from "date-fns";
import { calendar_v3 } from "googleapis";
import qs from "qs";
import { z } from "zod";

import {
  GetVesselAndVesselPost,
  getVesselByIdSchema,
  queryVesselSchema,
  vesselAdvancedSearchSchema,
} from "../schemas/vessel/vessel";
import { calendarRouter } from "./calendar";

const buildPagination = (pageIndex?: number, pageSize?: number) => ({
  page: (pageIndex ?? 0) + 1,
  pageSize,
});

const buildSort = (sortBy?: string, sortOrder?: string) => {
  if (!sortBy || !sortOrder) return [`createdAt:desc`];

  // Map frontend sort options to backend field names
  const sortMapping: Record<string, string> = {
    "price-asc": "hourlyRateRules.pricePerHour:asc",
    "price-desc": "hourlyRateRules.pricePerHour:desc",
    "name-asc": "vesselName:asc",
    "name-desc": "vesselName:desc",
  };

  // If it's a mapped sort option, return the mapped value
  if (sortMapping[sortBy]) {
    return [sortMapping[sortBy]];
  }

  // Otherwise, use the original sortBy and sortOrder
  return [`${sortBy}:${sortOrder}`];
};

const buildFilters = (filters?: {
  search?: string | undefined;
  vesselStatus?: string | undefined;
  vesselSearchForm?:
    | {
        numberOfGuest?: number | undefined;
        maxHireRatePerHour?: number | undefined;
        date?: Date | undefined;
        time?: string | undefined;
        boatType?: string | undefined;
        bucksOrHens?: string | undefined;
        catering?: string | undefined;
        beverage?: string | undefined;
        vesselName?: string | undefined;
        event?: string | undefined;
        eventPost?: string | undefined;
      }
    | undefined;
}) => {
  if (!filters) return undefined;

  const filterConditions = [
    filters.vesselSearchForm?.vesselName
      ? {
          $or: [{ vesselName: { $containsi: filters.vesselSearchForm.vesselName } }],
        }
      : undefined,
    filters.search
      ? {
          $or: [{ vesselName: { $containsi: filters.search } }],
        }
      : undefined,
    filters.vesselStatus && filters.vesselStatus !== "All"
      ? { vesselStatus: filters.vesselStatus }
      : undefined,
    filters.vesselSearchForm?.numberOfGuest !== 0
      ? {
          vesselPosts: {
            capacity: {
              $gte: filters.vesselSearchForm?.numberOfGuest,
            },
          },
        }
      : undefined,
    // filters.vesselSearchForm?.numberOfGuest !== 0
    //   ? {
    //       hourlyRateRules: {
    //         minGuest: {
    //           $lte: filters.vesselSearchForm?.numberOfGuest,
    //         },
    //       },
    //     }
    //   : undefined,
    filters.vesselSearchForm?.maxHireRatePerHour !== 0
      ? {
          hourlyRateRules: {
            maxCharter: {
              $lte: filters.vesselSearchForm?.maxHireRatePerHour,
            },
          },
        }
      : undefined,
    filters.vesselSearchForm?.boatType
      ? {
          type: {
            $eq: filters.vesselSearchForm?.boatType,
          },
        }
      : undefined,
    filters.vesselSearchForm?.catering && filters.vesselSearchForm.catering !== "ALL"
      ? filters.vesselSearchForm.catering === "BYO"
        ? {
            foodAndBeverages: {
              byoCateringAllowed: true,
            },
          }
        : {
            foodAndBeverages: {
              cateringServicesAvailable: true,
            },
          }
      : undefined,

    filters.vesselSearchForm?.beverage && filters.vesselSearchForm.beverage !== "ALL"
      ? filters.vesselSearchForm.beverage === "BYO"
        ? {
            foodAndBeverages: {
              byoBeveragesAllowed: true,
            },
          }
        : {
            foodAndBeverages: {
              beveragePackagesAvailable: true,
            },
          }
      : undefined,

    filters.vesselSearchForm?.bucksOrHens && filters.vesselSearchForm.bucksOrHens !== "ALL"
      ? filters.vesselSearchForm.bucksOrHens === "BUCKS"
        ? {
            bucksPartiesAllowed: true,
          }
        : {
            hensPartiesAllowed: true,
          }
      : undefined,
    filters.vesselSearchForm?.event
      ? {
          packagesAndTickets: {
            type: { $eq: "PACKAGE" },
            eventAndHoliday: {
              id: { $eq: filters.vesselSearchForm.event },
            },
          },
        }
      : undefined,
  ].filter(Boolean);

  return filterConditions.length > 0 ? { $and: filterConditions } : undefined;
};

// Function to build advanced search filters based on hourlyRateRules
const buildAdvancedSearchFilters = (input: {
  status?: string;
  day?: number;
  month?: number;
  charterDuration?: number;
  guestAmount?: number;
}) => {
  const filterConditions = [];

  // Filter by status
  if (input.status && input.status !== "All") {
    filterConditions.push({ vesselStatus: input.status });
  }

  // Filter by hourlyRateRules if any of the time/guest criteria are provided
  if (input.day || input.month || input.charterDuration || input.guestAmount) {
    const hourlyRateRuleConditions = [];

    // Filter by day (convert day of month to day of week name)
    if (input.day && input.month) {
      // Create a date object to get the day of week
      const date = new Date(2025, input.month - 1, input.day); // month is 0-based in Date constructor
      const dayNames = [
        "sunday",
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
        "saturday",
      ];
      const dayName = dayNames[date.getDay()];
      hourlyRateRuleConditions.push({
        hourlyRateRules: {
          days: { $containsi: dayName },
        },
      });
    }

    // Filter by month (convert month number to month name)
    if (input.month) {
      const monthNames = [
        "january",
        "february",
        "march",
        "april",
        "may",
        "june",
        "july",
        "august",
        "september",
        "october",
        "november",
        "december",
      ];
      const monthName = monthNames[input.month - 1]; // Convert 1-based to 0-based index
      hourlyRateRuleConditions.push({
        hourlyRateRules: {
          months: { $containsi: monthName },
        },
      });
    }

    // Filter by charter duration range
    if (input.charterDuration) {
      hourlyRateRuleConditions.push({
        hourlyRateRules: {
          minCharter: { $lte: input.charterDuration },
        },
      });
      hourlyRateRuleConditions.push({
        hourlyRateRules: {
          maxCharter: { $gte: input.charterDuration },
        },
      });
    }

    // Filter by guest amount range
    if (input.guestAmount) {
      hourlyRateRuleConditions.push({
        hourlyRateRules: {
          minGuest: { $lte: input.guestAmount },
        },
      });
      hourlyRateRuleConditions.push({
        hourlyRateRules: {
          maxGuest: { $gte: input.guestAmount },
        },
      });
    }

    // Combine all hourlyRateRule conditions with AND
    if (hourlyRateRuleConditions.length > 0) {
      filterConditions.push({ $and: hourlyRateRuleConditions });
    }
  }

  return filterConditions.length > 0 ? { $and: filterConditions } : undefined;
};

export const vesselRouter = createTRPCRouter({
  list: publicProcedure.input(queryVesselSchema).query(async ({ input }) => {
    const queryObj: Record<string, unknown> = {
      pagination: buildPagination(input.pagination?.pageIndex, input.pagination?.pageSize),
      sort: buildSort(input.sort?.sortBy, input.sort?.sortOrder),
      filters: buildFilters(input.filters),
    };
    const query = qs.stringify(queryObj, { addQueryPrefix: true });
    const result = await ky.get<BaseResponse<GetVesselAndVesselPost[]>>(`/vessels`, {
      searchParams: query,
    });
    return result;
  }),
  getById: publicProcedure.input(getVesselByIdSchema).query(async ({ input }) => {
    if (!input.documentId) return null;
    const relatedSuffixes = [
      "events",
      "events.datetimes",
      "qtyOrSpendingRule",
      "menuAvailability",
      "menuItems",
      "menuItems.image",
      "chefPrice",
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
      "vesselPosts.files",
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
    const result = await ky.get<BaseResponse<GetVesselAndVesselPost>>(
      `/vessels/${input.documentId}${query}`
    );
    return result.data;
  }),

  listLatest: publicProcedure.input(queryVesselSchema).query(async ({ input, ctx }) => {
    const queryObj: Record<string, unknown> = {
      pagination: buildPagination(input.pagination?.pageIndex, input.pagination?.pageSize),
      sort: buildSort(input.sort?.sortBy, input.sort?.sortOrder),
      filters: buildFilters(input.filters),
      populate: [
        "vesselPosts.files",
        "hourlyRateRules",
        "foodAndBeverages",
        "foodAndBeverages.cateringMenus",
        "foodAndBeverages.cateringMenus.cateringMenu",
        "foodAndBeverages.cateringMenus.cateringMenu.menuItems",
        "foodAndBeverages.cateringMenus.cateringMenu.menuItems.subItems",
        "foodAndBeverages.cateringMenus.cateringMenu.menuItems.subItems.subCateringMenu",
        "foodAndBeverages.cateringMenus.cateringMenu.menuItems.subItems.subCateringMenu.menuItems",
        "packagesAndTickets.eventAndHoliday",
      ],
    };
    const query = qs.stringify(queryObj, { addQueryPrefix: true });

    const result = await ky.get<BaseResponse<GetVesselAndVesselPost[]>>(`/vessels`, {
      searchParams: query,
    });

    const caller = calendarRouter.createCaller(ctx);
    const calendarUrls = result.data.map((vessel) => vessel.googleCalendarURL);

    // Calculate timeMax as 3 days from today
    const timeMax = addDays(new Date(), 3).toISOString();

    const calendarEvents = await Promise.all(
      calendarUrls.filter(Boolean).map(async (url) => {
        try {
          return await caller.listEvents({
            url: url!,
            timeMax: timeMax,
          });
        } catch (error) {
          console.warn(`[Calendar] Failed to fetch events for ${url}:`, error);
          return [];
        }
      })
    );

    // Create a map of calendar URL to events
    const calendarEventsMap = new Map<string, calendar_v3.Schema$Events[]>();
    calendarUrls.filter(Boolean).forEach((url, index) => {
      if (url && calendarEvents[index]) {
        calendarEventsMap.set(url, calendarEvents[index]);
      }
    });

    const vesselsWithCalendarEvents = result.data.map((vessel) => {
      const calendarEventsIn3Days = vessel.googleCalendarURL
        ? calendarEventsMap.get(vessel.googleCalendarURL)
        : [];
      return {
        ...vessel,
        calendarEventsIn3Days,
      };
    });
    return { ...result, data: vesselsWithCalendarEvents };
  }),

  search: publicProcedure.input(queryVesselSchema).query(async ({ input }) => {
    const queryObj: Record<string, unknown> = {
      filters: buildFilters(input.filters),
    };
    const query = qs.stringify(queryObj, { addQueryPrefix: true });
    const result = await ky.get<BaseResponse<GetVesselAndVesselPost[]>>(`/vessels`, {
      searchParams: query,
    });
    return result;
  }),

  // Advanced search with hourlyRateRules filtering
  advancedSearch: publicProcedure.input(vesselAdvancedSearchSchema).query(async ({ input }) => {
    const queryObj: Record<string, unknown> = {
      filters: buildAdvancedSearchFilters(input),
      populate: [
        "hourlyRateRules",
        "vesselManager",
        "staffRateRules.requiresStaffs",
        "staffRateRules.type",
        "additionalFees.type",
        "wharf",
        "wharf.wharf",
        "foodAndBeverages",
        "foodAndBeverages.cateringMenus",
        "foodAndBeverages.beverageMenus",
        "additionalServices",
        "additionalServices.extra",
        "serviceRules",
        "serviceRules.event",
        "serviceRules.service",
        "packagesAndTickets",
        "vesselPosts.files",
      ],
    };
    const query = qs.stringify(queryObj, { addQueryPrefix: true });
    const result = await ky.get<BaseResponse<GetVesselAndVesselPost[]>>(`/vessels`, {
      searchParams: query,
    });
    return result;
  }),

  getListOnHomePage: publicProcedure.query(async () => {
    const queryObj: Record<string, unknown> = {
      filters: {
        $and: [
          { vesselStatus: { $eq: "ACTIVATED" } },
          { vesselPosts: { featuredOnHomepage: { $eq: true } } },
        ],
      },
      populate: ["vesselPosts.files", "hourlyRateRules"],
    };

    const query = qs.stringify(queryObj, { addQueryPrefix: true });
    const result = await ky.get<BaseResponse<GetVesselAndVesselPost[]>>(`/vessels`, {
      searchParams: query,
    });
    return result;
  }),
});
