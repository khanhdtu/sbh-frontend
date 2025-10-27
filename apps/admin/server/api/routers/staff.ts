import { createTRPCRouter, protectedProcedure } from "@admin/server/api/trpc";
import { ky } from "@admin/services/ky";
import { BaseResponse, StaffOption } from "@workspace/schemas/api-response";
import { Staff } from "@workspace/schemas/staff";
import qs from "qs";

import { queryStaffSchema, updateStaffStatusSchema } from "../schemas/staff";
import {
  createStaffSchema,
  deleteStaffSchema,
  getStaffByIdSchema,
  updateStaffSchema,
} from "../schemas/staff";

const buildPagination = (pageIndex?: number, pageSize?: number) => ({
  page: (pageIndex ?? 0) + 1,
  pageSize,
});

const buildSort = (sortBy?: string, sortOrder?: string) =>
  sortBy && sortOrder ? [`${sortBy}:${sortOrder}`] : [`createdAt:desc`];

const buildQueryFilter = (query?: string) =>
  query
    ? {
        $or: [{ name: { $containsi: query } }],
        $and: [{ type: { $eq: "STAFF" } }],
      }
    : {
        $and: [{ type: { $eq: "STAFF" } }],
      };

const buildFilters = (filters?: { name?: string }) => {
  if (!filters) return undefined;

  const filterConditions = [buildQueryFilter(filters.name)].filter(Boolean);

  return filterConditions.length > 0 ? { $and: filterConditions } : undefined;
};

const toUpperSnakeCase = (str: string) => {
  return str
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .replace(/[\s\-_]+/g, "_")
    .toUpperCase();
};

export const staffRouter = createTRPCRouter({
  getAll: protectedProcedure.query(async () => {
    const query = qs.stringify(
      {
        pagination: {
          pageSize: 1000,
        },
        sort: ["name:asc"],
      },
      { addQueryPrefix: true }
    );

    const response = await ky.get<BaseResponse<Staff[]>>(`staffs${query}`);
    return response;
  }),

  list: protectedProcedure.input(queryStaffSchema).query(async ({ input }) => {
    const queryObj: Record<string, unknown> = {
      pagination: buildPagination(input.pagination?.pageIndex, input.pagination?.pageSize),
      sort: buildSort(input.sort?.sortBy, input.sort?.sortOrder),
      filters: buildFilters(input.filters),
    };
    const query = qs.stringify(queryObj, { addQueryPrefix: true });
    return await ky.get<BaseResponse<Staff[]>>(`staffs${query}`);
  }),

  listStaffOption: protectedProcedure.query(async () => {
    const queryObj: Record<string, unknown> = {
      pagination: buildPagination(0, 500),
      sort: buildSort("id", "asc"),
      filters: {
        $and: [{ isActive: { $eq: "true" } }],
      },
    };
    const query = qs.stringify(queryObj, { addQueryPrefix: true });
    return await ky.get<BaseResponse<StaffOption[]>>(`staffs${query}`);
  }),

  listOnlyStaffOption: protectedProcedure.query(async () => {
    const queryObj: Record<string, unknown> = {
      pagination: buildPagination(0, 500),
      sort: buildSort("id", "asc"),
      filters: {
        $and: [
          {
            isActive: { $eq: "true" },
            type: { $eq: "STAFF" },
          },
        ],
      },
    };
    const query = qs.stringify(queryObj, { addQueryPrefix: true });
    return await ky.get<BaseResponse<StaffOption[]>>(`staffs${query}`);
  }),

  getById: protectedProcedure.input(getStaffByIdSchema).query(async ({ input }) => {
    return await ky.get<BaseResponse<Staff>>(`staffs/${input.documentId}`);
  }),

  create: protectedProcedure.input(createStaffSchema).mutation(async ({ input }) => {
    const body = {
      data: {
        name: input.name,
        key: toUpperSnakeCase(input.name),
      },
    };
    const result = await ky.post<BaseResponse<Staff>>(`staffs`, body);
    return result.data;
  }),

  update: protectedProcedure.input(updateStaffSchema).mutation(async ({ input }) => {
    const { documentId, ...rest } = input;
    const body = { data: rest };
    const result = await ky.put<BaseResponse<Staff>>(`staffs/${documentId}`, body);
    return result.data;
  }),

  update_status: protectedProcedure.input(updateStaffStatusSchema).mutation(async ({ input }) => {
    const { documentId, ...rest } = input;
    const body = { data: rest };
    const result = await ky.put<BaseResponse<Staff>>(`/staffs/${documentId}`, body);
    return result.data;
  }),

  delete: protectedProcedure.input(deleteStaffSchema).mutation(async ({ input }) => {
    return await ky.delete(`staffs/${input.documentId}`);
  }),
});
