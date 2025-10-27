import { packagesAndTicketsSchema } from "@workspace/schemas/pagination";
import { z } from "zod";

import { zAddedBookingTransaction } from "./z-added-booking-transaction";
import { zAddedService } from "./z-added-service";
import { zClient } from "./z-client";
import { zPostCharter } from "./z-post-charter";

export const zAddedBooking = z.object({
  id: z.number(),
  vessel: z.object({
    id: z.number(),
    documentId: z.string(),
    vesselName: z.string(),
    type: z.string(),
    turnaroundTime: z.number(),
    vesselManager: z.object({
      id: z.number(),
      name: z.string(),
      email: z.string(),
      phone: z.string(),
    }),
    packagesAndTickets: z.array(packagesAndTicketsSchema).optional(),
  }),
  eventPackageID: z.string().optional(),
  clients: z.array(zClient),
  bookingStatus: z.string(),
  charterDate: z.string(),
  charterDuration: z.number(),
  charterEndTime: z.number(),
  charterStartTime: z.number(),
  charterType: z.string(),
  createdAt: z.string(),
  documentId: z.string(),
  age: z.number().optional(),
  hourlyRateQuantity: z.number(),
  isPaid: z.boolean(),
  numberOfGuest: z.number(),
  occasion: z.object({
    id: z.number(),
    value: z.string(),
    name: z.string(),
  }),
  otherPaymentAwaitingDuration: z.null(),
  otherTime: z.null(),
  paymentAwaitingDuration: z.string(),
  pickupWharf: z.object({
    id: z.number(),
    documentId: z.string(),
    lat: z.number(),
    lon: z.number(),
    displayName: z.string(),
  }),
  dropoffWharf: z.object({
    id: z.number(),
    documentId: z.string(),
    lat: z.number(),
    lon: z.number(),
    displayName: z.string(),
  }),
  remarks: z.string(),
  totalFee: z.number(),
  vesselServices: z.array(zAddedService),
  wharfFessQuantity: z.number(),
  wharves: z.array(zAddedService),
  caterings: z.array(zAddedService),
  beverages: z.array(
    z.object({
      id: z.number(),
      quantity: z.number(),
      menuName: z.string(),
      beverageMenu: zAddedService,
    })
  ),
  addedByoBeverages: z.boolean().optional(),
  addedByoCaterings: z.boolean().optional(),
  others: z.array(zAddedService),
  additionalServices: z.array(zAddedService),
  bookingTransactions: z.array(zAddedBookingTransaction),
  postCharterCheck: zPostCharter,
  charterApprovalStatus: z.string().optional(),
  preTime: z.string().optional(),
  preLocation: z.string().optional(),
  refId: z.string().optional(),
  contactPerson: z.string().optional(),
  contactPhone: z.string().optional(),
  changeHistories: z.array(
    z.object({
      action: z.string(),
      time: z.string(),
      changedBy: z.object({
        id: z.number(),
        name: z.string(),
      }),
    })
  ),
  feedback: z.string().optional(),
  rating: z.number().optional(),
  rejectionReason: z.string().optional(),
  cancellationReason: z.string().optional(),
});

export type ZAddedBooking = z.infer<typeof zAddedBooking>;
