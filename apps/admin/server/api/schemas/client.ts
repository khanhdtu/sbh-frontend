import { paginationSchema, sortSchema, userStatusSchema } from "@workspace/schemas/pagination";
import { userSchema } from "@workspace/schemas/user";
import { z } from "zod";

export const queryClientSchema = z.object({
  pagination: paginationSchema,
  sort: sortSchema.optional(),
  filters: z.object({
    query: z.string().optional(),
    status: userStatusSchema.optional(),
  }),
});
export type QueryClient = z.infer<typeof queryClientSchema>;

export const getClientByIdSchema = userSchema.pick({ id: true });
export type GetClientById = z.infer<typeof getClientByIdSchema>;

export const clientFormSchema = userSchema.pick({
  name: true,
  email: true,
  phone: true,
  companyName: true,
  dateOfBirth: true,
  gender: true,
  homeAddress: true,
});

export type ClientForm = z.infer<typeof clientFormSchema>;

export const createClientSchema = clientFormSchema;

export const updateClientSchema = clientFormSchema
  .partial()
  .merge(userSchema.pick({ id: true, activated: true }).partial());

export const deleteClientSchema = userSchema.pick({ id: true });

export const resendInvitationSchema = userSchema.pick({ id: true });
