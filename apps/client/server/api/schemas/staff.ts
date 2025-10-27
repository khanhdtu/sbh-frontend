import { paginationSchema, sortSchema } from "@workspace/schemas/pagination";
import { staffSchema } from "@workspace/schemas/staff";
import { z } from "zod";

export const queryStaffSchema = z.object({
  pagination: paginationSchema,
  sort: sortSchema.optional(),
  filters: z.object({
    name: z.string().optional(),
  }),
});

export type QueryStaff = z.infer<typeof queryStaffSchema>;

export const getStaffByIdSchema = staffSchema.pick({ documentId: true });

export type GetStaffById = z.infer<typeof getStaffByIdSchema>;

export const staffFormSchema = staffSchema.pick({
  name: true,
});

export type StaffForm = z.infer<typeof staffFormSchema>;

export const createStaffSchema = staffFormSchema;

export type CreateStaff = z.infer<typeof createStaffSchema>;

export const updateStaffSchema = staffFormSchema.extend({
  documentId: z.string(),
});

export type UpdateStaff = z.infer<typeof updateStaffSchema>;

export const updateStaffStatusSchema = staffSchema.pick({
  documentId: true,
  isActive: true,
});
export type UpdateStaffStatus = z.infer<typeof updateStaffStatusSchema>;

export const deleteStaffSchema = staffSchema.pick({ documentId: true });

export type DeleteStaff = z.infer<typeof deleteStaffSchema>;
