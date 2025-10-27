import { ky } from "@client/services/ky";
import { BaseResponse, Booking } from "@workspace/schemas/api-response";
import qs from "qs";
import { z } from "zod";

import {
  createBookingSchema,
  getBookingByIdSchema,
  queryBookingSchema,
  ratingBookingStatusSchema,
  updateBookingStatusSchema,
} from "../schemas/booking";
import { createTRPCRouter, protectedProcedure } from "../trpc";

const buildPagination = (pageIndex?: number, pageSize?: number) => ({
  page: (pageIndex ?? 0) + 1,
  pageSize: pageSize ?? 10,
});

const buildSort = (sortBy?: string, sortOrder?: string) =>
  sortBy && sortOrder ? [`${sortBy}:${sortOrder}`] : [`createdAt:desc`];

const buildFilters = (
  filters?: {
    search?: string | undefined;
    status?: string | undefined;
    actionNeeded?: boolean | undefined;
  },
  userId?: string
) => {
  const filterConditions: any[] = [];

  // Always filter by current user's ID
  if (userId) {
    filterConditions.push({ clients: { id: { $eq: userId } } });
  }

  // Add search filter if provided (match vessel name OR refId, case-insensitive)
  if (filters?.search) {
    const q = filters.search;
    filterConditions.push({
      $or: [{ vessel: { vesselName: { $containsi: q } } }, { refId: { $containsi: q } }],
    });
  }
  filterConditions.push({ isActive: { $eq: true } });
  // Add status filter if provided
  if (filters?.status && filters?.status !== "All") {
    filterConditions.push({ bookingStatus: { $eq: filters.status } });
  }

  // Add action needed filter if provided
  if (filters?.actionNeeded) {
    filterConditions.push({
      bookingTransactions: {
        transactionStatus: { $eq: "PENDING_PAYMENT" },
      },
    });
  }

  return filterConditions.length > 0 ? { $and: filterConditions } : undefined;
};

const sendBookingConfirmationSchema = z.object({
  id: z.number().int().positive("Booking id must be a positive number"),
  vesselManager: z.string().min(1, "Manager name is required"),
  vesselName: z.string().min(1, "Vessel name is required"),
  date: z.string().min(1, "Date is required"),
  time: z.string().optional(),
  occasion: z.string().optional(),
  guests: z.string().optional(),
  duration: z.string().optional(),
  catering: z.string().optional(),
  beverages: z.string().optional(),
  pickUpWharf: z.string().optional(),
  dropOffWharf: z.string().optional(),
  additionalServices: z.string().optional(),
  clientName: z.string().optional(),
  reference: z.string().optional(),

  emailClient: z.string().email("Invalid email address"),
  emailVesselManager: z.string().email("Invalid email address"),
});

