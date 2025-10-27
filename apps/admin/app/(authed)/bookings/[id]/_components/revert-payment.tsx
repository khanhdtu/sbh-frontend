// "use client";

// import { UpdateBookingTransaction } from "@admin/server/api/schemas/booking-transaction";
// import { api } from "@admin/trpc/react";
// import { zodResolver } from "@hookform/resolvers/zod";
// import type { BookingStatus, BookingTransaction } from "@workspace/schemas/booking";
// import { Button, LoadingButton } from "@workspace/ui/components/button";
// import {
//   Dialog,
//   DialogContent,
//   DialogFooter,
//   DialogHeader,
//   DialogTitle,
// } from "@workspace/ui/components/dialog";
// import { Label } from "@workspace/ui/components/label";
// import { RadioGroup, RadioGroupItem } from "@workspace/ui/components/radio-group";
// import React from "react";
// import { useForm } from "react-hook-form";
// import { toast } from "sonner";
// import { z } from "zod";

// const revertPaymentFormSchema = () =>
//   z.object({
//     paymentType: z.enum(["DEPOSIT", "FULL_PAYMENT"], {
//       required_error: "Please select a payment",
//     }),
//   });
// type RevertPaymentFormData = z.infer<ReturnType<typeof revertPaymentFormSchema>>;

// interface Props {
//   bookingTransactions: BookingTransaction[];
//   transactionId: string;
//   booking: any;
//   open: boolean;
//   onOpenChange: (open: boolean) => void;
// }

// export function RevertPaymentDialog({
//   bookingTransactions,
//   transactionId,
//   booking,
//   open,
//   onOpenChange,
// }: Props) {
//   // Find the transaction from the array using the stable ID
//   const transaction = bookingTransactions.find((t) => t.documentId === transactionId);
//   const isAlreadyDeposited = bookingTransactions.find((t) => t.transactionStatus === "DEPOSITED")
//     ? true
//     : false;
//   const securityBond = bookingTransactions.find((t) => t.category === "SECURITY_BOND");
//   const utils = api.useUtils();
//   const form = useForm<RevertPaymentFormData>({
//     resolver: zodResolver(revertPaymentFormSchema()),
//     defaultValues: {
//       paymentType: "FULL_PAYMENT",
//     },
//   });

//   if (!transaction) {
//     return null;
//   }

//   const { mutate: createBookingTransaction } = api.bookingTransaction.create.useMutation({
//     onSuccess: () => {
//       toast.success("New payment transaction created successfully!");
//     },
//     onError: (error: any) => {
//       toast.error("Failed to create new payment transaction",error.message);
//     },
//   });
//   const { mutate: updateBookingStatus } = api.booking.updateStatus.useMutation({
//     onSuccess: () => {
//       toast.success("Booking status updated successfully");
//       utils.booking.list.invalidate(undefined, { refetchType: "all" });
//       if (booking?.documentId) {
//         utils.booking.getById.invalidate(
//           { documentId: booking.documentId },
//           { refetchType: "all" }
//         );
//       }
//     },
//     onError: (error: any) => {
//       toast.error("Failed to update booking status",error.message);
//     },
//   });

//   const { mutate: revertPayment, isPending: isRevertPaymentPending } =
//     api.bookingTransaction.update.useMutation({
//       onSuccess: (data) => {
//         toast.success("Transaction reverted successfully!");

//         // Invalidate booking queries to refresh the data
//         utils.booking.getById.invalidate(
//           { documentId: booking?.documentId || "" },
//           { refetchType: "all" }
//         );
//         utils.booking.list.invalidate(undefined, { refetchType: "all" });
//         onOpenChange(false);
//       },
//       onError: (error: any) => {
//         toast.error("Failed to revert payment",error.message);
//         onOpenChange(false);
//       },
//     });

//   const handleRevertPayment = (data: RevertPaymentFormData) => {
//     // Convert completeBefore to Date if it's a string
//     const completeBeforeDate = transaction.completeBefore
//       ? typeof transaction.completeBefore === "string"
//         ? new Date(transaction.completeBefore)
//         : transaction.completeBefore
//       : undefined;
//     // if (transaction.category === "BOOKING_PAYMENT")
//     // Update the current transaction
//     const updateData: UpdateBookingTransaction = {
//       documentId: transaction.documentId,
//       category: transaction.category,
//       transactionStatus: data.paymentType === "DEPOSIT" ? "DEPOSITED" : "DONE",
//       paidAmount:
//         data.paymentType === "DEPOSIT"
//           ? (transaction?.remainingAmount || 0) / 2
//           : transaction?.remainingAmount || 0,
//       remainingAmount: data.paymentType === "DEPOSIT" ? (transaction?.remainingAmount || 0) / 2 : 0,
//       completeBefore: completeBeforeDate,
//     };

