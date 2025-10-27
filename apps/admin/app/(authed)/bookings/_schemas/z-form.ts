import { eventHolidaySchema } from "@workspace/schemas/event-holiday";
import { promotionSchema } from "@workspace/schemas/promotion";
import { z } from "zod";

import { zAddedService } from "./z-added-service";
import { zAvailableService } from "./z-available-service";
// import { zEvent } from "./z-event";
import { zFabService } from "./z-fab-service";
import { zWharfService } from "./z-wharf-service";

export const zForm = z.object({
  documentId: z.string().optional(),
  client: z.object({
    id: z.number().min(1, "Please select a client"),
    name: z.string().min(1, "Client name is required"),
    email: z.string().email("Invalid email format"),
    phone: z.string().min(1, "Phone number is required"),
  }),
  isAvailable: z.boolean(),
  isEveningService: z.boolean(),
  preferredVesselId: z.number().min(1, "Please select a vessel"),
  preferredVesselDocumentId: z.string().min(1, "Vessel document ID is required"),
  package: z.string(),
  charterDate: z
    .string()
    .min(1, "Charter date is required")
    .refine(
      (val) => {
        const date = new Date(val);
        return !isNaN(date.getTime());
      },
      {
        message: "Invalid date format. Please use YYYY-MM-DD format.",
      }
    ),
  charterTypeId: z.string().default("PRIVATE_CHARTER"),
  eventPackageID: z.string(),
  guestAmount: z.number().min(1, "Guest amount must be at least 1"),
  guestAmountMin: z.number(),
  guestAmountMax: z.number(),
  charterDuration: z.number().min(1, "Charter duration must be at least 1 hour"),
  charterDurationMin: z.number(),
  charterDurationMax: z.number(),
  charterTime: z.string().min(1, "Please select charter time"),
  charterStartTime: z.string().min(0, "Start time is required"),
  charterEndTime: z.string().min(1, "End time is required"),
  otherStartTime: z.string(),
  otherEndTime: z.string(),
  preferredPickupWharfId: z.number().min(1, "Please select pickup wharf"),
  preferredDropOffWharfId: z.number().min(1, "Please select dropoff wharf"),
  occasionId: z.number(),
  occasion: z.string(),
  age: z.number(),
  paymentAwaitDuration: z.string().min(1, "Please select payment await duration").optional(),
  otherPaymentAwaitDuration: z.string().optional(),
  remarks: z.string().optional(),
  preTime: z.string().datetime().optional(),
  preLocation: z.string().optional(),
  vessels: z
    .object({
      name: z.string(),
      quantity: z.number(),
      price: z.number().optional(),
    })
    .array(),
  additionalServices: z
    .object({
      name: z.string(),
      quantity: z.number(),
      price: z.number().optional(),
    })
    .array(),
  caterings: z
    .object({
      name: z.string(),
      quantity: z.number(),
      price: z.number().optional(),
      isAvailable: z.boolean().optional(),
      staffRequired: z.boolean().optional(),
      chefRequired: z.boolean().optional(),
      requireOneChef: z.number().optional(),
      requireTwoChef: z.number().optional(),
    })
    .array(),
  beverages: z
    .object({
      name: z.string(),
      quantity: z.number(),
      price: z.number().optional(),
      isAvailable: z.boolean().optional(),
    })
    .array(),
  others: z
    .object({
      id: z.string().optional(),
      name: z.string(),
      quantity: z.number(),
      price: z.number().optional(),
      duration: z.number().optional(),
    })
    .array(),
  preferredPickupWharf: z.number(),
  preferredDropOffWharf: z.number(),
  additionalPickupWharfs: z.array(zWharfService).optional(),
  additionalDropoffWharfs: z.array(zWharfService).optional(),
  preferredWharfs: z.array(zWharfService).optional(),
  occasions: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      event_name: z.string(),
      event: z.string(),
      value: z.string(),
      key: z.string(),
    })
  ),
  promotions: z.array(promotionSchema),
  vesselServices: z
    .array(
      z.object({
        id: z.string(),
        serviceName: z.string(),
        description: z.string(),
        price: z.number(),
      })
    )
    .optional(),
  addedPickupWharfs: z
    .object({
      id: z.number(),
      time: z.string(),
    })
    .array()
    .optional(),
  addedDropoffWharfs: z
    .object({
      id: z.number(),
      time: z.string(),
    })
    .array()
    .optional(),
  availableVesselServices: z.array(zAvailableService).optional(),
  availableCaterings: z.array(zFabService).optional(),
  availableBeverages: z.array(zFabService).optional(),
  availableAdditionalServices: z.array(zAvailableService).optional(),
  availableOtherAdditionalServices: z.array(zAvailableService).optional(),
  addedVesselServices: z.array(zAddedService).optional(),
  addedCaterings: z.array(zFabService).optional(),
  addedBeverages: z.array(zFabService).optional(),
  addedOthers: z.array(zAddedService).optional(),
  addedAdditionalOthers: z.array(zAddedService).optional(),
  addedAdditionalServices: z.array(zAddedService).optional(),
  addedAditionalFees: z.array(zAddedService).optional(),
  addedServiceRules: z.array(zAddedService).optional(),
  addedExtraSurchargeRules: z.array(zAddedService).optional(),
  addedByoCaterings: z.boolean().optional(),
  addedByoBeverages: z.boolean().optional(),
  addedEvents: z.array(eventHolidaySchema).optional(),
  packagePrice: z.number().optional(),
  subTotal: z.number().optional(),
  subTotalMin: z.number().optional(),
  subTotalMinCatering: z.number().optional(),
  isByoCateringsAllowed: z.boolean().optional(),
  isByoBeveragesAllowed: z.boolean().optional(),
  addedSubTotalCatering: z.number().optional(),
  addedSubTotal: z.number().optional(),
  preDiscountSubTotal: z.number().optional(),
  isApplyDiscount: z.boolean().optional(),
  addedTotalExtraFee: z.number().optional(),
  blockDates: z.any().optional(),
  numberOfFemaleGuest: z.number().nullable().optional(),
  numberOfMaleGuest: z.number().nullable().optional(),
  contactPerson: z.string().optional(),
  contactPhone: z.string().optional(),
  contactType: z.string().optional(),
  allowGenderSurcharge: z.boolean().optional(),
  maleRatio: z.number().optional(),
  femaleRatio: z.number().optional(),
  genderSurcharge: z.number().optional(),
  addedGenderSurcharge: z.number().optional(),
});

