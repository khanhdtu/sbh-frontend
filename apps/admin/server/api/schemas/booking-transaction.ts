import {
  bookingTransactionSchema,
  paginationSchema,
  sortSchema,
} from "@workspace/schemas/pagination";
import { z } from "zod";
import { zfd } from "zod-form-data";

export const queryBookingTransactionSchema = z.object({
  pagination: paginationSchema,
  sort: sortSchema.optional(),
  filters: z.object({
    search: z.string().optional(),
    status: z.string().optional(),
  }),
});

export const getBookingTransactionByIdSchema = bookingTransactionSchema.pick({ documentId: true });

export type GetBookingTransactionById = z.infer<typeof getBookingTransactionByIdSchema>;
export type QueryBookingTransaction = z.infer<typeof queryBookingTransactionSchema>;

export const bookingTransactionFormSchema = bookingTransactionSchema.extend({
  file: z
    .instanceof(File)
    .refine(
      (file) =>
        [
          "image/png",
          "image/jpeg",
          "image/jpg",
          "image/svg+xml",
          "image/gif",
          "video/mp4",
        ].includes(file.type),
      { message: "Invalid media file type" }
    )
    .refine((file) => file.size <= 50 * 1024 * 1024, {
      message: "File size must be less than 50MB",
    }),
});

export type BookingTransactionForm = z.infer<typeof bookingTransactionFormSchema>;

export const createBookingTransactionWithFileSchema = zfd.formData({
  data: zfd.json(
    bookingTransactionFormSchema
      .omit({ file: true, documentId: true })
      .extend({ booking: z.string() })
  ),
  file: zfd.file().optional(),
});

export type CreateBookingTransactionWithFile = z.infer<
  typeof createBookingTransactionWithFileSchema
>;

export const updateBookingTransactionWithFileSchema = zfd.formData({
  data: zfd.json(
    bookingTransactionFormSchema
      .omit({ file: true })
      .merge(bookingTransactionSchema.pick({ documentId: true }))
      .extend({
        completeBefore: z
          .string()
          .optional()
          .transform((val) => (val ? new Date(val) : undefined)),
      })
  ),
  file: zfd.file().optional(),
});

export type UpdateBookingTransactionWithFile = z.infer<
  typeof updateBookingTransactionWithFileSchema
>;

export const createBulkBookingTransactionSchema = z.object({
  transactions: z.array(
    bookingTransactionFormSchema
      .omit({ file: true, documentId: true })
      .extend({ booking: z.string() })
  ),
});

export type CreateBulkBookingTransaction = z.infer<typeof createBulkBookingTransactionSchema>;

export const updateBookingTransactionSchema = bookingTransactionSchema.pick({
  paidAmount: true,
  remainingAmount: true,
  transactionStatus: true,
  category: true,
  completeBefore: true,
  documentId: true,
  toWhichAccount: true,
  transactionProof: true,
});

export type UpdateBookingTransaction = z.infer<typeof updateBookingTransactionSchema>;
export const createBookingTransactionSchema = bookingTransactionSchema
  .pick({
    paidAmount: true,
    remainingAmount: true,
    transactionStatus: true,
    category: true,
    completeBefore: true,
    toWhichAccount: true,
    transactionProof: true,
  })
  .extend({ booking: z.string() });

export type CreateBookingTransaction = z.infer<typeof createBookingTransactionSchema>;
