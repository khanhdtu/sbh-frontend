import { createTRPCRouter, protectedProcedure } from "@client/server/api/trpc";
import { ky } from "@client/services/ky";
import { BaseResponse } from "@workspace/schemas/api-response";
import { EventHoliday } from "@workspace/schemas/event-holiday";
import qs from "qs";
import { z } from "zod";

import {
  createEventHolidaySchema,
  deleteEventHolidaySchema,
  getEventHolidayByIdSchema,
  queryEventHolidaySchema,
  updateEventHolidaySchema,
} from "../schemas/event-holiday";

const buildPagination = (pageIndex?: number, pageSize?: number) => ({
  page: (pageIndex ?? 0) + 1,
  pageSize,
});

const buildSort = (sortBy?: string, sortOrder?: string) =>
  sortBy && sortOrder ? [`${sortBy}:${sortOrder}`] : [`createdAt:desc`];

const buildQueryFilter = (field: string, value?: string) =>
  value
    ? field === "name"
      ? { [field]: { $contains: value } }
      : { [field]: { $eq: value } }
    : undefined;

const buildFilters = (filters?: { name?: string }) => {
  if (!filters) return undefined;

  // Decode values to handle special characters (', space, etc.)
  const decodedFilters = Object.fromEntries(
    Object.entries(filters).map(([k, v]) => [k, v ? decodeURIComponent(v) : v])
  ) as typeof filters;

  const filterConditions = [
    decodedFilters.name ? { name: { $containsi: decodedFilters.name } } : undefined,
  ].filter(Boolean);

  return filterConditions.length > 0 ? { $and: filterConditions } : undefined;
};

export const eventHolidayRouter = createTRPCRouter({
  get_all: protectedProcedure
    .input(
      z
        .object({
          type: z.union([z.string(), z.array(z.string())]).optional(),
        })
        .optional()
    )
    .query(async ({ input }) => {
      const queryObj: Record<string, any> = {};

      if (input?.type) {
        if (Array.isArray(input.type)) {
          queryObj.filters = {
            type: {
              $in: input.type,
            },
          };
        } else {
          queryObj.filters = {
            type: input.type,
          };
        }
      }

      const query = qs.stringify(queryObj, { addQueryPrefix: true });

      const result = await ky.get<BaseResponse<EventHoliday[]>>(`/event-holidays${query}`);

      return result;
    }),
  list: protectedProcedure.input(queryEventHolidaySchema).query(async ({ input }) => {
    const queryObj: Record<string, unknown> = {
      pagination: buildPagination(input.pagination?.pageIndex, input.pagination?.pageSize),
      sort: buildSort(input.sort?.sortBy, input.sort?.sortOrder),
      filters: buildFilters(input.filters),
    };
    const query = qs.stringify(queryObj, { addQueryPrefix: true });
    const result = await ky.get<BaseResponse<EventHoliday[]>>(`/event-holidays${query}&populate=*`);
    return result;
  }),
  getById: protectedProcedure.input(getEventHolidayByIdSchema).query(async ({ input }) =>
    ky.get<BaseResponse<EventHoliday>>(`/event-holidays/${input.documentId}`, {
      searchParams: {
        populate: "*",
      },
    })
  ),
  create: protectedProcedure.input(createEventHolidaySchema).mutation(async ({ input }) => {
    const body = { data: input };
    const result = await ky.post<BaseResponse<EventHoliday>>("/event-holidays", body);
    return result.data;
  }),
  update: protectedProcedure.input(updateEventHolidaySchema).mutation(async ({ input }) => {
    const { documentId, ...rest } = input;
    const body = { data: rest };
    const result = await ky.put<BaseResponse<EventHoliday>>(
      `/event-holidays/${input.documentId}`,
      body
    );
    return result.data;
  }),
  delete: protectedProcedure
    .input(deleteEventHolidaySchema)
    .mutation(async ({ input }) => ky.delete<null>(`/event-holidays/${input.documentId}`)),
});
