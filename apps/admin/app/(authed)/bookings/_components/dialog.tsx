"use client";

import { numberToHoursV } from "@admin/app/utils/time";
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
import { Column } from "@workspace/ui/components/flex";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  HorizontalFormField,
} from "@workspace/ui/components/form";
import { Input } from "@workspace/ui/components/input";
import { RadioGroup, RadioGroupItem } from "@workspace/ui/components/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { Textarea } from "@workspace/ui/components/textarea";
import { format } from "date-fns";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { type ZForm, zForm, zFormDefault } from "../_schemas/z-form";

const approvalBookingFormSchema = z
  .object({
    decision: z.enum(["APPROVE", "REJECT"], {
      required_error: "Please select a decision",
    }),
    remarksApproveBooking: z.string().min(1, "Remarks or rejection reason is required"),
    contactPerson: z.string().optional(),
    contactPhone: z.string().optional(),
    contactType: z.string().optional(),
  })
  .refine(
    (value) => {
      if (value.decision === "APPROVE") {
        return value.contactPerson && value.contactPerson.trim() !== "";
      }
      return true;
    },
    {
      message: "Contact person is required when approving",
      path: ["contactPerson"],
    }
  )
  .refine(
    (value) => {
      if (value.decision === "APPROVE") {
        return value.contactPhone && value.contactPhone.trim() !== "";
      }
      return true;
    },
    {
      message: "Contact number is required when approving",
      path: ["contactPhone"],
    }
  );

type ApprovalBookingFormData = z.infer<typeof approvalBookingFormSchema>;

