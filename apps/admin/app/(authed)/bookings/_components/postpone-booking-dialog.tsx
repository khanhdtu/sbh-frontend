"use client";

import { api } from "@admin/trpc/react";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Booking } from "@workspace/schemas/booking";
import { Button, LoadingButton } from "@workspace/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@workspace/ui/components/form";
import { Textarea } from "@workspace/ui/components/textarea";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const postponeBookingFormSchema = z.object({
  postponedReason: z.string().min(1, "Postponement reason is required"),
});

type PostponeBookingFormData = z.infer<typeof postponeBookingFormSchema>;

interface Props {
  booking: Booking;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PostponeBookingDialog({ booking, open, onOpenChange }: Props) {
  const bookingClient= booking as any;
  const utils = api.useUtils();
  const form = useForm<PostponeBookingFormData>({
    resolver: zodResolver(postponeBookingFormSchema),
    defaultValues: {
      postponedReason: "",
    },
  });

  const { mutate: postponeBooking, isPending } = api.booking.updateStatus.useMutation({
    onSuccess: () => {
      toast.success("Booking postponement request processed successfully");
      utils.booking.list.invalidate(undefined, { refetchType: "all" });
      utils.booking.getById.invalidate({ documentId: booking.documentId }, { refetchType: "all" });
      onOpenChange(false);
      form.reset();
    },
    onError: (error: any) => {
      console.error("Update booking status failed:", error);
      toast.error("Failed to process postponement request");
    },
  });

  const onSubmit = (data: PostponeBookingFormData) => {
    postponeBooking({
      documentId: booking.documentId,
      bookingLatestStatus: booking.bookingStatus,
      bookingStatus: "POSTPONED",
      postponedReason: data.postponedReason,
    });
    onOpenChange(false);
    form.reset();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[646px] w-full rounded-2xl">
        <DialogHeader className="space-y-2">
          <DialogTitle className="text-xl font-semibold">Postpone Booking</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            {/* Booking Information */}
            <div className="border border-gray-200 rounded-lg p-4 bg-white space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-gray-500 text-sm font-medium">Booking ID</label>
                  <p className="text-sm font-semibold text-gray-900">{booking.id}</p>
                </div>
                <div className="space-y-1">
                  <label className="text-gray-500 text-sm font-medium">Client</label>
                  <p className="text-sm font-semibold text-gray-900">
                    {bookingClient?.clients[0]?.name || "N/A"}
                  </p>
                </div>
              </div>
            </div>

            {/* Postponement Reason */}
            <div className="space-y-2">
              <FormField
                control={form.control}
                name="postponedReason"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-medium text-gray-900">
                      Postponement Reason <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Please provide a reason for postponing the booking..."
                        className="min-h-[120px] rounded-lg border-gray-300 focus:border-red-500 focus:ring-red-500"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter className="flex justify-end gap-4 pt-6">
              <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <LoadingButton type="submit" variant="default" isLoading={isPending}>
                Confirm
              </LoadingButton>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
