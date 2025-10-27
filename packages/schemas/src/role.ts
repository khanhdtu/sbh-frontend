import { z } from "zod";

import { permissionSchema } from "./permission";

export enum RoleType {
  SBHStaff = "sbh_staff",
  ServiceProvider = "service_provider",
  VesselManager = "vessel_manager",
  SEOStaff = "seo_staff",
  Admin = "admin",
  SuperAdmin = "super_admin",
  Client = "client",
  Guest = "guest",
}

export const roleEnumSchema = z.nativeEnum(RoleType);

export const RoleMap = {
  [RoleType.Client]: "Client",
  [RoleType.SBHStaff]: "SBH Staff",
  [RoleType.ServiceProvider]: "Service Provider",
  [RoleType.VesselManager]: "Vessel Manager",
  [RoleType.SEOStaff]: "SEO Staff",
  [RoleType.Admin]: "Admin",
  [RoleType.SuperAdmin]: "Super Admin",
};

export const RoleOptions = Object.entries(RoleMap).map(([key, value]) => ({
  label: value,
  value: key,
}));

export const roleSchema = z.object({
  id: z.number(),
  documentId: z.string(),
  name: z.string(),
  description: z.string(),
  type: z.string(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  publishedAt: z.string().datetime(),
  locale: z.null(),
  permissions: z.array(permissionSchema),
});
export type Role = z.infer<typeof roleSchema>;
