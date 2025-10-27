import { ky } from "@admin/services/ky";
import { BaseResponse } from "@workspace/schemas/api-response";
import { BaseMenuChef } from "@workspace/schemas/menu-chef";

import {
  createChefPrice,
  createChefRequirement,
  createMinimumRequiredCharter,
  deleteMenuChefSchema,
  getMenuChefByIdSchema,
  updateChefPrice,
  updateChefRequirement,
  updateMinimumRequiredCharter,
} from "../schemas/menu-chef";
import { createTRPCRouter } from "../trpc";
import { protectedProcedure } from "../trpc";

export const menuChefRouter = createTRPCRouter({
  getById: protectedProcedure
    .input(getMenuChefByIdSchema)
    .query(async ({ input }) =>
      ky.get<BaseResponse<BaseMenuChef>>(`menu-chef-configs/${input.documentId}`)
    ),

  //minimum
  create_minimum: protectedProcedure
    .input(createMinimumRequiredCharter)
    .mutation(async ({ input }) => {
      const body = { data: input };
      const result = await ky.post<BaseResponse<BaseMenuChef>>("menu-chef-configs", body);
      return result.data;
    }),

  update_minimum: protectedProcedure
    .input(updateMinimumRequiredCharter)
    .mutation(async ({ input }) => {
      const { documentId, ...rest } = input;
      const body = { data: rest };
      const result = await ky.put<BaseResponse<BaseMenuChef>>(
        `/menu-chef-configs/${documentId}`,
        body
      );
      return result.data;
    }),
  delete: protectedProcedure
    .input(deleteMenuChefSchema)
    .mutation(async ({ input }) =>
      ky.delete<BaseResponse<BaseMenuChef>>(`/menu-chef-configs/${input.documentId}`)
    ),

  //chef price
  create_price: protectedProcedure.input(createChefPrice).mutation(async ({ input }) => {
    const body = { data: input };
    const result = await ky.post<BaseResponse<BaseMenuChef>>("menu-chef-configs", body);
    return result.data;
  }),
  update_price: protectedProcedure.input(updateChefPrice).mutation(async ({ input }) => {
    const { documentId, ...rest } = input;
    const body = { data: rest };
    const result = await ky.put<BaseResponse<BaseMenuChef>>(
      `/menu-chef-configs/${documentId}`,
      body
    );
    return result.data;
  }),

  //chef requirement
  create_requirement: protectedProcedure
    .input(createChefRequirement)
    .mutation(async ({ input }) => {
      const body = { data: input };
      const result = await ky.post<BaseResponse<BaseMenuChef>>("menu-chef-configs", body);
      return result.data;
    }),
  update_requirement: protectedProcedure
    .input(updateChefRequirement)
    .mutation(async ({ input }) => {
      const { documentId, ...rest } = input;
      const body = { data: rest };
      const result = await ky.put<BaseResponse<BaseMenuChef>>(
        `/menu-chef-configs/${documentId}`,
        body
      );
      return result.data;
    }),
});