export const bookingRouter = createTRPCRouter({
  list_by_rating: protectedProcedure.query(async ({ ctx }) => {
    const queryObj: Record<string, unknown> = {
      filters: {
        clients: ctx?.user?.id?.toString(),
        rating: { $notNull: true },
      },
      populate: ["clients"],
    };

    const query = qs.stringify(queryObj, { addQueryPrefix: true });

    const result = await ky.get<BaseResponse<Booking[]>>(`/bookings`, {
      searchParams: query,
    });

    const bookings = result.data;

    const ratings = bookings.map((b) => b.rating).filter((r): r is number => r != null);

    const averageRating =
      ratings.length > 0 ? ratings.reduce((sum, r) => sum + r, 0) / ratings.length : null;

    return averageRating;
  }),

  list: protectedProcedure.input(queryBookingSchema).query(async ({ input, ctx }) => {
    if (input?.sort?.sortBy) {
      if (input?.sort?.sortBy.includes("vesselName")) {
        input.sort.sortBy = "vessel.vesselName";
      }
    }
    const queryObj: Record<string, unknown> = {
      pagination: buildPagination(input.pagination?.pageIndex, input.pagination?.pageSize),
      sort: buildSort(input.sort?.sortBy, input.sort?.sortOrder),
      filters: buildFilters(input.filters, ctx.user?.id?.toString()),
      populate: ["clients", "vessel", "bookingTransactions"],
    };
    const query = qs.stringify(queryObj, { addQueryPrefix: true });
    const result = await ky.get<BaseResponse<Booking[]>>(`/bookings`, {
      searchParams: query,
    });
    return result;
  }),
  getById: protectedProcedure.input(getBookingByIdSchema).query(async ({ input }) => {
    if (!input.documentId) return null;
    const populate = [
      "clients",
      "vessel.vesselManager",
      "vessel.packagesAndTickets",
      "pickupWharf",
      "dropoffWharf",
      "wharves",
      "wharves.wharf",
      "occasion",
      "vesselServices",
      "vesselServices.extra",
      "caterings",
      "caterings.cateringMenu",
      "caterings.cateringMenu.menuItems",
      "caterings.cateringMenu.menuItems.image",
      "caterings.cateringMenu.chefPrice",
      "caterings.cateringMenu.menuItems.subItems",
      "caterings.cateringMenu.menuItems.subItems.subCateringMenu",
      "caterings.cateringMenu.menuItems.subItems.subCateringMenu.menuItems",
      "beverages",
      "beverages.beverageMenu",
      "beverages.beverageMenu.menuItems",
      "additionalServices",
      "additionalServices.extra",
      "additionalServices.extra.providers",
      "others",
      "bookingTransactions",
      "bookingTransactions.transactionProof",
      "postCharterCheck.items.attachments",
      "changeHistories.changedBy",
    ];
    const queryObj: Record<string, unknown> = {
      populate: populate,
    };
    const query = qs.stringify(queryObj, { addQueryPrefix: true });
    const result = await ky.get<BaseResponse<Booking>>(`/bookings/${input.documentId}${query}`);
    return result.data;
  }),
  create: protectedProcedure.input(createBookingSchema).mutation(async ({ input, ctx }) => {
    const populate = [
      "clients",
      "vessel",
      "vessel.vesselManager",
      "pickupWharf",
      "dropoffWharf",
      "wharves",
      "wharves.wharf",
      "occasion",
      "vesselServices",
      "vesselServices.extra",
      "caterings",
      "caterings.cateringMenu",
      "beverages",
      "beverages.beverageMenu",
      "additionalServices",
      "additionalServices.extra",
      "changeHistories.changedBy",
    ];
    const queryObj: Record<string, unknown> = { populate };
    const query = qs.stringify(queryObj, { addQueryPrefix: true });

    const payload = { ...input, changedby: ctx?.user?.id };
    if (!payload.paymentAwaitingDuration) {
      delete payload.paymentAwaitingDuration;
    }

    const result = await ky.post<BaseResponse<Booking>>(`bookings${query}`, {
      data: payload,
    });

    return result.data;
  }),
  sendMailVesselManager: protectedProcedure
    .input(sendBookingConfirmationSchema)
    .mutation(({ input }) =>
      ky.post(`bookings/mail/send-vessel-manager`, {
        id: input.id,
        vesselManager: input.vesselManager,
        vesselName: input.vesselName,
        date: input.date,
        time: input.time,
        occasion: input.occasion,
        guests: input.guests,
        duration: input.duration,
        catering: input.catering,
        beverages: input.beverages,
        pickUpWharf: input.pickUpWharf,
        dropOffWharf: input.dropOffWharf,
        additionalServices: input.additionalServices,
        clientName: input.clientName,
        reference: input.reference,
        emailClient: input.emailClient,
        emailVesselManager: input.emailVesselManager,
      })
    ),

  update: protectedProcedure.input(createBookingSchema).mutation(async ({ input, ctx }) => {
    // const documentId = input.documentId;
    // delete input.documentId;

    const payload = { ...input };
    if (!payload.paymentAwaitingDuration) {
      delete payload.paymentAwaitingDuration;
    }
    const result = await ky.post<BaseResponse<Booking>>(`bookings/request-edit-booking`, {
      data: { ...payload, changedby: ctx?.user?.id },
    });
    return result.data;
  }),
  updateStatus: protectedProcedure
    .input(updateBookingStatusSchema)
    .mutation(async ({ input, ctx }) => {
      const { documentId, ...rest } = input;
      const body = { data: { ...rest, changedby: ctx?.user?.id } };
      const result = await ky.put<BaseResponse<Booking>>(`bookings/${documentId}`, body);
      return result.data;
    }),

  rating: protectedProcedure.input(ratingBookingStatusSchema).mutation(async ({ input }) => {
    const { documentId, rating, feedback } = input;
    const body = { data: { rating, feedback } };
    const result = await ky.put<BaseResponse<Booking>>(`bookings/${documentId}`, body);
    return result.data;
  }),
});
