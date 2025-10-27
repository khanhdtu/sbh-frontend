import { z } from "zod";
import { zfd } from "zod-form-data";

export const paymentSchema = z
  .object({
    paymentType: z.string({
      required_error: "Payment Type type is required",
    }),
    paymentMethod: z.string({
      required_error: "Payment Method is required",
    }),
    file: z.instanceof(File).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.paymentMethod === "EFT" && !data.file) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["file"],
        message: "File is required for EFT payments",
      });
    }

    if (data.file) {
      const allowedTypes = [
        "image/png",
        "image/jpeg",
        "image/jpg",
        "image/svg+xml",
        "image/gif",
        "video/mp4",
      ];
      if (!allowedTypes.includes(data.file.type)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["file"],
          message: "Invalid media file type",
        });
      }
      if (data.file.size > 50 * 1024 * 1024) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["file"],
          message: "File size must be less than 50MB",
        });
      }
    }
  });

export const paymentFormSchema = z.object({
  data: zfd.json(paymentSchema),
  file: zfd.file().optional(),
});

export type ZPayment = z.infer<typeof paymentSchema>;
export type PaymentForm = z.infer<typeof paymentFormSchema>;
