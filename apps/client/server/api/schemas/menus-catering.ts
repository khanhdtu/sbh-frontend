import {
  cateringMenuSchema,
  cateringMenuStatusSchema,
  mediaSchema,
  paginationSchema,
  sortSchema,
} from "@workspace/schemas/catering-menu";
import { z } from "zod";

export const queryMenuCateringSchema = z.object({
  pagination: paginationSchema,
  sort: sortSchema.optional(),
  filters: z.object({
    menuName: z.string().optional(),
    menuStatus: cateringMenuStatusSchema.optional(),
  }),
});
export type QueryMenuCatering = z.infer<typeof queryMenuCateringSchema>;

export const getMenuCateringByIdSchema = cateringMenuSchema.pick({ documentId: true });

export type GetMenuCateringById = z.infer<typeof getMenuCateringByIdSchema>;

// Create
export const CreateMenuCateringSchema = cateringMenuSchema
  .pick({
    menuName: true,
  })
  .extend({
    menu_items: z.array(z.object({ documentId: z.string() })),
  });

export type CreateMenuCatering = z.infer<typeof CreateMenuCateringSchema>;

// Update
export const UpdateMenuCateringSchema = cateringMenuSchema
  .pick({
    documentId: true,
    menuName: true,
  })
  .extend({
    menu_items: z.array(z.object({ documentId: z.string() })),
  });

export type UpdateMenuCatering = z.infer<typeof UpdateMenuCateringSchema>;

// Update status only
export const updateMenuCateringStatusSchema = cateringMenuSchema.pick({
  documentId: true,
});
export type UpdateMenuCateringStatus = z.infer<typeof updateMenuCateringStatusSchema>;

// Delete
export const deleteMenuCateringSchema = cateringMenuSchema.pick({ documentId: true });
export type DeleteMenuCatering = z.infer<typeof deleteMenuCateringSchema>;

export const resendInvitationSchema = cateringMenuSchema.pick({ documentId: true });

//new schema
export const menuItemSchema = z.object({
  id: z.string().optional(),
  documentId: z.string().optional(),
  itemName: z.string().optional(),
  description: z.string().optional(),
  pricePerPersonPerHour: z.number(),
  limitOfNoItems: z.number().optional().optional(),
  isSelected: z.boolean().nullable().optional(),
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional(),
  publishedAt: z.string().datetime().optional(),
  image: mediaSchema
    .pick({
      id: true,
      url: true,
      name: true,
    })
    .optional(),
});

export type MenuItem = z.infer<typeof menuItemSchema>;

export const menuConfigurationSchema = z.object({
  id: z.string().optional(),
  documentId: z.string().optional(),
  configType: z.enum(["Availability", "Rule"]).optional(),
  day: z.string().optional(),
  month: z.string().optional(),
  minimumQty: z.number().optional(),
  minimumSpending: z.number().optional(),
  ruleType: z.enum(["QTY", "SPENDING"]).optional(),
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional(),
  publishedAt: z.string().datetime().optional(),
});

export type MenuConfiguration = z.infer<typeof menuConfigurationSchema>;

export const menuChefConfigSchema = z
  .object({
    id: z.string().optional(),
    documentId: z.string().optional(),
    minHour: z.number().nullable(),
    pricePerHour: z.number().nullable(),
    requires1Chef: z.number().nullable(),
    requires2Chef: z.number().nullable(),
    createdAt: z.string().datetime().optional(),
    updatedAt: z.string().datetime().optional(),
    publishedAt: z.string().datetime().optional(),
    day: z.string().nullable(),
    month: z.string().nullable(),
  })
  .strip();

export type MenuChefConfig = z.infer<typeof menuChefConfigSchema>;

export const cateringMenuDetailByIdSchema = z.object({
  id: z.string(),
  documentId: z.string(),
  menuType: z.string(),
  menuName: z.string(),
  menuStatus: z.string(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  publishedAt: z.string().datetime(),
  flatPricePerItem: z.number(),
  pricingModel: z.enum(["FLAT_PRICING", "PER_PERSON_PRICING"]),
  chefRequired: z.boolean(),
  menu_items: z.array(menuItemSchema),
  menu_configurations: z.array(menuConfigurationSchema),
  menu_chef_configs: z.array(menuChefConfigSchema),
});

export type CateringMenuDetailById = z.infer<typeof cateringMenuDetailByIdSchema>;

//create new
export const createCateringMenuFormSchema = z.object({
  menuType: z.string().optional(),
  menuName: z.string().optional(),
  pricingModel: z.string().optional(),
  chefRequired: z.boolean(),
  menuAvailabilityList: z.array(menuConfigurationSchema),
  minimumQtySpendingRuleList: z.array(menuConfigurationSchema),
  menuItemList: z.array(menuItemSchema),
  minimumRequiredCharterHourRuleList: z.array(menuChefConfigSchema).optional(),
  chefPriceRuleList: z.array(menuChefConfigSchema).optional(),
  chefRequirementRuleOne: z.number().optional(),
  chefRequirementRuleTwo: z.number().optional(),
  documentIdChefRequirementRule: z.string().optional(),
});

export type CateringMenuForm = z.infer<typeof createCateringMenuFormSchema>;