interface Props {
  booking: Booking;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ApprovalBookingDialog({ booking, open, onOpenChange }: Props) {
  const utils = api.useUtils();
  const { data: currentUser } = api.user.me.useQuery();
  const _defaultValues = { ...zFormDefault } as any;

  // Set wharf information
  if (booking.pickupWharf?.id) {
    _defaultValues.preferredPickupWharfId = booking.pickupWharf.id as any;
    _defaultValues.preferredPickupWharf = booking.pickupWharf.id;
  }

  if (booking.dropoffWharf?.id) {
    _defaultValues.preferredDropOffWharfId = booking.dropoffWharf.id as any;
    _defaultValues.preferredDropOffWharf = booking.dropoffWharf.id;
  }
  // set wharf
  const wharfs = booking.vessel?.wharf?.map((w: any) => w.wharf) || [];
  _defaultValues.preferredWharfs = wharfs as any;
  _defaultValues.additionalPickupWharfs = wharfs;
  _defaultValues.additionalDropoffWharfs = wharfs;
  const form = useForm<ZForm>({
    resolver: zodResolver(zForm),
    defaultValues: _defaultValues as any,
  });

  const approvalForm = useForm<ApprovalBookingFormData>({
    resolver: zodResolver(approvalBookingFormSchema),
    defaultValues: {
      decision: "APPROVE",
      remarksApproveBooking: "",
      contactPerson: "",
      contactPhone: "",
      contactType: "",
    },
  });

  const { mutate: approvalBooking, isPending } = api.booking.updateStatus.useMutation({
    onSuccess: () => {
      toast.success("Booking approval request processed successfully");
      utils.booking.list.invalidate(undefined, { refetchType: "all" });
      utils.booking.getById.invalidate({ documentId: booking.documentId }, { refetchType: "all" });
      onOpenChange(false);
      form.reset();
    },
    onError: (error: any) => {
      console.error("Update booking status failed:", error);
      toast.error("Failed to process approval request");
    },
  });

  const onSubmit = (data: ApprovalBookingFormData) => {
    if (data.decision === "REJECT") {
      approvalBooking({
        documentId: booking.documentId,
        bookingLatestStatus: booking.bookingStatus,
        bookingStatus: "CANCELLED",
        cancellationReason: data.remarksApproveBooking,
      });
      approvalForm.reset();
      return;
    }

    // APPROVE logic - keep existing logic
    const contactPerson =
      data.contactType === "MYSELF" ? currentUser?.name || "" : data.contactPerson || "";
    const contactPhone =
      data.contactType === "MYSELF" ? currentUser?.phone || "" : data.contactPhone || "";

    if (
      booking.additionalServices.some((service) => service.additionalServiceStatus === "PENDING")
    ) {
      approvalBooking({
        documentId: booking.documentId,
        charterApprovalStatus: "APPROVED",
        remarksApproveBooking: data.remarksApproveBooking,
        bookingStatus: booking.bookingStatus,
        contactPerson: contactPerson,
        contactPhone: contactPhone,
      });
    } else {
      approvalBooking({
        documentId: booking.documentId,
        bookingLatestStatus: booking.bookingStatus,
        bookingStatus: "PENDING_PAYMENT",
        charterApprovalStatus: "APPROVED",
        remarksApproveBooking: data.remarksApproveBooking,
        contactPerson: contactPerson,
        contactPhone: contactPhone,
      });
    }
    onOpenChange(false);
    approvalForm.reset();
  };

  return (
    <Dialog open={open} onOpenChange={isPending ? undefined : onOpenChange}>
      <DialogContent
        className="w-[45vw] h-[90vh] overflow-y-auto rounded-2xl"
        style={{ maxWidth: "none" }}
      >
        <DialogHeader className="space-y-2">
          <DialogTitle className="text-xl font-semibold">Approval Booking</DialogTitle>
        </DialogHeader>
        <Form {...approvalForm}>
          <form onSubmit={approvalForm.handleSubmit(onSubmit)} className={"flex flex-col gap-10"}>
            <div className="grid-form bg-gray-100 p-4">
              <HorizontalFormField
                className="md:col-span-2"
                control={form.control}
                label="Pickup Wharf"
                name="preferredPickupWharf"
                required
                render={({ field }) => (
                  <Input
                    className="disabled:bg-white disabled:text-gray-900"
                    value={booking.pickupWharf?.displayName || (field.value as unknown as string)}
                    onChange={field.onChange}
                    disabled
                  />
                )}
              />
              <HorizontalFormField
                className="md:col-span-2"
                control={form.control}
                label="Drop-off Wharf"
                name="preferredDropOffWharf"
                required
                render={({ field }) => (
                  <Input
                    className="disabled:bg-white disabled:text-gray-900"
                    value={booking.dropoffWharf?.displayName || (field.value as unknown as string)}
                    onChange={field.onChange}
                    disabled
                  />
                )}
              />
              <HorizontalFormField
                className="md:col-span-2"
                control={form.control}
                label="Pickup Time"
                name="charterDate"
                required
                render={({ field }) => (
                  <div className="flex w-full gap-2">
                    <div className="relative flex-1 overflow-hidden">
                      <Input
                        className="disabled:bg-white disabled:text-gray-900"
                        onChange={field.onChange}
                        value={
                          booking.charterDate
                            ? format(new Date(booking.charterDate), "dd/MM/yyyy")
                            : ""
                        }
                        disabled
                      />
                    </div>
                    <FormField
                      control={form.control}
                      name="charterStartTime"
                      render={({ field }) => (
                        <div className="relative flex-1 overflow-hidden">
                          <Input
                            className="disabled:bg-white disabled:text-gray-900"
                            onChange={field.onChange}
                            value={numberToHoursV(Number(booking.charterStartTime))}
                            disabled
                          />
                        </div>
                      )}
                    />
                  </div>
                )}
              />
              <HorizontalFormField
                className="md:col-span-2"
                control={form.control}
                label="Drop-off Time"
                name="charterDate"
                required
                render={({ field }) => (
                  <div className="flex w-full gap-2">
                    <div className="relative flex-1 overflow-hidden">
                      <Input
                        className="disabled:bg-white disabled:text-gray-900"
                        onChange={field.onChange}
                        value={
                          booking.charterDate
                            ? format(new Date(booking.charterDate), "dd/MM/yyyy")
                            : ""
                        }
                        disabled
                      />
                    </div>
                    <FormField
                      control={form.control}
                      name="charterEndTime"
                      render={({ field }) => (
                        <div className="relative flex-1 overflow-hidden">
                          <Input
                            className="disabled:bg-white disabled:text-gray-900"
                            onChange={field.onChange}
                            value={numberToHoursV(Number(booking.charterEndTime))}
                            disabled
                          />
                        </div>
                      )}
                    />
                  </div>
                )}
              />
            </div>

            {booking.wharves?.length ? (
              <div className="gap-4 bg-gray-50 rounded-lg p-5">
                {booking.wharves
                  ?.filter((wharf: any) => wharf.type === "PICKUP")
                  .map((wharf: any, index: number) => (
                    <Column key={wharf.wharf?.id + index} className="gap-8 mt-4">
                      <HorizontalFormField
                        control={form.control}
                        label={`Additional Pickup Wharf ${index + 1}`}
                        name={`addedPickupWharfs.${index}.id`}
                        render={({ field }) => (
                          <Input
                            className="disabled:bg-white disabled:text-gray-900"
                            value={wharf.wharf?.displayName || "N/A"}
                            onChange={field.onChange}
                            disabled
                          />
                        )}
                      />

                      <HorizontalFormField
                        control={form.control}
                        label={`Additional Pickup Time ${index + 1}`}
                        name={`addedPickupWharfs.${index}.time`}
                        render={({ field }) => (
                          <Input
                            className="disabled:bg-white disabled:text-gray-900"
                            value={numberToHoursV(wharf.time)}
                            onChange={field.onChange}
                            disabled
                          />
                        )}
                      />
                    </Column>
                  ))}
              </div>
            ) : (
              <></>
            )}

            {/* Additional Drop-off Wharfs */}
            {booking.wharves?.length ? (
              <div className="gap-4 bg-gray-50 rounded-lg p-5">
                {booking.wharves
                  ?.filter((wharf: any) => wharf.type === "DROPOFF")
                  .map((wharf: any, index: number) => (
                    <Column key={wharf.wharf?.id + index} className="gap-8 mt-4">
                      <HorizontalFormField
                        control={form.control}
                        label={`Additional Drop-off Wharf ${index + 1}`}
                        name={`addedDropoffWharfs.${index}.id`}
                        render={({ field }) => (
                          <Input
                            className="disabled:bg-white disabled:text-gray-900"
                            value={wharf.wharf?.displayName || "N/A"}
                            onChange={field.onChange}
                            disabled
                          />
                        )}
                      />

                      <HorizontalFormField
                        control={form.control}
                        label={`Additional Drop-off Time ${index + 1}`}
                        name={`addedDropoffWharfs.${index}.time`}
                        render={({ field }) => (
                          <Input
                            className="disabled:bg-white disabled:text-gray-900"
                            value={numberToHoursV(wharf.time)}
                            onChange={field.onChange}
                            disabled
                          />
                        )}
                      />
                    </Column>
                  ))}
              </div>
            ) : (
              <></>
            )}
            <div className="grid-form bg-gray-100 p-4">
              <HorizontalFormField
                className="md:col-span-2"
                control={approvalForm.control}
                label="Contact Person on the day"
                name="contactType"
                required
                render={({ field }) => (
                  <Select
                    onValueChange={(value) => {
                      field.onChange(value);
                      if (value === "MYSELF") {
                        approvalForm.setValue("contactPerson", currentUser?.name || "");
                        approvalForm.setValue("contactPhone", currentUser?.phone || "");
                      } else {
                        approvalForm.setValue("contactPerson", "");
                        approvalForm.setValue("contactPhone", "");
                      }
                    }}
                    value={field.value || ""}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select contact type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MYSELF">Myself</SelectItem>
                      <SelectItem value="OTHER">Other</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              <HorizontalFormField
                className="md:col-span-2"
                control={approvalForm.control}
                label="Contact Name"
                name="contactPerson"
                required
                render={({ field }) => (
                  <Input
                    className="disabled:bg-white disabled:text-gray-900"
                    value={
                      approvalForm.watch("contactType") === "MYSELF"
                        ? currentUser?.name || ""
                        : field.value || ""
                    }
                    onChange={field.onChange}
                    disabled={approvalForm.watch("contactType") === "MYSELF"}
                  />
                )}
              />
              <HorizontalFormField
                className="md:col-span-2"
                control={approvalForm.control}
                label="Contact Number"
                name="contactPhone"
                required
                render={({ field }) => (
                  <Input
                    className="disabled:bg-white disabled:text-gray-900"
                    value={
                      approvalForm.watch("contactType") === "MYSELF"
                        ? currentUser?.phone || ""
                        : field.value || ""
                    }
                    onChange={field.onChange}
                    disabled={approvalForm.watch("contactType") === "MYSELF"}
                  />
                )}
              />
            </div>

            {/* Decision Radio Buttons */}
            <div className="space-y-2">
              <FormField
                control={approvalForm.control}
                name="decision"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        value={field.value}
                        className="flex flex-col gap-4"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="APPROVE" id="approve" />
                          <label htmlFor="approve" className="text-sm font-medium text-gray-900">
                            Approve the booking and allow the client to proceed with the payment
                          </label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="REJECT" id="reject" />
                          <label htmlFor="reject" className="text-sm font-medium text-gray-900">
                            Reject the booking
                          </label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Remarks */}
            <div className="space-y-2">
              <FormField
                control={approvalForm.control}
                name="remarksApproveBooking"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-medium text-gray-900">
                      {approvalForm.watch("decision") === "APPROVE"
                        ? "Remarks"
                        : "Rejection Reason"}{" "}
                      <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Please provide a remarks for approving the booking..."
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
              <Button type="button" variant="secondary" disabled={isPending}>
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
