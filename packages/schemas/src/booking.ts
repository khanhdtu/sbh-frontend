import { z } from "zod";

import { bookingTransactionSchema } from "./booking-transaction";
import { changeHistorySchema } from "./change-history";
import { eventHolidaySchema } from "./event-holiday";
import { beverageSchema } from "./menu/beverage";
import { cateringMenuSchema } from "./menu/catering";
import { postCharterCheckSchema } from "./post-charter";
import { userSchema } from "./user";
import { additionalServiceSchema } from "./vessel/additional-service";
import { vesselSchema } from "./vessel/vessel";
import { customWharfSchema } from "./wharf";

export const bookingSchema = z.object({
  id: z.number(),
  documentId: z.string(),
  client: userSchema,
  vessel: vesselSchema,
  eventPackageID: z.string().optional(),
  charterDate: z.date(),
  charterType: z
    .enum(["PRIVATE_CHARTER", "PACKAGE", "TICKETED_CHARTER"])
    .default("PRIVATE_CHARTER"),
  charterDuration: z.number(),
  numberOfGuest: z.number(),
  charterTime: z.string(),
  otherTime: z.string().optional(),
  pickupWharf: customWharfSchema,
  dropoffWharf: customWharfSchema,
  wharves: z.array(
    z.object({
      time: z.number(),
      type: z.enum(["PICKUP", "DROPOFF"]).default("PICKUP"),
      wharf: customWharfSchema,
    })
  ),
  paymentAwaitingDuration: z.enum(["H24", "H48", "H72", "OTHER_DURATION"]).default("H24"),
  otherPaymentAwaitingDuration: z.number(),
  occasion: eventHolidaySchema.optional(),
  remarks: z.string().optional(),
  remarksApproveBooking: z.string().optional(),
  hourlyRateQuantity: z.number(),
  wharfFessQuantity: z.number(),
  vesselServices: z.array(
    z.object({
      extra: additionalServiceSchema,
      quantity: z.number(),
    })
  ),
  caterings: z.array(
    z.object({
      cateringMenu: cateringMenuSchema,
      itemSelected: z.string(),
    })
  ),
  beverages: z.array(
    z.object({
      beverageMenu: beverageSchema,
      quantity: z.number(),
    })
  ),
  additionalServices: z.array(
    z.object({
      extra: additionalServiceSchema,
      quantity: z.number(),
      additionalServiceStatus: z.enum(["PENDING", "APPROVED", "REJECTED"]).optional(),
    })
  ),
  bookingStatus: z
    .enum([
      "DRAFT",
      "DONE",
      "REQUESTED",
      "POSTPONED",
      "PENDING_PAYMENT",
      "PENDING_ADDITIONAL_PAYMENT",
      "DEPOSITED",
      "PAID",
      "EDIT_REQUESTED",
      "CANCELLATION_REQUESTED",
      "CANCELLED",
      "OVERDUE_CANCELLATION",
    ])
    .default("DRAFT"),
  totalFee: z.number(),
  refId: z.string(),
  isPaid: z.boolean().default(false),
  addedByoBeverages: z.boolean().optional(),
  addedByoCaterings: z.boolean().optional(),
  preTime: z.string().datetime().optional(),
  preLocation: z.string().optional(),
  charterStartTime: z.string().min(1, "Start time is required"),
  charterEndTime: z.string().min(1, "End time is required"),
  createdAt: z.date().optional(),
  bookingTransactions: z.array(bookingTransactionSchema),
  rejectionReason: z.string().optional(),
  postponedReason: z.string().optional(),
  cancellationReason: z.string().optional(),
  charterApprovalStatus: z.enum(["APPROVED", "REJECTED", "REQUESTED"]).optional(),
  bookingLatestStatus: z
    .enum([
      "DRAFT",
      "DONE",
      "REQUESTED",
      "POSTPONED",
      "PENDING_PAYMENT",
      "PENDING_ADDITIONAL_PAYMENT",
      "DEPOSITED",
      "PAID",
      "EDIT_REQUESTED",
      "CANCELLATION_REQUESTED",
      "CANCELLED",
      "OVERDUE_CANCELLATION",
    ])
    .optional(),
  postCharterCheck: postCharterCheckSchema,
  contactPerson: z.string().optional(),
  contactPhone: z.string().optional(),
  oldDocumentId: z.string().optional(),
  oldTotalFee: z.number().optional(),
  rating: z.number().optional(),
  isActive: z.boolean().optional(),
  changeHistories: z.array(changeHistorySchema),
  feedback: z.string().optional(),
});

export type Booking = z.infer<typeof bookingSchema>;

export const bookingStatusSchema = z.enum([
  "DRAFT",
  "DONE",
  "REQUESTED",
  "POSTPONED",
  "PENDING_PAYMENT",
  "PENDING_ADDITIONAL_PAYMENT",
  "DEPOSITED",
  "PAID",
  "EDIT_REQUESTED",
  "CANCELLATION_REQUESTED",
  "CANCELLED",
  "OVERDUE_CANCELLATION",
]);
export type BookingStatus = z.infer<typeof bookingStatusSchema>;

export const BookingStatusMap = {
  ["DRAFT"]: "Draft",
  ["DONE"]: "Done",
  ["REQUESTED"]: "Requested",
  ["POSTPONED"]: "Postponed",
  ["PENDING_PAYMENT"]: "Pending Payment",
  ["PENDING_ADDITIONAL_PAYMENT"]: "Pending Additional Payment",
  ["DEPOSITED"]: "Deposited",
  ["PAID"]: "Paid",
  ["EDIT_REQUESTED"]: "Edit Requested",
  ["CANCELLATION_REQUESTED"]: "Cancellation Requested",
  ["CANCELLED"]: "Cancelled",
  ["OVERDUE_CANCELLATION"]: "Overdue Cancellation",
};

export const computeBookingStatus = (booking: Booking): BookingStatus => {
  if (booking.bookingStatus === "DRAFT") {
    return "DRAFT";
  } else if (booking.bookingStatus === "DONE") {
    return "DONE";
  } else if (booking.bookingStatus === "REQUESTED") {
    return "REQUESTED";
  } else if (booking.bookingStatus === "POSTPONED") {
    return "POSTPONED";
  } else if (booking.bookingStatus === "PENDING_PAYMENT") {
    return "PENDING_PAYMENT";
  } else if (booking.bookingStatus === "PENDING_ADDITIONAL_PAYMENT") {
    return "PENDING_ADDITIONAL_PAYMENT";
  } else if (booking.bookingStatus === "DEPOSITED") {
    return "DEPOSITED";
  } else if (booking.bookingStatus === "PAID") {
    return "PAID";
  } else if (booking.bookingStatus === "EDIT_REQUESTED") {
    return "EDIT_REQUESTED";
  } else if (booking.bookingStatus === "CANCELLATION_REQUESTED") {
    return "CANCELLATION_REQUESTED";
  } else if (booking.bookingStatus === "CANCELLED") {
    return "CANCELLED";
  } else return "OVERDUE_CANCELLATION";
};