export const zFormDefault: ZForm = {
  client: {
    id: 0,
    name: "",
    email: "",
    phone: "",
  },
  isAvailable: true,
  isEveningService: true,
  preferredVesselId: 0,
  preferredVesselDocumentId: "",
  package: "",
  charterDate: "",
  charterTypeId: "",
  eventPackageID: "",
  guestAmount: 1,
  guestAmountMin: 1,
  guestAmountMax: 999,
  charterDuration: 0,
  charterDurationMin: 0,
  charterDurationMax: 999,
  charterTime: "",
  charterStartTime: "",
  charterEndTime: "",
  otherStartTime: "00:00",
  otherEndTime: "00:00",
  occasionId: 0,
  occasion: "",
  age: 0,
  packagePrice: 0,
  paymentAwaitDuration: "H24",
  otherPaymentAwaitDuration: "",
  remarks: "",
  preTime: "",
  preLocation: "",
  vessels: [],
  additionalServices: [],
  caterings: [],
  beverages: [],
  others: [],
  preferredPickupWharfId: 0,
  preferredDropOffWharfId: 0,
  preferredWharfs: [],
  addedPickupWharfs: [],
  addedDropoffWharfs: [],
  preferredPickupWharf: 0,
  preferredDropOffWharf: 0,
  additionalPickupWharfs: [],
  additionalDropoffWharfs: [],
  vesselServices: [],
  availableVesselServices: [],
  addedVesselServices: [],
  availableCaterings: [],
  availableBeverages: [],
  addedCaterings: [],
  addedBeverages: [],
  addedOthers: [],
  addedEvents: [],
  availableAdditionalServices: [],
  addedAdditionalOthers: [],
  addedAdditionalServices: [],
  addedAditionalFees: [],
  addedServiceRules: [],
  addedExtraSurchargeRules: [],
  occasions: [],
  promotions: [],
  isByoCateringsAllowed: false,
  isByoBeveragesAllowed: false,
  addedByoCaterings: false,
  addedByoBeverages: false,
  subTotal: 0,
  subTotalMin: 0,
  subTotalMinCatering: 0,
  addedSubTotal: 0,
  addedTotalExtraFee: 0,
  numberOfFemaleGuest: 0,
  numberOfMaleGuest: 0,
  contactPerson: "",
  contactPhone: "",
  contactType: "",
  allowGenderSurcharge: false,
  maleRatio: 0,
  femaleRatio: 0,
  genderSurcharge: 0,
  addedGenderSurcharge: 0,
};

// Create function to generate custom default values
export const createZFormDefault = (overrides: Partial<ZForm> = {}): ZForm => {
  return {
    ...zFormDefault,
    ...overrides,
  };
};

export type ZForm = z.TypeOf<typeof zForm>;
