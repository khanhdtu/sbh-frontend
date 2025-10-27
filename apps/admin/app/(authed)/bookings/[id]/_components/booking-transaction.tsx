import { api } from "@admin/trpc/react";
import {
  BookingTransaction,
  BookingTransactionCategoryLabelMap,
} from "@workspace/schemas/booking-transaction";
import { PostCharterCheck } from "@workspace/schemas/post-charter";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@workspace/ui/components/alert-dialog";
import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import { BookingTransactionStatus } from "@workspace/ui/components/status";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { Table } from "@workspace/ui/components/table";
import { cn } from "@workspace/ui/lib/utils";
import { CheckIcon, FileText, Loader2, Ship, UndoDot } from "lucide-react";
import React, { memo, useState } from "react";
import { toast } from "sonner";

import { MarkAsPaidDialog } from "./mark-as-paid";

type Props = {
  bookingTransactions: BookingTransaction[];
  booking?: any;
  postCharterData?: PostCharterCheck | null;
} & React.ComponentProps<"div">;

const TransactionRow = memo(
  ({
    bookingTransaction,
    bookingTransactions,
    booking,
    postCharterData,
  }: {
    bookingTransaction: BookingTransaction;
    bookingTransactions: BookingTransaction[];
    booking: any;
    postCharterData: any;
  }) => {
    const [isMarkAsPaidDialogOpen, setIsMarkAsPaidDialogOpen] = useState(false);
    const utils = api.useUtils();

    const { mutate: refund } = api.stripe.refund.useMutation({
      onSuccess: () => {
        toast.success("Refund created successfully");
        utils.booking.list.invalidate(undefined, { refetchType: "all" });
        utils.bookingTransaction.list.invalidate(undefined, { refetchType: "all" });
        utils.bookingTransaction.getById.invalidate(
          { documentId: booking?.documentId || "" },
          { refetchType: "all" }
        );
        utils.booking.getById.invalidate(
          { documentId: booking?.documentId || "" },
          { refetchType: "all" }
        );
      },
      onError: (error: any) => {
        console.error("Refund failed:", error);
        toast.error(error.message);
      },
    });
    const handleRevertPayment = (transaction: BookingTransaction, amount: number) => {
      refund({
        invoiceId: transaction.invoiceId ?? "",
        amount: amount,
        bookingId: booking?.id ?? 0,
      });
    };

    return (
      <TableRow key={bookingTransaction.documentId}>
        <TableCell className="w-2/12 px-4">
          {BookingTransactionCategoryLabelMap[bookingTransaction.category]}
        </TableCell>
        <TableCell className="w-2/12 px-4">AUD {bookingTransaction.paidAmount}</TableCell>
        <TableCell className="w-2/12">AUD {bookingTransaction.remainingAmount}</TableCell>
        <TableCell className="w-1/12">{bookingTransaction.toWhichAccount}</TableCell>
        <TableCell className="w-1/12">
          {bookingTransaction.completeBefore
            ? new Date(bookingTransaction.completeBefore).toLocaleDateString()
            : "-"}
        </TableCell>
        <TableCell className="w-1/12">
          <BookingTransactionStatus status={bookingTransaction.transactionStatus} />
        </TableCell>
        <TableCell className="w-1/12">
          {bookingTransaction.transactionProof?.url ? (
            <a
              href={bookingTransaction.transactionProof?.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              View
            </a>
          ) : (
            "-"
          )}
        </TableCell>
        <TableCell className="w-1/12">
          <div className="flex flex-col gap-2">
            {bookingTransaction.transactionStatus != "PENDING_PAYMENT" && (
              <Button
                variant="outline"
                size="xs"
                className="w-full"
                disabled={isMarkAsPaidDialogOpen}
              >
                {isMarkAsPaidDialogOpen ? (
                  <Loader2 className="size-4 mr-1" />
                ) : (
                  <FileText className="size-4 mr-1" />
                )}
                View Invoice
              </Button>
            )}
            {bookingTransaction.transactionStatus === "PENDING_PAYMENT" &&
              bookingTransaction.toWhichAccount !== "PAYMENT_GATEWAY" &&
              ![
                "REQUESTED",
                "POSTPONED",
                "CANCELLATION_REQUESTED",
                "CANCELLED",
                "OVERDUE_CANCELLATION",
                "EDIT_REQUESTED",
                "DONE",
              ].includes(booking.bookingStatus) && (
                <Button
                  variant="secondary"
                  size="xs"
                  onClick={() => setIsMarkAsPaidDialogOpen(true)}
                >
                  <CheckIcon className="size-4 mr-1" />
                  Mark As Paid
                </Button>
              )}

            <MarkAsPaidDialog
              bookingTransactions={bookingTransactions}
              transactionId={bookingTransaction.documentId}
              booking={booking}
              open={isMarkAsPaidDialogOpen}
              onOpenChange={setIsMarkAsPaidDialogOpen}
            />
            {bookingTransaction.transactionStatus === "DONE" &&
              bookingTransaction.category === "SECURITY_BOND" &&
              booking?.bookingStatus === "DONE" &&
              bookingTransaction.toWhichAccount === "PAYMENT_GATEWAY" &&
              !bookingTransaction.transactionProof &&
              postCharterData?.refundAmount &&
              postCharterData.refundAmount > 0 &&
              !bookingTransactions.find(
                (transaction) => transaction.category === "BOOKING_REFUND"
              ) && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="secondary" size="xs" disabled={isMarkAsPaidDialogOpen}>
                      {isMarkAsPaidDialogOpen ? (
                        <Loader2 className="size-4 mr-1" />
                      ) : (
                        <UndoDot className="size-4 mr-1" />
                      )}
                      Revert Payment
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Confirm Revert Payment</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to revert this transaction?
                        <div className="border border-red rounded-lg p-4 bg-white space-y-3">
                          <div className="space-y-3">
                            <div className="flex items-center gap-2">
                              <Label className="text-gray-500 text-sm font-medium w-32">
                                Transaction Paid Amount:
                              </Label>
                              <p className="text-sm font-semibold text-gray-900">
                                {new Intl.NumberFormat("en-AU", {
                                  style: "currency",
                                  currency: "AUD",
                                }).format(bookingTransaction.paidAmount || 0)}
                              </p>
                            </div>

                            {postCharterData?.items && postCharterData.items.length > 0 && (
                              <div className="flex items-center gap-2">
                                <Label className="text-gray-500 text-sm font-medium w-32">
                                  Subtotal Damage Found:
                                </Label>
                                <p className="text-sm font-semibold text-gray-900">
                                  {new Intl.NumberFormat("en-AU", {
                                    style: "currency",
                                    currency: "AUD",
                                  }).format(
                                    postCharterData.items.reduce(
                                      (sum: number, item: any) =>
                                        sum + item.quantity * item.pricePerUnit,
                                      0
                                    )
                                  )}
                                </p>
                              </div>
                            )}

                            {postCharterData?.refundAmount && postCharterData.refundAmount > 0 && (
                              <div className="flex items-center gap-2">
                                <Label className="text-gray-500 text-sm font-medium w-32">
                                  Refund Amount:
                                </Label>
                                <p className="text-sm font-semibold text-gray-900">
                                  {new Intl.NumberFormat("en-AU", {
                                    style: "currency",
                                    currency: "AUD",
                                  }).format(postCharterData.refundAmount)}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <div className="py-4">
                      <Label htmlFor="revert-amount" className="text-sm font-medium">
                        Amount to Revert (AUD)
                      </Label>
                      <Input
                        id="revert-amount"
                        type="number"
                        step="any"
                        min="0"
                        max={bookingTransaction.paidAmount || 0}
                        defaultValue={bookingTransaction.paidAmount || 0}
                        className="mt-2"
                      />
                    </div>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => {
                          const amountInput = document.getElementById(
                            "revert-amount"
                          ) as HTMLInputElement;
                          handleRevertPayment(bookingTransaction, Number(amountInput?.value || 0));
                        }}
                        disabled={isMarkAsPaidDialogOpen}
                      >
                        {isMarkAsPaidDialogOpen ? (
                          <>
                            <Loader2 className="size-4 mr-1" />
                            Processing...
                          </>
                        ) : (
                          "Confirm Payment"
                        )}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
          </div>
        </TableCell>
      </TableRow>
    );
  }
);

TransactionRow.displayName = "TransactionRow";

export const BookingTransactionTable = ({
  bookingTransactions,
  booking,
  className,
  postCharterData,
  ...props
}: Props) => {
  // const utils = api.useUtils();

  // const { mutate: createBookingTransaction } = api.bookingTransaction.create.useMutation({
  //   onSuccess: () => {
  //     toast.success("New payment transaction created successfully!");
  //   },
  //   onError: (error: any) => {
  //     console.error("Create new transaction failed:", error);
  //     toast.error("Failed to create new payment transaction");
  //   },
  // });
  // const { mutate: updateBookingStatus } = api.booking.updateStatus.useMutation({
  //   onSuccess: () => {
  //     toast.success("Booking status updated successfully");
  //     utils.booking.list.invalidate(undefined, { refetchType: "all" });
  //     if (booking?.documentId) {
  //       utils.booking.getById.invalidate(
  //         { documentId: booking.documentId },
  //         { refetchType: "all" }
  //       );
  //     }
  //   },
  //   onError: (error: any) => {
  //     console.error("Update booking status failed:", error);
  //     toast.error("Failed to update booking status");
  //   },
  // });

  // const { mutate: refund } = api.stripe.refund.useMutation({
  //   onSuccess: () => {
  //     toast.success("Refund created successfully");
  //     utils.booking.list.invalidate(undefined, { refetchType: "all" });
  //     utils.bookingTransaction.list.invalidate(undefined, { refetchType: "all" });
  //     utils.bookingTransaction.getById.invalidate(
  //       { documentId: booking?.documentId || "" },
  //       { refetchType: "all" }
  //     );
  //     utils.booking.getById.invalidate(
  //       { documentId: booking?.documentId || "" },
  //       { refetchType: "all" }
  //     );
  //   },
  //   onError: (error: any) => {
  //     console.error("Refund failed:", error);
  //     toast.error("Failed to refund");
  //   },
  // });

  return (
    <div className={cn(className)} {...props}>
      <div className="text-muted-foreground flex cursor-pointer items-center gap-1 text-xl font-normal">
        <Ship className="border-icon-default text-icon-default mr-2 size-10 rounded-full border p-2" />
        Booking Transaction
      </div>
      <div className="mt-10">
        <Table>
          <TableHeader className="bg-table-head-background-default">
            <TableRow className="uppercase">
              <TableHead className="w-2/12 px-4">Category</TableHead>
              <TableHead className="w-2/12 px-4">Paid Amount</TableHead>
              <TableHead className="w-2/12">Remaining Amount</TableHead>
              <TableHead className="w-1/12">To Which Account</TableHead>
              <TableHead className="w-1/12">Complete Before</TableHead>
              <TableHead className="w-1/12">Transaction Status</TableHead>
              <TableHead className="w-1/12">Transaction Proof</TableHead>
              <TableHead className="w-1/12">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="text-table-text-primary">
            {!!bookingTransactions?.length ? (
              bookingTransactions.map((bookingTransaction: BookingTransaction) => (
                <TransactionRow
                  key={bookingTransaction.documentId}
                  bookingTransaction={bookingTransaction}
                  bookingTransactions={bookingTransactions}
                  booking={booking}
                  postCharterData={postCharterData}
                />
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                  No transactions found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};
//                   <TableCell className="w-2/12 px-4">
//                     {BookingTransactionCategoryLabelMap[bookingTransaction.category]}
//                   </TableCell>
//                   <TableCell className="w-2/12 px-4">AUD {bookingTransaction.paidAmount}</TableCell>
//                   <TableCell className="w-2/12">AUD {bookingTransaction.remainingAmount}</TableCell>
//                   <TableCell className="w-1/12">{bookingTransaction.toWhichAccount}</TableCell>
//                   <TableCell className="w-1/12">
//                     {bookingTransaction.completeBefore
//                       ? new Date(bookingTransaction.completeBefore).toLocaleDateString()
//                       : "-"}
//                   </TableCell>
//                   <TableCell className="w-1/12">
//                     <BookingTransactionStatus status={bookingTransaction.transactionStatus} />
//                   </TableCell>
//                   <TableCell className="w-1/12">
//                     {bookingTransaction.transactionProof?.url ? (
//                       <a
//                         href={bookingTransaction.transactionProof?.url}
//                         target="_blank"
//                         rel="noopener noreferrer"
//                       >
//                         View
//                       </a>
//                     ) : (
//                       "-"
//                     )}
//                   </TableCell>
//                   <TableCell className="w-1/12">
//                     <div className="flex flex-col gap-2">
//                       {bookingTransaction.transactionStatus != "PENDING_PAYMENT" && (
//                         <Button
//                           variant="outline"
//                           size="xs"
//                           className="w-full"
//                           disabled={isMarkAsPaidDialogOpen}
//                         >
//                           {isMarkAsPaidDialogOpen ? (
//                             <Loader2 className="size-4 mr-1" />
//                           ) : (
//                             <FileText className="size-4 mr-1" />
//                           )}
//                           View Invoice
//                         </Button>
//                       )}
//                       {bookingTransaction.transactionStatus === "PENDING_PAYMENT" &&
//                         bookingTransaction.transactionProof && (
//                           // <AlertDialog>
//                           //   <AlertDialogTrigger asChild>
//                           //     <Button variant="secondary" size="xs" disabled={isMarkAsPaidDialogOpen}>
//                           //       {isMarkAsPaidDialogOpen ? (
//                           //         <Loader2 className="size-4 mr-1" />
//                           //       ) : (
//                           //         <CheckIcon className="size-4 mr-1" />
//                           //       )}
//                           //       Mark As Paid
//                           //     </Button>
//                           //   </AlertDialogTrigger>
//                           //   <AlertDialogContent>
//                           //     <AlertDialogHeader>
//                           //       <AlertDialogTitle>Confirm Payment</AlertDialogTitle>
//                           //       <AlertDialogDescription>
//                           //         Are you sure you want to mark this transaction as paid?
//                           //       </AlertDialogDescription>
//                           //     </AlertDialogHeader>
//                           //     <AlertDialogFooter>
//                           //       <AlertDialogCancel>Cancel</AlertDialogCancel>
//                           //       <AlertDialogAction
//                           //         onClick={() => handleMarkAsPaid(bookingTransaction)}
//                           //         disabled={isMarkAsPaidDialogOpen}
//                           //       >
//                           //         {isMarkAsPaidDialogOpen ? (
//                           //           <>
//                           //             <Loader2 className="size-4 mr-1" />
//                           //             Processing...
//                           //           </>
//                           //         ) : (
//                           //           "Confirm Payment"
//                           //         )}
//                           //       </AlertDialogAction>
//                           //     </AlertDialogFooter>
//                           //   </AlertDialogContent>
//                           // </AlertDialog>
//                           <Button variant="secondary" size="xs" onClick={() => setIsMarkAsPaidDialogOpen(true)}>
//                             <CheckIcon className="size-4 mr-1" />
//                             Mark As Paid
//                           </Button>

//                         )}

//                       <MarkAsPaidDialog
//                           bookingTransactions={bookingTransactions}
//                           transactionId={bookingTransaction.documentId}
//                           booking={booking}
//                           open={isMarkAsPaidDialogOpen}
//                           onOpenChange={setIsMarkAsPaidDialogOpen}
//                         />
//                       {bookingTransaction.transactionStatus === "DONE" &&
//                         bookingTransaction.category === "SECURITY_BOND" &&
//                         booking?.bookingStatus === "DONE" &&
//                         bookingTransaction.toWhichAccount === "PAYMENT_GATEWAY" &&
//                         !bookingTransaction.transactionProof &&
//                         postCharterData?.refundAmount &&
//                         postCharterData.refundAmount > 0 &&
//                         !bookingTransactions.find(
//                           (transaction) => transaction.category === "BOOKING_REFUND"
//                         ) && (
//                           <AlertDialog>
//                             <AlertDialogTrigger asChild>
//                               <Button variant="secondary" size="xs" disabled={isMarkAsPaidDialogOpen}>
//                                 {isMarkAsPaidDialogOpen ? (
//                                   <Loader2 className="size-4 mr-1" />
//                                 ) : (
//                                   <UndoDot className="size-4 mr-1" />
//                                 )}
//                                 Revert Payment
//                               </Button>
//                             </AlertDialogTrigger>
//                             <AlertDialogContent>
//                               <AlertDialogHeader>
//                                 <AlertDialogTitle>Confirm Revert Payment</AlertDialogTitle>
//                                 <AlertDialogDescription>
//                                   Are you sure you want to revert this transaction?
//                                   <div className="mt-2 space-y-2">
//                                     <div className="p-2 bg-gray-50 border border-gray-200 rounded-md">
//                                       <p className="text-sm text-gray-800">
//                                         <strong>Transaction Paid Amount:</strong>{" "}
//                                         {new Intl.NumberFormat("en-AU", {
//                                           style: "currency",
//                                           currency: "AUD",
//                                         }).format(bookingTransaction.paidAmount || 0)}
//                                       </p>
//                                     </div>

//                                     {postCharterData?.items && postCharterData.items.length > 0 && (
//                                       <div className="p-2 bg-blue-50 border border-blue-200 rounded-md">
//                                         <p className="text-sm text-blue-800">
//                                           <strong>Subtotal Damage Found:</strong>{" "}
//                                           {new Intl.NumberFormat("en-AU", {
//                                             style: "currency",
//                                             currency: "AUD",
//                                           }).format(
//                                             postCharterData.items.reduce(
//                                               (sum, item) =>
//                                                 sum + item.quantity * item.pricePerUnit,
//                                               0
//                                             )
//                                           )}
//                                         </p>
//                                       </div>
//                                     )}

//                                     {postCharterData?.refundAmount &&
//                                       postCharterData.refundAmount > 0 && (
//                                         <div className="p-2 bg-green-50 border border-green-200 rounded-md">
//                                           <p className="text-sm text-green-800">
//                                             <strong>Refund Amount:</strong>{" "}
//                                             {new Intl.NumberFormat("en-AU", {
//                                               style: "currency",
//                                               currency: "AUD",
//                                             }).format(postCharterData.refundAmount)}
//                                           </p>
//                                         </div>
//                                       )}
//                                   </div>
//                                 </AlertDialogDescription>
//                               </AlertDialogHeader>
//                               <div className="py-4">
//                                 <Label htmlFor="revert-amount" className="text-sm font-medium">
//                                   Amount to Revert (AUD)
//                                 </Label>
//                                 <Input
//                                   id="revert-amount"
//                                   type="number"
//                                   step="any"
//                                   min="0"
//                                   max={bookingTransaction.paidAmount || 0}
//                                   defaultValue={bookingTransaction.paidAmount || 0}
//                                   className="mt-2"
//                                 />
//                               </div>
//                               <AlertDialogFooter>
//                                 <AlertDialogCancel>Cancel</AlertDialogCancel>
//                                 <AlertDialogAction
//                                   onClick={() => {
//                                     const amountInput = document.getElementById(
//                                       "revert-amount"
//                                     ) as HTMLInputElement;
//                                     handleRevertPayment(
//                                       bookingTransaction,
//                                       Number(amountInput?.value || 0)
//                                     );
//                                   }}
//                                   disabled={isMarkAsPaidDialogOpen}
//                                 >
//                                   {isMarkAsPaidDialogOpen ? (
//                                     <>
//                                       <Loader2 className="size-4 mr-1" />
//                                       Processing...
//                                     </>
//                                   ) : (
//                                     "Confirm Payment"
//                                   )}
//                                 </AlertDialogAction>
//                               </AlertDialogFooter>
//                             </AlertDialogContent>
//                           </AlertDialog>
//                         )}
//                     </div>
//                   </TableCell>
//                 </TableRow>
//               ))
//             ) : (
//               <TableRow>
//                 <TableCell colSpan={8} className="text-center">
//                   No booking transaction found
//                 </TableCell>
//               </TableRow>
//             )}
//           </TableBody>
//         </Table>
//       </div>
//     </div>
//   );
// };