//     // Send data as plain object with correct structure
//     revertPayment(updateData);
//   };

//   return (
//     <Dialog open={open} onOpenChange={onOpenChange}>
//       <DialogContent className="max-w-[699px] w-full rounded-2xl">
//         <DialogHeader className="space-y-2">
//           <DialogTitle className="text-xl font-semibold">Revert Payment</DialogTitle>
//         </DialogHeader>

//         <form onSubmit={form.handleSubmit(handleRevertPayment)} className="space-y-4">
//           {/* Booking Information */}
//           <div className="border border-red rounded-lg p-4 bg-white space-y-3">
//             <div className="space-y-3">
//               <div className="flex items-center gap-2">
//                 <Label className="text-gray-500 text-sm font-medium w-32">Reference No:</Label>
//                 <p className="text-sm font-semibold text-gray-900">{booking.refId}</p>
//               </div>
//               <div className="flex items-center gap-2">
//                 <Label className="text-gray-500 text-sm font-medium w-32">Client Name:</Label>
//                 <p className="text-sm font-semibold text-gray-900">
//                   {booking.clients[0]?.name || "N/A"}
//                 </p>
//               </div>
//               <div className="flex items-center gap-2">
//                 <Label className="text-gray-500 text-sm font-medium w-32">Vessel:</Label>
//                 <p className="text-sm font-semibold text-gray-900">
//                   {booking.vessel?.vesselName || "N/A"}
//                 </p>
//               </div>

//               {/* Payment Category Radio Group */}
//               <div className="space-y-4">
//                 <Label className="text-gray-900 text-sm font-medium w-32">Payment Type:</Label>
//                 <RadioGroup
//                   value={form.watch("paymentType")}
//                   onValueChange={(value) => {
//                     form.setValue("paymentType", value as "DEPOSIT" | "FULL_PAYMENT");
//                   }}
//                   className="space-y-3"
//                 >
//                   <div className="flex items-center space-x-3">
//                     <RadioGroupItem
//                       value="DEPOSIT"
//                       id="DEPOSIT"
//                       disabled={
//                         isAlreadyDeposited ||
//                         transaction.category === "SECURITY_BOND" ||
//                         transaction.category === "BOOKING_ADDITIONAL_PAYMENT" ||
//                         transaction.category === "POST_CHARTER_PAYMENT"
//                       }
//                     />
//                     <Label htmlFor="DEPOSIT" className="text-sm font-medium text-gray-900">
//                       Deposit
//                     </Label>
//                   </div>
//                   <div className="flex items-center space-x-3">
//                     <RadioGroupItem value="FULL_PAYMENT" id="FULL_PAYMENT" />
//                     <Label htmlFor="FULL_PAYMENT" className="text-sm font-medium text-gray-900">
//                       Full Payment
//                     </Label>
//                   </div>
//                 </RadioGroup>
//                 {form.formState.errors.paymentType && (
//                   <p className="text-sm text-red">{form.formState.errors.paymentType.message}</p>
//                 )}
//               </div>

//             </div>
//           </div>
//           {/* Deposit Amount Display - Only show when APPROVE is selected and has deposit */}
//           <div className="bg-red rounded-lg p-4 flex justify-between items-center">
//             <Label className="text-white text-sm font-semibold">Amount</Label>
//             <p className="text-white text-sm font-semibold">
//               AUD{" "}
//               {form.watch("paymentType") === "DEPOSIT"
//                 ? (transaction?.remainingAmount || 0) / 2
//                 : transaction?.remainingAmount || 0}
//             </p>
//           </div>

//           <DialogFooter className="flex justify-end gap-4 pt-6">
//             <Button
//               type="button"
//               variant="secondary"
//               onClick={() => onOpenChange(false)}
//               disabled={isRevertPaymentPending}
//             >
//               Cancel
//             </Button>
//             <LoadingButton type="submit" variant="default" isLoading={isRevertPaymentPending}>
//               Confirm
//             </LoadingButton>
//           </DialogFooter>
//         </form>
//       </DialogContent>
//     </Dialog>
//   );
// }
