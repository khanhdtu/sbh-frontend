"use client";

import { numberToHours } from "@client/app/utils/time";
import { api } from "@client/trpc/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Booking, User } from "@workspace/schemas/booking";
import { BookingTransaction } from "@workspace/schemas/booking-transaction";
import { Button, LoadingButton } from "@workspace/ui/components/button";
import { Column as Box, Column, Row } from "@workspace/ui/components/flex";
import { Form, FormField, FormItem, FormLabel, FormMessage } from "@workspace/ui/components/form";
import { FormControl } from "@workspace/ui/components/form";
import { IconHeading } from "@workspace/ui/components/icon-heading";
import { RadioGroup } from "@workspace/ui/components/radio-group";
import { RadioGroupItem } from "@workspace/ui/components/radio-group";
import { Text } from "@workspace/ui/components/text";
import { Calendar } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { ZPayment, paymentSchema } from "../_schemas/payment";
import { ThumbnailUpload } from "./image";

type Props = {
  booking: Booking | undefined;
  transaction?: BookingTransaction | undefined;
  user: User | undefined;
};

export default function BookingPayment({ booking, transaction, user }: Props) {
  const router = useRouter();
  const utils = api.useUtils();
  const form = useForm<ZPayment>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      paymentType: "FULL_PAYMENT",
    },
  });

  if (!booking) return null;

  // Helper function to format date
  const formatDate = (date: string | Date) => {
    const d = typeof date === "string" ? new Date(date) : date;
    return d.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };
  const { mutate: updateBookingTransaction, isPending: isUpdatingBookingTransaction } =
    api.bookingTransaction.update.useMutation({
      onSuccess: () => {
        toast.success("Booking transaction updated successfully");
        utils.booking.getById.invalidate(
          { documentId: booking?.documentId || "" },
          { refetchType: "all" }
        );
        utils.booking.list.invalidate(undefined, { refetchType: "all" });
        form.reset();
        router.back();
      },
      onError: (error: any) => {
        console.error("Update booking transaction failed:", error);
        toast.error("Failed to update booking transaction");
      },
    });
  const { mutate: createPayment, isPending: isCreatingPayment } = api.stripe.create.useMutation({
    onSuccess: (data) => {
      if (data?.invoice_url) {
        window.open(data.invoice_url, "_blank");
        router.push(`/bookings/pending-payment/${transaction?.documentId}`);
      }
    },
  });
  const onSubmit = (data: ZPayment) => {
    const paidAmount =
      data.paymentType === "FULL_PAYMENT"
        ? transaction?.remainingAmount
        : transaction?.remainingAmount
          ? transaction?.remainingAmount / 2
          : 0;
    const remainingAmount =
      data.paymentType === "FULL_PAYMENT"
        ? 0
        : transaction?.remainingAmount
          ? transaction?.remainingAmount / 2
          : 0;
    if (data.paymentMethod === "EFT") {
      const formData = new FormData();
      const input = {
        documentId: transaction?.documentId,
        remainingAmount: transaction?.remainingAmount,
        toWhichAccount: "BANKING_ACCOUNT",
        paidAmount: 0,
        transactionStatus: transaction?.transactionStatus,
      };
      formData.append("data", JSON.stringify(input));
      if (data.file) {
        formData.append("file", data.file);
      }
      updateBookingTransaction(formData);
    } else {
      const input = {
        documentId: transaction?.documentId ?? "",
        name: user?.name ?? "",
        email: user?.email ?? "",
        // Add 3% fee and round to 2 decimal places
        amount: paidAmount ? Number((Math.round(paidAmount * 1.03 * 100) / 100).toFixed(2)) : 0,
        remainingAmount: remainingAmount,
        transactionStatus: (data.paymentType === "FULL_PAYMENT" ? "DONE" : "DEPOSITED") as
          | "DONE"
          | "PENDING_PAYMENT"
          | "DEPOSITED"
          | "REFUND",
        currency: "aud",
      };
      createPayment(input);
    }
  };

  return (
    <Box className="gap-4">
      <Row className="items-center justify-between">
        <IconHeading icon={<Calendar />} text={"Booking Information"} />
      </Row>

      <Row className="gap-8">
        {/* Left Column */}
        <Column className="w-1/2 flex-1 gap-4">
          <Row className="items-center">
            <Text value={"Preferred Vessel:"} className="min-w-[220px] text-gray-600" />
            <Text value={booking.vessel?.vesselName || "N/A"} className="font-medium" />
          </Row>

          <Row className="items-center">
            <Text value={"Number of Guests:"} className="min-w-[220px] text-gray-600" />
            <Text value={booking.numberOfGuest?.toString() || "N/A"} className="font-medium" />
          </Row>

          <Row className="items-center">
            <Text value={"Charter Duration:"} className="min-w-[220px] text-gray-600" />
            <Text value={`${booking.charterDuration || "N/A"} hours`} className="font-medium" />
          </Row>
        </Column>

        {/* Right Column */}
        <Column className="w-1/2 flex-1 gap-4">
          <Row className="items-center">
            <Text value={"Charter Type:"} className="min-w-[220px] text-gray-600" />
            <Text value={booking.charterType.replace("_", " ") || "N/A"} className="font-medium" />
          </Row>

          <Row className="items-center">
            <Text value={"Charter Date:"} className="min-w-[220px] text-gray-600" />
            <Text
              value={booking.charterDate ? formatDate(booking.charterDate) : "N/A"}
              className="font-medium"
            />
          </Row>

          <Row className="items-center">
            <Text value={"Charter Time:"} className="min-w-[220px] text-gray-600" />
            <Text
              value={`${booking.charterStartTime ? numberToHours(Number(booking.charterStartTime), true) : "N/A"} - ${booking.charterEndTime ? numberToHours(Number(booking.charterEndTime), true) : "N/A"}`}
              className="font-medium"
            />
          </Row>
        </Column>
      </Row>

      <Row className="gap-4">
        <Text value="Remarks:" className="w-[205px] text-gray-600" />
        <Text value={booking.remarks || "N/A"} className="font-medium" />
      </Row>

      {/* Transaction Information */}
      {transaction && (
        <Box className="gap-4 mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <IconHeading icon={<Calendar />} text="Transaction Details" />
          <Row className="gap-8">
            <Column className="w-1/2 flex-1 gap-4">
              <Row className="items-center">
                <Text value="Transaction Category:" className="min-w-[220px] text-gray-600" />
                <Text value={transaction.category || "N/A"} className="font-medium" />
              </Row>
              <Row className="items-center">
                <Text value="Paid Amount:" className="min-w-[220px] text-gray-600" />
                <Text value={`AUD ${transaction.paidAmount || "N/A"}`} className="font-medium" />
              </Row>
              <Row className="items-center">
                <Text value="Remaining Amount:" className="min-w-[220px] text-gray-600" />
                <Text
                  value={`AUD ${transaction.remainingAmount || "N/A"}`}
                  className="font-medium"
                />
              </Row>
            </Column>
            <Column className="w-1/2 flex-1 gap-4">
              <Row className="items-center">
                <Text value="Transaction Status:" className="min-w-[220px] text-gray-600" />
                <Text value={transaction.transactionStatus || "N/A"} className="font-medium" />
              </Row>
              <Row className="items-center">
                <Text value="Complete Before:" className="min-w-[220px] text-gray-600" />
                <Text
                  value={
                    transaction.completeBefore
                      ? new Date(transaction.completeBefore).toLocaleDateString()
                      : "N/A"
                  }
                  className="font-medium"
                />
              </Row>
              <Row className="items-center">
                <Text value="To Which Account:" className="min-w-[220px] text-gray-600" />
                <Text value={transaction.toWhichAccount || "N/A"} className="font-medium" />
              </Row>
            </Column>
          </Row>
        </Box>
      )}
      {transaction?.transactionStatus === "PENDING_PAYMENT" && !transaction?.transactionProof && (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <FormField
              control={form.control}
              name="paymentType"
              render={({ field }) => {
                const isSecurityBond = transaction?.category === "SECURITY_BOND";
                const isAdditionalPayment = transaction?.category === "BOOKING_ADDITIONAL_PAYMENT";

                const isDeposited = booking?.bookingTransactions.some(
                  (transaction) => transaction.transactionStatus === "DEPOSITED"
                );
                const isPostCharterPayment = transaction?.category === "POST_CHARTER_PAYMENT";
                return (
                  <FormItem className="mt-5">
                    <FormLabel className="text-sm font-medium text-gray-700">
                      Payment Type <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        value={field.value}
                        className="flex flex-col gap-4 mt-5"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="FULL_PAYMENT" id="FULL_PAYMENT" />
                          <label
                            htmlFor="FULL_PAYMENT"
                            className="text-sm font-medium text-gray-700"
                          >
                            Full Payment
                          </label>
                        </div>
                        {!isSecurityBond &&
                          !isDeposited &&
                          !isAdditionalPayment &&
                          !isPostCharterPayment && (
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="DEPOSIT" id="DEPOSIT" />
                              <label
                                htmlFor="DEPOSIT"
                                className="text-sm font-medium text-gray-700"
                              >
                                Deposit
                              </label>
                            </div>
                          )}
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                );
              }}
            />
            <FormField
              control={form.control}
              name="paymentMethod"
              render={({ field }) => (
                <FormItem className="mt-5">
                  <FormLabel className="text-sm font-medium text-gray-700">
                    Payment Method <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex flex-col gap-4 mt-5"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="CARD" id="CARD" />
                        <label htmlFor="CARD" className="text-sm font-medium text-gray-700">
                          Credit/Debit Card{" "}
                          <span className="text-red-500">(additional 3% surcharge apply)</span>
                        </label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="EFT" id="EFT" />
                        <label htmlFor="EFT" className="text-sm font-medium text-gray-700">
                          EFT
                        </label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {form.watch("paymentMethod") === "EFT" && (
              <>
                <Box className="gap-4 mt-5">
                  <Row className="items-center justify-between">
                    <Text
                      value={"Card Information"}
                      className="text-sm font-medium text-gray-700"
                    />
                  </Row>

                  <Row className="gap-8">
                    {/* Left Column */}
                    <Column className="w-1/2 flex-1 gap-4">
                      <Row className="items-center">
                        <Text value={"Card Number:"} className="min-w-[220px] text-gray-600" />
                        {/* TODO: add card number */}
                        <Text value={booking.vessel?.vesselName || "N/A"} className="font-medium" />
                      </Row>
                      {/* TODO: add card holder name */}
                      <Row className="items-center">
                        <Text value={"Card Holder Name:"} className="min-w-[220px] text-gray-600" />
                        <Text
                          value={booking.numberOfGuest?.toString() || "N/A"}
                          className="font-medium"
                        />
                      </Row>

                      <Row className="items-center">
                        <Text value={"Expiry Date:"} className="min-w-[220px] text-gray-600" />
                        <Text
                          value={`${booking.charterDuration || "N/A"} hours`}
                          className="font-medium"
                        />
                        {/* TODO: add expiry date */}
                      </Row>
                    </Column>
                  </Row>
                </Box>
                <div className="sm:min-w-1/4 sm:max-w-1/3 w-full">
                  <FormField
                    control={form.control}
                    name="file"
                    render={({ field: { value, onChange } }) => (
                      <FormItem className="relative w-full">
                        <FormControl className="w-full">
                          <ThumbnailUpload
                            value={value}
                            onValueChange={(file) => {
                              onChange(file);
                            }}
                            multiple={false}
                          />
                        </FormControl>
                        <FormMessage className="absolute text-xs sm:text-sm" />
                      </FormItem>
                    )}
                  />
                </div>
              </>
            )}
            <div className="flex justify-between gap-2 mt-5">
              <Link href="/bookings">
                <Button variant="secondary" type="button">
                  Cancel
                </Button>
              </Link>
              <LoadingButton
                isLoading={
                  form.formState.isSubmitting || isUpdatingBookingTransaction || isCreatingPayment
                }
              >
                Submit Payment
              </LoadingButton>
            </div>
          </form>
        </Form>
      )}
    </Box>
  );
}
