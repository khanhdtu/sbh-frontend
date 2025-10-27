import {
  BookingTransaction,
  BookingTransactionCategoryLabelMap,
} from "@workspace/schemas/booking-transaction";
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
import { CheckIcon, FileText, Ship } from "lucide-react";
import { useRouter } from "next/navigation";
import React from "react";

type Props = {
  bookingTransaction: BookingTransaction[];
  bookingStatus: string;
  bookingDocumentId: string;
} & React.ComponentProps<"div">;

export const BookingTransactionTable = ({
  bookingTransaction,
  className,
  bookingStatus,
  bookingDocumentId,
  ...props
}: Props) => {
  const router = useRouter();

  function handleMakePayment(bookingTransaction: BookingTransaction): void {
    // Navigate to payment page with booking ID and transaction ID as query parameters
    router.push(
      `/bookings/${bookingDocumentId}/payment?transactionId=${bookingTransaction.documentId}`
    );
  }

  return (
    <div className={cn(className)} {...props}>
      <div className="text-muted-foreground flex cursor-pointer items-center gap-1 text-lg lg:text-xl font-normal">
        <Ship className="border-icon-default text-icon-default mr-2 size-8 lg:size-10 rounded-full border p-2" />
        Booking Transaction
      </div>
      <div className="mt-6 lg:mt-10 overflow-x-auto -mx-4 px-4 lg:mx-0 lg:px-0">
        <Table>
          <TableHeader className="bg-table-head-background-default">
            <TableRow className="uppercase">
              <TableHead className="min-w-[120px] px-2 lg:px-4">Category</TableHead>
              <TableHead className="min-w-[120px] px-2 lg:px-4">Paid Amount</TableHead>
              <TableHead className="min-w-[140px]">Remaining Amount</TableHead>
              <TableHead className="min-w-[140px]">To Which Account</TableHead>
              <TableHead className="min-w-[140px]">Complete Before</TableHead>
              <TableHead className="min-w-[150px]">Transaction Status</TableHead>
              <TableHead className="min-w-[140px]">Transaction Proof</TableHead>
              <TableHead className="min-w-[140px]">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="text-table-text-primary">
            {!!bookingTransaction?.length ? (
              bookingTransaction.map((bookingTransaction: BookingTransaction) => (
                <TableRow key={bookingTransaction.documentId}>
                  <TableCell className="px-2 lg:px-4 text-xs lg:text-sm">
                    {BookingTransactionCategoryLabelMap[bookingTransaction.category]}
                  </TableCell>
                  <TableCell className="px-2 lg:px-4 text-xs lg:text-sm font-medium">
                    AUD {bookingTransaction.paidAmount}
                  </TableCell>
                  <TableCell className="text-xs lg:text-sm font-medium">
                    AUD {bookingTransaction.remainingAmount}
                  </TableCell>
                  <TableCell className="text-xs lg:text-sm">
                    {bookingTransaction.toWhichAccount}
                  </TableCell>
                  <TableCell className="text-xs lg:text-sm">
                    {bookingTransaction.completeBefore
                      ? new Date(bookingTransaction.completeBefore).toLocaleDateString()
                      : "-"}
                  </TableCell>
                  <TableCell>
                    <BookingTransactionStatus status={bookingTransaction.transactionStatus} />
                  </TableCell>
                  <TableCell className="text-xs lg:text-sm">
                    {bookingTransaction.transactionProof?.url ? (
                      <a
                        href={bookingTransaction.transactionProof?.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 underline"
                      >
                        View
                      </a>
                    ) : (
                      "-"
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-2">
                      {bookingTransaction.transactionStatus != "PENDING_PAYMENT" && (
                        <Button variant="outline" size="xs" className="w-full">
                          <FileText className="size-4 mr-1" />
                          View Invoice
                        </Button>
                      )}
                      {bookingTransaction.transactionStatus === "PENDING_PAYMENT" &&
                        (bookingStatus === "PENDING_PAYMENT" ||
                          bookingStatus === "PENDING_ADDITIONAL_PAYMENT" ||
                          bookingStatus === "DEPOSITED") &&
                        !bookingTransaction.transactionProof && (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="secondary" size="xs">
                                <CheckIcon className="size-4 mr-1" />
                                Make Payment
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Confirm Payment</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to make payment for this transaction?
                                  {bookingTransaction.remainingAmount &&
                                    bookingTransaction.remainingAmount > 0 && (
                                      <span className="block mt-2 text-sm font-medium">
                                        This will make payment for the amount of AUD{" "}
                                        {bookingTransaction.remainingAmount}.
                                      </span>
                                    )}
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleMakePayment(bookingTransaction)}
                                >
                                  Make Payment
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={8} className="text-center">
                  No booking transaction found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};
