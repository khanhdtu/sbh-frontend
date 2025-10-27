import { z } from "zod";

export const requestAvailabilitySchema = z
  .object({
    name: z
      .string()
      .min(1, { message: "Name is required" })
      .max(100, { message: "Name must be less than 100 characters" })
      .regex(/^[A-Za-z\s\-&,.'\u00C0-\u017F]+$/, {
        message: "Name can only contain letters, spaces, and symbols (-, &, ,, ., ')",
      }),

    email: z
      .string()
      .min(1, { message: "Email is required" })
      .email({ message: "Invalid email address" }),

    contactNumber: z
      .string()
      .min(6, { message: "Contact number is required" })
      .regex(/^\+?\d[\d\s-]{5,}$/, {
        message: "Invalid contact number format",
      }),

    vessel: z.number().min(1, "Please select a vessel"),

    date1: z
      .string()
      .min(1, "Charter date is required")
      .refine((val) => /^\d{4}-\d{2}-\d{2}$/.test(val) && !isNaN(new Date(val).getTime()), {
        message: "Invalid date format. Please use YYYY-MM-DD format.",
      }),

    startTime1: z.string().min(1, { message: "Start time is required" }),
    endTime1: z.string().min(1, { message: "End time is required" }),

    date2: z.string().optional(),
    startTime2: z.string().optional(),
    endTime2: z.string().optional(),

    date3: z.string().optional(),
    startTime3: z.string().optional(),
    endTime3: z.string().optional(),
  })
  .refine(
    (data) => {
      const parseTime = (t: string) => {
        const [h, m] = t.split(":").map(Number);
        return new Date(1970, 0, 1, h ?? 0, m ?? 0);
      };

      const start = parseTime(data.startTime1);
      const end = parseTime(data.endTime1);
      return start < end;
    },
    { message: "Start time must be before end time", path: ["startTime1"] }
  );

export type RequestAvailabilityForm = z.infer<typeof requestAvailabilitySchema>;
