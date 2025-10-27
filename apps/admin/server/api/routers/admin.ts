import { createTRPCRouter, protectedProcedure } from "@admin/server/api/trpc";
import { ky } from "@admin/services/ky";
import { TRPCError } from "@trpc/server";
import { BaseResponse, RoleType, User } from "@workspace/schemas/api-response";
import qs from "qs";

import {
  createAdminSchema,
  deleteAdminSchema,
  getAdminByIdSchema,
  queryAdminSchema,
  resendInvitationSchema,
  updateAdminSchema,
} from "../schemas/admin";

const buildPagination = (pageIndex?: number, pageSize?: number) => ({
  page: (pageIndex ?? 0) + 1,
  pageSize,
});

const buildSort = (sortBy?: string, sortOrder?: string) =>
  sortBy && sortOrder ? [`${sortBy}:${sortOrder}`] : undefined;

const buildQueryFilter = (query?: string) =>
  query
    ? {
        $or: [
          { name: { $containsi: query } },
          { phone: { $containsi: query } },
          { email: { $containsi: query } },
        ],
      }
    : undefined;

const buildRoleFilter = (role?: number) => {
  if (role) {
    return {
      role: { id: { $eq: role } },
    };
  }
  return undefined;
};

const buildStatusFilter = (status?: string) => {
  if (!status) return undefined;

  const filters: Record<string, unknown> = {};

  switch (status) {
    case "activated":
      filters.$and = [{ activated: { $eq: true } }, { confirmed: { $eq: true } }];
      break;
    case "deactivated":
      filters.$and = [{ activated: { $eq: false } }, { confirmed: { $eq: true } }];
      break;
    case "pendingActivation":
      filters.$and = [
        { confirmed: { $eq: false } },
        {
          $or: [
            { confirmationExpiry: { $gt: new Date() } },
            { confirmationExpiry: { $null: true } },
          ],
        },
      ];
      break;
    case "invitationExpired":
      filters.$and = [{ confirmed: { $eq: false } }, { confirmationExpiry: { $lt: new Date() } }];
      break;
  }

  return filters;
};

const buildFilters = (filters?: { query?: string; role?: number; status?: string }) => {
  if (!filters) return undefined;

  const filterConditions = [
    buildQueryFilter(filters.query),
    buildRoleFilter(filters.role),
    buildStatusFilter(filters.status),
  ].filter(Boolean);

  return filterConditions.length > 0 ? { $and: filterConditions } : undefined;
};

export const adminRouter = createTRPCRouter({
  list: protectedProcedure.input(queryAdminSchema).query(async ({ input }) => {
    const queryObj: Record<string, unknown> = {
      pagination: buildPagination(input.pagination?.pageIndex, input.pagination?.pageSize),
      sort: buildSort(input.sort?.sortBy, input.sort?.sortOrder),
      filters: buildFilters(input.filters),
      populate: ["role"],
    };

    const query = qs.stringify(queryObj);
    const result = await ky.get<BaseResponse<User[]>>("user/admin", {
      searchParams: query,
    });
    return result;
  }),
  getById: protectedProcedure
    .input(getAdminByIdSchema)
    .query(async ({ input }) => ky.get<User>(`users/${input.id}?populate=role`)),
  create: protectedProcedure.input(createAdminSchema).mutation(async ({ input }) => {
    // check if email is already in use
    const filters = {
      email: {
        $eq: input.email,
      },
    };
    const emailInUse = await ky.get<User[]>("users", {
      searchParams: qs.stringify({ filters }),
    });
    if (emailInUse.length > 0) {
      throw new TRPCError({ code: "BAD_REQUEST", message: "EmailAlreadyInUse" });
    }

    const password = Math.random().toString(36).slice(-8);
    const result = await ky.post<BaseResponse<User>>("users", {
      ...input,
      username: input.email,
      password,
      role: input.role,
    });
    return result;
  }),
  update: protectedProcedure.input(updateAdminSchema).mutation(async ({ input }) => {
    const user = await ky.get<User>(`users/${input.id}`);
    if (user.email !== input.email) {
      const filters = {
        email: {
          $eq: input.email,
        },
      };
      const emailInUse = await ky.get<User[]>("users", {
        searchParams: qs.stringify({ filters }),
      });
      if (emailInUse.length > 0) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "EmailAlreadyInUse" });
      }

      await ky.put<BaseResponse<User>>(`users/${input.id}`, {
        ...input,
        username: input.email,
        confirmed: false,
      });
      await ky.post(`users/${input.id}/resend-confirmation-email`);
    } else {
      await ky.put<BaseResponse<User>>(`users/${input.id}`, input);
    }
  }),
  delete: protectedProcedure
    .input(deleteAdminSchema)
    .mutation(async ({ input }) => ky.delete<BaseResponse<User>>(`users/${input.id}`)),
  resendInvitation: protectedProcedure.input(resendInvitationSchema).mutation(async ({ input }) => {
    const result = await ky.post(`users/${input.id}/resend-confirmation-email`);
    return result;
  }),
  listByRole: protectedProcedure.input(queryAdminSchema).query(async ({ input }) => {
    const queryObj: Record<string, unknown> = {
      pagination: buildPagination(input.pagination?.pageIndex, input.pagination?.pageSize),
      filters: buildFilters(input.filters),
      populate: ["role"],
    };
    const query = qs.stringify(queryObj);
    const result = await ky.get<BaseResponse<User[]>>("user/role", {
      searchParams: query,
    });
    return result;
  }),
});
