import { createTRPCRouter, protectedProcedure } from "@admin/server/api/trpc";
import { ky } from "@admin/services/ky";
import { TRPCError } from "@trpc/server";
import { Role } from "@workspace/schemas/role";
import { roleEnumSchema } from "@workspace/schemas/user";
import { z } from "zod";

export const roleRouter = createTRPCRouter({
  list: protectedProcedure.query(() => ky.get<{ roles: Role[] }>("users-permissions/roles")),
  getByType: protectedProcedure
    .input(z.object({ type: roleEnumSchema }))
    .query(async ({ input }) => {
      const result = await ky.get<{ roles: Role[] }>("users-permissions/roles");
      const filteredRoles = result.roles.find((role) => role.type === input.type);
      if (!filteredRoles) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Role not found",
        });
      }
      return filteredRoles;
    }),
});
