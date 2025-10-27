import { paginationSchema, safeTypeSortSchema } from "@workspace/schemas/query";
import { userSchema, userStatusSchema } from "@workspace/schemas/user";
import { z } from "zod";

const allowedSortField = userSchema.pick({
  createdAt: true,
  name: true,
  email: true,
  phone: true,
});

export type AllowedSortField = z.infer<typeof allowedSortField>;

export const queryAdminSchema = z.object({
  pagination: paginationSchema,
  sort: safeTypeSortSchema(allowedSortField).default({
    sortBy: "createdAt",
    sortOrder: "desc",
  }),
  filters: z.object({
    query: z.string().optional(),
    role: z.number().optional(),
    status: userStatusSchema.optional(),
  }),
});
export type QueryAdmin = z.infer<typeof queryAdminSchema>;

export const getAdminByIdSchema = userSchema.pick({ id: true });
export type GetAdminById = z.infer<typeof getAdminByIdSchema>;

export const adminFormSchema = userSchema
  .pick({
    name: true,
    email: true,
    phone: true,
  })
  .extend({
    role: z.number({
      message: "Role is required",
    }),
  });

export type AdminForm = z.infer<typeof adminFormSchema>;

export const createAdminSchema = adminFormSchema;

export const updateAdminSchema = adminFormSchema
  .partial()
  .merge(userSchema.pick({ id: true, activated: true }).partial());

export const deleteAdminSchema = userSchema.pick({ id: true });

export const resendInvitationSchema = userSchema.pick({ id: true });
