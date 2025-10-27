import { baseMenuConfigSchema } from "@workspace/schemas/menu-config";
import { z } from "zod";

export type MenuConfig = z.infer<typeof baseMenuConfigSchema>;

export const deleteMenuConfigSchema = baseMenuConfigSchema.pick({
  documentId: true,
});

export type DeleteMenuConfig = z.infer<typeof deleteMenuConfigSchema>;
export const getMenuConfigByIdSchema = baseMenuConfigSchema.pick({ documentId: true });

// config availability
export const createMenuConfigAvailability = baseMenuConfigSchema.omit({
  minimumQty: true,
  minimumSpending: true,
  ruleType: true,
  id: true,
});

export type CreateMenuConfigAvailability = z.infer<typeof createMenuConfigAvailability>;

export const updateMenuConfigAvailability = baseMenuConfigSchema.omit({
  minimumQty: true,
  minimumSpending: true,
  ruleType: true,
  id: true,
});

export type UpdateMenuConfigAvailability = z.infer<typeof updateMenuConfigAvailability>;

// config rule

export const createMenuConfigARule = baseMenuConfigSchema.omit({
  id: true,
});
export type CreateMenuConfigRule = z.infer<typeof createMenuConfigARule>;

export const updateMenuConfigARule = baseMenuConfigSchema.omit({
  id: true,
});
export type UpdateMenuConfigRule = z.infer<typeof updateMenuConfigARule>;
