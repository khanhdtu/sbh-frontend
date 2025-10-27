import { bookingSchema, paginationSchema, sortSchema } from "@workspace/schemas/pagination";
import { z } from "zod";
import { zfd } from "zod-form-data";

export const queryBookingSchema = z.object({
  pagination: paginationSchema,
  sort: sortSchema.optional(),
  filters: z.object({
    search: z.string().optional(),
    status: z.string().optional(),
    actionNeeded: z.boolean().optional(),
  }),
});

export type QueryBooking = z.infer<typeof queryBookingSchema>;

export const getBookingByIdSchema = bookingSchema.pick({ documentId: true });

export type GetBookingById = z.infer<typeof getBookingByIdSchema>;

export const bookingFormSchema = bookingSchema.pick({
  // client: true,
  vessel: true,
  charterDate: true,
  charterType: true,
  charterDuration: true,
  numberOfGuest: true,
  charterTime: true,
  // otherTime: true,
  pickupWharf: true,
  dropoffWharf: true,
  // wharves: true,
  // paymentAwaitingDuration: true,
  // otherPaymentAwaitingDuration: true,
  // occasion: true,
  // remarks: true,
  // hourlyRateQuantity: true,
  // wharfFessQuantity: true,
  // vesselServices: true,
  // caterings: true,
  // beverages: true,
  // additionalServices: true,
  // bookingStatus: true,
  // totalFee: true,
  // refId: true,
  // isPaid: true,
});

export const createBookingSchema = z.object({
  documentId: z.string().optional(),
  clients: z.number(),
  vessel: z.number(),
  eventPackageID: z.string().optional(),
  charterDate: z.string(),
  charterType: z.string(),
  charterDuration: z.number(),
  numberOfGuest: z.number(),
  charterStartTime: z.number(),
  charterEndTime: z.number(),
  pickupWharf: z.number(),
  dropoffWharf: z.number(),
  wharves: z.array(
    z.object({
      wharf: z.number(),
      time: z.number(),
      type: z.enum(["PICKUP", "DROPOFF"]),
    })
  ),
  paymentAwaitingDuration: z.string(),
  occasion: z.number().optional(),
  remarks: z.string().optional(),
  vesselServices: z.array(
    z.object({
      extra: z.number(),
      quantity: z.number(),
    })
  ),
  caterings: z.array(
    z.object({
      cateringMenu: z.number(),
      itemSelected: z.string(),
    })
  ),
  beverages: z.array(
    z.object({
      beverageMenu: z.number(),
      itemSelected: z.string(),
    })
  ),
  additionalServices: z.array(
    z.object({
      extra: z.number(),
      quantity: z.number(),
    })
  ),
  others: z.array(
    z.object({
      json: z.string(),
    })
  ),
  age: z.number().optional(),
  totalFee: z.number(),
  preDiscountSubTotal: z.number().optional(),
  isApplyDiscount: z.boolean().optional(),
  bookingStatus: z.enum(["DRAFT", "CONFIRMED", "CANCELLED", "REQUESTED"]),
  refId: z.string(),
  preTime: z.string().datetime().optional(),
  preLocation: z.string().optional(),
  addedByoCaterings: z.boolean().optional(),
  addedByoBeverages: z.boolean().optional(),
});

export type BookingForm = z.infer<typeof bookingFormSchema>;

export type CreateBooking = z.infer<typeof createBookingSchema>;

export const updateBookingSchema = zfd.formData({
  data: zfd.json(bookingFormSchema.merge(bookingSchema.pick({ documentId: true }))),
});

export type UpdateBooking = z.infer<typeof updateBookingSchema>;

export const deleteBookingSchema = bookingSchema.pick({ documentId: true });

export type DeleteBooking = z.infer<typeof deleteBookingSchema>;

export const updateBookingStatusSchema = bookingSchema
  .pick({
    documentId: true,
    bookingStatus: true,
    bookingLatestStatus: true,
    rejectionReason: true,
    postponedReason: true,
    cancellationReason: true,
    remarksApproveBooking: true,
    charterApprovalStatus: true,
    contactPerson: true,
    contactPhone: true,
  })
  .extend({
    refundDecision: z.enum(["REFUND", "KEEP"]).optional(),
  });

export type UpdateBookingStatus = z.infer<typeof updateBookingStatusSchema>;

// Add schema for extra approval
export const bookingExtraSchema = z.object({
  bookingId: z.string().optional(),
  extraId: z.string().optional(),
  providerId: z.string().optional(),
});

export const rejectRequestEditSchema = bookingSchema.pick({
  documentId: true,
  rejectionReason: true,
});

export type RejectRequestEdit = z.infer<typeof rejectRequestEditSchema>;
