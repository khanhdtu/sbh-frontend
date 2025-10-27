import { createTRPCRouter, protectedProcedure } from "@admin/server/api/trpc";
import { uploadMedia } from "@admin/server/lib/media";
import { ky } from "@admin/services/ky";
import { BaseResponse, Media } from "@workspace/schemas/api-response";
import { BookingTransaction } from "@workspace/schemas/bookingTransaction";
import qs from "qs";

import {
  queryBookingTransactionSchema,
  updateBookingTransactionSchema,
} from "../schemas/booking-transaction";
import { getBookingTransactionByIdSchema } from "../schemas/booking-transaction";
import {
  createBookingTransactionSchema,
  createBulkBookingTransactionSchema,
} from "../schemas/booking-transaction";
import { updateBookingTransactionWithFileSchema } from "../schemas/booking-transaction";
import { uploadMediaSchema } from "../schemas/media";

const buildPagination = (pageIndex?: number, pageSize?: number) => ({
  page: (pageIndex ?? 0) + 1,
  pageSize,
});

const buildSort = (sortBy?: string, sortOrder?: string) =>
  sortBy && sortOrder ? [`${sortBy}:${sortOrder}`] : [`createdAt:desc`];

const buildFilters = (filters?: { search?: string | undefined; status?: string | undefined }) => {
  if (!filters) return undefined;

  const filterConditions = [].filter(Boolean);

  return filterConditions.length > 0 ? { $and: filterConditions } : undefined;
};

export const bookingTransactionRouter = createTRPCRouter({
  list: protectedProcedure.input(queryBookingTransactionSchema).query(async ({ input }) => {
    const queryObj: Record<string, unknown> = {
      pagination: buildPagination(input.pagination?.pageIndex, input.pagination?.pageSize),
      sort: buildSort(input.sort?.sortBy, input.sort?.sortOrder),
      filters: buildFilters(input.filters),
      populate: ["file"],
    };
    const query = qs.stringify(queryObj, { addQueryPrefix: true });
    const result = await ky.get<BaseResponse<BookingTransaction[]>>(`/booking-transactions`, {
      searchParams: query,
    });
    return result;
  }),
  getById: protectedProcedure
    .input(getBookingTransactionByIdSchema)
    .query(async ({ input }) =>
      ky.get<BaseResponse<BookingTransaction>>(`/booking-transactions/${input.documentId}`)
    ),
  create: protectedProcedure.input(createBookingTransactionSchema).mutation(async ({ input }) => {
    const body = { data: input };
    const result = await ky.post<BaseResponse<BookingTransaction>>("/booking-transactions", body);
    return result.data;
  }),
  update: protectedProcedure.input(updateBookingTransactionSchema).mutation(async ({ input }) => {
    const { documentId, ...rest } = input;
    const body = { data: rest };
    const result = await ky.put<BaseResponse<BookingTransaction>>(
      `/booking-transactions/${documentId}`,
      body
    );
    return result.data;
  }),
  createBulk: protectedProcedure
    .input(createBulkBookingTransactionSchema)
    .mutation(async ({ input }) => {
      const results = await Promise.all(
        input.transactions.map(async (transaction) => {
          const body = { data: transaction };
          const result = await ky.post<BaseResponse<BookingTransaction>>(
            "/booking-transactions",
            body
          );
          return result.data;
        })
      );
      return results;
    }),
  updateWithFile: protectedProcedure
    .input(updateBookingTransactionWithFileSchema)
    .mutation(async ({ input, ctx }) => {
      const { data, file } = input;

      // UPDATE BOOKING TRANSACTION
      let bookingTransaction = await (
        await ky.get<BaseResponse<BookingTransaction>>(`booking-transactions/${data.documentId}`)
      ).data;

      bookingTransaction = {
        ...bookingTransaction,
        ...data,
      };

      if (file && bookingTransaction.transactionProof) {
        // check is change image
        const isChangeImage =
          file && file.name !== (bookingTransaction.transactionProof as Media)?.name;
        if (isChangeImage) {
          const uploadedImage = await uploadImage(file);
          bookingTransaction.transactionProof = uploadedImage[0];
        } else {
          bookingTransaction.transactionProof = {
            ...(bookingTransaction.transactionProof as Media),
          };
        }
      }
      const bookingTransactionResult = await await ky.put<BaseResponse<BookingTransaction>>(
        `booking-transactions/${bookingTransaction.documentId}`,
        bookingTransaction
      );

      return bookingTransactionResult;
    }),
});

const uploadImage = (file: File) => {
  const mediaRequest = {
    files: [file],
    fileInfo: {
      name: file.name,
      folder: "transactions",
    },
  };
  return uploadMedia(uploadMediaSchema.parse(mediaRequest));
};
