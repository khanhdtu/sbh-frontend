import { eventOptionSchema, mediaSchema, staffOptionSchema } from "@workspace/schemas/media";
import { subCateringSchema } from "@workspace/schemas/menu/sub-catering";
import { z } from "zod";

// 2. Menu Configuration
// 2.1. Menu Configuration - Menu Availability Dialog
export const menuAvailabilityClientSchema = z.object({
  id: z.number(),
  days: z.array(z.string()).refine((value) => value.some((item) => item), {
    message: "Select at least one day",
  }),
  months: z.array(z.string()).refine((value) => value.some((item) => item), {
    message: "Select at least one month",
  }),
});

// 2.2. Menu Configuration - Minimum Qty/Spending Rules Dialog
export const qtyOrSpendingRuleClientSchema = z.object({
  id: z.number(),
  type: z.enum(["MINIMUM_QTY", "SPENDING_RULE"]),
  minimumQtyValue: z.string().optional(),
  spendingRuleValue: z.string().optional(),
  applicableTime: z.boolean(),
  days: z.array(z.string()),
  months: z.array(z.string()),
});

const subItemSchema = z.object({
  id: z.number(),
  subCateringMenu: subCateringSchema.optional(),
  limitNoOfItems: z.number().min(1, { message: "Must be at least 1" }).nullable(),
  uuid: z.string().optional(),
  additionalSelection: z.boolean(),
});

export const subMenuOptionSchema = subCateringSchema.pick({ id: true, menuName: true });

export type SubMenuOption = z.infer<typeof subMenuOptionSchema>;

export const subMenuIncludedFormSchema = subItemSchema
  .omit({ id: true, subCateringMenu: true })
  .extend({
    subCateringMenu: subMenuOptionSchema.superRefine((data, ctx) => {
      if (!data.id || !data.menuName) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Sub-menu is required",
        });
      }
    }),
  });

export type SubMenuIncludedForm = z.infer<typeof subMenuIncludedFormSchema>;

// 3. Menu Items - Add New Menu Item Dialog
export const menuItemClientSchema = z.object({
  id: z.number(),
  name: z
    .string({
      message: "Name is required",
    })
    .nonempty({
      message: "Name cannot be empty",
    })
    .max(100, { message: "Name must be less than 100 characters" }),
  price: z
    .number({
      message: "Price is required",
    })
    .positive({ message: "Price must be greater than 0" }),
  description: z
    .string({
      message: "Description is required",
    })
    .nonempty({
      message: "Description cannot be empty",
    })
    .max(9999, { message: "Must be less than 9999 characters" })
    .refine((val) => val.trim().length > 0, {
      message: "Description cannot be empty or only spaces",
    }),
  image: mediaSchema.optional(),
  subItems: z.array(subMenuIncludedFormSchema).optional(),
  uuid: z.string().optional(),
  fixedNumberGuess: z.boolean().optional(),
  type: z.enum(["MINIMUM_QTY", "SPENDING_RULE"]),
  minimumQtyValue: z.string().optional(),
  spendingRuleValue: z.string().optional(),
  applicableTime: z.boolean(),
  days: z.array(z.string()),
  months: z.array(z.string()),
});

export type MenuItem = z.infer<typeof menuItemClientSchema>;

export const menuItemFormSchema = menuItemClientSchema.omit({ id: true });

export type MenuItemForm = z.infer<typeof menuItemFormSchema>;

// 4. Chef Price Configuration
// 4.1. Chef Price Configuration - Minimum Required Charter Hour Rule Dialog
export const minimumRequiredCharterHourRuleClientSchema = z.object({
  id: z.number(),
  minimumHour: z
    .string()
    .min(1, { message: "Must be at least 1 character" })
    .refine((val) => /^\d+(\.\d+)?$/.test(val) && parseFloat(val) > 0, {
      message: "Must be a valid positive number",
    }),
  applicableTime: z.boolean(),
  days: z.array(z.string()),
  months: z.array(z.string()),
});

// 4.2. Chef Price Configuration - Chef Price Rule Dialog Form
export const chefPriceRuleClientSchema = z.object({
  id: z.number().optional(),
  price: z
    .string()
    .min(1, { message: "Must be at least 1 character" })
    .refine((val) => /^\d+(\.\d+)?$/.test(val) && parseFloat(val) > 0, {
      message: "Must be a valid positive number",
    }),
  applicableTime: z.boolean(),
  days: z.array(z.string()).refine((value) => value.length > 0, {
    message: "Select at least one day",
  }),
  months: z.array(z.string()).refine((value) => value.length > 0, {
    message: "Select at least one month",
  }),
});

export const cateringItemClientSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().optional(),
});

export const cateringRelatedMenuClientSchema = z.object({
  id: z.number().optional(),
  menuName: z.string().optional(),
  menuStatus: z.string().optional(),
  menuItems: z.array(cateringItemClientSchema).optional(),
});

export const cateringMenuClientSchema = z
  .object({
    menuName: z
      .string()
      .min(1, { message: "Menu name is required" })
      .max(100, { message: "Must be less than 100 characters" })
      .refine((val) => val.trim().length > 0, {
        message: "Cannot be empty or only spaces",
      }),
    menuStatus: z.enum(["ACTIVATED", "DEACTIVATED"]),
    pricingModel: z.enum(["FLAT_PRICING", "PER_PERSON_PRICING"]),
    minimumSpendRegulation: z.enum(["NOT_ALLOW_SELECTION", "EXTRA_FEE"]),
    extraFee: z.number().optional(),
    chefRequired: z.boolean(),
    staffRequired: z.boolean(),
    menuAvailability: z
      .array(menuAvailabilityClientSchema)
      .min(1, { message: "Require at least one menu availability" }),
    qtyOrSpendingRule: z.array(qtyOrSpendingRuleClientSchema),
    menuItems: z.array(menuItemFormSchema),
    minimumRequiredCharterHourRule: z.array(minimumRequiredCharterHourRuleClientSchema),
    chefPrice: z.array(chefPriceRuleClientSchema),
    requireOneChef: z.number({ required_error: "Required" }).nonnegative("Must be 0 or greater"),
    requireTwoChef: z.number({ required_error: "Required" }).nonnegative("Must be 0 or greater"),
    deliveryFee: z.number().nullable().optional(),
    deliveryFeeOffer: z.number().nullable().optional(),
    chargeAmount: z.number().optional(),
    pricePerHour: z.number().optional(),
    percentageCharge: z.number().optional(),
    minimumQuantity: z.number().nullable().optional(),
    maximumQuantity: z.number().nullable().optional(),
    events: z.array(eventOptionSchema).optional(),
    staff: staffOptionSchema.optional(),
    related: z.array(cateringRelatedMenuClientSchema).optional(),
  })
  .superRefine((data, ctx) => {
    // chefRequired is true, requireOneChef and requireTwoChef values must be greater than 0
    if (data.chefRequired) {
      if (data.requireOneChef <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Must be greater than 0",
          path: ["requireOneChef"],
        });
      }
      if (data.requireTwoChef <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Must be greater than 0",
          path: ["requireTwoChef"],
        });
      }
      if (data.requireOneChef >= data.requireTwoChef) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Must be less than 'requires 2 chefs if the no. of guests exceeds'",
          path: ["requireOneChef"],
        });
      }
      if (data.minimumRequiredCharterHourRule.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "At least one rule is required",
          path: ["minimumRequiredCharterHourRule"],
        });
      }
      if (data.chefPrice.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "At least one price rule is required",
          path: ["chefPrice"],
        });
      }
    }
  });
