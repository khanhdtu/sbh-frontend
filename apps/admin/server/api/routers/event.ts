import { createTRPCRouter, protectedProcedure } from "@admin/server/api/trpc";
import { ky } from "@admin/services/ky";
import { BaseResponse } from "@workspace/schemas/api-response";
import { Event } from "@workspace/schemas/event";
import qs from "qs";
import { z } from "zod";

import {
  createAllEventSchema,
  createEventSchema,
  deleteEventSchema,
  getEventByIdSchema,
  queryEventSchema,
  updateEventSchema,
} from "../schemas/event";

const buildPagination = (pageIndex?: number, pageSize?: number) => ({
  page: (pageIndex ?? 0) + 1,
  pageSize,
});

const buildSort = (sortBy?: string, sortOrder?: string) =>
  sortBy && sortOrder ? [`${sortBy}:${sortOrder}`] : [`createdAt:desc`];

const buildQueryFilter = (field: string, value?: string) =>
  value
    ? field === "eventName"
      ? { [field]: { $contains: value } }
      : { [field]: { $eq: value } }
    : undefined;

const buildFilters = (filters?: { eventName?: string; year?: string; event?: string }) => {
  if (!filters) return undefined;

  // Decode values to handle special characters (', space, etc.)
  const decodedFilters = Object.fromEntries(
    Object.entries(filters).map(([k, v]) => [k, v ? decodeURIComponent(v) : v])
  ) as typeof filters;

  const filterConditions = [
    decodedFilters.eventName
      ? !isNaN(new Date(decodedFilters.eventName).getDate())
        ? {
            $and: [
              {
                start_date: {
                  $lte: new Date(decodedFilters.eventName.toString()).toISOString().split("T")[0],
                },
              },
              {
                end_date: {
                  $gte: new Date(decodedFilters.eventName.toString()).toISOString().split("T")[0],
                },
              },
            ],
          }
        : { event_name: { $containsi: decodedFilters.eventName } }
      : undefined,
    decodedFilters.year && decodedFilters.year !== "All"
      ? { year: decodedFilters.year }
      : undefined,
  ].filter(Boolean);

  return filterConditions.length > 0 ? { $and: filterConditions } : undefined;
};

export const eventRouter = createTRPCRouter({
  get_all: protectedProcedure
    .input(
      z
        .object({
          type: z.string().optional(),
        })
        .optional()
    )
    .query(async ({ input }) => {
      const queryObj: Record<string, any> = {};

      if (input?.type) {
        queryObj.filters = {
          type: input.type,
        };
      }

      const query = qs.stringify(queryObj, { addQueryPrefix: true });

      const result = await ky.get<BaseResponse<Event[]>>(`/event-and-holidays${query}`);

      return result;
    }),
  list: protectedProcedure.input(queryEventSchema).query(async ({ input }) => {
    const queryObj: Record<string, unknown> = {
      pagination: buildPagination(input.pagination?.pageIndex, input.pagination?.pageSize),
      sort: buildSort(input.sort?.sortBy, input.sort?.sortOrder),
      filters: buildFilters(input.filters),
      // populate: ["eligible_vessels"],
    };
    const query = qs.stringify(queryObj, { addQueryPrefix: true });
    const result = await ky.get<BaseResponse<Event[]>>(`/event-and-holidays${query}`);
    return result;
  }),
  getById: protectedProcedure
    .input(getEventByIdSchema)
    .query(async ({ input }) =>
      ky.get<BaseResponse<Event>>(`/event-and-holidays/${input.documentId}`)
    ),
  create: protectedProcedure.input(createEventSchema).mutation(async ({ input }) => {
    const body = { data: input };
    const result = await ky.post<BaseResponse<Event>>("/event-and-holidays", body);
    return result.data;
  }),
  update: protectedProcedure.input(updateEventSchema).mutation(async ({ input }) => {
    const { documentId, ...rest } = input;
    const body = { data: rest };
    const result = await ky.put<BaseResponse<Event>>(
      `/event-and-holidays/${input.documentId}`,
      body
    );
    return result.data;
  }),
  delete: protectedProcedure
    .input(deleteEventSchema)
    .mutation(async ({ input }) => ky.delete<null>(`/event-and-holidays/${input.documentId}`)),
  createAll: protectedProcedure.input(createAllEventSchema).mutation(async ({ input }) => {
    const result = await ky.post<BaseResponse<any>>("/event-and-holidays/create-all", input);
    return result.data;
  }),
});
