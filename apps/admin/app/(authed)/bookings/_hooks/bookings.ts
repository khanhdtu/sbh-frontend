import { api } from "@admin/trpc/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { type ZForm } from "../_schemas/z-form";

interface UseAddBookingOptions {
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

interface UseAddBookingReturn {
  addBooking: (data: ZForm) => void;
  isLoading: boolean;
  error: Error | null;
}

export function useAddBooking(options: UseAddBookingOptions = {}): UseAddBookingReturn {
  const { onSuccess, onError } = options;
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const sendMailMutation = api.booking.sendMailVesselManager.useMutation();
  // const { mutate: createEvent } = api.calendar.insertEvent.useMutation({
  //   onSuccess: () => {
  //     toast.success("Event has been created.");
  //   },
  //   onError: (error: any) => {
  //     console.error("Create event failed:", error);
  //     toast.error("Failed to create event");
  //   },
  // });

  const { mutate: createBookingTransactions } = api.bookingTransaction.createBulk.useMutation({
    onSuccess: () => {
      toast.success("Booking transactions created successfully!");
    },
    onError: (error: any) => {
      console.error("Create booking transactions failed:", error);
      toast.error("Failed to create booking transactions");
    },
  });

  const addBookingMutation = api.booking.create.useMutation({
    onSuccess: async (data) => {
      toast.success("Booking created successfully!");

      const raw = data as unknown as {
        clients?: any[];
        charterDate?: string;
        charterStartTime?: number;
        charterEndTime?: number;
        charterDuration?: number;
        numberOfGuest?: number;
        remarks?: string;
        refId?: string;
        vessel?: any;
        caterings?: any[];
        beverages?: any[];
        pickupWharf?: any;
        dropoffWharf?: any;
        wharves?: any[];
        occasion?: any;
        additionalServices?: any[];
        id?: number;
      };

      // Core info
      const id = Number(raw?.id) ?? 0;
      const date = raw?.charterDate ?? "";
      const time =
        raw?.charterStartTime && raw?.charterEndTime
          ? `${raw.charterStartTime}:00 - ${raw.charterEndTime}:00`
          : "";
      const duration = raw?.charterDuration?.toString() ?? "";
      const guests = raw?.numberOfGuest?.toString() ?? "";
      const reference = raw?.refId ?? "";

      // Vessel info
      const vesselManager = raw?.vessel?.vesselManager?.name ?? "";
      const vesselName = raw?.vessel?.vesselName ?? "";
      const emailClient = raw.clients?.[0]?.email ?? "";
      const clientName = raw.clients?.[0]?.name ?? "";
      const emailVesselManager = raw?.vessel?.vesselManager?.email ?? "";

      // Occasion
      const occasion = raw?.occasion?.value ?? "";

      // Wharf
      const pickUpWharf = raw?.pickupWharf?.displayName ?? "";
      const dropOffWharf = raw?.dropoffWharf?.displayName ?? "";

      // Catering
      const catering = raw?.caterings?.map((c) => c.cateringMenu?.menuName).join(", ") ?? "";

      // Beverages
      const beverages = raw?.beverages?.map((b) => b.beverageMenu?.menuName).join(", ") ?? "";

      // Additional services
      const additionalServices =
        raw?.additionalServices?.map((s) => s.extra?.extra_name).join(", ") ?? "";

      try {
        await sendMailMutation.mutateAsync({
          id,
          vesselManager,
          vesselName,
          date,
          time,
          occasion,
          guests,
          duration,
          catering,
          beverages,
          pickUpWharf,
          dropOffWharf,
          additionalServices,
          clientName,
          reference,
          emailClient,
          emailVesselManager,
        });

        toast.success("Mail sent to vessel manager!");
      } catch (err: any) {
        console.error("Send mail failed:", err);
        toast.error("Booking created but failed to send mail");
      }

      // Build start/end as YYYY-MM-DDTHH:mm:ss+10:00 from charterDate (Date|string)
      // const normalizeDateYMD = (input: unknown): string => {
      //   if (input instanceof Date) return input.toISOString().slice(0, 10);
      //   const s = String(input || "");
      //   if (!s) return "";
      //   // Accept YYYY-MM-DD or full ISO; if ISO, take date part
      //   return s.includes("T") ? s.slice(0, 10) : s;
      // };
      // const toIsoLocal = (dateInput: unknown, timeStr?: string, tzOffset = "+10:00") => {
      //   const dateStr = normalizeDateYMD(dateInput);
      //   const [h = "00", m = "00"] = String(timeStr || "00:00").split(":");
      //   const hh = h.padStart(2, "0");
      //   const mm = m.padStart(2, "0");
      //   return `${dateStr}T${hh}:${mm}:00${tzOffset}`;
      // };

      // const startIso = toIsoLocal((data as any).charterDate, (data as any).charterStartTime);
      // const endIso = toIsoLocal((data as any).charterDate, (data as any).charterEndTime);

      // createEvent({
      //   url:
      //     data.vessel?.googleCalendarURL ||
      //     "https://calendar.google.com/calendar/u/0?cid=bmd1eWVuaHVvbmczMDEyMDFAZ21haWwuY29t",
      //   summary: data.vessel?.vesselName || "",
      //   start: startIso,
      //   end: endIso,
      //   description: data.vessel?.vesselName || "",
      // });

      createBookingTransactions({
        transactions: [
          {
            booking: data.id.toString(),
            paidAmount: 0,
            remainingAmount: data.totalFee,
            transactionStatus: "PENDING_PAYMENT",
            category: "BOOKING_PAYMENT",
            completeBefore: new Date(
              Date.now() + parseInt(data.paymentAwaitingDuration.replace("H", "")) * 60 * 60 * 1000
            ),
          },
          {
            booking: data.id.toString(),
            paidAmount: 0,
            remainingAmount: (data.totalFee * 20) / 100,
            transactionStatus: "PENDING_PAYMENT",
            category: "SECURITY_BOND",
            completeBefore: new Date(
              Date.now() + parseInt(data.paymentAwaitingDuration.replace("H", "")) * 60 * 60 * 1000
            ),
          },
        ],
      });

      // Add delay for loading animation effect
      setTimeout(() => {
        setIsLoading(false);
        onSuccess?.();
        // Redirect to bookings list or booking detail
        router.push("/bookings");
      }, 500);
    },
    onError: (error: any) => {
      // Extract the actual error message from TRPC error structure
      let errorMessage = "Failed to create booking";

      if (error?.data?.zodError?.fieldErrors) {
        // Handle Zod validation errors
        const fieldErrors = error.data.zodError.fieldErrors;
        const firstError = Object.values(fieldErrors)[0] as string[];
        if (firstError?.[0]) {
          errorMessage = firstError[0];
        }
      } else if (error?.message) {
        // Handle regular error messages
        errorMessage = error.message;
      } else if (error?.data?.message) {
        // Handle TRPC error messages
        errorMessage = error.data.message;
      }

      toast.error(errorMessage);
      onError?.(error);
      setIsLoading(false);
    },
  });

  const addBooking = (data: any) => {
    setIsLoading(true);
    addBookingMutation.mutate(data);
  };

  return {
    addBooking,
    isLoading,
    error: addBookingMutation.error as Error | null,
  };
}

interface UseApproveOptions {
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

interface UseApproveReturn {
  approveExtra: (bookingId: string, extraId: string, providerId: string) => void;
  isLoading: boolean;
  error: Error | null;
}

export function useApprove(options: UseApproveOptions = {}): UseApproveReturn {
  const { onSuccess, onError } = options;

  const approveMutation = api.booking.approveExtra.useMutation({
    onSuccess: () => {
      toast.success("Extra service approved successfully!");
      onSuccess?.();
    },
    onError: (error: any) => {
      let errorMessage = "Failed to approve extra service";

      if (error?.message) {
        errorMessage = error.message;
      } else if (error?.data?.message) {
        errorMessage = error.data.message;
      }

      toast.error(errorMessage);
      onError?.(error);
    },
  });

  const approveExtra = (bookingId: string, extraId: string, providerId: string) => {
    approveMutation.mutate({
      bookingId,
      extraId,
      providerId,
    });
  };

  return {
    approveExtra,
    isLoading: approveMutation.isPending,
    error: approveMutation.error as Error | null,
  };
}

interface UseRejectOptions {
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

interface UseRejectReturn {
  rejectExtra: (bookingId: string, extraId: string, providerId: string) => void;
  isLoading: boolean;
  error: Error | null;
}

export function useReject(options: UseRejectOptions = {}): UseRejectReturn {
  const { onSuccess, onError } = options;

  const rejectMutation = api.booking.rejectExtra.useMutation({
    onSuccess: () => {
      toast.success("Extra service rejected successfully!");
      onSuccess?.();
    },
    onError: (error: any) => {
      let errorMessage = "Failed to reject extra service";

      if (error?.message) {
        errorMessage = error.message;
      } else if (error?.data?.message) {
        errorMessage = error.data.message;
      }

      toast.error(errorMessage);
      onError?.(error);
    },
  });

  const rejectExtra = (bookingId: string, extraId: string, providerId: string) => {
    rejectMutation.mutate({
      bookingId,
      extraId,
      providerId,
    });
  };

  return {
    rejectExtra,
    isLoading: rejectMutation.isPending,
    error: rejectMutation.error as Error | null,
  };
}

interface UseUpdateBookingOptions {
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

interface UseUpdateBookingReturn {
  updateBooking: (data: ZForm) => void;
  isLoading: boolean;
  error: Error | null;
}

export function useUpdateBooking(options: UseUpdateBookingOptions = {}): UseUpdateBookingReturn {
  const { onSuccess, onError } = options;
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const utils = api.useUtils();
  // const sendMailMutation = api.booking.sendMailVesselManager.useMutation();

  const updateBookingMutation = api.booking.update.useMutation({
    onSuccess: async () =>
      // data
      {
        toast.success("Booking updated successfully!");

        // const raw = data as unknown as {
        //   clients?: any[];
        //   charterDate?: string;
        //   charterStartTime?: number;
        //   charterEndTime?: number;
        //   charterDuration?: number;
        //   numberOfGuest?: number;
        //   remarks?: string;
        //   refId?: string;
        //   vessel?: any;
        //   caterings?: any[];
        //   beverages?: any[];
        //   pickupWharf?: any;
        //   dropoffWharf?: any;
        //   wharves?: any[];
        //   occasion?: any;
        //   additionalServices?: any[];
        //   id?: number;
        // };

        // // Core info
        // const id = Number(raw?.id) ?? 0;
        // const date = raw?.charterDate ?? "";
        // const time =
        //   raw?.charterStartTime && raw?.charterEndTime
        //     ? `${raw.charterStartTime}:00 - ${raw.charterEndTime}:00`
        //     : "";
        // const duration = raw?.charterDuration?.toString() ?? "";
        // const guests = raw?.numberOfGuest?.toString() ?? "";
        // const reference = raw?.refId ?? "";

        // // Vessel info
        // const vesselManager = raw?.vessel?.vesselManager?.name ?? "";
        // const vesselName = raw?.vessel?.vesselName ?? "";
        // const emailClient = raw.clients?.[0]?.email ?? "";
        // const clientName = raw.clients?.[0]?.name ?? "";
        // const emailVesselManager = raw?.vessel?.vesselManager?.email ?? "";

        // // Occasion
        // const occasion = raw?.occasion?.value ?? "";

        // // Wharf
        // const pickUpWharf = raw?.pickupWharf?.displayName ?? "";
        // const dropOffWharf = raw?.dropoffWharf?.displayName ?? "";

        // // Catering
        // const catering = raw?.caterings?.map((c) => c.cateringMenu?.menuName).join(", ") ?? "";

        // // Beverages
        // const beverages = raw?.beverages?.map((b) => b.beverageMenu?.menuName).join(", ") ?? "";

        // // Additional services
        // const additionalServices =
        //   raw?.additionalServices?.map((s) => s.extra?.extra_name).join(", ") ?? "";

        // try {
        //   await sendMailMutation.mutateAsync({
        //     id,
        //     vesselManager,
        //     vesselName,
        //     date,
        //     time,
        //     occasion,
        //     guests,
        //     duration,
        //     catering,
        //     beverages,
        //     pickUpWharf,
        //     dropOffWharf,
        //     additionalServices,
        //     clientName,
        //     reference,
        //     emailClient,
        //     emailVesselManager,
        //   });

        //   toast.success("Mail sent to vessel manager!");
        // } catch (err: any) {
        //   console.error("Send mail failed:", err);
        //   toast.error("Booking updated but failed to send mail");
        // }
        utils.booking.getById.invalidate();
        utils.booking.list.invalidate(undefined, { refetchType: "all" });

        // Add delay for loading animation effect
        setTimeout(() => {
          setIsLoading(false);
          onSuccess?.();
          // Redirect to bookings list or booking detail
          router.push("/bookings");
        }, 500);
      },
    onError: (error: any) => {
      // Extract the actual error message from TRPC error structure
      let errorMessage = "Failed to update booking";

      if (error?.data?.zodError?.fieldErrors) {
        // Handle Zod validation errors
        const fieldErrors = error.data.zodError.fieldErrors;
        const firstError = Object.values(fieldErrors)[0] as string[];
        if (firstError?.[0]) {
          errorMessage = firstError[0];
        }
      } else if (error?.message) {
        // Handle regular error messages
        errorMessage = error.message;
      } else if (error?.data?.message) {
        // Handle TRPC error messages
        errorMessage = error.data.message;
      }

      toast.error(errorMessage);
      onError?.(error);
      setIsLoading(false);
    },
  });

  const updateBooking = (data: any) => {
    setIsLoading(true);
    updateBookingMutation.mutate(data);
  };

  return {
    updateBooking,
    isLoading,
    error: updateBookingMutation.error as Error | null,
  };
}
