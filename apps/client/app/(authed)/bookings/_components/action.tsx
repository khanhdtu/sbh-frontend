import { Booking } from "@workspace/schemas/booking";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu";
import { EllipsisVerticalIcon, SquarePenIcon, X } from "lucide-react";
import Link from "next/link";
import { ComponentPropsWithRef, useState } from "react";

import { RejectionDialog } from "./rejection-dialog";

type Props = ComponentPropsWithRef<"div"> & {
  booking: Booking;
};

export const BookingAction = ({ booking }: Props) => {
  const [isRejectionDialogOpen, setIsRejectionDialogOpen] = useState(false);
  // const booking_status = useMemo(() => computeBookingStatus(booking), [booking]);

  return (
    <>
      <RejectionDialog
        bookingId={booking.documentId}
        booking={booking}
        open={isRejectionDialogOpen}
        onOpenChange={setIsRejectionDialogOpen}
      />

      <DropdownMenu>
        <DropdownMenuTrigger>
          <EllipsisVerticalIcon className="h-4 w-4 cursor-pointer" />
        </DropdownMenuTrigger>
        <DropdownMenuContent side="bottom" align="end">
          {(booking.bookingStatus === "REQUESTED" ||
            booking.bookingStatus === "DEPOSITED" ||
            booking.bookingStatus === "PAID" ||
            // TODO: add back when post charter is implemented
            // booking.bookingStatus === "POSTPONED" ||
            booking.bookingStatus === "PENDING_PAYMENT") && (
            <>
              <DropdownMenuSeparator />
              <Link href={`/bookings/update?id=${booking.documentId}`}>
                <DropdownMenuItem>
                  <SquarePenIcon className="mr-2" />
                  Request Edit
                </DropdownMenuItem>
              </Link>
            </>
          )}

          <DropdownMenuSeparator />
          <Link href={`/bookings/${booking.documentId}`}>
            <DropdownMenuItem>
              <SquarePenIcon className="mr-2" />
              Detail
            </DropdownMenuItem>
          </Link>

          {(booking.bookingStatus === "PENDING_PAYMENT" ||
            booking.bookingStatus === "DEPOSITED" ||
            booking.bookingStatus === "PAID") && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => setIsRejectionDialogOpen(true)}>
                <X className="size-4" />
                Request Cancel Booking
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};
