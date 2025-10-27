import { ky } from "@admin/services/ky";
import { BaseResponse } from "@workspace/schemas/api-response";
import { BaseMenuConfig } from "@workspace/schemas/menu-config";

import {
  createMenuConfigARule,
  createMenuConfigAvailability,
  deleteMenuConfigSchema,
  getMenuConfigByIdSchema,
  updateMenuConfigARule,
  updateMenuConfigAvailability,
} from "../schemas/menu-config";
import { createTRPCRouter } from "../trpc";
import { protectedProcedure } from "../trpc";

export const menuConfigRouter = createTRPCRouter({
  getById: protectedProcedure
    .input(getMenuConfigByIdSchema)
    .query(async ({ input }) =>
      ky.get<BaseResponse<BaseMenuConfig>>(`menu-configurations/${input.documentId}`)
    ),

  create_availability: protectedProcedure
    .input(createMenuConfigAvailability)
    .mutation(async ({ input }) => {
      const body = { data: input };
      const result = await ky.post<BaseResponse<BaseMenuConfig>>("menu-configurations", body);
      return result.data;
    }),

  update_availability: protectedProcedure
    .input(updateMenuConfigAvailability)
    .mutation(async ({ input }) => {
      const { documentId, ...rest } = input;
      const body = { data: rest };
      const result = await ky.put<BaseResponse<BaseMenuConfig>>(
        `/menu-configurations/${documentId}`,
        body
      );
      return result.data;
    }),
  delete: protectedProcedure
    .input(deleteMenuConfigSchema)
    .mutation(async ({ input }) =>
      ky.delete<BaseResponse<BaseMenuConfig>>(`/menu-configurations/${input.documentId}`)
    ),

  //without price
  create_rule: protectedProcedure.input(createMenuConfigARule).mutation(async ({ input }) => {
    const body = { data: input };
    const result = await ky.post<BaseResponse<BaseMenuConfig>>("menu-configurations", body);
    return result.data;
  }),
  update_rule: protectedProcedure.input(updateMenuConfigARule).mutation(async ({ input }) => {
    const { documentId, ...rest } = input;
    const body = { data: rest };
    const result = await ky.put<BaseResponse<BaseMenuConfig>>(
      `/menu-configurations/${documentId}`,
      body
    );
    return result.data;
  }),
});
