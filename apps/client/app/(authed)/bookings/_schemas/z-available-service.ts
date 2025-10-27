import { z } from "zod";

export const zAvailableService = z.object({
  id: z.number().optional(),
  price: z.number().optional(),
  documentId: z.string().optional(),
  extra_name: z.string().optional(),
  extra_status: z.string().optional(),
  price_model: z.string().optional(),
  priceType: z.string().optional(),
  providers: z
    .array(
      z.object({
        id: z.number().optional(),
        documentId: z.string().optional(),
        email: z.string().optional(),
        phone: z.string().optional(),
        name: z.string().optional(),
        username: z.string().optional(),
      })
    )
    .optional(),
  rule: z
    .object({
      min: z.number(),
      max: z.number(),
      price: z.number(),
      quantity: z.number(),
    })
    .optional(),
  // Additional fields needed for CateringServiceDialog
  isRequired: z.boolean().optional(),
  menuName: z.string().optional(),
  menuDescription: z.string().optional(),
  fixedNumberGuess: z.boolean().optional(),
  image: z
    .object({
      url: z.string().optional(),
    })
    .optional(),
  menuItems: z
    .array(
      z.object({
        id: z.number().optional(),
        name: z.string().optional(),
        description: z.string().optional(),
        price: z.number().optional(),
        image: z
          .object({
            url: z.string().optional(),
          })
          .optional(),
        fixedNumberGuess: z.boolean().optional(),
        subItems: z
          .array(
            z.object({
              limitNoOfItems: z.number().optional(),
              additionalSelection: z.boolean().optional(),
              fixedNumberGuess: z.boolean().optional(),
              subCateringMenu: z
                .object({
                  id: z.number().optional(),
                  menuName: z.string().optional(),
                  name: z.string().optional(),
                  price: z.number().optional(),
                  image: z
                    .object({
                      url: z.string().optional(),
                    })
                    .optional(),
                  fixedNumberGuess: z.boolean().optional(),
                  menuItems: z
                    .array(
                      z.object({
                        id: z.number().optional(),
                        name: z.string().optional(),
                        description: z.string().optional(),
                        image: z
                          .object({
                            url: z.string().optional(),
                          })
                          .optional(),
                        fixedNumberGuess: z.boolean().optional(),
                      })
                    )
                    .optional(),
                })
                .optional(),
            })
          )
          .optional(),
      })
    )
    .optional(),
  order: z.number().optional(),
  serviceName: z.string().optional(),
  description: z.string().optional(),
  name: z.string().optional(),
  duration: z.number().optional(),
  minDuration: z.number().optional(),
  maxDuration: z.number().optional(),
  minQuantity: z.number().optional(),
  quantity: z.number().optional(),
  maxQuantity: z.number().optional(),
  minSubTotal: z.number().optional(),
  guestAmount: z.number().optional(),
  subTotal: z.number().optional(),
});

export type ZAvailableService = z.infer<typeof zAvailableService>;
